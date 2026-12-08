import { supabase } from './supabase';
import { SYNC_KEYS } from './syncKeys';

// مزامنة حالة التطبيق (المحفوظة في localStorage) مع جدول user_state في Supabase.
// تعمل مع أي مفتاح مذكور في syncKeys.ts دون تعديل بقية التطبيق.

const META_KEY = 'azkari_sync_meta';
const RELOAD_KEY = 'azkari_sync_reloads';
type Meta = Record<string, { base: string | null; dirty: boolean }>;

const keys = new Set(SYNC_KEYS);
const rawSet = Storage.prototype.setItem;
const rawRemove = Storage.prototype.removeItem;
let userId: string | null = null;
let timer: number | undefined;
let hooked = false;
const status: { lastPushAt: string | null; lastError: string | null } = { lastPushAt: null, lastError: null };

function readMeta(): Meta {
  try { return JSON.parse(localStorage.getItem(META_KEY) ?? '{}') as Meta; } catch { return {}; }
}
function writeMeta(m: Meta) { rawSet.call(localStorage, META_KEY, JSON.stringify(m)); }

// يلتقط أي تعديل على المفاتيح المتزامنة
export function installSyncHook() {
  if (hooked || keys.size === 0) return;
  hooked = true;
  Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
    rawSet.call(this, k, v);
    if (this === localStorage && keys.has(k)) markDirty(k);
  };
}

function markDirty(k: string) {
  const m = readMeta();
  m[k] = { base: m[k]?.base ?? null, dirty: true };
  writeMeta(m);
  schedulePush(1500);
}

function schedulePush(ms: number) {
  if (!userId) return;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => { void pushDirty(); }, ms);
}

async function pushDirty() {
  if (!supabase || !userId) return;
  const { data: authData, error: authError } = await supabase.auth.getSession();
  const activeUserId = authData.session?.user.id ?? null;
  if (authError || !activeUserId || activeUserId !== userId) {
    if (authError) status.lastError = 'تعذّر التحقق من جلسة المستخدم قبل الحفظ.';
    return;
  }
  let failed = false;
  for (const k of keys) {
    if (!readMeta()[k]?.dirty) continue;
    const value = localStorage.getItem(k);
    if (value === null) continue;
    const { data, error } = await supabase
      .from('user_state')
      .upsert({ user_id: activeUserId, key: k, value }, { onConflict: 'user_id,key' })
      .select('updated_at')
      .single();
    if (error || !data) { failed = true; status.lastError = error?.message ?? 'رد فارغ من الخادم'; continue; }
    status.lastPushAt = new Date().toISOString();
    status.lastError = null;
    const cur = readMeta();
    // إن تغيّرت القيمة أثناء الرفع تبقى «معدّلة» وتُرفع في الدورة التالية
    cur[k] = { base: data.updated_at as string, dirty: localStorage.getItem(k) !== value };
    writeMeta(cur);
    if (cur[k].dirty) failed = true;
  }
  if (failed) schedulePush(15000);
}

// يسحب النسخة المحفوظة في الحساب؛ يرجع true إن غيّر قيماً محلية
async function pull(): Promise<boolean> {
  if (!supabase || !userId) return false;
  const { data: authData, error: authError } = await supabase.auth.getSession();
  const activeUserId = authData.session?.user.id ?? null;
  if (authError || !activeUserId || activeUserId !== userId) {
    if (authError) status.lastError = 'تعذّر التحقق من جلسة المستخدم قبل القراءة.';
    return false;
  }
  const { data, error } = await supabase
    .from('user_state')
    .select('key,value,updated_at')
    .eq('user_id', activeUserId)
    .in('key', [...keys]);
  if (error || !data) { status.lastError = 'pull: ' + (error?.message ?? 'رد فارغ'); return false; }
  type Row = { key: string; value: string; updated_at: string };
  const remote = new Map<string, Row>((data as Row[]).map((r) => [r.key, r] as [string, Row]));
  const meta = readMeta();
  let changed = false;
  for (const k of keys) {
    const r = remote.get(k);
    const e = meta[k];
    const local = localStorage.getItem(k);
    if (r) {
      const remoteMoved = !e || e.base !== r.updated_at;
      // تعديلات محلية غير مرفوعة فوق نسخة معروفة تغلب، وإلا فنسخة الحساب الأحدث تغلب
      const localEditsOnKnownBase = !!e && e.base !== null && e.dirty;
      if (remoteMoved && !localEditsOnKnownBase) {
        if (local !== r.value) { rawSet.call(localStorage, k, r.value as string); changed = true; }
        meta[k] = { base: r.updated_at as string, dirty: false };
      }
    } else if (local !== null) {
      meta[k] = { base: null, dirty: true };
    }
  }
  writeMeta(meta);
  return changed;
}

function reloadOnce() {
  const n = Number(sessionStorage.getItem(RELOAD_KEY) ?? '0');
  if (n >= 2) return;
  sessionStorage.setItem(RELOAD_KEY, String(n + 1));
  location.reload();
}

export async function startSync(uid: string) {
  if (!supabase) return;
  const { data, error } = await supabase.auth.getSession();
  const activeUserId = data.session?.user.id ?? null;
  if (error || !activeUserId || activeUserId !== uid) return;
  if (userId === activeUserId) return;
  userId = activeUserId;
  installSyncHook();
  const changed = await pull();
  await pushDirty();
  if (changed) reloadOnce();
  else sessionStorage.removeItem(RELOAD_KEY);
}

export function stopSync() {
  userId = null;
  window.clearTimeout(timer);
}

// حالة المزامنة للعرض في نافذة الحساب (أسماء المفاتيح وأحجامها فقط، دون قيمها)
export function getSyncStatus() {
  const meta = readMeta();
  const size = (k: string) => localStorage.getItem(k)?.length ?? null;
  const local: { key: string; size: number }[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('azkari') && k !== META_KEY && k !== RELOAD_KEY) local.push({ key: k, size: size(k) ?? 0 });
  }
  return {
    active: userId !== null,
    lastPushAt: status.lastPushAt,
    lastError: status.lastError,
    tracked: [...keys].map((k) => ({ key: k, size: size(k), dirty: !!meta[k]?.dirty, synced: !!meta[k]?.base })),
    local,
  };
}

// رفع فوري لكل المفاتيح المتزامنة الموجودة على هذا الجهاز
export async function syncNow() {
  if (!userId) return;
  const meta = readMeta();
  for (const k of keys) if (localStorage.getItem(k) !== null) meta[k] = { base: meta[k]?.base ?? null, dirty: true };
  writeMeta(meta);
  await pushDirty();
}

// رفع ما تبقّى ثم مسح بيانات هذا الجهاز ثم الخروج (التقدّم محفوظ في الحساب)
export async function signOutClean() {
  if (!supabase) return;
  if (userId) { window.clearTimeout(timer); await pushDirty(); }
  stopSync();
  for (const k of keys) rawRemove.call(localStorage, k);
  rawRemove.call(localStorage, META_KEY);
  await supabase.auth.signOut();
  location.reload();
}

// رفع فوري عند إخفاء الصفحة أو إغلاقها
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void pushDirty();
  });
}
