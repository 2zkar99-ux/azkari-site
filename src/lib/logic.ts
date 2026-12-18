// منطق نقي مشترك بين الواجهة والاختبارات — بدون React أو تخزين أو شبكة.

export const WIRD_TOTAL = 604;
export type WirdState = { perDay: number; page: number; done: string[]; khatmas: number; today?: { date: string; start: number; end: number }; extra?: { date: string; pages: number } };

export function parseWird(raw: string | null): WirdState {
  try {
    const parsed = JSON.parse(raw || '{}');
    const s = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    return { perDay: s.perDay || 5, page: Math.min(Math.max(s.page || 1, 1), WIRD_TOTAL + 1), done: Array.isArray(s.done) ? s.done : [], khatmas: s.khatmas || 0, today: s.today && typeof s.today === 'object' ? s.today : undefined, extra: s.extra && typeof s.extra === 'object' ? s.extra : undefined };
  } catch { return { perDay: 5, page: 1, done: [], khatmas: 0 }; }
}

export const shiftDate = (date: string, days: number) => { const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };

// السلسلة: أيام متتالية منتهية اليوم أو أمس
export function wirdStreak(done: string[], today: string): number {
  let streak = 0;
  let cursor = done.includes(today) ? today : shiftDate(today, -1);
  while (done.includes(cursor)) { streak++; cursor = shiftDate(cursor, -1); }
  return streak;
}

export const SYNC_KEYS = ['azkari_state_v1', 'azkari_user_wird'] as const;
export const isSyncKey = (k: string) => (SYNC_KEYS as readonly string[]).includes(k);

export const EMAIL_COOLDOWN_SECONDS = 30;
export const nextCooldown = (s: number) => Math.max(0, s - 1);

export const timeToMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

// العد التنازلي للصلاة القادمة — بعد آخر صلاة يُحسب لفجر الغد (+1440 دقيقة)
export function prayerCountdown(prayerMins: number[], nowMin: number, nowSec: number, tomorrowFajrMin?: number): string {
  const upcoming = prayerMins.find((min) => min > nowMin);
  const targetMin = upcoming ?? (tomorrowFajrMin ?? prayerMins[0]) + 1440;
  const left = Math.max(0, targetMin * 60 - nowSec);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
}

// عدّ الذكر لا يتجاوز المطلوب، والمتبقي لا ينزل تحت الصفر
export const incrementCount = (done: number, target: number) => Math.min(target, done + 1);
export const remainingCount = (done: number, target: number) => Math.max(0, target - done);
