import AccountButton from '../auth/AccountButton';
import type { PrayerTime } from '../hooks/usePrayerSchedule';
import { prayerName, STR, type Lang } from '../lib/i18n';
import { MoonIcon, SunIcon } from './icons';
import { HairlineMosque } from './HairlineMosque';

type Props = {
  theme: string;
  toggleTheme: () => void;
  lang: Lang;
  toggleLang: () => void;
  nextPrayer: PrayerTime;
  countdown: string;
  banner: string;
};

export function AppHeader({ theme, toggleTheme, lang, toggleLang, nextPrayer, countdown, banner }: Props) {
  const t = STR[lang];
  const name = prayerName(nextPrayer.name, lang);
  return (
    <header className="header">
      <div className="header-top">
        <div className="brand">
          <img src="/img/logo.webp" alt="" width="52" height="52" />
          <div className="brand-text"><h1>أذكاري</h1><small>{t.brandSub}</small></div>
        </div>
        <div className="header-actions">
          <button type="button" className="lang-toggle" onClick={toggleLang} aria-label={t.langAria} title={t.langAria}>{t.langBtn}</button>
          <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? t.lightMode : t.darkMode} title={theme === 'dark' ? t.lightMode : t.darkMode}>{theme === 'dark' ? <SunIcon /> : <MoonIcon />}</button>
          <AccountButton lang={lang} />
        </div>
      </div>
      <HairlineMosque />
      <div className="header-prayer">
        <p dir={lang === 'en' ? 'ltr' : 'rtl'}>{t.nextPrayer(name, nextPrayer.time)}</p>
        <p dir={lang === 'en' ? 'ltr' : 'rtl'}>{t.remainingTo(name)} <span className="countdown" dir="ltr">{countdown}</span></p>
      </div>
      {banner && <div className="banner">{banner}</div>}
    </header>
  );
}
