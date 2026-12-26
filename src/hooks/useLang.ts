import { useState } from 'react';
import type { Lang } from '../lib/i18n';

// لغة الواجهة — تُحفظ على الجهاز، والعربية هي الافتراضية.
// الاتجاه يبقى RTL حتى لا تتأثر نصوص الأذكار والمصحف العربية.
export function useLang() {
  const [lang, setLang] = useState<Lang>(() => {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'ar') return q;
    try { return localStorage.getItem('azkari_user_lang') === 'en' ? 'en' : 'ar'; } catch { return 'ar'; }
  });
  function toggleLang() {
    const next: Lang = lang === 'ar' ? 'en' : 'ar';
    setLang(next);
    document.documentElement.lang = next;
    try { localStorage.setItem('azkari_user_lang', next); } catch { /* التخزين غير متاح */ }
  }
  return { lang, toggleLang };
}
