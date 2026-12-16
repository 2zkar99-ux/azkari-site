import AccountButton from "./auth/AccountButton";
import Tasbeeh from './Tasbeeh'
import PrayerTimes from './PrayerTimes'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createQuran } from '@calgiellc/quran';
import { MushafPages, SURAH_START_PAGES } from './MushafPages';
import { Wird } from './Wird';
import { AyahsView } from './AyahsView';
import QuranAudio from './QuranAudio';
import { MORNING_ADHKAR, PRAYER_ADHKAR, EVENING_ADHKAR, SLEEP_ADHKAR, DUAS, HADITHS, DHIKR_AUDIO } from './data';

// ================= Quran — مصدر واحد =================

// أزرار سبّح/إعادة على هيئة خرزة سبحة: نفس تدرّج ولمعة خرزات Tasbeeh.tsx
const beadBtn = (bright: boolean, size = 56): CSSProperties => ({
  width: size, height: size, borderRadius: '50%', padding: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
  background: bright
    ? 'radial-gradient(ellipse 42% 26% at 32% 22%, rgba(255,255,255,.75), rgba(255,255,255,0) 70%), radial-gradient(circle at 35% 30%, #3E9A7A, #12805C 45%, #0B5A3A 75%, #07231A)'
    : 'radial-gradient(ellipse 42% 26% at 32% 22%, rgba(255,255,255,.55), rgba(255,255,255,0) 70%), radial-gradient(circle at 35% 30%, #3E7A63, #14532D 55%, #07231A)',
  color: 'white', border: '2px solid #C9A227',
  outline: '3px dotted #C9A227', outlineOffset: 3,
  fontSize: 15, fontWeight: 'bold', cursor: 'pointer',
  textShadow: '0 1px 3px rgba(0,0,0,.55)',
  boxShadow: 'inset 0 -8px 14px rgba(0,0,0,.45), inset 0 6px 10px rgba(255,255,255,.18), 0 6px 14px rgba(0,0,0,.4)',
});

const quran = createQuran();

// نص سورة قصيرة من الحزمة نفسها (لأذكار الإخلاص والمعوذتين)
function surahText(n: number) {
  const data: any = quran.getSurah(n);
  const list = data?.ayahs ?? data?.verses ?? [];
  return list.map((a: any, i: number) => `${typeof a === 'string' ? a : a.text ?? ''} ﴿${i + 1}﴾`).join(' ');
}

// خارج App — يُحسب مرة واحدة فقط
const QURAN_STATS = (() => {
  let total = 0;
  let complete = 0;
  for (let i = 1; i <= 114; i++) {
    const surahData: any = quran.getSurah(i);
    const len = surahData?.ayahs?.length ?? surahData?.verses?.length ?? 0;
    total += len;
    if (len > 0) complete++;
  }
  const missing = 114 - complete;
  return {
    total,
    complete,
    missing,
    verified: missing === 0 && total === 6236,
    totalAyahs: 6236,
    totalSurahs: 114,
  };
})();

