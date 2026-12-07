import { supabase } from "../lib/supabase";
export async function signUpEmail(email: string, password: string, name: string) {
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
  if (error) throw error;
  if (data.user) await supabase.from("profiles").upsert({ id: data.user.id, email, name });
  return data;
}
export async function signInEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}
export async function signOutUser() { await supabase.auth.signOut(); }


export async function signInWithGoogle(){ const {data,error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin}}); if(error) throw error; return data; }
