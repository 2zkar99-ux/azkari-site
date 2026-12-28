// معالجة رجوع OAuth (Google): Supabase يضيف الخطأ في hash أو query.
// نقرأ الخطأ فقط، وننظّف معاملات المصادقة وحدها من الرابط حتى لا
// تضيع حالة الصفحة (?tab=quran&khatma=...) ولا يبقى خطأ قديم يعيد
// فتح نافذة الدخول عند كل تحديث. لا يُعرض أي نص خام من الرابط.
const ERROR_PARAMS = ['error', 'error_code', 'error_description'] as const;

export function authCallbackError(url: URL): string | null {
  const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
  for (const key of ERROR_PARAMS) {
    const fromHash = hash.get(key);
    if (fromHash) return fromHash;
    const fromQuery = url.searchParams.get(key);
    if (fromQuery) return fromQuery;
  }
  return null;
}

export function cleanAuthCallbackUrl(url: URL): string {
  const clean = new URL(url.toString());
  for (const key of ERROR_PARAMS) clean.searchParams.delete(key);
  const hash = new URLSearchParams(clean.hash.replace(/^#/, ''));
  let hashChanged = false;
  for (const key of ERROR_PARAMS) {
    if (hash.has(key)) { hash.delete(key); hashChanged = true; }
  }
  if (hashChanged) {
    const rest = hash.toString();
    clean.hash = rest ? `#${rest}` : '';
  }
  return `${clean.pathname}${clean.search}${clean.hash}`;
}
