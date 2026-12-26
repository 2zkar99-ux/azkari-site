import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TajweedLegend, loadTajweed, tajweedNodes, toArabicDigits, type TjAyah } from './tajweed';
import ayahPagesRaw from './lib/ayahPages.json?raw';

// صفحة كل آية في مصحف المدينة، مولّدة من بيانات QCF4 نفسها
const AYAH_PAGES = JSON.parse(ayahPagesRaw) as Record<string, number[]>;

// صفحة بداية كل سورة في مصحف المدينة (114 قيمة)
export const SURAH_START_PAGES = [1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,525,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];
const TOTAL_PAGES = 604;

// بيانات الصفحات والخطوط (QCF4 — مصحف المدينة 1441هـ). للاستضافة الذاتية: ضع المسار في VITE_QCF_BASE
const BASE = (import.meta.env.VITE_QCF_BASE as string | undefined) ?? 'https://cdn.jsdelivr.net/npm/quran-qcf4@1.1.0';

type Word = { char: string; font: string; type: string; verse_key?: string };
type PageData = { page: number; lines: { line: number; words: Word[] }[] };

const pageCache = new Map<number, Promise<PageData>>();
const fontCache = new Map<string, Promise<void>>();

function loadPage(p: number): Promise<PageData> {
  let r = pageCache.get(p);
  if (!r) {
    r = fetch(`${BASE}/pages/${String(p).padStart(3, '0')}.json`).then((res) => {
      if (!res.ok) throw new Error(String(res.status));
      return res.json();
    });
    r.catch(() => pageCache.delete(p));
    pageCache.set(p, r);
  }
  return r;
}

function loadFont(name: string): Promise<void> {
  let r = fontCache.get(name);
  if (!r) {
    const file = name === 'QCF4_QBSML' ? name : `${name}_W`;
    r = new FontFace(name, `url(${BASE}/fonts-woff2/${file}.woff2)`).load().then((f) => { document.fonts.add(f); });
    r.catch(() => fontCache.delete(name));
    fontCache.set(name, r);
  }
  return r;
}

async function loadAll(p: number): Promise<PageData> {
  const d = await loadPage(p);
  const names = new Set<string>();
  d.lines.forEach((l) => l.words.forEach((w) => names.add(w.font)));
  await Promise.all([...names].map(loadFont));
  return d;
}

type Mode = 'mushaf' | 'tajweed';

