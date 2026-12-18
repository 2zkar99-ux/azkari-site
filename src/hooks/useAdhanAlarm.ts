import { useEffect, useRef } from 'react';
import type { PrayerTime } from './usePrayerSchedule';

// تنبيه الأذان: أذان مكة (public/adhan.mp3) مرة واحدة لكل صلاة في اليوم، بدون الشروق.
// يعمل والتطبيق مفتوح فقط — المتصفحات لا تسمح بالصوت والصفحة مغلقة.
export function useAdhanAlarm(
  alarmEnabled: boolean,
  setAlarmEnabled: (on: boolean) => void,
  prayerTimes: PrayerTime[],
  nowMin: number,
  setBanner: (msg: string) => void,
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastAlertRef = useRef('');

  async function playMakkahAdhan(msg?: string) {
    try {
      const audio = audioRef.current ?? new Audio('/adhan.mp3');
      audioRef.current = audio;
      audio.muted = false;
      audio.currentTime = 0;
      audio.volume = 1;
      await audio.play();
      setBanner(msg ?? 'يتم تشغيل أذان مكة الآن.');
    } catch {
      setBanner('تعذر تشغيل الأذان — تأكد من وجود ملف adhan.mp3 في public.');
    }
  }

  function stopAdhan() {
    const a = audioRef.current;
    if (a) { a.pause(); a.currentTime = 0; }
  }

  function toggleAlarm(on: boolean) {
    setAlarmEnabled(on);
    if (!on) return;
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
    // نفتح الصوت الآن لأن الضغطة الحالية تسمح بذلك، فيعمل وقت الأذان دون تدخل
    const a = new Audio('/adhan.mp3');
    a.muted = true;
    a.play().then(() => { a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => {});
    audioRef.current = a;
    setBanner('تم تفعيل التنبيه — أبقِ التطبيق مفتوحًا ليعمل وقت الأذان.');
  }

  useEffect(() => {
    if (!alarmEnabled) return;
    const hit = prayerTimes.find((p) => p.name !== 'الشروق' && p.min === nowMin);
    if (!hit) return;
    const key = `${new Date().toDateString()}-${hit.name}`;
    if (lastAlertRef.current === key) return;
    lastAlertRef.current = key;
    playMakkahAdhan(`حان الآن وقت أذان ${hit.name}`);
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`حان وقت صلاة ${hit.name}`, { body: 'الدوادمي', icon: '/icon-192.png' });
    }
    // playMakkahAdhan ثابتة السلوك وتقرأ refs فقط
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nowMin, alarmEnabled, prayerTimes]);

  return { playMakkahAdhan, stopAdhan, toggleAlarm };
}
