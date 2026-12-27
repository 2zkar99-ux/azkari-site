import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import './wird.css';
import { WIRD_TOTAL as TOTAL, parseWird, shiftDate, wirdStreak, type WirdState } from './lib/logic';

// الورد اليومي الشخصي: تقدم عبر 604 صفحات، سلسلة أيام، وأسبوع — بدون حساب
const KEY = 'azkari_user_wird';

function riyadhNow() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', weekday: 'short' }).formatToParts(new Date());
  const v: Record<string, string> = {};
  parts.forEach((p) => { v[p.type] = p.value; });
  return { date: `${v.year}-${v.month}-${v.day}`, sec: Number(v.hour) * 3600 + Number(v.minute) * 60 + Number(v.second), weekday: v.weekday };
}
const load = (): WirdState => parseWird(localStorage.getItem(KEY));

export function Wird({ onRead }: { onRead: (page: number) => void }) {
  const [s, setS] = useState<WirdState>(load);
  const [now, setNow] = useState(riyadhNow);
  const [startInput, setStartInput] = useState('');
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  useEffect(() => {
    if (!supabase) { setLoggedIn(false); return; }
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => { setLoggedIn(!!session); if (session) setS(load()); });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => { const t = setInterval(() => setNow(riyadhNow()), 1000); return () => clearInterval(t); }, []);
  function save(next: WirdState) { setS(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* التخزين غير متاح */ } }

  const doneToday = s.today?.date === now.date;
  const extra = s.extra?.date === now.date ? s.extra.pages : 0;
  const finished = s.page > TOTAL;
  const start = doneToday ? s.today!.start : s.page;
  const end = doneToday ? s.today!.end : Math.min(TOTAL, s.page + s.perDay + extra - 1);
  const pages = Math.max(0, end - start + 1);

  // السلسلة: أيام متتالية منتهية اليوم أو أمس
  const streak = wirdStreak(s.done, now.date);

  const remain = 86400 - now.sec;
  const countdown = [remain / 3600, (remain % 3600) / 60, remain % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':');
  const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const wdIndex = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(now.weekday);
  const week = dayNames.map((name, i) => { const date = shiftDate(now.date, i - wdIndex); return { name, date, done: s.done.includes(date), isToday: date === now.date }; });

  function toggleDone() {
    if (doneToday) { // تراجع
      save({ ...s, page: s.today!.start, today: undefined, done: s.done.filter((d) => d !== now.date), khatmas: s.today!.end >= TOTAL ? Math.max(0, s.khatmas - 1) : s.khatmas });
    } else {
      save({ ...s, page: end + 1, today: { date: now.date, start, end }, done: [...new Set([...s.done, now.date])], khatmas: end >= TOTAL ? s.khatmas + 1 : s.khatmas });
    }
  }

  if (loggedIn === false) return (
    <section className="wird"><div className="wird-card">
      <p className="wird-label">📖 ورد اليوم</p>
      <p className="wird-pages">سجّل دخولك عشان ينحفظ تقدمك وسلسلتك في حسابك وتكمل من أي جهاز</p>
      <button className="wird-main" data-auth-btn="1">دخول</button>
    </div></section>
  );
  return (
    <section className="wird">
      <div className="wird-card">
        <p className="wird-label">📖 ورد اليوم</p>
        {finished && !doneToday ? (
          <>
            <p className="wird-done">🎉 تقبل الله، أكملت الختمة{s.khatmas > 1 ? ` (${s.khatmas} ختمات)` : ''}</p>
            <button className="wird-main" onClick={() => save({ ...s, page: 1, today: undefined, extra: undefined })}>ابدأ ختمة جديدة</button>
          </>
        ) : (
          <>
            <p className="wird-pages">{pages} {pages === 1 ? 'صفحة' : pages === 2 ? 'صفحتان' : 'صفحات'}</p>
            <button className="wird-main" onClick={toggleDone}>{doneToday ? '✅ أنهيت وردي — اضغط للتراجع' : 'أنهيت وردي ✓'}</button>
            <div className="wird-row">
              <button onClick={() => onRead(start)}>📖 اقرأ الآن</button>
              <button disabled={doneToday} onClick={() => save({ ...s, extra: { date: now.date, pages: extra + 5 } })}>＋ زايد ٥ صفحات</button>
            </div>
            <p className="wird-count">⏳ يتبقى على نهاية اليوم <b dir="ltr">{countdown}</b> (توقيت مكة)</p>
            {doneToday && end >= TOTAL && <p className="wird-done">🎉 تقبل الله، أكملت الختمة اليوم</p>}
          </>
        )}
        <div className="wird-progress"><div style={{ transform: `scaleX(${Math.min(1, (Math.min(s.page, TOTAL + 1) - 1) / TOTAL)})` }} /></div>
        <p className="wird-meta">☁️ تقدمك محفوظ في حسابك · تقدم الختمة: {Math.min(s.page - 1, TOTAL)} من {TOTAL} صفحة</p>
        <div className="wird-options wird-perday">
          <span>صفحات يومياً:</span>
          {[1, 2, 5, 10, 20].map((n) => <button key={n} type="button" className={s.perDay === n ? 'active' : ''} aria-pressed={s.perDay === n} aria-label={`${n} صفحات يومياً`} onClick={() => save({ ...s, perDay: n })}>{n}</button>)}
        </div>
        <div className="wird-options wird-start">
          <span>ابدأ من صفحة:</span>
          <input aria-label="ابدأ من صفحة" inputMode="numeric" value={startInput} onChange={(e) => setStartInput(e.target.value.replace(/\D/g, ''))} placeholder={String(Math.min(s.page, TOTAL))} />
          <button onClick={() => { const p = Number(startInput); if (p >= 1 && p <= TOTAL) { save({ ...s, page: p, today: undefined }); setStartInput(''); } }}>حفظ</button>
        </div>
      </div>
      <div className="wird-stats">
        <div><b>🔥 {streak}</b><span>سلسلتك</span></div>
        <div><b>{s.done.length}</b><span>أيام أنجزتها</span></div>
        <div><b>{s.khatmas}</b><span>ختمات</span></div>
      </div>
      <div className="wird-week">
        <p>هذا الأسبوع</p>
        <div>{week.map((d) => <span key={d.date} className={d.done ? 'done' : d.isToday ? 'today' : ''}><i>{d.done ? '✓' : d.isToday ? '◷' : '—'}</i>{d.isToday ? 'اليوم' : d.name}</span>)}</div>
      </div>
    </section>
  );
}
