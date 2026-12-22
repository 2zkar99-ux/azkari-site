import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { OPEN_EVENT } from './AuthModal';

// بقايا نظام الدخول المحلي القديم كانت تحفظ كلمات المرور نصاً في المتصفح؛ نمسحها عند كل زيارة
for (const k of ['azkari_users', 'azkari_current', 'azkari_current_user']) {
  try { localStorage.removeItem(k); } catch { /* التخزين غير متاح */ }
}

// زر الدخول في الترويسة (بتصميمه الأصلي): «دخول» ثم «حسابي» بعد تسجيل الدخول، ويفتح نافذة الحساب
export default function AccountButton() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setLoggedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <button
      type="button"
      data-account-btn="1"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      style={{ position: 'absolute', top: 12, left: 16, padding: '8px 18px', minHeight: 44, minWidth: 44, borderRadius: 12, background: '#0B5A3A', color: '#fff', border: '2px solid #C9A227' }}
    >
      {loggedIn ? 'حسابي' : 'دخول'}
    </button>
  );
}
