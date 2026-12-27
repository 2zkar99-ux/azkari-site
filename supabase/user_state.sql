-- جدول حفظ حالة المستخدم (منها تقدم الورد اليومي azkari_user_wird)
-- يُنفَّذ في Supabase Dashboard → SQL Editor بعد اعتماد هذا التغيير.
-- ترتيب التنفيذ: الخطوة 1 من 4 (مستقل) — راجع supabase/README.md.
-- ملاحظة: إن وُجدت صفوف قديمة بمفتاح خارج القائمة أو قيمة أطول من الحد،
-- سيفشل إضافة القيدين حتى تُحذف تلك الصفوف أو تُصحَّح أولاً.
create table if not exists public.user_state (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  value text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key),
  constraint user_state_key_whitelist
    check (key in ('azkari_state_v1', 'azkari_user_wird')),
  constraint user_state_value_length
    check (length(value) <= 262144)
);

-- للجدول الموجود مسبقاً: إضافة القيدين إن لم يكونا موجودين
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'user_state_key_whitelist'
      and conrelid = 'public.user_state'::regclass
  ) then
    alter table public.user_state
      add constraint user_state_key_whitelist
      check (key in ('azkari_state_v1', 'azkari_user_wird'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'user_state_value_length'
      and conrelid = 'public.user_state'::regclass
  ) then
    alter table public.user_state
      add constraint user_state_value_length
      check (length(value) <= 262144);
  end if;
end $$;

alter table public.user_state enable row level security;

-- لا وصول للمجهول إطلاقاً؛ المسجّل فقط، وبحدود سياسات RLS أدناه
revoke all on table public.user_state from public;
revoke all on table public.user_state from anon;
revoke all on table public.user_state from authenticated;
grant select, insert, update, delete on table public.user_state to authenticated;

drop policy if exists "own rows select" on public.user_state;
drop policy if exists "own rows insert" on public.user_state;
drop policy if exists "own rows update" on public.user_state;
drop policy if exists "own rows delete" on public.user_state;
create policy "own rows select" on public.user_state
  for select to authenticated using (auth.uid() = user_id);
create policy "own rows insert" on public.user_state
  for insert to authenticated with check (auth.uid() = user_id);
create policy "own rows update" on public.user_state
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows delete" on public.user_state
  for delete to authenticated using (auth.uid() = user_id);
