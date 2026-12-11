create table if not exists public.hawks_phone_builds (
  phone text primary key check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  owner_hash text not null,
  lead_id uuid not null,
  app_code text,
  recovery_email text,
  sms_after timestamptz not null default '-infinity'
);
alter table public.hawks_phone_builds enable row level security;
revoke all on public.hawks_phone_builds from public, anon, authenticated;
grant select, insert, update on public.hawks_phone_builds to service_role;

-- Keep the first completed, SMS-verified app for each legacy phone.
with canonical as (
  select id, token_hash, email, app_code, completed_at,
    '+' || regexp_replace(regexp_replace(phone, '^\+([0-9]{1,3})[[:space:]]+\+\1', '+\1'), '[^0-9]', '', 'g') as raw_phone
  from public.hawks_leads
  where phone_verified and completed_at is not null and app_code <> ''
), normalized as (
  select *, regexp_replace(raw_phone, '^\+11([0-9]{10})$', '+1\1') as phone
  from canonical
)
insert into public.hawks_phone_builds (phone, owner_hash, lead_id, app_code, recovery_email)
select distinct on (phone) phone, token_hash, id, app_code, email
from normalized where phone ~ '^\+[1-9][0-9]{7,14}$'
order by phone, completed_at, id
on conflict (phone) do nothing;

create or replace function public.hawks_reserve_build_sms(p_phone text, p_owner text, p_lead uuid)
returns boolean language sql set search_path = '' as $$
  with reserved as (
    insert into public.hawks_phone_builds as builds (phone, owner_hash, lead_id, sms_after)
    values (p_phone, p_owner, p_lead, now() + interval '30 seconds')
    on conflict (phone) do update set owner_hash = excluded.owner_hash,
      lead_id = excluded.lead_id, sms_after = excluded.sms_after
    where builds.app_code is null and builds.sms_after <= now()
    returning 1
  )
  select exists(select 1 from reserved);
$$;
revoke all on function public.hawks_reserve_build_sms(text, text, uuid) from public, anon, authenticated;
grant execute on function public.hawks_reserve_build_sms(text, text, uuid) to service_role;

create or replace function public.hawks_complete_phone_build(
  p_phone text, p_owner text, p_lead uuid, p_code text, p_verified boolean
) returns boolean language plpgsql set search_path = '' as $$
declare
  saved_email text;
begin
  select email into saved_email from public.hawks_leads
    where id = p_lead and token_hash = p_owner and completed_at is null for update;
  if not found then return false; end if;

  if p_verified then
    update public.hawks_phone_builds set app_code = p_code, recovery_email = saved_email
      where phone = p_phone and owner_hash = p_owner and lead_id = p_lead and app_code is null;
  else
    insert into public.hawks_phone_builds (phone, owner_hash, lead_id, app_code, recovery_email)
      values (p_phone, p_owner, p_lead, p_code, saved_email)
      on conflict (phone) do nothing;
  end if;

  if not found then return false; end if;

  update public.hawks_leads set phone = p_phone, app_code = p_code,
    phone_verified = p_verified, step = 'built', completed_at = now(), updated_at = now()
    where id = p_lead;
  return true;
end;
$$;
revoke all on function public.hawks_complete_phone_build(text, text, uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.hawks_complete_phone_build(text, text, uuid, text, boolean) to service_role;
