import { useEffect, useRef } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { DhikrType } from '../app/types';
import { PageHero } from '../components/PageHero';
import { beadBtn } from '../components/beadButton';
import { DHIKR_AUDIO, EVENING_ADHKAR, MORNING_ADHKAR, PRAYER_ADHKAR, SLEEP_ADHKAR } from '../data';
import { incrementCount, remainingCount } from '../lib/logic';
import { shareItem } from '../lib/share';
import { shareCardImage } from '../lib/shareCard';
import { STR, type Lang } from '../lib/i18n';
import { SoundIcon } from '../components/icons';

type Props = {
  dhikrType: DhikrType;
  setDhikrType: (t: DhikrType) => void;
  counts: Record<string, number>;
  setCounts: Dispatch<SetStateAction<Record<string, number>>>;
  fontScale: number;
  cycleFont: () => void;
  adhkarReminders: boolean;
  toggleAdhkarReminders: (on: boolean) => void;
  playingId: string;
  loadingId: string;
  toggleDhikrAudio: (id: string) => void;
  setBanner: (msg: string) => void;
  lang?: Lang;
};

const LISTS = { morning: MORNING_ADHKAR, evening: EVENING_ADHKAR, sleep: SLEEP_ADHKAR, prayer: PRAYER_ADHKAR };
const HERO_ICON: Record<DhikrType, string> = { morning: 'sabah', evening: 'masaa', sleep: 'sleep', prayer: 'meqat' };

