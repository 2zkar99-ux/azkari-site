-- يُلصق كاملاً في Supabase ← SQL Editor ثم Run (مرة واحدة)

create table if not exists public.user_state (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  key        text        not null,
  value      text        not null check (char_length(value) <= 100000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- وقت التعديل يضعه الخادم دائماً
create or replace function public.user_state_touch()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists user_state_touch on public.user_state;
create trigger user_state_touch
  before insert or update on public.user_state
  for each row execute function public.user_state_touch();

-- كل مستخدم يرى بياناته ويعدّلها فقط
alter table public.user_state enable row level security;

drop policy if exists user_state_select_own on public.user_state;
drop policy if exists user_state_insert_own on public.user_state;
drop policy if exists user_state_update_own on public.user_state;
drop policy if exists user_state_delete_own on public.user_state;

create policy user_state_select_own on public.user_state
  for select to authenticated using ((select auth.uid()) = user_id);
create policy user_state_insert_own on public.user_state
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy user_state_update_own on public.user_state
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy user_state_delete_own on public.user_state
  for delete to authenticated using ((select auth.uid()) = user_id);
