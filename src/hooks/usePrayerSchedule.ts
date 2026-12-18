import { useEffect, useMemo, useState } from 'react';
import { prayerCountdown, timeToMin } from '../lib/logic';
import { aladhanUrl, riyadhParts } from '../lib/riyadhTime';

export type PrayerTime = { name: string; time: string; min: number };

const FALLBACK: { name: string; time: string }[] = [
  { name: 'الفجر', time: '05:09' }, { name: 'الشروق', time: '06:32' }, { name: 'الظهر', time: '11:53' },
  { name: 'العصر', time: '14:54' }, { name: 'المغرب', time: '17:14' }, { name: 'العشاء', time: '18:44' },
];

// ساعة الرياض + مواقيت الدوادمي (Aladhan، أم القرى) مع قيم احتياطية عند انقطاع الاتصال،
// والصلاة القادمة وعدّها التنازلي — بعد العشاء يُحسب لفجر الغد.
export function usePrayerSchedule() {
  const [nowMin, setNowMin] = useState(() => riyadhParts().min);
  const [nowSec, setNowSec] = useState(() => riyadhParts().sec);
  const [todayDs, setTodayDs] = useState(() => riyadhParts().ds);
  const [live, setLive] = useState<Record<string, string> | null>(null);
  const [tomorrowFajr, setTomorrowFajr] = useState('');

  useEffect(() => {
    const t = setInterval(() => {
      const p = riyadhParts();
      setNowMin(p.min); setNowSec(p.sec);
      setTodayDs((d) => (d === p.ds ? d : p.ds));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    fetch(aladhanUrl(todayDs))
      .then((r) => r.json())
      .then((j) => {
        const t = j?.data?.timings;
        if (t) setLive({ 'الفجر': t.Fajr, 'الشروق': t.Sunrise, 'الظهر': t.Dhuhr, 'العصر': t.Asr, 'المغرب': t.Maghrib, 'العشاء': t.Isha });
      })
      .catch(() => {});
    // بعد العشاء الصلاة القادمة فجر الغد، لا فجر اليوم
    fetch(aladhanUrl(riyadhParts(1).ds))
      .then((r) => r.json())
      .then((j) => { const f = j?.data?.timings?.Fajr; if (f) setTomorrowFajr(String(f).slice(0, 5)); })
      .catch(() => {});
  }, [todayDs]);

  const prayerTimes = useMemo<PrayerTime[]>(() => FALLBACK.map((p) => {
    const time = live?.[p.name]?.slice(0, 5) ?? p.time;
    return { name: p.name, time, min: timeToMin(time) };
  }), [live]);

  const nextPrayer = useMemo<PrayerTime>(() => {
    const upcoming = prayerTimes.find((p) => p.min > nowMin);
    if (upcoming) return upcoming;
    return tomorrowFajr ? { name: 'الفجر', time: tomorrowFajr, min: prayerTimes[0].min } : prayerTimes[0];
  }, [prayerTimes, nowMin, tomorrowFajr]);

  const countdown = useMemo(
    () => prayerCountdown(prayerTimes.map((p) => p.min), nowMin, nowSec, tomorrowFajr ? timeToMin(tomorrowFajr) : undefined),
    [prayerTimes, nowMin, nowSec, tomorrowFajr],
  );

  return { nowMin, todayDs, live, prayerTimes, nextPrayer, countdown };
}
