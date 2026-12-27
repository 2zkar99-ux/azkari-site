-- نبضات اليوم: اشتراكات Web Push
-- يُنفَّذ في Supabase Dashboard → SQL Editor بعد اعتماد هذا التغيير.
-- ترتيب التنفيذ: الخطوة 3 من 4 — راجع supabase/README.md. التعريف الحي لدالة
-- upsert_push_subscription في security_hardening.sql؛ تشغيل هذا الملف بعده
-- يلغي حدّ الإنشاء، فأعد تشغيل التحصين بعده مباشرة إن حدث.
-- لا وصول مباشر للجدول من المتصفح؛ الكتابة عبر RPC مقيّدة فقط،
-- والقراءة للإرسال عبر Edge Function بمفتاح service_role (سرّي، لا يُرسل في المحادثة).
create table if not exists public.push_subscriptions (
  endpoint text primary key check (length(endpoint) between 20 and 2048),
  p256dh text not null check (length(p256dh) between 20 and 512),
  auth text not null check (length(auth) between 8 and 512),
  enabled boolean not null default true,
  interval_minutes int not null default 15 check (interval_minutes in (15, 30, 60, 120)),
  quiet_start text not null default '23:00' check (quiet_start ~ '^\d{2}:\d{2}$'),
  quiet_end text not null default '06:00' check (quiet_end ~ '^\d{2}:\d{2}$'),
  types jsonb not null default '{"adhkar":true,"verses":true,"facts":true,"salawat":true}'::jsonb,
  timezone text not null default 'Asia/Riyadh' check (length(timezone) <= 64),
  last_sent_at timestamptz,
  sent_date date,
  sent_today int not null default 0 check (sent_today >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
revoke all on table public.push_subscriptions from public;
revoke all on table public.push_subscriptions from anon;
revoke all on table public.push_subscriptions from authenticated;
grant all on table public.push_subscriptions to service_role;
-- لا سياسات للمتصفح عمداً: RLS بدون سياسات = لا صفوف مرئية/قابلة للكتابة مباشرة.

-- إنشاء/تحديث اشتراك الجهاز الحالي فقط. endpoint عنوان فريد غير قابل للتخمين عملياً.
create or replace function public.upsert_push_subscription(
  p_endpoint text, p_p256dh text, p_auth text, p_enabled boolean,
  p_interval int, p_quiet_start text, p_quiet_end text, p_types jsonb, p_timezone text
) returns void
language plpgsql security definer set search_path = public as $$
begin
  -- endpoint من خدمة Push معروفة فقط: يمنع SSRF وإرسال طلبات لعناوين عشوائية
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
