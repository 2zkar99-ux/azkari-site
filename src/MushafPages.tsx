import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// صفحة بداية كل سورة في مصحف المدينة (114 قيمة)
export const SURAH_START_PAGES = [1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,525,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];
const TOTAL_PAGES = 604;

// بيانات الصفحات والخطوط (QCF4 — مصحف المدينة 1441هـ). للاستضافة الذاتية: ضع المسار في VITE_QCF_BASE
const BASE = (import.meta.env.VITE_QCF_BASE as string | undefined) ?? 'https://cdn.jsdelivr.net/npm/quran-qcf4@1.1.0';

type Word = { char: string; font: string; type: string };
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

export function MushafPages({ id }: { id: number }) {
  const first = SURAH_START_PAGES[id - 1];
  const last = id === 114 ? TOTAL_PAGES : SURAH_START_PAGES[id]; // قد تشمل صفحة بداية السورة التالية
  const [page, setPage] = useState(first);
  const [data, setData] = useState<PageData | null>(null);
  const [error, setError] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => { setPage(first); }, [first]);

  useEffect(() => {
    let alive = true;
    setData(null);
    setError(false);
    loadAll(page).then((d) => { if (alive) setData(d); }).catch(() => { if (alive) setError(true); });
    if (page < last) loadAll(page + 1).catch(() => {}); // تحميل مسبق للصفحة التالية
    return () => { alive = false; };
  }, [page, last]);

  // ضبط عرض كل سطر ليتسع داخل الصفحة
  useLayoutEffect(() => {
    const root = box.current;
    if (!root || !data) return;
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
  }, [data]);

  return (
    <section className="mushaf" aria-label="صفحات المصحف">
      <p className="mushaf-cap">صفحة المصحف {page}</p>
      {error ? (
        <p className="mushaf-miss">تعذّر تحميل الصفحة {page}. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.</p>
      ) : !data ? (
        <p className="mushaf-miss">جارٍ تحميل الصفحة…</p>
      ) : (
        <div className="qpage" ref={box} aria-label={`صفحة المصحف ${page}`}>
          {data.lines.map((l) => {
            const centered = data.page <= 2 || l.words.some((w) => w.type === 'surah_header' || w.type === 'bismillah');
            return (
              <div key={l.line} className={centered ? 'qline c' : 'qline'}>
                {l.words.map((w, i) => <span key={i} style={{ fontFamily: `'${w.font}'` }}>{w.char}</span>)}
              </div>
            );
          })}
        </div>
      )}
      <div className="mushaf-nav">
        <button disabled={page >= last} onClick={() => setPage(page + 1)}>الصفحة التالية ›</button>
        <button disabled={page <= first} onClick={() => setPage(page - 1)}>‹ الصفحة السابقة</button>
      </div>
    </section>
  );
}