// أسماء السور — للعرض في القائمة فقط (بدون نص الآيات)
const SURAH_NAMES: Record<number, string> = {
  1: 'الفاتحة', 2: 'البقرة', 3: 'آل عمران', 4: 'النساء', 5: 'المائدة', 6: 'الأنعام', 7: 'الأعراف', 8: 'الأنفال', 9: 'التوبة', 10: 'يونس',
  11: 'هود', 12: 'يوسف', 13: 'الرعد', 14: 'إبراهيم', 15: 'الحجر', 16: 'النحل', 17: 'الإسراء', 18: 'الكهف', 19: 'مريم', 20: 'طه',
  21: 'الأنبياء', 22: 'الحج', 23: 'المؤمنون', 24: 'النور', 25: 'الفرقان', 26: 'الشعراء', 27: 'النمل', 28: 'القصص', 29: 'العنكبوت', 30: 'الروم',
  31: 'لقمان', 32: 'السجدة', 33: 'الأحزاب', 34: 'سبأ', 35: 'فاطر', 36: 'يس', 37: 'الصافات', 38: 'ص', 39: 'الزمر', 40: 'غافر',
  41: 'فصلت', 42: 'الشورى', 43: 'الزخرف', 44: 'الدخان', 45: 'الجاثية', 46: 'الأحقاف', 47: 'محمد', 48: 'الفتح', 49: 'الحجرات', 50: 'ق',
  51: 'الذاريات', 52: 'الطور', 53: 'النجم', 54: 'القمر', 55: 'الرحمن', 56: 'الواقعة', 57: 'الحديد', 58: 'المجادلة', 59: 'الحشر', 60: 'الممتحنة',
  61: 'الصف', 62: 'الجمعة', 63: 'المنافقون', 64: 'التغابن', 65: 'الطلاق', 66: 'التحريم', 67: 'الملك', 68: 'القلم', 69: 'الحاقة', 70: 'المعارج',
  71: 'نوح', 72: 'الجن', 73: 'المزمل', 74: 'المدثر', 75: 'القيامة', 76: 'الإنسان', 77: 'المرسلات', 78: 'النبأ', 79: 'النازعات', 80: 'عبس',
  81: 'التكوير', 82: 'الانفطار', 83: 'المطففين', 84: 'الانشقاق', 85: 'البروج', 86: 'الطارق', 87: 'الأعلى', 88: 'الغاشية', 89: 'الفجر', 90: 'البلد',
  91: 'الشمس', 92: 'الليل', 93: 'الضحى', 94: 'الشرح', 95: 'التين', 96: 'العلق', 97: 'القدر', 98: 'البينة', 99: 'الزلزلة', 100: 'العاديات',
  101: 'القارعة', 102: 'التكاثر', 103: 'العصر', 104: 'الهمزة', 105: 'الفيل', 106: 'قريش', 107: 'الماعون', 108: 'الكوثر', 109: 'الكافرون', 110: 'النصر',
  111: 'المسد', 112: 'الإخلاص', 113: 'الفلق', 114: 'الناس',
};

// وقت الدوادمي دائماً بتوقيت Asia/Riyadh، لا بتوقيت جهاز الزائر
function riyadhParts(offsetDays = 0) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const v: Record<string, string> = {};
  parts.forEach((x) => { v[x.type] = x.value; });
  const d = new Date(Date.UTC(Number(v.year), Number(v.month) - 1, Number(v.day) + offsetDays));
  const ds = String(d.getUTCDate()).padStart(2, '0') + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + d.getUTCFullYear();
  return { ds, min: Number(v.hour) * 60 + Number(v.minute), sec: Number(v.hour) * 3600 + Number(v.minute) * 60 + Number(v.second) };
}
const aladhanUrl = (ds: string) => 'https://api.aladhan.com/v1/timings/' + ds + '?latitude=24.51&longitude=44.39&method=4';

// ================= Storage =================
const STORAGE_KEY = 'azkari_state_v1';
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}
function saveState(patch: any) {
  try {
    const cur = loadState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...cur, ...patch }));
  } catch {}
}

// ================= Types =================
type Ayah = { numberInSurah: number; text: string };

function PageHero({ icon, title, sub }: { icon: string; title: string; sub?: string }) {
  return (
    <div className="hero">
      <img src={`/img/${icon}.webp?v=3`} alt="" width="72" height="72" />
      <div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
    </div>
  );
}

