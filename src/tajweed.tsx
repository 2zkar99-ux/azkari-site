import type { ReactNode } from 'react';

// نص الآيات بعلامات التجويد من واجهة alquran.cloud (edition: quran-tajweed)، والألوان من دليلها الرسمي
const TAJWEED: Record<string, { c: string; n: string }> = {
  h: { c: '#AAAAAA', n: 'همزة وصل' },
  s: { c: '#AAAAAA', n: 'حرف ساكن' },
  l: { c: '#AAAAAA', n: 'لام شمسية' },
  n: { c: '#537FFF', n: 'مد عادي' },
  p: { c: '#4050FF', n: 'مد جائز' },
  m: { c: '#000EBC', n: 'مد واجب' },
  o: { c: '#2144C1', n: 'مد لازم' },
  q: { c: '#DD0008', n: 'قلقلة' },
  c: { c: '#D500B7', n: 'إخفاء شفوي' },
  f: { c: '#9400A8', n: 'إخفاء' },
  w: { c: '#58B800', n: 'إدغام شفوي' },
  i: { c: '#26BFFD', n: 'إقلاب' },
  a: { c: '#169777', n: 'إدغام بغنة' },
  u: { c: '#169200', n: 'إدغام بلا غنة' },
  d: { c: '#A1A1A1', n: 'إدغام متجانسين' },
  b: { c: '#A1A1A1', n: 'إدغام متقاربين' },
  g: { c: '#FF7E1E', n: 'غنة' },
};

const LEGEND: { c: string; n: string }[] = [
  { c: '#AAAAAA', n: 'همزة الوصل، لام شمسية، حرف ساكن' },
  { c: '#537FFF', n: 'مد عادي (حركتان)' },
  { c: '#4050FF', n: 'مد جائز (2 أو 4 أو 6)' },
  { c: '#000EBC', n: 'مد واجب (6)' },
  { c: '#2144C1', n: 'مد لازم (4–5)' },
  { c: '#DD0008', n: 'قلقلة' },
  { c: '#FF7E1E', n: 'غنة' },
  { c: '#9400A8', n: 'إخفاء' },
  { c: '#D500B7', n: 'إخفاء شفوي' },
  { c: '#58B800', n: 'إدغام شفوي' },
  { c: '#26BFFD', n: 'إقلاب' },
  { c: '#169777', n: 'إدغام بغنة' },
  { c: '#169200', n: 'إدغام بلا غنة' },
  { c: '#A1A1A1', n: 'إدغام متجانسين ومتقاربين' },
];

export type TjAyah = { text: string; numberInSurah: number; surah?: { name?: string; number?: number } };

const API = 'https://api.alquran.cloud/v1';
const pageCache = new Map<number, Promise<TjAyah[]>>();
const surahCache = new Map<number, Promise<TjAyah[]>>();

function getAyahs(url: string): Promise<TjAyah[]> {
  return fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(String(res.status));
      return res.json();
    })
    .then((j) => {
      const list = j?.data?.ayahs;
      if (!Array.isArray(list) || !list.length) throw new Error('empty');
      return list as TjAyah[];
    });
}

function cached(map: Map<number, Promise<TjAyah[]>>, key: number, url: string) {
  let r = map.get(key);
  if (!r) {
    r = getAyahs(url);
    r.catch(() => map.delete(key));
    map.set(key, r);
  }
  return r;
}

export const loadTajweed = (page: number) => cached(pageCache, page, `${API}/page/${page}/quran-tajweed`);
export const loadSurahTajweed = (id: number) => cached(surahCache, id, `${API}/surah/${id}/quran-tajweed`);

export const toArabicDigits = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

const RE = /\[([a-z])(?::\d+)?\[([^\]]*)\]/g;

// يزيل علامات التجويد ويبقي النص الصافي
export const stripTajweed = (text: string) => text.replace(RE, '$2');

// يحوّل صيغة [h:9421[ٱ] و [n[ـٰ] إلى حروف ملوّنة
export function tajweedNodes(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = new RegExp(RE.source, 'g');
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = TAJWEED[m[1]];
    out.push(t ? <span key={m.index} style={{ color: t.c }} title={t.n}>{m[2]}</span> : m[2]);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function TajweedLegend() {
  return (
    <details className="tj-legend">
      <summary>دليل ألوان التجويد</summary>
      <ul>
        {LEGEND.map((x) => <li key={x.n}><i style={{ background: x.c }} />{x.n}</li>)}
      </ul>
    </details>
  );
}
