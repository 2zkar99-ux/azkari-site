import type { TabKey } from '../app/types';

const TABS: { key: TabKey; icon: string; label: string }[] = [
  { key: 'adhkar', icon: 'sabah', label: 'الأذكار' },
  { key: 'duas', icon: 'duaa', label: 'الأدعية' },
  { key: 'hadith', icon: 'hadith', label: 'الأحاديث' },
  { key: 'tasbeeh', icon: 'tasbeeh', label: 'التسبيح' },
  { key: 'quran', icon: 'ayat', label: 'المصحف' },
  { key: 'prayer', icon: 'meqat', label: 'الصلاة' },
];

export function TopTabs({ tab, setTab }: { tab: TabKey; setTab: (t: TabKey) => void }) {
  return (
    <nav className="tabs">
      {TABS.map((t) => (
        <button key={t.key} className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
          <img src={`/img/${t.icon}.webp`} alt="" width="34" height="34" /><span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
