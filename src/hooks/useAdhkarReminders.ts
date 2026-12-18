import { useEffect } from 'react';
import type { DhikrType, TabKey } from '../app/types';
import { riyadhParts } from '../lib/riyadhTime';
import type { PrayerTime } from './usePrayerSchedule';

// تذكيرات الأذكار: صباحاً بعد الفجر بـ30 دقيقة، ومساءً بعد العصر بـ30 دقيقة
// (من مواقيت اليوم المجلوبة). تعمل والموقع مفتوح في المتصفح فقط.
export function useAdhkarReminders(
  adhkarReminders: boolean,
  setAdhkarReminders: (on: boolean) => void,
  prayerTimes: PrayerTime[],
  todayDs: string,
  setBanner: (msg: string) => void,
  setTab: (t: TabKey) => void,
  setDhikrType: (t: DhikrType) => void,
) {
  async function toggleAdhkarReminders(on: boolean) {
    if (!on) { setAdhkarReminders(false); setBanner('تم إيقاف تذكيرات الأذكار.'); return; }
    if (!('Notification' in window)) { setBanner('المتصفح لا يدعم الإشعارات.'); return; }
    const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission().catch(() => 'denied');
    if (perm !== 'granted') { setBanner('لم تُمنح صلاحية الإشعارات — فعّلها من إعدادات المتصفح لتفعيل التذكيرات.'); return; }
    setAdhkarReminders(true);
    setBanner('تم تفعيل تذكيرات الأذكار — تعمل والموقع مفتوح في المتصفح.');
  }

  useEffect(() => {
    if (!adhkarReminders || !('Notification' in window) || Notification.permission !== 'granted') return;
    const fajr = prayerTimes.find((p) => p.name === 'الفجر');
    const asr = prayerTimes.find((p) => p.name === 'العصر');
    const plan = [
      { kind: 'morning' as const, atMin: (fajr?.min ?? 0) + 30, title: 'أذكار الصباح 🌞', body: 'ابدأ يومك بأذكار الصباح من موقع أذكاري.' },
      { kind: 'evening' as const, atMin: (asr?.min ?? 0) + 30, title: 'أذكار المساء 🌙', body: 'حان وقت أذكار المساء — اقرأها من موقع أذكاري.' },
    ];
    const now = riyadhParts().sec;
    const timers = plan
      .filter((r) => r.atMin * 60 > now)
      .map((r) => setTimeout(() => {
        const n = new Notification(r.title, { body: r.body, icon: '/icon-192.png' });
        n.onclick = () => { window.focus(); setTab('adhkar'); setDhikrType(r.kind); n.close(); };
      }, (r.atMin * 60 - now) * 1000));
    return () => timers.forEach(clearTimeout);
    // setTab/setDhikrType مستقرة من useState
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adhkarReminders, prayerTimes, todayDs]);

  return { toggleAdhkarReminders };
}
