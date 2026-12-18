import AccountButton from '../auth/AccountButton';
import type { PrayerTime } from '../hooks/usePrayerSchedule';

type Props = {
  theme: string;
  toggleTheme: () => void;
  nextPrayer: PrayerTime;
  countdown: string;
  banner: string;
};

export function AppHeader({ theme, toggleTheme, nextPrayer, countdown, banner }: Props) {
  return (
    <header className="header"><AccountButton />
      <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع المظلم'} title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع المظلم'}>{theme === 'dark' ? '🌞' : '🌙'}</button>
      <div className="brand"><img src="/img/logo.webp" alt="" width="56" height="56" /><h1>أذكاري</h1></div>
      <p>الدوادمي — الصلاة القادمة: {nextPrayer.name} {nextPrayer.time}</p>
      <p>المتبقي على {nextPrayer.name}: <span className="countdown" dir="ltr">{countdown}</span></p>
      {banner && <div className="banner">{banner}</div>}
    </header>
  );
}
