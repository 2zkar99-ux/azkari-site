import type { TabKey } from '../app/types';

// شريط تنقل سفلي فاخر للجوال — صور أيقونات ذهبية لكل قسم، والحركة للمختارة فقط
const ITEMS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'adhkar', label: 'أذكار', icon: 'sabah' }, { key: 'duas', label: 'أدعية', icon: 'duaa' }, { key: 'hadith', label: 'أحاديث', icon: 'hadith' },
  { key: 'tasbeeh', label: 'سبحة', icon: 'tasbeeh' }, { key: 'quran', label: 'مصحف', icon: 'ayat' }, { key: 'prayer', label: 'صلاة', icon: 'meqat' },
];

export function BottomNav({ tab, setTab }: { tab: TabKey; setTab: (t: TabKey) => void }) {
  return (
    <nav className="bottom-nav" aria-label="التنقل الرئيسي">
      {ITEMS.map((it) => (
        <button key={it.key} type="button" className={tab === it.key ? 'bn-item active' : 'bn-item'}
          aria-current={tab === it.key ? 'page' : undefined} onClick={() => { setTab(it.key); window.scrollTo({ top: 0 }); }}>
          <span className="bn-medal"><img src={`/img/${it.icon}.webp`} alt="" width="34" height="34" loading="lazy" /></span>
          <span className="bn-label">{it.label}</span>
          <span className="bn-dot" />
        </button>
      ))}
    </nav>
  );
}
