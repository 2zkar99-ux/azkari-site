-- تحصين أمان أذكاري (2026-12-27) — لا يُشغَّل إلا بعد اعتماد المستخدم.
-- ترتيب التنفيذ: الخطوة 4 والأخيرة دائماً، بعد group_khatma.sql و
-- push_subscriptions.sql — راجع supabase/README.md. هذا الملف يملك التعريف
-- الحي لدوال الختمة الخمس وupsert_push_subscription.
-- يشمل: حدّ معدل (rate limit) لدوال الختمة وPush، رمز ختمة قوي
-- 16 خانة hex (64-bit) مع بقاء روابط 8 خانات القديمة عاملة، وجداول
-- منع التكرار (idempotency) لبوتَي تيليغرام. كل شيء idempotent وقابل
-- لإعادة التشغيل. لا مفاتيح حقيقية في هذا الملف.

-- ============ حدّ المعدل ============
-- عدّاد نافذة ثابتة لكل (إجراء + هوية المتصل). الهوية: uid إن وُجد،
-- وإلا IP من ترويسات PostgREST، محفوظة مجزّأة (sha256) لا خاماً.
create table if not exists public.azkari_rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (bucket, window_start)
);
alter table public.azkari_rate_limits enable row level security;
revoke all on table public.azkari_rate_limits from public, anon, authenticated;
grant all on table public.azkari_rate_limits to service_role;

