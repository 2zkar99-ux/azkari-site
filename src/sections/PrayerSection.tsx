import PrayerTimes from '../PrayerTimes';
import { PageHero } from '../components/PageHero';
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

export function PrayerSection(p: Props) {
  return (
    <main>
      <PrayerTimes />
      <PageHero icon="meqat" title="مواقيت الصلاة" sub="الدوادمي" />
      {p.prayerTimes.map((pt) => (
        <div key={pt.name} className={pt.name === p.nextPrayer.name ? 'prayer-row next' : 'prayer-row'}>
          <span>{pt.name}</span>
          <span>{pt.time}</span>
        </div>
      ))}
      <div className="alarm-box">
        <label>
          <input type="checkbox" checked={p.alarmEnabled} onChange={(e) => p.toggleAlarm(e.target.checked)} />
          تفعيل تنبيه الأذان
        </label>
        <button onClick={() => p.playMakkahAdhan()}>تشغيل أذان مكة للتجربة</button>
        <button className="ghost" onClick={p.stopAdhan}>إيقاف الصوت</button>
        <p className="source">يعمل التنبيه والتطبيق مفتوح فقط؛ المتصفحات لا تسمح للمواقع بتشغيل الصوت وهي مغلقة.</p>
      </div>
      <p className="source">{p.live ? 'المصدر: Aladhan — تقويم أم القرى، الدوادمي.' : 'أوقات تقريبية — تعذّر الاتصال بالمصدر.'}</p>
    </main>
  );
}
