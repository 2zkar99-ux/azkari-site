// حالة التطبيق المحلية — مفتاح واحد يُزامَن مع الحساب (انظر auth/sync).
export const STORAGE_KEY = 'azkari_state_v1';

export function loadState(): Record<string, any> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

export function saveState(patch: Record<string, unknown>): void {
  try {
    const cur = loadState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...cur, ...patch }));
  } catch { /* التخزين غير متاح */ }
}