create or replace function public.azkari_rate_limit(
  p_action text, p_limit int, p_window_seconds int
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_headers jsonb;
  v_who text;
  v_bucket text;
  v_window timestamptz;
  v_hits int;
begin
  begin
    v_headers := coalesce(current_setting('request.headers', true), '{}')::jsonb;
  exception when others then
    v_headers := '{}'::jsonb;
  end;
  begin
    v_who := nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub';
  exception when others then
    v_who := null;
  end;
  v_who := coalesce(
    v_who,
    nullif(split_part(coalesce(v_headers ->> 'x-forwarded-for', ''), ',', 1), ''),
    v_headers ->> 'cf-connecting-ip',
    'unknown');
  if v_who = '' then v_who := 'unknown'; end if;
  if p_action like '%\_global' then v_who := 'global'; end if;
  v_bucket := p_action || ':' ||
    encode(sha256(convert_to(v_who, 'UTF8')), 'hex');
  v_window := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  -- تنظيف خفيف للنوافذ القديمة حتى لا يكبر الجدول
  delete from public.azkari_rate_limits
   where window_start < now() - interval '2 days';
  insert into public.azkari_rate_limits as r (bucket, window_start, hits)
  values (v_bucket, v_window, 1)
  on conflict (bucket, window_start)
    do update set hits = r.hits + 1
  returning hits into v_hits;
  if v_hits > p_limit then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
end $$;
revoke all on function public.azkari_rate_limit(text, int, int)
  from public, anon, authenticated;

-- ============ الختمة: رمز قوي + حدود ============
-- الروابط القديمة (8 خانات) تبقى عاملة؛ الجديد 16 خانة hex من
-- gen_random_uuid (64-bit) بدل md5(random()) ذي 32-bit.
alter table public.group_khatmas
  drop constraint if exists group_khatmas_code_check;
alter table public.group_khatmas
  add constraint group_khatmas_code_check
  check (code ~ '^[a-f0-9]{8}([a-f0-9]{8})?$');
revoke all on table public.group_khatmas, public.group_khatma_parts
  from public, anon, authenticated;
grant all on table public.group_khatmas, public.group_khatma_parts
  to service_role;

create or replace function public.khatma_create(p_title text)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_code text;
  v_title text := left(coalesce(nullif(trim(p_title), ''), 'ختمة جماعية'), 60);
begin
  perform public.azkari_rate_limit('khatma_create', 5, 3600);
  perform public.azkari_rate_limit('khatma_create_global', 300, 3600);
  loop
    v_code := substr(encode(sha256(convert_to(gen_random_uuid()::text || clock_timestamp()::text, 'UTF8')), 'hex'), 1, 16);
    begin
      insert into public.group_khatmas (code, title) values (v_code, v_title);
      return v_code;
    exception when unique_violation then
      -- رمز مكرر نادراً جداً: أعد المحاولة
    end;
  end loop;
end $$;

-- khatma_get يتحول من stable/sql إلى plpgsql حتى يطبّق حدّ المعدل
-- (يمنع تخمين الرموز بمسح جماعي).
create or replace function public.khatma_get(p_code text)
returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public.azkari_rate_limit('khatma_get', 60, 60);
  return (
    select jsonb_build_object(
      'title', k.title,
      'parts', coalesce(
        (select jsonb_agg(jsonb_build_object('juz', p.juz, 'name', p.name, 'done', p.done)
                          order by p.juz)
         from public.group_khatma_parts p where p.code = k.code),
        '[]'::jsonb)
    )
    from public.group_khatmas k
    where k.code = p_code
  );
end $$;

create or replace function public.khatma_claim(p_code text, p_juz int, p_name text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_name text := left(trim(coalesce(p_name, '')), 40);
begin
  perform public.azkari_rate_limit('khatma_write', 60, 60);
  if v_name = '' or p_juz < 1 or p_juz > 30 then
    return false;
  end if;
  insert into public.group_khatma_parts (code, juz, name)
  select p_code, p_juz, v_name
  where exists (select 1 from public.group_khatmas where code = p_code)
  on conflict (code, juz) do nothing;
  return found;
end $$;

create or replace function public.khatma_done(p_code text, p_juz int, p_name text)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform public.azkari_rate_limit('khatma_write', 60, 60);
  update public.group_khatma_parts
  set done = true
  where code = p_code and juz = p_juz and name = left(trim(coalesce(p_name, '')), 40);
  return found;
end $$;

create or replace function public.khatma_release(p_code text, p_juz int, p_name text)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform public.azkari_rate_limit('khatma_write', 60, 60);
  delete from public.group_khatma_parts
  where code = p_code and juz = p_juz and not done
    and name = left(trim(coalesce(p_name, '')), 40);
  return found;
end $$;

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

-- ============ Push: حدّ إنشاء الاشتراكات الجديدة ============
-- تحديث اشتراك موجود (نفس endpoint) حدّه أوسع؛ إنشاء endpoints
-- جديدة محدود لكل متصل وللإجمالي حتى لا تُغرق القاعدة باشتراكات وهمية.
create or replace function public.upsert_push_subscription(
  p_endpoint text, p_p256dh text, p_auth text, p_enabled boolean,
  p_interval int, p_quiet_start text, p_quiet_end text, p_types jsonb, p_timezone text
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_endpoint is null or length(p_endpoint) not between 20 and 2048
     or p_endpoint !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/'
     or p_p256dh is null or p_p256dh !~ '^[A-Za-z0-9_-]{80,120}$'
     or p_auth is null or p_auth !~ '^[A-Za-z0-9_-]{16,64}$'
     or p_interval not in (15, 30, 60, 120)
     or p_quiet_start !~ '^([01]\d|2[0-3]):[0-5]\d$'
     or p_quiet_end !~ '^([01]\d|2[0-3]):[0-5]\d$'
     or p_timezone is null or p_timezone !~ '^[A-Za-z_]+(/[A-Za-z_+-]+){0,2}$'
     or jsonb_typeof(p_types) <> 'object'
     or length(p_types::text) > 200
     or exists (select 1 from jsonb_object_keys(p_types) k
                where k not in ('adhkar','verses','facts','salawat')) then
    raise exception 'invalid push subscription';
  end if;
  if exists (select 1 from public.push_subscriptions where endpoint = p_endpoint) then
    perform public.azkari_rate_limit('push_update', 60, 60);
  else
    perform public.azkari_rate_limit('push_create', 5, 3600);
    perform public.azkari_rate_limit('push_create_global', 500, 3600);
  end if;
  insert into public.push_subscriptions as s
    (endpoint, p256dh, auth, enabled, interval_minutes, quiet_start, quiet_end, types, timezone, updated_at)
  values (p_endpoint, p_p256dh, p_auth, coalesce(p_enabled, true), p_interval,
          p_quiet_start, p_quiet_end, p_types, left(coalesce(p_timezone, 'Asia/Riyadh'), 64), now())
  on conflict (endpoint) do update set
    p256dh = excluded.p256dh, auth = excluded.auth, enabled = excluded.enabled,
    interval_minutes = excluded.interval_minutes, quiet_start = excluded.quiet_start,
    quiet_end = excluded.quiet_end, types = excluded.types,
    timezone = excluded.timezone, updated_at = now();
end $$;

revoke all on function public.upsert_push_subscription(text,text,text,boolean,int,text,text,jsonb,text) from public;
grant execute on function public.upsert_push_subscription(text,text,text,boolean,int,text,text,jsonb,text) to anon, authenticated;

-- ============ البوتات: منع التكرار الذرّي ============
-- حجز موعد النشر التلقائي (موعد واحد = منشور واحد) وحجز update_id
-- حتى لا يكرر retry من تيليغرام أو Cron تنفيذاً واحداً.
create table if not exists public.bot_auto_claims (
  slot text primary key,
  claimed_at timestamptz not null default now()
);
create table if not exists public.bot_processed_updates (
  bot text not null,
  update_id bigint not null,
  processed_at timestamptz not null default now(),
  primary key (bot, update_id)
);
alter table public.bot_auto_claims enable row level security;
alter table public.bot_processed_updates enable row level security;
revoke all on table public.bot_auto_claims, public.bot_processed_updates
  from public, anon, authenticated;
grant select, insert, update, delete
  on public.bot_auto_claims, public.bot_processed_updates to service_role;