export function MushafPages({ id, initialPage, currentAyah, onAyahClick }: {
  id: number;
  initialPage?: number;
  currentAyah?: number | null;
  onAyahClick?: (ayah: number) => void;
}) {
  const first = SURAH_START_PAGES[id - 1];
  const last = id === 114 ? TOTAL_PAGES : SURAH_START_PAGES[id]; // قد تشمل صفحة بداية السورة التالية
  const [page, setPage] = useState(() => Math.min(Math.max(initialPage ?? first, first), last));
  const [mode, setMode] = useState<Mode>(() => {
    try { return localStorage.getItem('azkari_mushaf_mode') === 'tajweed' ? 'tajweed' : 'mushaf'; } catch { return 'mushaf'; }
  });
  const [data, setData] = useState<PageData | null>(null);
  const [tj, setTj] = useState<TjAyah[] | null>(null);
  const [error, setError] = useState(false);
  const [full, setFull] = useState(false);
  const [fallback, setFallback] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);

  // ملء الشاشة: Fullscreen API أولاً، وبديل CSS ثابت إن رفضه المتصفح (بعض متصفحات أندرويد/WebView)
  async function toggleFull() {
    const el = root.current;
    if (!el) return;
    if (full) {
      if (document.fullscreenElement) { try { await document.exitFullscreen(); } catch { /* الخروج اليدوي متاح */ } }
      setFallback(false); setFull(false);
      return;
    }
    try {
      if (!el.requestFullscreen) throw new Error('unsupported');
      await el.requestFullscreen();
      setFull(true);
    } catch {
      setFallback(true); setFull(true);
    }
  }

  useEffect(() => {
    const onChange = () => { if (!document.fullscreenElement && !fallback) setFull(false); };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [fallback]);

  useEffect(() => {
    if (!fallback) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setFallback(false); setFull(false); } };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [fallback]);

  function changeMode(m: Mode) {
    setMode(m);
    try { localStorage.setItem('azkari_mushaf_mode', m); } catch { /* التخزين غير متاح */ }
  }

  useEffect(() => { setPage(Math.min(Math.max(initialPage ?? first, first), last)); }, [first, initialPage, last]);

  // قلب الصفحة تلقائياً مع الآية الجارية أثناء التلاوة
  useEffect(() => {
    if (!currentAyah) return;
    const p = AYAH_PAGES[String(id)]?.[currentAyah - 1];
    if (p && p >= first && p <= last) setPage((prev) => (prev === p ? prev : p));
  }, [currentAyah, id, first, last]);

  // إظهار الآية المظللة داخل الشاشة في وضع التجويد
  useEffect(() => {
    if (!currentAyah || mode !== 'tajweed') return;
    const el = document.querySelector('.tjpage .ayah-now');
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
  }, [currentAyah, mode, tj]);

  useEffect(() => {
    let alive = true;
    setError(false);
    if (mode === 'mushaf') {
      setData(null);
      loadAll(page).then((d) => { if (alive) setData(d); }).catch(() => { if (alive) setError(true); });
      if (page < last) loadAll(page + 1).catch(() => {}); // تحميل مسبق للصفحة التالية
    } else {
      setTj(null);
      loadTajweed(page).then((d) => { if (alive) setTj(d); }).catch(() => { if (alive) setError(true); });
      if (page < last) loadTajweed(page + 1).catch(() => {});
    }
    return () => { alive = false; };
  }, [page, last, mode]);

  // ضبط عرض كل سطر ليتسع داخل الصفحة
  useLayoutEffect(() => {
    const root = box.current;
    if (mode !== 'mushaf' || !root || !data) return;
    const fit = () => root.querySelectorAll<HTMLElement>('.qline').forEach((el) => {
      el.style.fontSize = '';
      if (el.scrollWidth > el.clientWidth + 1) {
        const px = parseFloat(getComputedStyle(el).fontSize);
        el.style.fontSize = `${((px * el.clientWidth) / el.scrollWidth) * 0.99}px`;
      }
    });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    return () => ro.disconnect();
  }, [data, mode]);

  return (
    <section ref={root} className={`mushaf${fallback ? ' full-fallback' : ''}`} aria-label="صفحات المصحف">
      <button type="button" className="mushaf-full-btn" onClick={toggleFull} aria-pressed={full}>
        {full ? '✕ خروج من ملء الشاشة' : '⛶ تكبير على الشاشة كاملة'}
      </button>
      <div className="seg two">
        <button className={mode === 'mushaf' ? 'active' : ''} onClick={() => changeMode('mushaf')}>المصحف</button>
        <button className={mode === 'tajweed' ? 'active' : ''} onClick={() => changeMode('tajweed')}>التجويد</button>
      </div>
      <p className="mushaf-cap">صفحة المصحف {page}</p>

      {error ? (
        <p className="mushaf-miss">تعذّر تحميل الصفحة {page}. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.</p>
      ) : mode === 'mushaf' ? (
        !data ? (
          <p className="mushaf-miss">جارٍ تحميل الصفحة…</p>
        ) : (
          <div className={data.page <= 2 ? 'qpage short' : 'qpage'} style={data.page <= 2 ? { gridTemplateRows: `repeat(${data.lines.length}, 1fr)` } : undefined} ref={box} aria-label={`صفحة المصحف ${page}`}>
            {data.lines.map((l) => {
              const centered = data.page <= 2 || l.words.some((w) => w.type === 'surah_header' || w.type === 'bismillah');
              return (
                <div key={l.line} className={centered ? 'qline c' : 'qline'}>
                  {l.words.map((w, i) => {
                    const ayah = w.verse_key?.startsWith(`${id}:`) ? Number(w.verse_key.split(':')[1]) : null;
                    return (
                      <span
                        key={i}
                        className={ayah && ayah === currentAyah ? 'ayah-now' : undefined}
                        style={{ fontFamily: `'${w.font}'`, cursor: ayah ? 'pointer' : undefined }}
                        onClick={ayah ? () => onAyahClick?.(ayah) : undefined}
                      >
                        {w.char}
                      </span>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )
      ) : !tj ? (
        <p className="mushaf-miss">جارٍ تحميل التجويد…</p>
      ) : (
        <div className="tjpage">
          {tj.map((a, i) => {
            const mine = a.surah?.number === id;
            return (
              <span
                key={i}
                className={mine && a.numberInSurah === currentAyah ? 'ayah-now' : undefined}
                style={{ cursor: mine ? 'pointer' : undefined }}
                onClick={mine ? () => onAyahClick?.(a.numberInSurah) : undefined}
              >
                {a.numberInSurah === 1 && a.surah?.name && <span className="tj-surah">{a.surah.name}</span>}
                {tajweedNodes(a.text)} <span className="tj-end">﴿{toArabicDigits(a.numberInSurah)}﴾</span>{' '}
              </span>
            );
          })}
        </div>
      )}

      {mode === 'tajweed' && <TajweedLegend />}

      <div className="mushaf-nav">
        <button disabled={page >= last} onClick={() => setPage(page + 1)}>الصفحة التالية ›</button>
        <button disabled={page <= first} onClick={() => setPage(page - 1)}>‹ الصفحة السابقة</button>
      </div>
    </section>
  );
}
