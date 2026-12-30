import { useEffect, useRef } from 'react';
import type { TabKey } from '../app/types';
import { STR, type Lang } from '../lib/i18n';

// شريط تنقل سفلي فاخر للجوال — صور أيقونات ذهبية لكل قسم، والحركة للمختارة فقط.
// محاكاة Motion الخفيفة (2026-12-30، اختيار المستخدم): كبسولة مؤشر تنزلق
// بنابض فيزيائي (صلابة/تخميد) إلى القسم المختار وتُقاطَع بسلاسة عند التبديل
// السريع مع حفظ السرعة، ثم تثبت تماماً. بلا مكتبة خارجية، ولا حركة إلا عند
// اختيار المستخدم قسماً جديداً؛ تقليل الحركة يضعها فوراً في مكانها.
const ITEMS: { key: TabKey; icon: string }[] = [
  { key: 'adhkar', icon: 'sabah' }, { key: 'duas', icon: 'duaa' }, { key: 'hadith', icon: 'hadith' },
  { key: 'tasbeeh', icon: 'tasbeeh' }, { key: 'quran', icon: 'ayat' }, { key: 'prayer', icon: 'meqat' },
];

export function BottomNav({ tab, setTab, lang = 'ar' }: { tab: TabKey; setTab: (t: TabKey) => void; lang?: Lang }) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sliderRef = useRef<HTMLSpanElement | null>(null);
  // حالة النابض: الموضع والسرعة والهدف، حتى تُقاطَع الحركة دون قفزة
  const spring = useRef({ x: 0, v: 0, target: 0, raf: 0, placed: false });
  const tabRef = useRef(tab);
  tabRef.current = tab;

  useEffect(() => {
    const slider = sliderRef.current;
    const idx = ITEMS.findIndex((it) => it.key === tab);
    const el = itemRefs.current[idx];
    if (!slider || !el) return;
    const s = spring.current;
    slider.style.width = `${el.offsetWidth}px`;
    s.target = el.offsetLeft;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!s.placed || reduced) {
      // أول ظهور أو تقليل حركة: في مكانها فوراً بلا انزلاق
      cancelAnimationFrame(s.raf); s.raf = 0;
      s.x = s.target; s.v = 0; s.placed = true;
      slider.style.transform = `translateX(${s.x}px)`;
      return;
    }
    if (s.raf) return; // النابض يعمل؛ تحديث الهدف يكفي وتُحفظ السرعة
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.032);
      last = now;
      // صلابة 420 وتخميد 34 كما في المعاينة المعتمدة: استقرار طبيعي بلا اهتزاز زائد
      const f = -420 * (s.x - s.target) - 34 * s.v;
      s.v += f * dt;
      s.x += s.v * dt;
      if (Math.abs(s.x - s.target) < 0.05 && Math.abs(s.v) < 0.5) {
        s.x = s.target; s.v = 0; s.raf = 0;
        slider.style.transform = `translateX(${s.x}px)`;
        return;
      }
      slider.style.transform = `translateX(${s.x}px)`;
      s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  }, [tab, lang]);

  // عند تغيّر عرض الشاشة تُعاد الكبسولة لمكانها فوراً بلا حركة
  useEffect(() => {
    const onResize = () => {
      const slider = sliderRef.current;
      const el = itemRefs.current[ITEMS.findIndex((it) => it.key === tabRef.current)];
      if (!slider || !el) return;
      const s = spring.current;
      cancelAnimationFrame(s.raf); s.raf = 0; s.v = 0;
      s.x = s.target = el.offsetLeft; s.placed = true;
      slider.style.width = `${el.offsetWidth}px`;
      slider.style.transform = `translateX(${s.x}px)`;
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(spring.current.raf);
    };
  }, []);

  return (
    <nav className="bottom-nav" aria-label={STR[lang].navAria}>
      {ITEMS.map((it, i) => (
        <button key={it.key} type="button" ref={(el) => { itemRefs.current[i] = el; }}
          className={tab === it.key ? 'bn-item active' : 'bn-item'}
          aria-current={tab === it.key ? 'page' : undefined} onClick={() => { setTab(it.key); window.scrollTo({ top: 0 }); }}>
          <span className="bn-fly">
            <span className="bn-medal"><img src={`/img/${it.icon}.webp`} alt="" width="34" height="34" loading="lazy" /></span>
            <span className="bn-label">{STR[lang].nav[it.key]}</span>
            <span className="bn-dot" />
          </span>
        </button>
      ))}
      {/* آخر عنصر حتى لا يزيح ترتيب nth-child لتدرّج دخول الأيقونات */}
      <span className="bn-slider" ref={sliderRef} aria-hidden="true" />
    </nav>
  );
}
