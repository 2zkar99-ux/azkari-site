// توقيتات الآيات من mp3quran v4، وتوقيتات مولّدة عندنا للمصاحف الخمسة بلا توقيت رسمي
export type AyahTiming = { ayah: number; start: number; end: number }; // بالملي ثانية

// كود التلاوة في v4 من رابط خادم الصوت الحالي: .../audio/{code}/
export function recitationCode(server: string): string | null {
  const m = server.match(/\/audio\/(.+?)\/?$/);
  return m ? m[1] : null;
}

// المصاحف الخمسة بلا توقيت رسمي في v4؛ توقيتاتها مولّدة عندنا ومحفوظة في
// public/timings/<التلاوة>/<السورة>.json — ملف لكل سورة حتى تُجلب السورة وحدها
export const GENERATED_CODES = new Set([
  'yasser-mazrouei/r1',
  'muftah-saltani/r5',
  'ahmad-masarawi/r2',
  'ahmad-deeban/r8',
  'ahmad-deeban/r12',
]);

export function parseTimings(rows: unknown): AyahTiming[] {
  if (!Array.isArray(rows)) return [];
  const out: AyahTiming[] = [];
  for (const r of rows) {
    if (!Array.isArray(r) || r.length < 3) continue;
    const [ayah, start, end] = r as number[];
    if (ayah >= 1 && Number.isFinite(start) && Number.isFinite(end) && end > start) {
      out.push({ ayah, start, end });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

export async function loadTimings(code: string, surahId: number): Promise<AyahTiming[]> {
  if (GENERATED_CODES.has(code)) {
    const res = await fetch(`/timings/${code.replace('/', '-')}/${surahId}.json`);
    if (!res.ok) return [];
    return parseTimings(await res.json());
  }
  const res = await fetch(
    `https://api.mp3quran.net/v4/recitations/${code}/surahs/${surahId}/ayah-timings`
  );
  if (!res.ok) return [];
  const json = await res.json();
  return parseTimings(json?.data?.ayahs);
}

// الآية الجارية عند وقت معيّن؛ بين آيتين تبقى الآية السابقة حتى تبدأ التالية
export function ayahAt(timings: AyahTiming[], ms: number): number | null {
  let current: number | null = null;
  for (const t of timings) {
    if (ms >= t.start) current = t.ayah;
    else break;
  }
  return current;
}

export function timingOf(timings: AyahTiming[], ayah: number): AyahTiming | undefined {
  return timings.find((t) => t.ayah === ayah);
}
