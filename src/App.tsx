import { useEffect, useMemo, useRef, useState } from 'react';
import { createQuran } from '@calgiellc/quran';
import { MushafPages } from './MushafPages';
import { MORNING_ADHKAR, EVENING_ADHKAR, SLEEP_ADHKAR, DUAS, HADITHS } from './data';

// ================= Quran — مصدر واحد =================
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

const ALADHAN_URL = 'https://api.aladhan.com/v1/timingsByCoordinates?latitude=24.4977&longitude=44.3979&method=4';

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

// ================= SurahPage =================
function SurahPage({ id, onBack }: { id: number; onBack: () => void }) {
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
      <MushafPages id={id} />
      {id !== 1 && id !== 9 && <p className="basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>}
      <div className="ayahs">
        {ayahs.map((a) => (
          <span key={a.numberInSurah} className="ayah">
            {a.text} <span className="ayah-num">﴿{a.numberInSurah}﴾</span>{' '}
          </span>
        ))}
      </div>
    </div>
  );
}

// ================= App =================
export default function App() {
  const [tab, setTab] = useState<'adhkar' | 'duas' | 'hadith' | 'tasbeeh' | 'quran' | 'prayer'>('adhkar');
  const [dhikrType, setDhikrType] = useState<'morning' | 'evening' | 'sleep'>('morning');
  const [counts, setCounts] = useState<Record<string, number>>(() => loadState().counts ?? {});
  const [tasbeeh, setTasbeeh] = useState(() => loadState().tasbeeh ?? 0);
  const [tasbeehTarget, setTasbeehTarget] = useState(33);
  const [selectedSurahId, setSelectedSurahId] = useState<number | null>(null);
  const [banner, setBanner] = useState('');
  const [search, setSearch] = useState('');
  const [alarmEnabled, setAlarmEnabled] = useState(() => loadState().alarmEnabled ?? false);
  const [nowMin, setNowMin] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  // SW register داخل useEffect
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const t = setInterval(() => {
      const d = new Date();
      setNowMin(d.getHours() * 60 + d.getMinutes());
    }, 30000);
    return () => clearInterval(t);
  }, []);

  // حفظ الحالة
  useEffect(() => { saveState({ counts, tasbeeh, alarmEnabled }); }, [counts, tasbeeh, alarmEnabled]);

  // مواقيت الدوادمي — من Aladhan (أم القرى) مع قيم احتياطية عند انقطاع الاتصال
  const [live, setLive] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    fetch(ALADHAN_URL)
      .then((r) => r.json())
      .then((j) => {
        const t = j?.data?.timings;
        if (t) setLive({ 'الفجر': t.Fajr, 'الشروق': t.Sunrise, 'الظهر': t.Dhuhr, 'العصر': t.Asr, 'المغرب': t.Maghrib, 'العشاء': t.Isha });
      })
      .catch(() => {});
  }, []);

  const prayerTimes = useMemo(() => {
    const fallback = [
      { name: 'الفجر', time: '05:12' }, { name: 'الشروق', time: '06:35' }, { name: 'الظهر', time: '12:05' },
      { name: 'العصر', time: '15:20' }, { name: 'المغرب', time: '17:35' }, { name: 'العشاء', time: '19:05' },
    ];
    const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    return fallback.map((p) => {
      const time = live?.[p.name]?.slice(0, 5) ?? p.time;
      return { name: p.name, time, min: toMin(time) };
    });
  }, [live]);

  const nextPrayer = useMemo(() => {
    const upcoming = prayerTimes.find((p) => p.min > nowMin);
    return upcoming ?? prayerTimes[0];
  }, [prayerTimes, nowMin]);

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

  const adhkar = { morning: MORNING_ADHKAR, evening: EVENING_ADHKAR, sleep: SLEEP_ADHKAR }[dhikrType];
  const finished = adhkar.filter((d) => (counts[d.id] ?? 0) >= d.count).length;

  const filteredSurahs = useMemo(() => {
    const q = search.trim();
    const list = Array.from({ length: 114 }, (_, i) => i + 1);
    if (!q) return list;
    return list.filter((id) => SURAH_NAMES[id]?.includes(q) || String(id) === q);
  }, [search]);

  return (
    <div className="app" dir="rtl">
      <header className="header">
        <div className="brand"><img src="/img/logo.webp" alt="" width="56" height="56" /><h1>أذكاري</h1></div>
        <p>الدوادمي — الصلاة القادمة: {nextPrayer.name} {nextPrayer.time}</p>
        {banner && <div className="banner">{banner}</div>}
      </header>

      <nav className="tabs">
        <button className={tab === 'adhkar' ? 'active' : ''} onClick={() => setTab('adhkar')}><img src="/img/sabah.webp" alt="" width="34" height="34" /><span>الأذكار</span></button>
        <button className={tab === 'duas' ? 'active' : ''} onClick={() => setTab('duas')}><img src="/img/duaa.webp" alt="" width="34" height="34" /><span>الأدعية</span></button>
        <button className={tab === 'hadith' ? 'active' : ''} onClick={() => setTab('hadith')}><img src="/img/hadith.webp" alt="" width="34" height="34" /><span>الأحاديث</span></button>
        <button className={tab === 'tasbeeh' ? 'active' : ''} onClick={() => setTab('tasbeeh')}><img src="/img/tasbeeh.webp" alt="" width="34" height="34" /><span>السبحة</span></button>
        <button className={tab === 'quran' ? 'active' : ''} onClick={() => setTab('quran')}><img src="/img/ayat.webp" alt="" width="34" height="34" /><span>القرآن</span></button>
        <button className={tab === 'prayer' ? 'active' : ''} onClick={() => setTab('prayer')}><img src="/img/masaa.webp" alt="" width="34" height="34" /><span>الصلاة</span></button>
      </nav>

      {tab === 'adhkar' && (
        <main>
          <div className="seg">
            <button className={dhikrType === 'morning' ? 'active' : ''} onClick={() => setDhikrType('morning')}>أذكار الصباح</button>
            <button className={dhikrType === 'evening' ? 'active' : ''} onClick={() => setDhikrType('evening')}>أذكار المساء</button>
            <button className={dhikrType === 'sleep' ? 'active' : ''} onClick={() => setDhikrType('sleep')}>أذكار النوم</button>
          </div>
          <div className="progress">
            <span>أنجزت {finished} من {adhkar.length}</span>
            <button onClick={() => setCounts((c) => { const n = { ...c }; adhkar.forEach((d) => delete n[d.id]); return n; })}>إعادة الكل</button>
          </div>
          {adhkar.map((d) => {
            const done = counts[d.id] ?? 0;
            const left = Math.max(0, d.count - done);
            return (
              <div key={d.id} className={left === 0 ? 'dhikr-card done' : 'dhikr-card'}>
                <h3>{d.title}</h3>
                <p>{d.surah ? surahText(d.surah) : d.text}</p>
                {d.src && <small className="src">{d.src}</small>}
                <div className="dhikr-row">
                  <span>المتبقي: {left} / {d.count}</span>
                  <button onClick={() => setCounts((c) => ({ ...c, [d.id]: Math.min(d.count, (c[d.id] ?? 0) + 1) }))}>سبّح</button>
                  <button onClick={() => setCounts((c) => ({ ...c, [d.id]: 0 }))}>إعادة</button>
                </div>
              </div>
            );
          })}
        </main>
      )}

      {tab === 'tasbeeh' && (
        <main className="tasbeeh">
          <h2>السبحة الإلكترونية</h2>
          <div className="tasbeeh-count">{tasbeeh}</div>
          <p>الهدف: {tasbeehTarget}</p>
          <div className="tasbeeh-actions">
            <button onClick={() => setTasbeeh((v) => v + 1)}>سبّح</button>
            <button onClick={() => setTasbeeh(0)}>تصفير</button>
          </div>
          <div className="targets">
            {[33, 100, 500, 1000].map((t) => (
              <button key={t} className={tasbeehTarget === t ? 'active' : ''} onClick={() => setTasbeehTarget(t)}>{t}</button>
            ))}
          </div>
        </main>
      )}

      {tab === 'quran' && (
        <main>
          <p className="quran-stats">
            الآيات الحقيقية المضمّنة: {QURAN_STATS.total} آية من {QURAN_STATS.totalAyahs}
            {' - '}
            السور الكاملة: {QURAN_STATS.complete} من {QURAN_STATS.totalSurahs}
          </p>
          {QURAN_STATS.verified && <p className="verified">✅ القرآن كامل وموثّق</p>}
          {selectedSurahId ? (
            <SurahPage id={selectedSurahId} onBack={() => setSelectedSurahId(null)} />
          ) : (
            <>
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
          {DUAS.map((d) => (
            <div key={d.id} className="dhikr-card">
              <h3>{d.title}</h3>
              <p>{d.text}</p>
              {d.src && <small className="src">{d.src}</small>}
              <div className="dhikr-row"><button onClick={() => copyText(d.text)}>نسخ</button></div>
            </div>
          ))}
        </main>
      )}

      {tab === 'hadith' && (
        <main>
          {[{ h: todayHadith, today: true }, ...HADITHS.filter((x) => x.id !== todayHadith.id).map((h) => ({ h, today: false }))].map(({ h, today }) => (
            <div key={h.id} className={today ? 'dhikr-card today' : 'dhikr-card'}>
              {today && <h3>حديث اليوم</h3>}
              <p>{h.text}</p>
              <small className="src">{h.narrator} — {h.src}</small>
              <div className="dhikr-row"><button onClick={() => copyText(`${h.text}\n— ${h.narrator}، ${h.src}`)}>نسخ</button></div>
            </div>
          ))}
        </main>
      )}

      {tab === 'prayer' && (
        <main>
          <h2>مواقيت الصلاة — الدوادمي</h2>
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

      <footer className="site-footer">
        <p>أذكاري — الدوادمي</p>
        <nav aria-label="روابط معلومات الموقع">
          <a href="/about.html">من نحن</a><span aria-hidden="true"> · </span>
          <a href="/privacy.html">سياسة الخصوصية</a><span aria-hidden="true"> · </span>
          <a href="/terms.html">الشروط والأحكام</a><span aria-hidden="true"> · </span>
          <a href="/contact.html">اتصل بنا</a>
        </nav>
      </footer>
    </div>
  );
}
