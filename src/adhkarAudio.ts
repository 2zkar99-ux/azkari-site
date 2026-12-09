// خريطة صوتية شاملة ودقيقة مربوطة بالـ ID الفريد لكل ذكر ودعاء وحديث
const EXACT_AUDIO_MAP: Record<string, string> = {
  "m1": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/1.mp3",
  "m2": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/75.mp3",
  "m6": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/77.mp3",
  "m7": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/78.mp3",
  "m8": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/79.mp3",
  "m9": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/82.mp3",
  "m10": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/86.mp3",
  "m11": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/87.mp3",
  "m12": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/95.mp3",
  "m13": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/83.mp3",
  "m14": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/84.mp3",
  "m15": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/91.mp3",
  "m16": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/67.mp3",
  "m17": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/96.mp3",
  "e1": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/75.mp3",
  "e5": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/77.mp3",
  "e6": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/78.mp3",
  "e7": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/79.mp3",
  "e8": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/82.mp3",
  "e9": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/86.mp3",
  "e10": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/87.mp3",
  "e11": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/97.mp3",
  "e12": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/83.mp3",
  "e13": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/84.mp3",
  "e14": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/91.mp3",
  "e15": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/67.mp3",
  "e16": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/96.mp3",
  "s1": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/75.mp3",
  "s5": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/105.mp3",
  "s6": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/104.mp3",
  "s7": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/91.mp3",
  "s8": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/77.mp3",
  "s9": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/106.mp3",
  "p1": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/66.mp3",
  "p2": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/67.mp3",
  "p3": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/91.mp3",
  "p4": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/77.mp3",
  "p5": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/106.mp3",
  "p6": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/67.mp3",
  "p7": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/75.mp3",
  "p8": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/76.mp3",
  "p9": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/76.mp3",
  "p10": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/76.mp3"
};

export function getAudioById(id: string, surah?: any, title?: string): string | null {
  if (EXACT_AUDIO_MAP[id]) return EXACT_AUDIO_MAP[id];
  const t = (title || "").trim();
  const s = String(surah || "").toLowerCase();
  if (t.includes("الكرسي") || s.includes("kursi")) return "https://everyayah.com/data/Alafasy_128kbps/002255.mp3";
  if (t.includes("الإخلاص") || t.includes("الاخلاص") || s.includes("ikhlas")) return "https://everyayah.com/data/Alafasy_128kbps/112001.mp3";
  if (t.includes("الفلق") || s.includes("falaq")) return "https://everyayah.com/data/Alafasy_128kbps/113001.mp3";
  if (t.includes("الناس") || s.includes("nas")) return "https://everyayah.com/data/Alafasy_128kbps/114001.mp3";
  return null;
}
