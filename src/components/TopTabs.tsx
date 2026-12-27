import type { TabKey } from '../app/types';
import { STR, type Lang } from '../lib/i18n';

const TABS: { key: TabKey; icon: string }[] = [
  { key: 'adhkar', icon: 'sabah' }, { key: 'duas', icon: 'duaa' }, { key: 'hadith', icon: 'hadith' },
  { key: 'tasbeeh', icon: 'tasbeeh' }, { key: 'quran', icon: 'ayat' }, { key: 'prayer', icon: 'meqat' },
];

export function TopTabs({ tab, setTab, lang = 'ar' }: { tab: TabKey; setTab: (t: TabKey) => void; lang?: Lang }) {
  return (
    <nav className="tabs" aria-label={STR[lang].navAria}>
      {TABS.map((t) => (
        <button key={t.key} type="button" className={tab === t.key ? 'active' : ''} aria-current={tab === t.key ? 'page' : undefined} onClick={() => setTab(t.key)}>
          <img src={`/img/${t.icon}.webp`} alt="" width="34" height="34" /><span>{STR[lang].tabs[t.key]}</span>
        </button>
      ))}
    </nav>
  );
}
