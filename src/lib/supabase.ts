import { AuthClient } from "@supabase/auth-js";
import { PostgrestClient } from "@supabase/postgrest-js";

// عميل خفيف: الموقع يستخدم Auth وPostgREST (جدول user_state ودوال RPC) فقط،
// فلا حاجة لحزم Realtime وStorage وFunctions التي تجلبها @supabase/supabase-js
// في الحزمة الأولى. الواجهة نفسها: supabase.auth / supabase.from / supabase.rpc،
// ومفتاح تخزين الجلسة نفسه حتى تبقى جلسات المستخدمين المسجلين كما هي.
const SUPABASE_URL = "https://bfreqfzrcydmynierggi.supabase.co";
const SUPABASE_KEY = "sb_publishable_UN5yNg3NZ4H9v__KzgoZlA_rr4zztjQ";

const auth = new AuthClient({
  url: `${SUPABASE_URL}/auth/v1`,
  headers: {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
  },
  storageKey: "sb-bfreqfzrcydmynierggi-auth-token",
  persistSession: true,
  detectSessionInUrl: true,
  autoRefreshToken: true,
  flowType: "implicit",
});

// نفس سلوك supabase-js: apikey دائماً، وAuthorization برمز الجلسة إن وُجدت
// وإلا بالمفتاح العام.
const fetchWithAuth: typeof fetch = async (input, init) => {
  const { data } = await auth.getSession();
  const headers = new Headers(init?.headers);
  if (!headers.has("apikey")) headers.set("apikey", SUPABASE_KEY);
  if (!headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${data.session?.access_token ?? SUPABASE_KEY}`);
  }
  return fetch(input, { ...init, headers });
};

const rest = new PostgrestClient(`${SUPABASE_URL}/rest/v1`, {
  schema: "public",
  wrapFetch: () => fetchWithAuth,
});

export const supabase = {
  auth,
  from: rest.from.bind(rest),
  rpc: rest.rpc.bind(rest),
};
