import PrayerTimes from '../PrayerTimes';
import type { PrayerTime } from '../hooks/usePrayerSchedule';

type Props = {
  prayerTimes: PrayerTime[];
  nextPrayer: PrayerTime;
  live: Record<string, string> | null;
  alarmEnabled: boolean;
  toggleAlarm: (on: boolean) => void;
  playMakkahAdhan: () => void;
  stopAdhan: () => void;
};

// قائمة مواقيت واحدة فقط داخل PrayerTimes (بوصلة القبلة أولاً، ثم زر اختيار
// المدينة والمواقيت) — لا قائمة ثانية ولا عنوان مكرر تحتها.
export function PrayerSection(p: Props) {
  return (
    <main>
      <PrayerTimes />
      <div className="alarm-box">
        <label>
          <input type="checkbox" checked={p.alarmEnabled} onChange={(e) => p.toggleAlarm(e.target.checked)} />
          تفعيل تنبيه الأذان
        </label>
        <button onClick={() => p.playMakkahAdhan()}>تشغيل أذان مكة للتجربة</button>
        <button className="ghost" onClick={p.stopAdhan}>إيقاف الصوت</button>
        <p className="source">يعمل التنبيه والتطبيق مفتوح فقط؛ المتصفحات لا تسمح للمواقع بتشغيل الصوت وهي مغلقة.</p>
      </div>
    </main>
  );
}
