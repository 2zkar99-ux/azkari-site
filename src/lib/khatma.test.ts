import { describe, expect, it } from "vitest";
import {
  cleanName,
  inviteUrl,
  khatmaProgress,
  isParticipantToken,
  newParticipantToken,
  nextFreeJuz,
  participantPartsKey,
  participantTokenKey,
  parseKhatmaCode,
  type KhatmaPart,
} from "./khatma";

const part = (juz: number, done = false): KhatmaPart => ({ juz, name: "فلان", done });

describe("parseKhatmaCode", () => {
  it("يقرأ رمزاً صحيحاً من رابط الدعوة", () => {
    expect(parseKhatmaCode("?tab=quran&khatma=ab12cd34")).toBe("ab12cd34");
  });
  it("يقرأ الرمز القوي الجديد 16 خانة", () => {
    expect(parseKhatmaCode("?khatma=ab12cd34ef56ab78")).toBe("ab12cd34ef56ab78");
  });
  it("يرفض الرموز الناقصة أو الغريبة", () => {
    expect(parseKhatmaCode("?khatma=abc")).toBeNull();
    expect(parseKhatmaCode("?khatma=AB12CD34")).toBeNull();
    expect(parseKhatmaCode("")).toBeNull();
  });
});

describe("inviteUrl", () => {
  it("يبني رابطاً يفتح قسم المصحف على الختمة", () => {
    expect(inviteUrl("ab12cd34", "https://azkari-site-murex.vercel.app")).toBe(
      "https://azkari-site-murex.vercel.app/?tab=quran&khatma=ab12cd34",
    );
  });
});

describe("khatmaProgress", () => {
  it("يحسب المحجوز والمتمّ والنسبة", () => {
    const parts = [part(1, true), part(2, true), part(3)];
    expect(khatmaProgress(parts)).toEqual({ claimed: 3, done: 2, pct: 7, complete: false });
  });
  it("يعلن الاكتمال عند إتمام الأجزاء الثلاثين", () => {
    const parts = Array.from({ length: 30 }, (_, i) => part(i + 1, true));
    expect(khatmaProgress(parts).complete).toBe(true);
    expect(khatmaProgress(parts).pct).toBe(100);
  });
  it("يتجاهل أجزاء خارج 1-30", () => {
    expect(khatmaProgress([part(0, true), part(31, true)]).done).toBe(0);
  });
});

describe("nextFreeJuz وcleanName", () => {
  it("يجد أول جزء حر", () => {
    expect(nextFreeJuz([part(1), part(3)])).toBe(2);
    expect(nextFreeJuz(Array.from({ length: 30 }, (_, i) => part(i + 1)))).toBeNull();
  });
  it("ينظّف الاسم ويقيّد طوله", () => {
    expect(cleanName("  أبو   فهد ")).toBe("أبو فهد");
    expect(cleanName("ا".repeat(50))).toHaveLength(40);
  });
});

describe("رمز المشارك المستقل", () => {
  it("يولّد 64 خانة hex من 32 بايت عشوائي", () => {
    const token = newParticipantToken((bytes) => bytes.fill(0xab));
    expect(token).toBe("ab".repeat(32));
    expect(isParticipantToken(token)).toBe(true);
    expect(isParticipantToken("ab12")).toBe(false);
    expect(isParticipantToken("AB".repeat(32))).toBe(false);
  });
  it("مفاتيح الحفظ المحلي لكل ختمة على حدة", () => {
    expect(participantTokenKey("ab12cd34")).toBe("azkari_user_khatma_token_ab12cd34");
    expect(participantPartsKey("ab12cd34")).toBe("azkari_user_khatma_parts_ab12cd34");
  });
});
