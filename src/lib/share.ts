import { recordShare } from './metrics';

// نسخ ومشاركة عناصر الأذكار/الأدعية/الأحاديث — نفس النصوص كما كانت في App.
export function copyText(t: string, setBanner: (msg: string) => void): void {
  navigator.clipboard?.writeText(t).then(() => setBanner('تم النسخ')).catch(() => setBanner('تعذر النسخ'));
}

export async function shareItem(title: string, body: string, setBanner: (msg: string) => void): Promise<void> {
  const text = `${body}\n\nمن موقع أذكاري: https://azkari-site-murex.vercel.app/`;
  if (navigator.share) {
    try { await navigator.share({ title, text }); recordShare(); } catch { /* ألغى المستخدم المشاركة */ }
  } else {
    navigator.clipboard?.writeText(text).then(() => { recordShare(); setBanner('تم نسخ النص للمشاركة'); }).catch(() => setBanner('تعذر النسخ'));
  }
}
