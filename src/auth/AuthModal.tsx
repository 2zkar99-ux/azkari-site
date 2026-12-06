import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { authConfigured, supabase } from './supabase';
import { signOutClean } from './sync';

export const OPEN_EVENT = 'azkari:auth-open';

type Mode = 'login' | 'signup';
type Msg = { type: 'ok' | 'err'; text: string } | null;

function arabicError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'البريد أو كلمة المرور غير صحيحة.';
  if (m.includes('email not confirmed')) return 'لم يتم تأكيد بريدك بعد. افتح رسالة التأكيد التي وصلتك.';
  if (m.includes('already registered')) return 'هذا البريد مسجّل مسبقاً، جرّب تسجيل الدخول.';
  if (m.includes('password') && m.includes('at least')) return 'كلمة المرور يجب ألا تقل عن 6 أحرف.';
  if (m.includes('rate limit') || m.includes('too many')) return 'محاولات كثيرة، انتظر قليلاً ثم أعد المحاولة.';
  if (m.includes('invalid email') || m.includes('unable to validate email')) return 'صيغة البريد الإلكتروني غير صحيحة.';
  if (m.includes('failed to fetch') || m.includes('network')) return 'تعذّر الاتصال بالخادم، تأكد من الإنترنت.';
  return 'تعذّر إتمام العملية، حاول مرة أخرى.';
}

export function AuthModal() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('login');
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOpen = () => { setMsg(null); setOpen(true); };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    emailRef.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [open, session]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase || busy) return;
    setBusy(true);
    setMsg(null);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setPassword('');
        setOpen(false);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          setMsg({ type: 'err', text: 'هذا البريد مسجّل مسبقاً، جرّب تسجيل الدخول.' });
        } else if (!data.session) {
          setMsg({ type: 'ok', text: 'أرسلنا رسالة تأكيد إلى بريدك. افتحها ثم عد وسجّل الدخول.' });
        } else {
          setPassword('');
          setOpen(false);
        }
      }
    } catch (err) {
      setMsg({ type: 'err', text: arabicError(err instanceof Error ? err.message : String(err)) });
    } finally {
      setBusy(false);
    }
  }

  async function magicLink() {
    if (!supabase || busy) return;
    if (!email.trim()) { setMsg({ type: 'err', text: 'اكتب بريدك الإلكتروني أولاً.' }); return; }
    setBusy(true);
    setMsg(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    setBusy(false);
    setMsg(error
      ? { type: 'err', text: arabicError(error.message) }
      : { type: 'ok', text: 'أرسلنا رابط الدخول إلى بريدك. افتحه من هذا الجهاز.' });
  }

  async function signOut() {
    setBusy(true);
    await signOutClean();
  }

  if (!open) return null;

  return (
    <div className="auth-overlay" role="dialog" aria-modal="true" aria-label="تسجيل الدخول" onClick={() => setOpen(false)}>
      <div className="auth-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="auth-close" onClick={() => setOpen(false)} aria-label="إغلاق">✕</button>

        {!authConfigured ? (
          <>
            <h2>تسجيل الدخول</h2>
            <p className="auth-msg err">لم يُضبط مفتاح Supabase بعد. أضف VITE_SUPABASE_ANON_KEY في إعدادات النشر ثم أعد النشر.</p>
          </>
        ) : session ? (
          <>
            <h2>أهلاً بك</h2>
            <p className="auth-user">أنت مسجّل الدخول بالبريد:</p>
            <p className="auth-email" dir="ltr">{session.user.email}</p>
            <p className="auth-note">تقدّم السبحة والأذكار يُحفظ تلقائياً في حسابك، ويُحمَّل على أي جهاز تدخل منه. عند الخروج يُمسح من هذا الجهاز فقط.</p>
            <button type="button" className="auth-primary" onClick={signOut} disabled={busy}>تسجيل الخروج</button>
          </>
        ) : (
          <>
            <h2>{mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب'}</h2>
            <div className="auth-tabs">
              <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setMsg(null); }}>لدي حساب</button>
              <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setMsg(null); }}>حساب جديد</button>
            </div>
            <form onSubmit={submit}>
              <label htmlFor="auth-email">البريد الإلكتروني</label>
              <input id="auth-email" ref={emailRef} type="email" dir="ltr" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              <label htmlFor="auth-password">كلمة المرور</label>
              <input id="auth-password" type="password" dir="ltr" minLength={6} required value={password}
                     autoComplete={mode === 'login' ? 'current-password' : 'new-password'} onChange={(e) => setPassword(e.target.value)} />
              <button type="submit" className="auth-primary" disabled={busy}>
                {busy ? 'جارٍ التنفيذ…' : mode === 'login' ? 'متابعة' : 'إنشاء الحساب'}
              </button>
            </form>
            <button type="button" className="auth-link" onClick={magicLink} disabled={busy}>أرسل لي رابط دخول إلى بريدي</button>
            {msg && <p className={`auth-msg ${msg.type}`} role="status">{msg.text}</p>}
          </>
        )}
      </div>
    </div>
  );
}