export function AdhkarSection(p: Props) {
  const t = STR[p.lang ?? 'ar'];
  const adhkar = LISTS[p.dhikrType];
  const finished = adhkar.filter((d) => (p.counts[d.id] ?? 0) >= d.count).length;
  const currentId = adhkar.find((d) => (p.counts[d.id] ?? 0) < d.count)?.id;
  const wasComplete = useRef(finished >= adhkar.length && adhkar.length > 0);
  useEffect(() => {
    const complete = adhkar.length > 0 && finished >= adhkar.length;
    if (complete && !wasComplete.current) window.dispatchEvent(new Event('azkari-adhkar-complete'));
    wasComplete.current = complete;
  }, [finished, adhkar.length, p.dhikrType]);
  return (
    <>
      <main>
        <PageHero icon={HERO_ICON[p.dhikrType]} title={t.hero[p.dhikrType]} sub={t.heroSub} />
        <div className="alarm-box reminders-box" style={{ margin: '0 0 12px' }}>
          <label className="reminders-toggle" aria-expanded={p.adhkarReminders}>
            <input type="checkbox" checked={p.adhkarReminders} onChange={(e) => p.toggleAdhkarReminders(e.target.checked)} />
            <span>{t.reminders}</span>
            <span className={p.adhkarReminders ? 'reminders-chevron open' : 'reminders-chevron'} aria-hidden="true">▾</span>
          </label>
          {p.adhkarReminders && (
            <div className="reminders-panel">
              <p className="source" dir={p.lang === 'en' ? 'ltr' : 'rtl'} style={{ textAlign: 'start', margin: 0 }}>{t.remindersDesc}</p>
            </div>
          )}
        </div>
        <div className="seg" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button type="button" className={p.dhikrType === 'morning' ? 'active' : ''} aria-pressed={p.dhikrType === 'morning'} onClick={() => p.setDhikrType('morning')}>{t.hero.morning}</button>
          <button type="button" className={p.dhikrType === 'evening' ? 'active' : ''} aria-pressed={p.dhikrType === 'evening'} onClick={() => p.setDhikrType('evening')}>{t.hero.evening}</button>
          <button type="button" className={p.dhikrType === 'sleep' ? 'active' : ''} aria-pressed={p.dhikrType === 'sleep'} onClick={() => p.setDhikrType('sleep')}>{t.hero.sleep}</button>
          <button type="button" className={p.dhikrType === 'prayer' ? 'active' : ''} aria-pressed={p.dhikrType === 'prayer'} onClick={() => p.setDhikrType('prayer')}>{t.hero.prayer}</button>
        </div>
        <div className="progress" style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'center', gap: 8, width: '100%' }}>
          <span style={{ flex: '1 1 0', minWidth: 0, whiteSpace: 'nowrap', fontSize: 14 }}>{t.progress(finished, adhkar.length)}</span>
          <button type="button" className="font-btn" style={{ flex: '0 0 auto', minHeight: 36, padding: '4px 10px', fontSize: 13, whiteSpace: 'nowrap' }} onClick={p.cycleFont} aria-label={t.fontAria}>{t.fontSize}{p.fontScale >= 1.3 ? '' : '+'}</button>
          <button type="button" style={{ flex: '0 0 auto', minHeight: 36, padding: '4px 10px', fontSize: 13, whiteSpace: 'nowrap' }} onClick={() => p.setCounts((c) => { const n = { ...c }; adhkar.forEach((d) => delete n[d.id]); return n; })}>{t.resetAll}</button>
        </div>
        <div className="today-progress" role="progressbar" aria-label={t.progress(finished, adhkar.length)} aria-valuemin={0} aria-valuemax={adhkar.length} aria-valuenow={finished}><div style={{ transform: `scaleX(${adhkar.length ? finished / adhkar.length : 0})` }} /></div>
        {adhkar.map((d) => {
          const done = p.counts[d.id] ?? 0;
          const left = remainingCount(done, d.count);
          return (
            <div key={d.id} className={left === 0 ? 'dhikr-card done' : d.id === currentId ? 'dhikr-card current' : 'dhikr-card'}>
              <div className="dhikr-head"><h3>{d.title}</h3>{left === 0 && <span className="done-badge">{t.done}</span>}</div>
              <p>{d.text}</p>
              {d.src && <small className="src">{d.src}</small>}
              <div className="dhikr-progress" aria-hidden="true"><div style={{ transform: `scaleX(${Math.min(1, done / d.count)})` }} /></div>
              <div className="dhikr-row" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginTop: 10 }}>
                <span style={{ fontSize: 14, opacity: 0.9 }}>{t.remaining}: {left} / {d.count}</span>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, flexWrap: 'nowrap', width: '100%' }}>
                  <button className="az-bead" style={{ ...beadBtn(true, 52), flex: '0 0 auto' }} onClick={() => p.setCounts((c) => ({ ...c, [d.id]: incrementCount(c[d.id] ?? 0, d.count) }))}>{t.tasbeeh}</button>
                  <button className="az-bead" style={{ ...beadBtn(false, 46), flex: '0 0 auto', fontSize: 13 }} onClick={() => p.setCounts((c) => ({ ...c, [d.id]: 0 }))}>{t.reset}</button>
                  {DHIKR_AUDIO[d.id] && (
                    <button
                      className="az-bead" style={{ ...beadBtn(true, 46), flex: '0 0 auto', fontSize: 18 }}
                      aria-label={p.playingId === d.id ? t.stopAudio : t.listen}
                      onClick={() => p.toggleDhikrAudio(d.id)}
                    >
                      {p.loadingId === d.id ? '…' : p.playingId === d.id ? '⏸' : '▶'}
                    </button>
                  )}
                  <button
                    style={{ flex: '1 1 0', minWidth: 0, minHeight: 46, padding: '8px 2px', fontSize: 14, whiteSpace: 'nowrap' }}
                    onClick={() => shareItem(d.title, `${d.title}\n${d.text}${d.count > 1 ? `\nيُقال ${d.count} مرات` : ''}${d.src ? `\n— ${d.src}` : ''}`, p.setBanner)}
                  >
                    {t.share}
                  </button>
                  <button
                    style={{ flex: '1 1 0', minWidth: 0, minHeight: 46, padding: '8px 2px', fontSize: 14, whiteSpace: 'nowrap' }}
                    onClick={() => shareCardImage({ title: d.title, text: d.text, note: [d.count > 1 ? `يُقال ${d.count} مرات` : '', d.src ?? ''].filter(Boolean).join(' — ') || undefined }, p.setBanner)}
                  >
                    {t.image}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </main>
      <p className="source" style={{ textAlign: 'center' }}><SoundIcon /> صوت الأذكار: تسجيلات حصن المسلم من hisnmuslim.com، والسور بتلاوة مشاري العفاسي.</p>
    </>
  );
}
