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
  let failed = false;
  for (const k of keys) {
    if (!readMeta()[k]?.dirty) continue;
    const value = localStorage.getItem(k);
    if (value === null) continue;
    const { data, error } = await supabase
      .from('user_state')
      .upsert({ user_id: userId, key: k, value }, { onConflict: 'user_id,key' })
      .select('updated_at')
      .single();
    if (error || !data) { failed = true; continue; }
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
  const { data, error } = await supabase.from('user_state').select('key,value,updated_at').in('key', [...keys]);
  if (error || !data) return false;
  const remote = new Map(data.map((r) => [r.key as string, r]));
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
  if (userId === uid) return;
  userId = uid;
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
