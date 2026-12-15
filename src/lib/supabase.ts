import { createClient } from "@supabase/supabase-js";
export const supabase = createClient(
  "https://bfreqfzrcydmynierggi.supabase.co",
  "sb_publishable_UN5yNg3NZ4H9v__KzgoZlA_rr4zztjQ",
  {
    auth: {
      persistSession: true,
      detectSessionInUrl: true,
      autoRefreshToken: true,
    },
  }
);
