import { useState } from 'react';

// حجم خط الأذكار — يدور 1 ← 1.15 ← 1.3 ← 1، ويُحفظ على الجهاز.
export function useFontScale() {
  const [fontScale, setFontScale] = useState(() => {
    try { const v = Number(localStorage.getItem('azkari_user_font')); return v >= 1 && v <= 1.4 ? v : 1; }
    catch { return 1; }
  });
  function cycleFont() {
    const next = fontScale >= 1.3 ? 1 : Math.round((fontScale + 0.15) * 100) / 100;
    setFontScale(next);
    try { localStorage.setItem('azkari_user_font', String(next)); } catch { /* التخزين غير متاح */ }
  }
  return { fontScale, cycleFont };
}