// ================= SurahPage =================
function SurahPage({ id, onBack, initialPage }: { id: number; onBack: () => void; initialPage?: number }) {
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const surahData: any = quran.getSurah(id);
    const list = surahData?.ayahs ?? surahData?.verses ?? [];
    setAyahs(list.map((a: any, i: number) => ({
      numberInSurah: i + 1,
      text: typeof a === 'string' ? a : (a.text ?? ''),
    })));
    setLoading(false);
  }, [id]);

  if (loading) return <div className="surah-page"><button onClick={onBack}>← قائمة السور</button><p>جارٍ تحميل السورة...</p></div>;
  if (!ayahs.length) return <div className="surah-page"><button onClick={onBack}>← قائمة السور</button><p>السورة غير متوفرة.</p></div>;

  return (
    <div className="surah-page">
      <button onClick={onBack}>← قائمة السور</button>
      <div className="surah-header">
        <h2>{SURAH_NAMES[id] ?? `سورة ${id}`}</h2>
        <span>{ayahs.length} آية</span>
      </div>
      <QuranAudio surahId={id} surahName={surahText(id)} />
          <MushafPages id={id} initialPage={initialPage} />
      <AyahsView id={id} ayahs={ayahs} />
          
    </div>
  );
}


// شريط تنقل سفلي فاخر للجوال — أيقونات SVG ذهبية مرسومة، بلا إيموجي
const navIcon = (kind: string) => {
  const common = { width: 26, height: 26, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (kind === 'adhkar') return (<svg {...common}><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5Z" fill="currentColor" stroke="none" opacity=".9"/><path d="M17.5 3.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6Z" fill="currentColor" stroke="none"/></svg>);
  if (kind === 'duas') return (<svg {...common}><path d="M7 20c-1.8-2.6-2.4-5.6-1.6-8.6.3-1.2 1.9-1.4 2.5-.3L9.6 14V6.2c0-1.2 1.8-1.4 2.1-.2L13 10.6l1.3-4.6c.3-1.2 2.1-1 2.1.2V14l1.7-2.9c.6-1.1 2.2-.9 2.5.3.8 3 .2 6-1.6 8.6"/><path d="M7 20h10"/></svg>);
  if (kind === 'hadith') return (<svg {...common}><path d="M6 4.5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6Z" fill="currentColor" stroke="none" opacity=".18"/><path d="M6 4.5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6"/><path d="M6 4.5v15"/><path d="M9.5 9h6M9.5 12.5h6M9.5 16h4"/><circle cx="6" cy="4.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="6" cy="19.5" r="1.6" fill="currentColor" stroke="none"/></svg>);
  if (kind === 'tasbeeh') return (<svg {...common}>{Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return <circle key={i} cx={12+7.6*Math.sin(a)} cy={10.6-7.6*Math.cos(a)} r="1.55" fill="currentColor" stroke="none" opacity={i%3?0.75:1}/>;})}<path d="M12 18.2v1.6M10.6 21.4 12 19.8l1.4 1.6"/></svg>);
  if (kind === 'quran') return (<svg {...common}><path d="M12 5.5C10 3.9 7 3.4 4 4v14c3-.6 6-.1 8 1.5 2-1.6 5-2.1 8-1.5V4c-3-.6-6-.1-8 1.5Z"/><path d="M12 5.5v14"/><path d="M12 9.2l1.5 1.8L12 12.8 10.5 11Z" fill="currentColor" stroke="none"/></svg>);
  return (<svg {...common}><path d="M12 3.2c.9 1.8 4.4 3.4 4.4 6.3H7.6C7.6 6.6 11.1 5 12 3.2Z"/><path d="M5 20v-7.5M19 20v-7.5M3.6 20h16.8"/><path d="M9.8 20v-3.4a2.2 2.2 0 0 1 4.4 0V20"/><path d="M5 8.6V6.4M19 8.6V6.4M4 6.4h2M18 6.4h2"/></svg>);
};

type TabKey = 'adhkar' | 'duas' | 'hadith' | 'tasbeeh' | 'quran' | 'prayer';
function BottomNav({ tab, setTab }: { tab: TabKey; setTab: (t: TabKey) => void }) {
  const items: { key: TabKey; label: string }[] = [
    { key: 'adhkar', label: 'أذكار' }, { key: 'duas', label: 'أدعية' }, { key: 'hadith', label: 'أحاديث' },
    { key: 'tasbeeh', label: 'سبحة' }, { key: 'quran', label: 'مصحف' }, { key: 'prayer', label: 'صلاة' },
  ];
  return (
    <nav className="bottom-nav" aria-label="التنقل الرئيسي">
      {items.map((it) => (
        <button key={it.key} type="button" className={tab === it.key ? 'bn-item active' : 'bn-item'}
          aria-current={tab === it.key ? 'page' : undefined} onClick={() => { setTab(it.key); window.scrollTo({ top: 0 }); }}>
          <span className="bn-medal">{navIcon(it.key)}</span>
          <span className="bn-label">{it.label}</span>
          <span className="bn-dot" />
        </button>
      ))}
    </nav>
  );
}

// ================= App =================
export default function App() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('azkari_user_theme', next); } catch { /* التخزين غير متاح */ }
    document.getElementById('theme-color')?.setAttribute('content', next === 'dark' ? '#02120f' : '#fbf7ec');
  }

  const [tab, setTab] = useState<'adhkar' | 'duas' | 'hadith' | 'tasbeeh' | 'quran' | 'prayer'>(() => { const q = new URLSearchParams(location.search).get('tab'); return q === 'duas' || q === 'hadith' || q === 'tasbeeh' || q === 'quran' || q === 'prayer' ? q : 'adhkar'; });
  const [duaSearch, setDuaSearch] = useState('');
  const [fontScale, setFontScale] = useState(() => { try { const v = Number(localStorage.getItem('azkari_user_font')); return v >= 1 && v <= 1.4 ? v : 1; } catch { return 1; } });
  function cycleFont() { const next = fontScale >= 1.3 ? 1 : Math.round((fontScale + 0.15) * 100) / 100; setFontScale(next); try { localStorage.setItem('azkari_user_font', String(next)); } catch {} }
  const [dhikrType, setDhikrType] = useState<'morning' | 'evening' | 'sleep' | 'prayer'>(() => { const q = new URLSearchParams(location.search).get('dhikr'); return q === 'evening' || q === 'sleep' || q === 'prayer' ? q : 'morning'; });
  const [counts, setCounts] = useState<Record<string, number>>(() => loadState().counts ?? {});
  const [tasbeeh, setTasbeeh] = useState(() => loadState().tasbeeh ?? 0);
  const [tasbeehTarget, setTasbeehTarget] = useState(33);
    const [selectedSurahId, setSelectedSurahId] = useState<number | null>(null);
  const [wirdPage, setWirdPage] = useState<number | undefined>(undefined);
  const [banner, setBanner] = useState('');
  const [playingId, setPlayingId] = useState('');
  const [loadingId, setLoadingId] = useState('');
  const dhikrAudioRef = useRef<HTMLAudioElement | null>(null);

  // تشغيل صوت الذكر — مشغّل واحد: تشغيل ذكر يوقف غيره، والضغط ثانية يوقف
  function toggleDhikrAudio(id: string) {
    const url = DHIKR_AUDIO[id];
    if (!url) return;
    const cur = dhikrAudioRef.current;
    if (playingId === id && cur) { cur.pause(); setPlayingId(''); return; }
    cur?.pause();
    const audio = new Audio(url);
    dhikrAudioRef.current = audio;
    setLoadingId(id);
    audio.onplaying = () => { setLoadingId(''); setPlayingId(id); };
    audio.onended = () => setPlayingId('');
    audio.onerror = () => { setLoadingId(''); setPlayingId(''); setBanner('تعذر تشغيل الصوت — تأكد من الاتصال وحاول ثانية.'); };
    audio.play().catch(() => { setLoadingId(''); setBanner('تعذر تشغيل الصوت — تأكد من الاتصال وحاول ثانية.'); });
  }
  const [search, setSearch] = useState('');
  const [alarmEnabled, setAlarmEnabled] = useState(() => loadState().alarmEnabled ?? false);
  const [nowMin, setNowMin] = useState(() => riyadhParts().min);
  const [nowSec, setNowSec] = useState(() => riyadhParts().sec);
  const [todayDs, setTodayDs] = useState(() => riyadhParts().ds);
  const [adhkarReminders, setAdhkarReminders] = useState(() => loadState().adhkarReminders ?? false);

  // SW register داخل useEffect
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const t = setInterval(() => { const p = riyadhParts(); setNowMin(p.min); setNowSec(p.sec); setTodayDs((d) => (d === p.ds ? d : p.ds)); }, 1000);
    return () => clearInterval(t);
  }, []);

  // حفظ الحالة
  useEffect(() => { saveState({ counts, tasbeeh, alarmEnabled, adhkarReminders }); }, [counts, tasbeeh, alarmEnabled, adhkarReminders]);

  // مواقيت الدوادمي — من Aladhan (أم القرى) مع قيم احتياطية عند انقطاع الاتصال
  const [live, setLive] = useState<Record<string, string> | null>(null);
  const [tomorrowFajr, setTomorrowFajr] = useState('');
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

  const prayerTimes = useMemo(() => {
    const fallback = [
      { name: 'الفجر', time: '05:09' }, { name: 'الشروق', time: '06:32' }, { name: 'الظهر', time: '11:53' },
      { name: 'العصر', time: '14:54' }, { name: 'المغرب', time: '17:14' }, { name: 'العشاء', time: '18:44' },
    ];
    const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    return fallback.map((p) => {
      const time = live?.[p.name]?.slice(0, 5) ?? p.time;
      return { name: p.name, time, min: toMin(time) };
    });
  }, [live]);

  const nextPrayer = useMemo(() => {
    const upcoming = prayerTimes.find((p) => p.min > nowMin);
    if (upcoming) return upcoming;
    return tomorrowFajr ? { name: 'الفجر', time: tomorrowFajr, min: prayerTimes[0].min } : prayerTimes[0];
  }, [prayerTimes, nowMin, tomorrowFajr]);

  // العد التنازلي للصلاة القادمة — بعد العشاء يُحسب لفجر الغد
  const countdown = useMemo(() => {
    const upcoming = prayerTimes.find((p) => p.min > nowMin);
    const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const targetMin = upcoming ? upcoming.min : (tomorrowFajr ? toMin(tomorrowFajr) : prayerTimes[0].min) + 1440;
    const left = Math.max(0, targetMin * 60 - nowSec);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
  }, [prayerTimes, nowMin, nowSec, tomorrowFajr]);

  // تذكيرات الأذكار: صباحاً بعد الفجر بـ30 دقيقة، ومساءً بعد العصر بـ30 دقيقة (من مواقيت اليوم المجلوبة)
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
  }, [adhkarReminders, prayerTimes, todayDs]);

  function loadAyahs(surahNumber: number) {
    setSelectedSurahId(surahNumber);
    window.scrollTo({ top: 0 });
  }

  // أذان مكة — ملف MP3 في public/adhan.mp3
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastAlertRef = useRef('');

  // اختفاء الشريط العلوي تلقائيًا
  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(''), 6000);
    return () => clearTimeout(t);
  }, [banner]);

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

  // تنبيه الأذان: مرة واحدة لكل صلاة في اليوم (بدون الشروق)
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
  }, [nowMin, alarmEnabled, prayerTimes]);

  // حديث اليوم: يتغير كل يوم بالتناوب على القائمة
  const dayIndex = Math.floor(Date.now() / 86400000);
  const todayHadith = HADITHS[dayIndex % HADITHS.length];

  function copyText(t: string) {
    navigator.clipboard?.writeText(t).then(() => setBanner('تم النسخ')).catch(() => setBanner('تعذر النسخ'));
  }

  async function shareItem(title: string, body: string) {
    const text = `${body}\n\nمن موقع أذكاري: https://azkari-site-murex.vercel.app/`;
    if (navigator.share) {
      try { await navigator.share({ title, text }); } catch { /* ألغى المستخدم المشاركة */ }
    } else {
      navigator.clipboard?.writeText(text).then(() => setBanner('تم نسخ النص للمشاركة')).catch(() => setBanner('تعذر النسخ'));
    }
  }

  const adhkar = { morning: MORNING_ADHKAR, evening: EVENING_ADHKAR, sleep: SLEEP_ADHKAR, prayer: PRAYER_ADHKAR }[dhikrType];
  const finished = adhkar.filter((d) => (counts[d.id] ?? 0) >= d.count).length;

  const filteredSurahs = useMemo(() => {
    const q = search.trim();
    const list = Array.from({ length: 114 }, (_, i) => i + 1);
    if (!q) return list;
    return list.filter((id) => SURAH_NAMES[id]?.includes(q) || String(id) === q);
  }, [search]);

  return (
    <div className="app" dir="rtl" style={{ ["--dhikr-scale" as any]: fontScale }}>
      <header className="header"><AccountButton />
        <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع المظلم'} title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع المظلم'}>{theme === 'dark' ? '🌞' : '🌙'}</button>
        <div className="brand"><img src="/img/logo.webp" alt="" width="56" height="56" /><h1>أذكاري</h1></div>
        <p>الدوادمي — الصلاة القادمة: {nextPrayer.name} {nextPrayer.time}</p>
        <p>المتبقي على {nextPrayer.name}: <span className="countdown" dir="ltr">{countdown}</span></p>
        {banner && <div className="banner">{banner}</div>}
      </header>

      <nav className="tabs">
        <button className={tab === 'adhkar' ? 'active' : ''} onClick={() => setTab('adhkar')}><img src="/img/sabah.webp" alt="" width="34" height="34" /><span>الأذكار</span></button>
        <button className={tab === 'duas' ? 'active' : ''} onClick={() => setTab('duas')}><img src="/img/duaa.webp" alt="" width="34" height="34" /><span>الأدعية</span></button>
        <button className={tab === 'hadith' ? 'active' : ''} onClick={() => setTab('hadith')}><img src="/img/hadith.webp" alt="" width="34" height="34" /><span>الأحاديث</span></button>
        <button className={tab === 'tasbeeh' ? 'active' : ''} onClick={()=> setTab('tasbeeh')}><img src="/img/tasbeeh.webp" alt="" width="34" height="34" /><span>التسبيح</span></button>
      <button className={tab === 'quran' ? 'active' : ''} onClick={() => setTab('quran')}><img src="/img/ayat.webp" alt="" width="34" height="34" /><span>المصحف</span></button>
        <button className={tab === 'prayer' ? 'active' : ''} onClick={() => setTab('prayer')}><img src="/img/meqat.webp" alt="" width="34" height="34" /><span>الصلاة</span></button>
      </nav>

      {tab === 'adhkar' && (
        <main>
          <PageHero icon={dhikrType === 'morning' ? 'sabah' : dhikrType === 'sleep' ? 'sleep' : dhikrType === 'prayer' ? 'prayer' : 'masaa'} title={{ morning: 'أذكار الصباح', evening: 'أذكار المساء', sleep: 'أذكار النوم', prayer: 'أذكار الصلاة' }[dhikrType]} sub="حصن المسلم اليومي" />
          <div className="alarm-box" style={{ margin: '0 0 12px' }}>
            <label>
              <input type="checkbox" checked={adhkarReminders} onChange={(e) => toggleAdhkarReminders(e.target.checked)} />
              تفعيل تذكيرات الأذكار
            </label>
            <p className="source">تذكير بأذكار الصباح بعد الفجر بـ30 دقيقة، وبأذكار المساء بعد العصر بـ30 دقيقة. تعمل التذكيرات والموقع مفتوح في المتصفح فقط.</p>
          </div>
          <div className="seg" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <button className={dhikrType === 'morning' ? 'active' : ''} onClick={() => setDhikrType('morning')}>🌞 أذكار الصباح</button>
            <button className={dhikrType === 'evening' ? 'active' : ''} onClick={() => setDhikrType('evening')}>🌙 أذكار المساء</button>
            <button className={dhikrType === 'sleep' ? 'active' : ''} onClick={() => setDhikrType('sleep')}>🌛 أذكار النوم</button>
            <button className={dhikrType === 'prayer' ? 'active' : ''} onClick={() => setDhikrType('prayer')}>🕌 أذكار الصلاة</button>
          </div>
          <div className="progress">
            <span>أنجزت {finished} من {adhkar.length}</span>
            <button type="button" className="font-btn" onClick={cycleFont} aria-label="تكبير خط الأذكار">حجم الخط أ{fontScale >= 1.3 ? '' : '+'}</button>
            <button style={{ ...beadBtn(false), width: 68, height: 68, fontSize: 16 }} onClick={() => setCounts((c) => { const n = { ...c }; adhkar.forEach((d) => delete n[d.id]); return n; })}>إعادة الكل</button>
          </div>
          {adhkar.map((d) => {
            const done = counts[d.id] ?? 0;
            const left = Math.max(0, d.count - done);
            return (
              <div key={d.id} className={left === 0 ? 'dhikr-card done' : 'dhikr-card'}>
                <div className="dhikr-head"><h3>{d.title}</h3>{left === 0 && <span className="done-badge">✓ اكتمل</span>}</div>
                <p>{d.surah ? surahText(d.surah) : d.text}</p>
                {d.src && <small className="src">{d.src}</small>}
                <div className="dhikr-progress" aria-hidden="true"><div style={{ width: `${Math.min(100, (done / d.count) * 100)}%` }} /></div>
                <div className="dhikr-row" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, marginTop: 14 }}>
                  <span style={{ fontSize: 14, opacity: 0.9 }}>المتبقي: {left} / {d.count}</span>
                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    <button
                      style={beadBtn(true)}
                      onClick={() => setCounts((c) => ({ ...c, [d.id]: Math.min(d.count, (c[d.id] ?? 0) + 1) }))}
                    >
                      سبّح
                    </button>
                                        <button
                      style={beadBtn(false)}
                      onClick={() => setCounts((c) => ({ ...c, [d.id]: 0 }))}
                    >
                      إعادة
                    </button>
                    {DHIKR_AUDIO[d.id] && (
                      <button
                        style={{ ...beadBtn(true), fontSize: 20 }}
                        aria-label={playingId === d.id ? 'إيقاف الصوت' : 'استمع للذكر'}
                        onClick={() => toggleDhikrAudio(d.id)}
                      >
                        {loadingId === d.id ? '…' : playingId === d.id ? '⏸' : '▶'}
                      </button>
                    )}
                    <button
                      style={{ minHeight: 44, padding: "10px 20px", borderRadius: "999px", background: "#14532D", color: "white", border: "2px solid #C9A227", fontSize: 15, fontWeight: "bold", cursor: "pointer" }}
                      onClick={() => shareItem(d.title, `${d.title}\n${d.surah ? surahText(d.surah) : d.text}${d.count > 1 ? `\nيُقال ${d.count} مرات` : ''}${d.src ? `\n— ${d.src}` : ''}`)}
                    >
                      📤 مشاركة
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </main>
      )}

      {tab === 'adhkar' && <p className="source" style={{ textAlign: 'center' }}>🔊 صوت الأذكار: تسجيلات حصن المسلم من hisnmuslim.com، والسور بتلاوة مشاري العفاسي.</p>}
      {tab === 'tasbeeh' && (
<Tasbeeh/>
)}

{tab === 'quran' && (
        <main>
          {!selectedSurahId && <PageHero icon="ayat" title="المصحف" sub="وردك اليومي و114 سورة" />}
          <p className="quran-stats">
            الآيات الحقيقية المضمّنة: {QURAN_STATS.total} آية من {QURAN_STATS.totalAyahs}
            {' - '}
            السور الكاملة: {QURAN_STATS.complete} من {QURAN_STATS.totalSurahs}
          </p>
          {QURAN_STATS.verified && <p className="verified">✅ القرآن كامل وموثّق</p>}
          {selectedSurahId ? (
            <SurahPage id={selectedSurahId} initialPage={wirdPage} onBack={() => { setSelectedSurahId(null); setWirdPage(undefined); }} />
          ) : (
            <>
              <Wird onRead={(page) => { const id = SURAH_START_PAGES.reduce((acc, p, i) => (p <= page ? i + 1 : acc), 1); setWirdPage(page); loadAyahs(id); }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث باسم السورة أو رقمها..."
                className="search"
              />
              <div className="surah-list">
                {filteredSurahs.map((id) => (
                  <button key={id} className="surah-item" onClick={() => loadAyahs(id)}>
                    <span>{id}</span>
                    <span>{SURAH_NAMES[id]}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </main>
      )}

      {tab === 'duas' && (
        <main>
          <PageHero icon="duaa" title="الأدعية" sub="من القرآن والسنة" />
          <div style={{padding:"0 16px 12px"}}><input value={duaSearch} onChange={(e)=>setDuaSearch(e.target.value)} placeholder="🔍 ابحث في الأدعية..." style={{width:"100%",padding:"12px",borderRadius:"14px",border:"1px solid #C9A227",fontSize:"16px",textAlign:"right",background:"var(--card)",color:"var(--ink)"}} /></div>
          {DUAS.filter((d)=>(d.title+d.text).includes(duaSearch)).map((d) => (
            <div key={d.id} className="dhikr-card">
              <h3>{d.title}</h3>
              <p>{d.text}</p>
              {d.src && <small className="src">{d.src}</small>}
              <div className="dhikr-row"><button onClick={() => copyText(d.text)}>نسخ</button><button onClick={() => shareItem(d.title, `${d.title}\n${d.text}${d.src ? `\n— ${d.src}` : ''}`)}>📤 مشاركة</button></div>
            </div>
          ))}
        </main>
      )}

      {tab === 'hadith' && (
        <main>
          <PageHero icon="hadith" title="الأحاديث" sub="من الأربعين النووية وغيرها" />
          {[{ h: todayHadith, today: true }, ...HADITHS.filter((x) => x.id !== todayHadith.id).map((h) => ({ h, today: false }))].map(({ h, today }) => (
            <div key={h.id} className={today ? 'dhikr-card today' : 'dhikr-card'}>
              {today && <h3>حديث اليوم</h3>}
              <p>{h.text}</p>
              <small className="src">{h.narrator} — {h.src}</small>
              <div className="dhikr-row"><button onClick={() => copyText(`${h.text}\n— ${h.narrator}، ${h.src}`)}>نسخ</button><button onClick={() => shareItem('حديث', `${h.text}\n— ${h.narrator}، ${h.src}`)}>📤 مشاركة</button></div>
            </div>
          ))}
        </main>
      )}

      {tab === 'prayer' && (
        <main>
      
      <PrayerTimes />
      <PageHero icon="meqat" title="مواقيت الصلاة" sub="الدوادمي" />
          {prayerTimes.map((p) => (
            <div key={p.name} className={p.name === nextPrayer.name ? 'prayer-row next' : 'prayer-row'}>
              <span>{p.name}</span>
              <span>{p.time}</span>
            </div>
          ))}
          <div className="alarm-box">
            <label>
              <input type="checkbox" checked={alarmEnabled} onChange={(e) => toggleAlarm(e.target.checked)} />
              تفعيل تنبيه الأذان
            </label>
            <button onClick={() => playMakkahAdhan()}>تشغيل أذان مكة للتجربة</button>
            <button className="ghost" onClick={stopAdhan}>إيقاف الصوت</button>
            <p className="source">يعمل التنبيه والتطبيق مفتوح فقط؛ المتصفحات لا تسمح للمواقع بتشغيل الصوت وهي مغلقة.</p>
          </div>
          <p className="source">{live ? 'المصدر: Aladhan — تقويم أم القرى، الدوادمي.' : 'أوقات تقريبية — تعذّر الاتصال بالمصدر.'}</p>
        </main>
      )}

      <BottomNav tab={tab} setTab={setTab} />
      <footer>أذكاري — الدوادمي</footer>
    </div>
  );
}
