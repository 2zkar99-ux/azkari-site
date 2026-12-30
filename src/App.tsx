import { lazy, Suspense, useEffect, useState } from 'react';
import { initialDhikrType, initialTab, type DhikrType, type TabKey } from './app/types';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { TopTabs } from './components/TopTabs';
import { PulsesSettings } from './components/PulsesSettings';
import { useAdhanAlarm } from './hooks/useAdhanAlarm';
import { useAdhkarReminders } from './hooks/useAdhkarReminders';
import { useBanner } from './hooks/useBanner';
import { useDhikrAudio } from './hooks/useDhikrAudio';
import { useFontScale } from './hooks/useFontScale';
import { usePrayerSchedule } from './hooks/usePrayerSchedule';
import { useTheme } from './hooks/useTheme';
import { useLang } from './hooks/useLang';
import { STR } from './lib/i18n';
import { loadState, saveState } from './lib/storage';
import { AdhkarSection } from './sections/AdhkarSection';

// الأقسام غير الافتراضية تُحمَّل عند فتحها فقط، فلا تدخل الحزمة الأولى
// (قسم المصحف وحده يحمل حزمة القرآن كاملة).
const Tasbeeh = lazy(() => import('./Tasbeeh'));
const DuasSection = lazy(() => import('./sections/DuasSection').then((m) => ({ default: m.DuasSection })));
const HadithSection = lazy(() => import('./sections/HadithSection').then((m) => ({ default: m.HadithSection })));
const PrayerSection = lazy(() => import('./sections/PrayerSection').then((m) => ({ default: m.PrayerSection })));
const QuranSection = lazy(() => import('./sections/QuranSection').then((m) => ({ default: m.QuranSection })));

// App منسّق فقط: حالة مشتركة بين الأقسام وربطها بالـhooks.
// المنطق في hooks/، والواجهة في sections/ وcomponents/، والمصادر في lib/.
export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLang();
  const { fontScale, cycleFont } = useFontScale();
  const { banner, setBanner } = useBanner();
  const schedule = usePrayerSchedule();
  const dhikrAudio = useDhikrAudio(setBanner);

  const [tab, setTab] = useState<TabKey>(initialTab);
  const [dhikrType, setDhikrType] = useState<DhikrType>(initialDhikrType);
  const [counts, setCounts] = useState<Record<string, number>>(() => loadState().counts ?? {});
  const [alarmEnabled, setAlarmEnabled] = useState(() => loadState().alarmEnabled ?? false);
  const [adhkarReminders, setAdhkarReminders] = useState(() => loadState().adhkarReminders ?? false);
  const [selectedSurahId, setSelectedSurahId] = useState<number | null>(null);
  const [wirdPage, setWirdPage] = useState<number | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [duaSearch, setDuaSearch] = useState('');

  const adhan = useAdhanAlarm(alarmEnabled, setAlarmEnabled, schedule.prayerTimes, schedule.nowMin, setBanner);
  const reminders = useAdhkarReminders(
    adhkarReminders, setAdhkarReminders, schedule.prayerTimes, schedule.todayDs, setBanner, setTab, setDhikrType,
  );

  // حفظ الحالة المحلية عند أي تغيير
  useEffect(() => {
    saveState({ counts, alarmEnabled, adhkarReminders });
  }, [counts, alarmEnabled, adhkarReminders]);

  // محاكاة Motion: دخول القسم الجديد بظهور ضبابي وصعود عند اختيار المستخدم
  // قسماً آخر فقط، لا عند أول تحميل. بلا حركة خروج لأن الأقسام الكسولة
  // تُزال فوراً عند التبديل، فالدخول وحده هو الصادق تقنياً هنا.
  const [prevTab, setPrevTab] = useState(tab);
  const [sectionEnter, setSectionEnter] = useState(false);
  if (tab !== prevTab) { setPrevTab(tab); setSectionEnter(true); }

  return (
    <div className="app" dir="rtl" style={{ ['--dhikr-scale' as any]: fontScale }}>
      <AppHeader theme={theme} toggleTheme={toggleTheme} lang={lang} toggleLang={toggleLang} nextPrayer={schedule.nextPrayer} countdown={schedule.countdown} banner={banner} />
      <TopTabs tab={tab} setTab={setTab} lang={lang} />
      <PulsesSettings lang={lang} />

      <div key={tab} className={sectionEnter ? 'az-section-enter' : undefined}>
      {tab === 'adhkar' && (
        <AdhkarSection
          dhikrType={dhikrType} setDhikrType={setDhikrType}
          counts={counts} setCounts={setCounts}
          fontScale={fontScale} cycleFont={cycleFont}
          adhkarReminders={adhkarReminders} toggleAdhkarReminders={reminders.toggleAdhkarReminders}
          playingId={dhikrAudio.playingId} loadingId={dhikrAudio.loadingId} toggleDhikrAudio={dhikrAudio.toggleDhikrAudio}
          setBanner={setBanner} lang={lang}
        />
      )}
      <Suspense fallback={<p role="status" style={{ textAlign: 'center', padding: 24 }}>{STR[lang].loading}</p>}>
      {tab === 'tasbeeh' && <Tasbeeh />}
      {tab === 'quran' && (
        <QuranSection
          selectedSurahId={selectedSurahId} setSelectedSurahId={setSelectedSurahId}
          wirdPage={wirdPage} setWirdPage={setWirdPage}
          search={search} setSearch={setSearch}
        />
      )}
      {tab === 'duas' && <DuasSection setBanner={setBanner} duaSearch={duaSearch} setDuaSearch={setDuaSearch} />}
      {tab === 'hadith' && <HadithSection setBanner={setBanner} />}
      {tab === 'prayer' && (
        <PrayerSection
          prayerTimes={schedule.prayerTimes} nextPrayer={schedule.nextPrayer} live={schedule.live}
          alarmEnabled={alarmEnabled} toggleAlarm={adhan.toggleAlarm}
          playMakkahAdhan={() => adhan.playMakkahAdhan()} stopAdhan={adhan.stopAdhan}
        />
      )}
      </Suspense>
      </div>

      <BottomNav tab={tab} setTab={setTab} lang={lang} />
      <footer>{STR[lang].footer}</footer>
    </div>
  );
}
