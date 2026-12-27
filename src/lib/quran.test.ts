import { describe, expect, it } from "vitest";
import { SURAH_NAMES, surahAyahs } from "./quran";
import hashesRaw from "./quran-texts.sha256.json?raw";

// بصمات SHA-256 لكل آية كما استُخرجت حرفياً من ayahs[].text في
// @calgiellc/quran 1.0.2 — أي تغيير في حرف واحد من النص يكسر هذا الاختبار.
const HASHES = JSON.parse(hashesRaw) as string[][];

describe("نصوص الآيات المستخرجة", () => {
  it("114 سورة و6236 آية، وhash كل آية مطابق للمصدر", async () => {
    expect(HASHES).toHaveLength(114);
    let checked = 0;
    for (let surah = 1; surah <= 114; surah++) {
      const ayahs = surahAyahs(surah);
      expect(ayahs).toHaveLength(HASHES[surah - 1].length);
      for (let i = 0; i < ayahs.length; i++) {
        const ayah = ayahs[i];
        expect(ayah.numberInSurah).toBe(i + 1);
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ayah.text));
        const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
        expect(hex).toBe(HASHES[surah - 1][i]);
        checked++;
      }
    }
    expect(checked).toBe(6236);
  });

  it("سورة خارج النطاق ترجع قائمة فارغة، والأسماء كاملة", () => {
    expect(surahAyahs(0)).toEqual([]);
    expect(surahAyahs(115)).toEqual([]);
    expect(Object.keys(SURAH_NAMES)).toHaveLength(114);
    expect(surahAyahs(1)).toHaveLength(7);
    expect(surahAyahs(2)).toHaveLength(286);
    expect(surahAyahs(114)).toHaveLength(6);
  });
});
