// خريطة صوتية دقيقة مربوطة بالـ ID الفريد لكل ذكر ودعاء وحديث
const EXACT_AUDIO_MAP: Record<string, string> = {
  "d1": "https://everyayah.com/data/Alafasy_128kbps/002201.mp3",
  "d2": "https://everyayah.com/data/Alafasy_128kbps/003008.mp3",
  "d3": "https://everyayah.com/data/Alafasy_128kbps/007023.mp3",
  "d4": "https://everyayah.com/data/Alafasy_128kbps/020025.mp3",
  "d5": "https://everyayah.com/data/Alafasy_128kbps/020114.mp3",
  "d6": "https://everyayah.com/data/Alafasy_128kbps/021087.mp3",
  "d7": "https://everyayah.com/data/Alafasy_128kbps/025074.mp3",
  "d8": "https://everyayah.com/data/Alafasy_128kbps/071028.mp3",
  "d10": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/59.mp3",
  "d11": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/121.mp3",
  "dua101": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/121.mp3",
  "dua102": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/245.mp3",
  "dua103": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/136.mp3",
  "dua104": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/245.mp3",
  "dua106": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/105.mp3",
  "dua107": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/1.mp3",
  "dua108": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/240.mp3",
  "dua109": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/12.mp3",
  "dua110": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/12.mp3",
  "dua112": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/148.mp3",
  "dua116": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/12.mp3",
  "dua117": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/12.mp3",
  "dua118": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/172.mp3",
  "dua119": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/173.mp3",
  "dua120": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/166.mp3",
  "dua121": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/136.mp3",
  "dua122": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/166.mp3",
  "dua124": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/139.mp3",
  "dua125": "https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/61.mp3"
};

export function getAudioById(id: string, surah?: any, title?: string): string | null {
  if (EXACT_AUDIO_MAP[id]) return EXACT_AUDIO_MAP[id];

  // دعم السور الكاملة في الأذكار (آية الكرسي والمعوذات) بتلاوة العفاسي الدقيقة
  const t = (title || "").trim();
  const s = String(surah || "").toLowerCase();
  if (t.includes("الكرسي") || s.includes("kursi") || s === "2") return "https://everyayah.com/data/Alafasy_128kbps/002255.mp3";
  if (t.includes("الإخلاص") || t.includes("الاخلاص") || s.includes("ikhlas") || s === "112") return "https://everyayah.com/data/Alafasy_128kbps/112001.mp3";
  if (t.includes("الفلق") || s.includes("falaq") || s === "113") return "https://everyayah.com/data/Alafasy_128kbps/113001.mp3";
  if (t.includes("الناس") || s.includes("nas") || s === "114") return "https://everyayah.com/data/Alafasy_128kbps/114001.mp3";

  return null;
}
