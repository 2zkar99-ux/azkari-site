import { describe, expect, it } from 'vitest';
import { EMAIL_COOLDOWN_SECONDS, SYNC_KEYS, incrementCount, isSyncKey, nextCooldown, parseWird, prayerCountdown, remainingCount, shiftDate, timeToMin, wirdStreak } from './logic';

describe('parseWird', () => {
  it('يرجع للافتراضي عند غياب البيانات أو تلفها', () => {
    const def = { perDay: 5, page: 1, done: [], khatmas: 0 };
    expect(parseWird(null)).toEqual(def);
    expect(parseWird('not json')).toEqual(def);
    expect(parseWird('null')).toEqual(def);
    expect(parseWird('[1,2]')).toEqual(def);
  });
  it('يحفظ القيم الصحيحة ويقيّد الصفحة داخل المصحف', () => {
    expect(parseWird('{"perDay":10,"page":700,"done":["2026-12-18"],"khatmas":2}'))
      .toEqual({ perDay: 10, page: 605, done: ['2026-12-18'], khatmas: 2, today: undefined, extra: undefined });
    expect(parseWird('{"page":-3,"done":"x"}').page).toBe(1);
    expect(parseWird('{"page":-3,"done":"x"}').done).toEqual([]);
  });
});

describe('shiftDate / wirdStreak', () => {
  it('يعبر حدود الشهر والسنة', () => {
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDate('2026-03-01', -1)).toBe('2026-02-28');
  });
  it('يحسب السلسلة من اليوم أو أمس ويقف عند أول فجوة', () => {
    const done = ['2026-12-16', '2026-12-17', '2026-12-18'];
    expect(wirdStreak(done, '2026-12-18')).toBe(3);
    expect(wirdStreak(done, '2026-12-19')).toBe(3);
    expect(wirdStreak(done, '2026-12-20')).toBe(0);
    expect(wirdStreak([], '2026-12-18')).toBe(0);
  });
});

describe('sync keys', () => {
  it('يطابق مفاتيح SQL المسموحة فقط', () => {
    expect([...SYNC_KEYS]).toEqual(['azkari_state_v1', 'azkari_user_wird']);
    expect(isSyncKey('azkari_user_wird')).toBe(true);
    expect(isSyncKey('azkari_user_theme')).toBe(false);
    expect(isSyncKey('azkari_sync_meta')).toBe(false);
  });
});

describe('auth cooldown', () => {
  it('ينقص ثانية ولا ينزل تحت الصفر', () => {
    expect(EMAIL_COOLDOWN_SECONDS).toBe(30);
    expect(nextCooldown(30)).toBe(29);
    expect(nextCooldown(1)).toBe(0);
    expect(nextCooldown(0)).toBe(0);
  });
});

describe('prayer / count logic', () => {
  it('يحوّل الوقت لدقائق', () => {
    expect(timeToMin('05:09')).toBe(309);
    expect(timeToMin('18:44')).toBe(1124);
  });
  it('يعدّ للصلاة القادمة، وبعد العشاء لفجر الغد', () => {
    const mins = [309, 392, 713, 894, 1034, 1124];
    expect(prayerCountdown(mins, 1000, 1000 * 60)).toBe('00:34:00'); // للمغرب
    expect(prayerCountdown(mins, 1200, 1200 * 60, 310)).toBe('09:10:00'); // لفجر الغد
    expect(prayerCountdown(mins, 1200, 1200 * 60)).toBe('09:09:00'); // بدون فجر غد: فجر اليوم + يوم
  });
  it('العدّ لا يتجاوز الهدف والمتبقي لا يقل عن صفر', () => {
    expect(incrementCount(2, 3)).toBe(3);
    expect(incrementCount(3, 3)).toBe(3);
    expect(remainingCount(1, 3)).toBe(2);
    expect(remainingCount(5, 3)).toBe(0);
  });
});
