import type { CSSProperties } from 'react';
import type { TabKey } from '../app/types';
import { STR, type Lang } from '../lib/i18n';

// شريط تنقل سفلي فاخر للجوال — صور أيقونات ذهبية لكل قسم، والحركة للمختارة فقط
const ITEMS: { key: TabKey; icon: string }[] = [
  { key: 'adhkar', icon: 'sabah' }, { key: 'duas', icon: 'duaa' }, { key: 'hadith', icon: 'hadith' },
  { key: 'tasbeeh', icon: 'tasbeeh' }, { key: 'quran', icon: 'ayat' }, { key: 'prayer', icon: 'meqat' },
];

export function BottomNav({ tab, setTab, lang = 'ar' }: { tab: TabKey; setTab: (t: TabKey) => void; lang?: Lang }) {
  return (
    <nav className="bottom-nav" aria-label={STR[lang].navAria}>
      {ITEMS.map((it, i) => (
        <button key={it.key} type="button" style={{ '--bn-i': i } as CSSProperties} className={tab === it.key ? 'bn-item active' : 'bn-item'}
          aria-current={tab === it.key ? 'page' : undefined} onClick={() => { setTab(it.key); window.scrollTo({ top: 0 }); }}>
          <span className="bn-medal"><img src={`/img/${it.icon}.webp`} alt="" width="34" height="34" loading="lazy" /></span>
          <span className="bn-label">{STR[lang].nav[it.key]}</span>
          <span className="bn-dot" />
        </button>
      ))}
    </nav>
  );
}
