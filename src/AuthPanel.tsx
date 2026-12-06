import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from './lib/supabase';

type AuthMode = 'login' | 'signup';

export function AuthPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supabase) return;
    let alive = true;

    const loadRole = async (userId: string) => {
      const { data, error } = await supabase!
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .maybeSingle();
      if (alive) setRole(!error && data?.role === 'admin' ? 'admin' : 'user');
    };

    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      const currentUser = data.session?.user ?? null;
      setUser(currentUser);
      if (currentUser) void loadRole(currentUser.id);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      setRole('user');
      if (currentUser) void loadRole(currentUser.id);
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  if (!isSupabaseConfigured || !supabase) return null;

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      if (mode === 'signup') {
        const { error } = await supabase!.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        setMessage('تم إرسال رسالة تأكيد إلى بريدك الإلكتروني إذا كان التسجيل متاحاً.');
      } else {
        const { error } = await supabase!.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر إكمال العملية. حاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    setBusy(true);
    setMessage('');
    const { error } = await supabase!.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      setMessage(error.message);
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    const { error } = await supabase!.auth.signOut();
    setMessage(error ? error.message : 'تم تسجيل الخروج.');
    setBusy(false);
  }

  return (
    <section className="auth-panel" aria-label="حساب المستخدم">
      {user ? (
        <div className="auth-user">
          <span>مرحباً، {user.email}</span>
          {role === 'admin' && <strong className="auth-admin">مدير الموقع</strong>}
          <button type="button" onClick={signOut} disabled={busy}>تسجيل الخروج</button>
        </div>
      ) : (
        <>
          <div className="auth-actions">
            <button type="button" onClick={() => { setMode('login'); setMessage(''); }}>دخول</button>
            <button type="button" onClick={() => { setMode('signup'); setMessage(''); }}>إنشاء حساب</button>
            <button type="button" onClick={signInWithGoogle} disabled={busy}>الدخول باستخدام Google</button>
          </div>
          <form className="auth-form" onSubmit={submitEmail}>
            <label>
              البريد الإلكتروني
              <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label>
              كلمة المرور
              <input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <button type="submit" disabled={busy}>{busy ? 'يرجى الانتظار...' : mode === 'login' ? 'تسجيل الدخول بالبريد' : 'إنشاء حساب بالبريد'}</button>
          </form>
        </>
      )}
      {message && <p className="auth-message" role="status">{message}</p>}
    </section>
  );
}
