import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/auth-js';
import { supabase } from '../lib/supabase';
import { getSyncStatus, signOutClean, syncNow } from './sync';
import { EMAIL_COOLDOWN_SECONDS, nextCooldown } from '../lib/logic';
import { authCallbackError, cleanAuthCallbackUrl } from '../lib/authCallback';

export const OPEN_EVENT = 'azkari:auth-open';

type Mode = 'login' | 'signup';
type Msg = { type: 'ok' | 'err'; text: string } | null;

function arabicError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'البريد أو كلمة المرور غير صحيحة.';
  if (m.includes('email not confirmed')) return 'لم يتم تأكيد بريدك بعد. افتح رسالة التأكيد التي وصلتك.';
  if (m.includes('already registered')) return 'هذا البريد مسجّل مسبقاً، جرّب تسجيل الدخول.';
  if (m.includes('password') && m.includes('at least')) return 'كلمة المرور قصيرة، اجعلها 8 أحرف على الأقل.';
  if (m.includes('rate limit') || m.includes('too many')) return 'محاولات كثيرة، انتظر قليلاً ثم أعد المحاولة.';
  if (m.includes('invalid email') || m.includes('unable to validate email')) return 'صيغة البريد الإلكتروني غير صحيحة.';
  if (m.includes('provider is not enabled') || m.includes('unsupported provider')) return 'الدخول بحساب Google غير مفعّل بعد في إعدادات Supabase.';
  if (m.includes('captcha')) return 'فشل التحقق من الكابتشا. حدّث الصفحة وحاول مرة أخرى.';
  if (m.includes('failed to fetch') || m.includes('network')) return 'تعذّر الاتصال بالخادم، تأكد من الإنترنت.';
  return 'تعذّر إتمام العملية، حاول مرة أخرى.';
}

