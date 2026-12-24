import { useEffect, useRef } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { DhikrType } from '../app/types';
import { PageHero } from '../components/PageHero';
import { beadBtn } from '../components/beadButton';
import { DHIKR_AUDIO, EVENING_ADHKAR, MORNING_ADHKAR, PRAYER_ADHKAR, SLEEP_ADHKAR } from '../data';
import { incrementCount, remainingCount } from '../lib/logic';
import { shareItem } from '../lib/share';
import { shareCardImage } from '../lib/shareCard';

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
};

const LISTS = { morning: MORNING_ADHKAR, evening: EVENING_ADHKAR, sleep: SLEEP_ADHKAR, prayer: PRAYER_ADHKAR };
const HERO_ICON: Record<DhikrType, string> = { morning: 'sabah', evening: 'masaa', sleep: 'sleep', prayer: 'meqat' };
const HERO_TITLE: Record<DhikrType, string> = { morning: 'أذكار الصباح', evening: 'أذكار المساء', sleep: 'أذكار النوم', prayer: 'أذكار الصلاة' };

export function AdhkarSection(p: Props) {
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
        <PageHero icon={HERO_ICON[p.dhikrType]} title={HERO_TITLE[p.dhikrType]} sub="حصن المسلم اليومي" />
        <div className="alarm-box" style={{ margin: '0 0 12px' }}>
          <label>
            <input type="checkbox" checked={p.adhkarReminders} onChange={(e) => p.toggleAdhkarReminders(e.target.checked)} />
            تفعيل تذكيرات الأذكار
          </label>
          <p className="source">تذكير بأذكار الصباح بعد الفجر بـ30 دقيقة، وبأذكار المساء بعد العصر بـ30 دقيقة. تعمل التذكيرات والموقع مفتوح في المتصفح فقط.</p>
        </div>
        <div className="seg" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button className={p.dhikrType === 'morning' ? 'active' : ''} onClick={() => p.setDhikrType('morning')}>🌞 أذكار الصباح</button>
          <button className={p.dhikrType === 'evening' ? 'active' : ''} onClick={() => p.setDhikrType('evening')}>🌙 أذكار المساء</button>
          <button className={p.dhikrType === 'sleep' ? 'active' : ''} onClick={() => p.setDhikrType('sleep')}>🌛 أذكار النوم</button>
          <button className={p.dhikrType === 'prayer' ? 'active' : ''} onClick={() => p.setDhikrType('prayer')}>🕌 أذكار الصلاة</button>
        </div>
        <div className="progress">
          <span>تقدمك اليوم — {finished} من {adhkar.length}</span>
          <button type="button" className="font-btn" onClick={p.cycleFont} aria-label="تكبير خط الأذكار">حجم الخط أ{p.fontScale >= 1.3 ? '' : '+'}</button>
          <button style={{ ...beadBtn(false), width: 68, height: 68, fontSize: 16 }} onClick={() => p.setCounts((c) => { const n = { ...c }; adhkar.forEach((d) => delete n[d.id]); return n; })}>إعادة الكل</button>
        </div>
        <div className="today-progress" role="progressbar" aria-label={`تقدمك اليوم: ${finished} من ${adhkar.length}`} aria-valuemin={0} aria-valuemax={adhkar.length} aria-valuenow={finished}><div style={{ transform: `scaleX(${adhkar.length ? finished / adhkar.length : 0})` }} /></div>
        {adhkar.map((d) => {
          const done = p.counts[d.id] ?? 0;
          const left = remainingCount(done, d.count);
          return (
            <div key={d.id} className={left === 0 ? 'dhikr-card done' : d.id === currentId ? 'dhikr-card current' : 'dhikr-card'}>
              <div className="dhikr-head"><h3>{d.title}</h3>{left === 0 && <span className="done-badge">✓ اكتمل</span>}</div>
              <p>{d.text}</p>
              {d.src && <small className="src">{d.src}</small>}
              <div className="dhikr-progress" aria-hidden="true"><div style={{ transform: `scaleX(${Math.min(1, done / d.count)})` }} /></div>
              <div className="dhikr-row" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginTop: 14 }}>
                <span style={{ fontSize: 14, opacity: 0.9 }}>المتبقي: {left} / {d.count}</span>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <button style={beadBtn(true)} onClick={() => p.setCounts((c) => ({ ...c, [d.id]: incrementCount(c[d.id] ?? 0, d.count) }))}>سبّح</button>
                  <button style={beadBtn(false)} onClick={() => p.setCounts((c) => ({ ...c, [d.id]: 0 }))}>إعادة</button>
                  {DHIKR_AUDIO[d.id] && (
                    <button
                      style={{ ...beadBtn(true), fontSize: 20 }}
                      aria-label={p.playingId === d.id ? 'إيقاف الصوت' : 'استمع للذكر'}
                      onClick={() => p.toggleDhikrAudio(d.id)}
                    >
                      {p.loadingId === d.id ? '…' : p.playingId === d.id ? '⏸' : '▶'}
                    </button>
                  )}
                  <button
                    style={{ minHeight: 44, padding: '10px 20px', borderRadius: '999px', background: '#14532D', color: 'white', border: '2px solid #C9A227', fontSize: 15, fontWeight: 'bold', cursor: 'pointer' }}
                    onClick={() => shareItem(d.title, `${d.title}\n${d.text}${d.count > 1 ? `\nيُقال ${d.count} مرات` : ''}${d.src ? `\n— ${d.src}` : ''}`, p.setBanner)}
                  >
                    📤 مشاركة
                  </button>
                  <button
                    style={{ minHeight: 44, padding: '10px 20px', borderRadius: '999px', background: 'transparent', color: '#14532D', border: '2px solid #C9A227', fontSize: 15, fontWeight: 'bold', cursor: 'pointer' }}
                    onClick={() => shareCardImage({ title: d.title, text: d.text, note: [d.count > 1 ? `يُقال ${d.count} مرات` : '', d.src ?? ''].filter(Boolean).join(' — ') || undefined }, p.setBanner)}
                  >
                    🖼️ صورة
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </main>
      <p className="source" style={{ textAlign: 'center' }}>🔊 صوت الأذكار: تسجيلات حصن المسلم من hisnmuslim.com، والسور بتلاوة مشاري العفاسي.</p>
    </>
  );
}
