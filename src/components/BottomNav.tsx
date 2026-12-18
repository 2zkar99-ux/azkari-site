import type { TabKey } from '../app/types';

// شريط تنقل سفلي فاخر للجوال — أيقونات SVG ذهبية مرسومة، بلا إيموجي
const navIcon = (kind: string) => {
  const common = { width: 26, height: 26, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (kind === 'adhkar') return (<svg {...common}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5Z" fill="currentColor" stroke="none" opacity=".9"/><path d="M17.5 3.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6Z" fill="currentColor" stroke="none"/></svg>);
  if (kind === 'duas') return (<svg {...common}><path d="M7 20c-1.8-2.6-2.4-5.6-1.6-8.6.3-1.2 1.9-1.4 2.5-.3L9.6 14V6.2c0-1.2 1.8-1.4 2.1-.2L13 10.6l1.3-4.6c.3-1.2 2.1-1 2.1.2V14l1.7-2.9c.6-1.1 2.2-.9 2.5.3.8 3 .2 6-1.6 8.6"/><path d="M7 20h10"/></svg>);
  if (kind === 'hadith') return (<svg {...common}><path d="M6 4.5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6Z" fill="currentColor" stroke="none" opacity=".18"/><path d="M6 4.5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6"/><path d="M6 4.5v15"/><path d="M9.5 9h6M9.5 12.5h6M9.5 16h4"/><circle cx="6" cy="4.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="6" cy="19.5" r="1.6" fill="currentColor" stroke="none"/></svg>);
  if (kind === 'tasbeeh') return (<svg {...common}>{Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return <circle key={i} cx={12+7.6*Math.sin(a)} cy={10.6-7.6*Math.cos(a)} r="1.55" fill="currentColor" stroke="none" opacity={i%3?0.75:1}/>;})}<path d="M12 18.2v1.6M10.6 21.4 12 19.8l1.4 1.6"/></svg>);
  if (kind === 'quran') return (<svg {...common}><path d="M12 5.5C10 3.9 7 3.4 4 4v14c3-.6 6-.1 8 1.5 2-1.6 5-2.1 8-1.5V4c-3-.6-6-.1-8 1.5Z"/><path d="M12 5.5v14"/><path d="M12 9.2l1.5 1.8L12 12.8 10.5 11Z" fill="currentColor" stroke="none"/></svg>);
  return (<svg {...common}><path d="M12 3.2c.9 1.8 4.4 3.4 4.4 6.3H7.6C7.6 6.6 11.1 5 12 3.2Z"/><path d="M5 20v-7.5M19 20v-7.5M3.6 20h16.8"/><path d="M9.8 20v-3.4a2.2 2.2 0 0 1 4.4 0V20"/><path d="M5 8.6V6.4M19 8.6V6.4M4 6.4h2M18 6.4h2"/></svg>);
};

const ITEMS: { key: TabKey; label: string }[] = [
  { key: 'adhkar', label: 'أذكار' }, { key: 'duas', label: 'أدعية' }, { key: 'hadith', label: 'أحاديث' },
  { key: 'tasbeeh', label: 'سبحة' }, { key: 'quran', label: 'مصحف' }, { key: 'prayer', label: 'صلاة' },
];

export function BottomNav({ tab, setTab }: { tab: TabKey; setTab: (t: TabKey) => void }) {
  return (
    <nav className="bottom-nav" aria-label="التنقل الرئيسي">
      {ITEMS.map((it) => (
        <button key={it.key} type="button" className={tab === it.key ? 'bn-item active' : 'bn-item'}
          aria-current={tab === it.key ? 'page' : undefined} onClick={() => { setTab(it.key); window.scrollTo({ top: 0 }); }}>
          <span className="bn-medal">{navIcon(it.key)}</span>
          <span className="bn-label">{it.label}</span>
          <span className="bn-dot" />
        </button>
      ))}
    </nav>
  );
}
