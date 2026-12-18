import { useState } from 'react';

// الوضع المظلم/الفاتح — أيقونة فقط، ويُحفظ على الجهاز.
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('azkari_user_theme', next); } catch { /* التخزين غير متاح */ }
    document.getElementById('theme-color')?.setAttribute('content', next === 'dark' ? '#02120f' : '#fbf7ec');
  }
  return { theme, toggleTheme };
}