export function AuthModal() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('login');
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState(() => localStorage.getItem('azkari_remember_email') ?? '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(() => localStorage.getItem('azkari_remember') !== '0');
  const [captchaToken, setCaptchaToken] = useState('');
  const [emailCooldown, setEmailCooldown] = useState(0);
  const captchaRef = useRef<HTMLDivElement>(null);
  const turnstileKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
  const [msg, setMsg] = useState<Msg>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const [info, setInfo] = useState(() => getSyncStatus());

  useEffect(() => {
    const onOpen = () => { setMsg(null); setInfo(getSyncStatus()); setOpen(true); };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  // عند فشل الدخول بـGoogle يرجع Supabase إلى الموقع مع خطأ في الرابط
  // (#error=...&error_description=...)؛ نعرضه بدل الرجوع الصامت لصفحة الدخول
  useEffect(() => {
    const url = new URL(window.location.href);
    const err = authCallbackError(url);
    if (!err) return;
    setMsg({ type: 'err', text: arabicError(err) }); // لا نعرض نصاً خاماً من الرابط
    setOpen(true);
    // نحذف معاملات الخطأ فقط ونحفظ حالة الصفحة (?tab=...&khatma=...)
    window.history.replaceState(null, '', cleanAuthCallbackUrl(url));
  }, []);

  useEffect(() => {
    if (emailCooldown <= 0) return;
    const timer = window.setTimeout(() => setEmailCooldown(nextCooldown), 1000);
    return () => window.clearTimeout(timer);
  }, [emailCooldown]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!open) return;
    previouslyFocusedRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
      )).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (focusable.length === 0) {
        e.preventDefault();
        dialogRef.current.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previouslyFocusedRef.current?.focus();
      previouslyFocusedRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (session) dialogRef.current?.querySelector<HTMLElement>('.auth-close')?.focus();
    else emailRef.current?.focus();
  }, [open, session]);

  useEffect(() => {
    if (!open || session || !turnstileKey) return;
    const w = window as unknown as { turnstile?: { render: (el: HTMLElement, opts: object) => void } };
    const render = () => { if (captchaRef.current && w.turnstile) w.turnstile.render(captchaRef.current, { sitekey: turnstileKey, callback: setCaptchaToken }); };
    if (w.turnstile) { render(); return; }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = render;
    document.head.appendChild(script);
  }, [open, session, turnstileKey]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase || busy) return;
    setBusy(true);
    setMsg(null);
    localStorage.setItem('azkari_remember', remember ? '1' : '0');
    if (remember) localStorage.setItem('azkari_remember_email', email.trim());
    else localStorage.removeItem('azkari_remember_email');
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password, options: captchaToken ? { captchaToken } : undefined });
        if (error) throw error;
        setPassword('');
        setOpen(false);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin, ...(captchaToken ? { captchaToken } : {}) },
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

  async function forgotPassword() {
    if (!supabase || busy || emailCooldown > 0) return;
    if (!email.trim()) { setMsg({ type: 'err', text: 'اكتب بريدك الإلكتروني أولاً.' }); return; }
    setBusy(true);
    setMsg(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
      ...(captchaToken ? { captchaToken } : {}),
    });
    setBusy(false);
    if (!error) setEmailCooldown(EMAIL_COOLDOWN_SECONDS);
    setMsg(error
      ? { type: 'err', text: arabicError(error.message) }
      : { type: 'ok', text: 'أرسلنا رابط استعادة كلمة المرور إلى بريدك.' });
  }

  async function magicLink() {
    if (!supabase || busy || emailCooldown > 0) return;
    if (!email.trim()) { setMsg({ type: 'err', text: 'اكتب بريدك الإلكتروني أولاً.' }); return; }
    setBusy(true);
    setMsg(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin, ...(captchaToken ? { captchaToken } : {}) },
    });
    setBusy(false);
    if (!error) setEmailCooldown(EMAIL_COOLDOWN_SECONDS);
    setMsg(error
      ? { type: 'err', text: arabicError(error.message) }
      : { type: 'ok', text: 'أرسلنا رابط الدخول إلى بريدك. افتحه من هذا الجهاز.' });
  }

  async function google() {
    if (!supabase || busy) return;
    setBusy(true);
    setMsg(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        // اختيار الحساب صراحة يمنع حلقة الرجوع بحساب غير مقصود
        queryParams: { prompt: 'select_account' },
      },
    });
    // عند النجاح ينتقل المتصفح إلى Google ثم يعود إلى الموقع.
    // إن لم يحدث الانتقال (حظر/شبكة) لا يبقى الزر عالقاً في «جارٍ التنفيذ».
    if (error) {
      setBusy(false);
      setMsg({ type: 'err', text: arabicError(error.message) });
    } else {
      window.setTimeout(() => {
        setBusy(false);
        setMsg({ type: 'err', text: 'لم ينتقل المتصفح إلى Google. حدّث الصفحة وحاول مرة أخرى، أو سجّل بالبريد.' });
      }, 10000);
    }
  }

  async function doSync() {
    setBusy(true);
    await syncNow();
    setInfo(getSyncStatus());
    setBusy(false);
  }

  async function signOut() {
    setBusy(true);
    await signOutClean();
  }

  if (!open) return null;

  return (
    <div className="auth-overlay" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={() => setOpen(false)}>
      <div ref={dialogRef} className="auth-card" tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="auth-close" onClick={() => setOpen(false)} aria-label="إغلاق">✕</button>

        {session ? (
          <>
            <h2 id="auth-title">أهلاً بك</h2>
            <p className="auth-user">أنت مسجّل الدخول بالبريد:</p>
            <p className="auth-email" dir="ltr">{session.user.email}</p>
            <details className="auth-debug">
              <summary>حالة المزامنة</summary>
              <p>المزامنة: {info.active ? 'نشطة' : 'غير نشطة'}</p>
              <p>آخر رفع ناجح: {info.lastPushAt ? new Date(info.lastPushAt).toLocaleTimeString('ar') : 'لم يحدث بعد'}</p>
              {info.lastError && <p className="auth-msg err" dir="ltr">{info.lastError}</p>}
              <p>مفاتيح تتم مزامنتها:</p>
              <ul dir="ltr">
                {info.tracked.map((t) => (
                  <li key={t.key}>{t.key}: {t.size === null ? 'غير موجود على الجهاز' : `${t.size} حرفاً`}{t.synced ? ' ✓' : ''}{t.dirty ? ' (بانتظار الرفع)' : ''}</li>
                ))}
              </ul>
              <p>مفاتيح أذكاري المحفوظة على هذا الجهاز:</p>
              <ul dir="ltr">
                {info.local.map((l) => <li key={l.key}>{l.key}: {l.size}</li>)}
              </ul>
              <button type="button" className="auth-link" onClick={doSync} disabled={busy}>مزامنة الآن</button>
            </details>
            <p className="auth-note">تقدّم السبحة والأذكار يُحفظ تلقائياً في حسابك، ويُحمَّل على أي جهاز تدخل منه. عند الخروج يُمسح من هذا الجهاز فقط.</p>
            <button type="button" className="auth-primary" onClick={signOut} disabled={busy}>تسجيل الخروج</button>
          </>
        ) : (
          <>
            <h2 id="auth-title">{mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب'}</h2>
            <div className="auth-tabs">
              <button type="button" className={mode === 'login' ? 'active' : ''} aria-pressed={mode === 'login'} onClick={() => { setMode('login'); setMsg(null); }}>تسجيل الدخول</button>
              <button type="button" className={mode === 'signup' ? 'active' : ''} aria-pressed={mode === 'signup'} onClick={() => { setMode('signup'); setMsg(null); }}>إنشاء حساب</button>
            </div>
            <button type="button" className="auth-google" onClick={google} disabled={busy}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" />
                <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
                <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" />
                <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
              </svg>
              المتابعة بحساب Google
            </button>
            <p className="auth-or">أو بالبريد الإلكتروني</p>
            <form onSubmit={submit}>
              <label htmlFor="auth-email">البريد الإلكتروني</label>
              <input id="auth-email" ref={emailRef} type="email" dir="ltr" autoComplete="email" placeholder="name@domain.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
              <label htmlFor="auth-password">كلمة المرور</label>
              <input id="auth-password" type="password" dir="ltr" minLength={mode === 'signup' ? 8 : 6} required value={password}
                     autoComplete={mode === 'login' ? 'current-password' : 'new-password'} onChange={(e) => setPassword(e.target.value)} />
              <div className="auth-row">
                <label className="auth-remember">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  تذكر بياناتي
                </label>
                {mode === 'login' && (
                  <button type="button" className="auth-forgot" onClick={forgotPassword} disabled={busy || emailCooldown > 0}>نسيت كلمة المرور؟{emailCooldown > 0 ? ` (${emailCooldown})` : ''}</button>
                )}
              </div>
              {turnstileKey && <div ref={captchaRef} className="auth-captcha" />}
              <button type="submit" className="auth-primary" disabled={busy}>
                {busy ? 'جارٍ التنفيذ…' : mode === 'login' ? 'تسجيل الدخول' : 'إنشاء الحساب'}
              </button>
            </form>
            <button type="button" className="auth-link" onClick={magicLink} disabled={busy || emailCooldown > 0}>أرسل لي رابط دخول إلى بريدي{emailCooldown > 0 ? ` (انتظر ${emailCooldown} ثانية)` : ''}</button>
            {msg && <p className={`auth-msg ${msg.type}`} role="status">{msg.text}</p>}
          </>
        )}
      </div>
    </div>
  );
}
