import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { OPEN_EVENT } from './AuthModal';
import { STR, type Lang } from '../lib/i18n';

// بقايا نظام الدخول المحلي القديم كانت تحفظ كلمات المرور نصاً في المتصفح؛ نمسحها عند كل زيارة
for (const k of ['azkari_users', 'azkari_current', 'azkari_current_user']) {
  try { localStorage.removeItem(k); } catch { /* التخزين غير متاح */ }
}

// زر الدخول في الترويسة (بتصميمه الأصلي): «دخول» ثم «حسابي» بعد تسجيل الدخول، ويفتح نافذة الحساب
export default function AccountButton({ lang = 'ar' }: { lang?: Lang }) {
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
      className="account-btn"
    >
      {loggedIn ? STR[lang].account : STR[lang].login}
    </button>
  );
}
