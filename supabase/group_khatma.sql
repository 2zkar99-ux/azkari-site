-- الختمة الجماعية «معاً نختم» — شُغِّل في Supabase بتاريخ 2026-12-24 وتُحقِّق منه (جدولان + 5 دوال RPC).
-- ترتيب التنفيذ: الخطوة 2 من 4 — راجع supabase/README.md. التعريف الحي للدوال
-- الخمس في security_hardening.sql (حدّ معدل + رمز 16 خانة)؛ تشغيل هذا الملف
-- بعده يلغي التحصين، فأعد تشغيل التحصين بعده مباشرة إن حدث.
-- لا وصول مباشر للجداول (RLS مغلق بلا سياسات)؛ كل شيء عبر RPC
-- بـ security definer تتحقق من المدخلات. الرمز هنا 8 أحرف، وصار 16 خانة
-- في تعريف التحصين الحي (الروابط القديمة تبقى عاملة)،
-- وهو وحده مفتاح الدعوة. الاسم هو هوية الحاجز (بلا حساب) كما في تصميم
-- الميزة: إتمام الجزء أو تحريره يشترط نفس الاسم.
create table if not exists public.group_khatmas (
  code text primary key check (code ~ '^[a-z0-9]{8}$'),
  title text not null check (char_length(title) between 1 and 60),
  created_at timestamptz not null default now()
);

create table if not exists public.group_khatma_parts (
  code text not null references public.group_khatmas (code) on delete cascade,
  juz int not null check (juz between 1 and 30),
  name text not null check (char_length(name) between 1 and 40),
  done boolean not null default false,
  primary key (code, juz)
);

alter table public.group_khatmas enable row level security;
alter table public.group_khatma_parts enable row level security;

create or replace function public.khatma_create(p_title text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
  v_title text := left(coalesce(nullif(trim(p_title), ''), 'ختمة جماعية'), 60);
begin
  loop
    v_code := substr(md5(random()::text || clock_timestamp()::text), 1, 8);
    begin
      insert into public.group_khatmas (code, title) values (v_code, v_title);
      return v_code;
    exception when unique_violation then
      -- رمز مكرر نادراً: أعد المحاولة
    end;
  end loop;
end;
$$;

create or replace function public.khatma_get(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'title', k.title,
    'parts', coalesce(
      (select jsonb_agg(jsonb_build_object('juz', p.juz, 'name', p.name, 'done', p.done)
                        order by p.juz)
       from public.group_khatma_parts p where p.code = k.code),
      '[]'::jsonb)
  )
  from public.group_khatmas k
  where k.code = p_code;
$$;

create or replace function public.khatma_claim(p_code text, p_juz int, p_name text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := left(trim(coalesce(p_name, '')), 40);
begin
  if v_name = '' or p_juz < 1 or p_juz > 30 then
    return false;
  end if;
  insert into public.group_khatma_parts (code, juz, name)
  select p_code, p_juz, v_name
  where exists (select 1 from public.group_khatmas where code = p_code)
  on conflict (code, juz) do nothing;
  return found;
end;
$$;

create or replace function public.khatma_done(p_code text, p_juz int, p_name text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.group_khatma_parts
  set done = true
  where code = p_code and juz = p_juz and name = left(trim(coalesce(p_name, '')), 40);
  return found;
end;
$$;

create or replace function public.khatma_release(p_code text, p_juz int, p_name text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.group_khatma_parts
  where code = p_code and juz = p_juz and not done
    and name = left(trim(coalesce(p_name, '')), 40);
  return found;
end;
$$;

revoke all on function public.khatma_create(text) from public;
revoke all on function public.khatma_get(text) from public;
revoke all on function public.khatma_claim(text, int, text) from public;
revoke all on function public.khatma_done(text, int, text) from public;
revoke all on function public.khatma_release(text, int, text) from public;
grant execute on function public.khatma_create(text) to anon, authenticated;
grant execute on function public.khatma_get(text) to anon, authenticated;
grant execute on function public.khatma_claim(text, int, text) to anon, authenticated;
grant execute on function public.khatma_done(text, int, text) to anon, authenticated;
grant execute on function public.khatma_release(text, int, text) to anon, authenticated;
