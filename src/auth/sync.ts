import { supabase } from '../lib/supabase';
import { SYNC_KEYS, isSyncKey } from '../lib/logic';

// مزامنة حالة التطبيق مع Supabase مع عزل صارم بين الحسابات على الجهاز نفسه.
const META_KEY = 'azkari_sync_meta';
const OWNER_KEY = 'azkari_sync_owner';
const RELOAD_KEY = 'azkari_sync_reloads';
type Meta = Record<string, { base: string | null; dirty: boolean }>;

const keys = new Set<string>(SYNC_KEYS);
const rawSet = Storage.prototype.setItem;
const rawRemove = Storage.prototype.removeItem;
let userId: string | null = null;
let timer: number | undefined;
let hooked = false;
let generation = 0;
let running = false;
let readyGeneration = -1;
const status: { lastPushAt: string | null; lastError: string | null } = { lastPushAt: null, lastError: null };

function readMeta(): Meta {
  try {
    const parsed = JSON.parse(localStorage.getItem(META_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Meta : {};
  } catch { return {}; }
}
function writeMeta(m: Meta) { rawSet.call(localStorage, META_KEY, JSON.stringify(m)); }

// يلتقط أي تعديل على المفاتيح المتزامنة.
export function installSyncHook() {
  if (hooked || keys.size === 0) return;
  hooked = true;
  Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
    rawSet.call(this, k, v);
    if (this === localStorage && isSyncKey(k)) markDirty(k);
  };
}

function markDirty(k: string) {
  // لا نضع بيانات محلية في طابور الرفع ما لم تكن الجلسة مرتبطة بمالكها الحالي.
  if (!userId || readyGeneration !== generation || localStorage.getItem(OWNER_KEY) !== userId) return;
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
  if (!supabase || !userId || running || localStorage.getItem(OWNER_KEY) !== userId) return;
  running = true;
  const uid = userId;
  const run = generation;
  let failed = false;
  try {
    for (const k of keys) {
      if (run !== generation || uid !== userId || localStorage.getItem(OWNER_KEY) !== uid) break;
      if (!readMeta()[k]?.dirty) continue;
      const value = localStorage.getItem(k);
      if (value === null) continue;
      const { data, error } = await supabase
        .from('user_state')
        .upsert({ user_id: uid, key: k, value }, { onConflict: 'user_id,key' })
        .select('updated_at')
        .single();
      if (run !== generation || uid !== userId) break;
      if (error || !data) {
        failed = true;
        status.lastError = error?.message ?? 'رد فارغ من الخادم';
        continue;
      }
      status.lastPushAt = new Date().toISOString();
      status.lastError = null;
      const cur = readMeta();
      cur[k] = { base: data.updated_at as string, dirty: localStorage.getItem(k) !== value };
      writeMeta(cur);
      if (cur[k].dirty) failed = true;
    }
  } finally {
    running = false;
  }
  if (failed && uid === userId && run === generation) schedulePush(15000);
}

// يسحب نسخة الحساب الحالي فقط؛ لا يرفع بيانات الجهاز قبل تحديد مالكها.
async function pull(uid: string, run: number): Promise<boolean | null> {
  if (!supabase || userId !== uid || generation !== run) return null;
  const { data, error } = await supabase.from('user_state').select('key,value,updated_at').eq('user_id', uid).in('key', [...keys]);
  if (error || !data || userId !== uid || generation !== run) {
    status.lastError = 'تعذّر تحميل بيانات الحساب: ' + (error?.message ?? 'رد فارغ');
    return null;
  }
  type Row = { key: string; value: string; updated_at: string };
  const remote = new Map<string, Row>((data as Row[]).map((r) => [r.key, r]));
  const meta = readMeta();
  let changed = false;
  for (const k of keys) {
    const r = remote.get(k);
    const local = localStorage.getItem(k);
    const dirty = !!meta[k]?.dirty;
    if (r) {
      // تعديل محلي غير مرفوع للمالك نفسه يغلب ولا يُكتب فوقه.
      if (!dirty && local !== r.value) {
        rawSet.call(localStorage, k, r.value);
        changed = true;
      }
      meta[k] = { base: r.updated_at, dirty };
    } else if (local !== null) {
      // غياب الصف لا يعني حذفاً: قد يكون أول رفع أو حجب RLS. احتفظ وارفع للمالك الحالي فقط.
      meta[k] = { base: meta[k]?.base ?? null, dirty: true };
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
  if (!uid || !supabase) return;
  if (userId === uid && localStorage.getItem(OWNER_KEY) === uid) return;
  // أوقف أي دورة سابقة وأبطل نتائجها قبل لمس البيانات المحلية.
  window.clearTimeout(timer);
  generation++;
  userId = uid;
  const run = generation;
  const previousOwner = localStorage.getItem(OWNER_KEY);
  if (previousOwner !== uid) {
    // نسخة احتياطية محلية لبيانات زائر/حساب سابق، لا تُرفع للحساب الجديد.
    const backup: Record<string,string> = {};
    for (const k of keys) { const v=localStorage.getItem(k); if(v!==null) backup[k]=v; }
    if (Object.keys(backup).length) rawSet.call(localStorage, 'azkari_guest_backup', JSON.stringify(backup));
    for (const k of keys) rawRemove.call(localStorage, k);
    rawRemove.call(localStorage, META_KEY);
    sessionStorage.removeItem(RELOAD_KEY);
  }
  rawSet.call(localStorage, OWNER_KEY, uid);
  installSyncHook();
  const changed = await pull(uid, run);
  if (userId !== uid || generation !== run || changed === null) return;
  readyGeneration = run;
  // لا توجد بيانات محلية مجهولة تُرفع هنا؛ pushDirty يرفع التعديلات بعد pull فقط.
  await pushDirty();
  if (changed) reloadOnce();
  else sessionStorage.removeItem(RELOAD_KEY);
}

export function stopSync() {
  generation++;
  readyGeneration = -1;
  userId = null;
  window.clearTimeout(timer);
}

export function getSyncStatus() {
  const meta = readMeta();
  const size = (k: string) => localStorage.getItem(k)?.length ?? null;
  const local: { key: string; size: number }[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('azkari') && k !== META_KEY && k !== RELOAD_KEY && k !== OWNER_KEY) local.push({ key: k, size: size(k) ?? 0 });
  }
  return {
    active: userId !== null && localStorage.getItem(OWNER_KEY) === userId,
    lastPushAt: status.lastPushAt,
    lastError: status.lastError,
    tracked: [...keys].map((k) => ({ key: k, size: size(k), dirty: !!meta[k]?.dirty, synced: !!meta[k]?.base })),
    local,
  };
}

export async function syncNow() {
  if (!userId || localStorage.getItem(OWNER_KEY) !== userId) return;
  const meta = readMeta();
  for (const k of keys) if (localStorage.getItem(k) !== null) meta[k] = { base: meta[k]?.base ?? null, dirty: true };
  writeMeta(meta);
  await pushDirty();
}

export async function signOutClean() {
  if (!supabase) return;
  if (userId && localStorage.getItem(OWNER_KEY) === userId) {
    window.clearTimeout(timer);
    await pushDirty();
  }
  stopSync();
  for (const k of keys) rawRemove.call(localStorage, k);
  rawRemove.call(localStorage, META_KEY);
  rawRemove.call(localStorage, OWNER_KEY);
  await supabase.auth.signOut();
  location.reload();
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void pushDirty();
  });
}
