-- جدول حفظ حالة المستخدم (منها تقدم الورد اليومي azkari_user_wird)
-- يُنفَّذ مرة واحدة في Supabase Dashboard → SQL Editor إن لم يكن الجدول موجوداً
create table if not exists public.user_state (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  value text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.user_state enable row level security;
drop policy if exists "own rows select" on public.user_state;
drop policy if exists "own rows insert" on public.user_state;
drop policy if exists "own rows update" on public.user_state;
drop policy if exists "own rows delete" on public.user_state;
create policy "own rows select" on public.user_state for select using (auth.uid() = user_id);
create policy "own rows insert" on public.user_state for insert with check (auth.uid() = user_id);
create policy "own rows update" on public.user_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows delete" on public.user_state for delete using (auth.uid() = user_id);
