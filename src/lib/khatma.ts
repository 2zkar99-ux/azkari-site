// منطق الختمة الجماعية «معاً نختم» النقي: رمز الدعوة، رابط المشاركة،
// وتقدّم الأجزاء الثلاثين. الحفظ والمشاركة في GroupKhatma، والبيانات
// المشتركة في Supabase عبر RPC (supabase/group_khatma.sql).
export const KHATMA_TOTAL = 30;

export interface KhatmaPart {
  juz: number;
  name: string;
  done: boolean;
}

export interface KhatmaData {
  title: string;
  parts: KhatmaPart[];
}

// رمز الختمة 16 خانة hex كما تولّده قاعدة البيانات (الروابط القديمة 8 خانات تبقى عاملة).
export function parseKhatmaCode(search: string): string | null {
  const code = new URLSearchParams(search).get("khatma") ?? "";
  return /^[a-f0-9]{8}([a-f0-9]{8})?$/.test(code) ? code : null;
}

export function inviteUrl(code: string, origin: string): string {
  return `${origin}/?tab=quran&khatma=${code}`;
}

export function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, " ").slice(0, 40);
}

export function khatmaProgress(parts: KhatmaPart[]): {
  claimed: number;
  done: number;
  pct: number;
  complete: boolean;
} {
  const valid = parts.filter((p) => p.juz >= 1 && p.juz <= KHATMA_TOTAL);
  const done = valid.filter((p) => p.done).length;
  return {
    claimed: valid.length,
    done,
    pct: Math.round((done / KHATMA_TOTAL) * 100),
    complete: done === KHATMA_TOTAL,
  };
}

// أول جزء غير محجوز، أو null إذا حُجزت الأجزاء كلها.
export function nextFreeJuz(parts: KhatmaPart[]): number | null {
  const taken = new Set(parts.map((p) => p.juz));
  for (let juz = 1; juz <= KHATMA_TOTAL; juz++) {
    if (!taken.has(juz)) return juz;
  }
  return null;
}

// رمز مشارك مستقل لكل ختمة: يُولّد على الجهاز ويُحفظ محلياً فقط،
// والخادم يخزّن بصمته (sha256) لا الرمز نفسه. الاسم وحده لم يعد
// هوية كافية لإتمام جزء أو تحريره في الحجوزات الجديدة.
export const PARTICIPANT_TOKEN_RE = /^[a-f0-9]{64}$/;

export function participantTokenKey(code: string): string {
  return `azkari_user_khatma_token_${code}`;
}
export function participantPartsKey(code: string): string {
  return `azkari_user_khatma_parts_${code}`;
}
export function isParticipantToken(value: string): boolean {
  return PARTICIPANT_TOKEN_RE.test(value);
}
export function newParticipantToken(
  random: (bytes: Uint8Array) => void = (bytes) => crypto.getRandomValues(bytes),
): string {
  const bytes = new Uint8Array(32);
  random(bytes);
  return Array.from(bytes, (x) => x.toString(16).padStart(2, "0")).join("");
}
