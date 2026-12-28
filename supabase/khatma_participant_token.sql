-- رمز مشارك مستقل للختمة الجماعية (2026-12-28) — لا يُشغَّل على
-- الإنتاج إلا باعتماد المستخدم الصريح. يُشغَّل بعد security_hardening.sql
-- (الخطوة 5 في supabase/README.md) وهو idempotent وقابل لإعادة التشغيل.
--
-- المشكلة: كان الاسم الظاهر + رمز الدعوة هوية الحاجز، فأي شخص معه
-- الرابط يقدر يتمّم أو يحرّر جزء غيره بكتابة اسمه.
-- الحل: كل جهاز يولّد رمزاً عشوائياً 64 خانة hex لكل ختمة ويحفظه
-- محلياً؛ القاعدة تخزّن بصمته sha256 فقط في participant_token_hash.
-- الحجوزات الجديدة بلا رمز صحيح تُرفض، والإتمام/التحرير لحجز له
-- بصمة يشترطان الرمز نفسه. الحجوزات القديمة (بصمة null) تبقى
-- بالاسم حتى تنتهي ختماتها — توافق مؤقت موثّق، لا يُمدَّد لحجز جديد.

alter table public.group_khatma_parts
  add column if not exists participant_token_hash text
  check (participant_token_hash is null
         or participant_token_hash ~ '^[a-f0-9]{64}$');

-- الصيغ القديمة بثلاثة وسائط تُحذف حتى لا تبقى طريقاً جانبياً؛
-- الصيغة الجديدة p_token افتراضياً null فتعمل النداءات القديمة
-- للإتمام/التحرير على الحجوزات القديمة فقط، وتُرفض للحجز الجديد.
drop function if exists public.khatma_claim(text, int, text);
drop function if exists public.khatma_done(text, int, text);
drop function if exists public.khatma_release(text, int, text);

create or replace function public.khatma_claim(
  p_code text, p_juz int, p_name text, p_token text default null
) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_name text := left(trim(coalesce(p_name, '')), 40);
begin
  perform public.azkari_rate_limit('khatma_write', 60, 60);
  if v_name = '' or p_juz < 1 or p_juz > 30
     or coalesce(p_token, '') !~ '^[a-f0-9]{64}$' then
    return false;
  end if;
  insert into public.group_khatma_parts (code, juz, name, participant_token_hash)
  select p_code, p_juz, v_name,
         encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
  where exists (select 1 from public.group_khatmas where code = p_code)
  on conflict (code, juz) do nothing;
  return found;
end $$;

create or replace function public.khatma_done(
  p_code text, p_juz int, p_name text, p_token text default null
) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform public.azkari_rate_limit('khatma_write', 60, 60);
  update public.group_khatma_parts
  set done = true
  where code = p_code and juz = p_juz
    and name = left(trim(coalesce(p_name, '')), 40)
    and (participant_token_hash is null
         or participant_token_hash =
            encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex'));
  return found;
end $$;

create or replace function public.khatma_release(
  p_code text, p_juz int, p_name text, p_token text default null
) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform public.azkari_rate_limit('khatma_write', 60, 60);
  delete from public.group_khatma_parts
  where code = p_code and juz = p_juz and not done
    and name = left(trim(coalesce(p_name, '')), 40)
    and (participant_token_hash is null
         or participant_token_hash =
            encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex'));
  return found;
end $$;

revoke all on function public.khatma_claim(text, int, text, text) from public;
revoke all on function public.khatma_done(text, int, text, text) from public;
revoke all on function public.khatma_release(text, int, text, text) from public;
grant execute on function public.khatma_claim(text, int, text, text) to anon, authenticated;
grant execute on function public.khatma_done(text, int, text, text) to anon, authenticated;
grant execute on function public.khatma_release(text, int, text, text) to anon, authenticated;

-- تحقق قراءة فقط بعد التطبيق (لا يعرض أي بصمة):
-- select count(*) filter (where participant_token_hash is not null) as token_parts,
--        count(*) filter (where participant_token_hash is null) as legacy_parts
-- from public.group_khatma_parts;
