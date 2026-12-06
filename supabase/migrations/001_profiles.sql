-- أذكاري: ملف المستخدم والصلاحيات.
-- نفّذ هذا الملف في Supabase SQL Editor بعد إنشاء المشروع.
-- لا تمنح دور admin من تطبيق المتصفح؛ عيّنه من لوحة Supabase الموثوقة فقط.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on public.profiles from anon;
revoke all on public.profiles from authenticated;
grant select on public.profiles to authenticated;

-- كل مستخدم يقرأ ملفه فقط. المدير يقرأ الملفات عند الحاجة الإدارية.
drop policy if exists "Users read own profile or admins read all" on public.profiles;
create policy "Users read own profile or admins read all"
on public.profiles for select
to authenticated
using (
  auth.uid() = id
  or exists (
    select 1 from public.profiles as admin_profile
    where admin_profile.id = auth.uid()
      and admin_profile.role = 'admin'
  )
);

-- إنشاء ملف تلقائي لكل حساب جديد. لا يسمح للمستخدم بتحديد role عند التسجيل.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'user')
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- لا توجد سياسة INSERT/UPDATE/DELETE للمستخدمين؛ يتم إنشاء الملف من trigger فقط.
-- لتعيين المدير لأول مرة، نفّذ من SQL Editor بصلاحية مالك قاعدة البيانات:
-- update public.profiles set role = 'admin' where email = 'YOUR_ADMIN_EMAIL';
