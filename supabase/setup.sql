-- =====================================================================
-- Hawk Horizon Digital: complete database setup
-- Run this whole file ONCE in Supabase → SQL Editor → New query → Run.
-- It is safe to run again: it only creates what is missing.
-- =====================================================================

-- 1. Chat leads (every person who uses the app builder)
create table if not exists public.hawks_leads (
  id uuid primary key,
  token_hash text not null,
  first_name text not null default '',
  email text not null default '',
  phone text not null default '',
  business_name text not null default '',
  industry text not null default '',
  idea text not null default '',
  intent text not null default '',
  features text[] not null default '{}',
  color text not null default '',
  style text not null default '',
  step text not null default '',
  app_code text not null default '',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.hawks_leads add column if not exists phone text not null default '';
alter table public.hawks_leads add column if not exists phone_verified boolean not null default false;
alter table public.hawks_leads add column if not exists details jsonb not null default '{}'::jsonb;
create index if not exists hawks_leads_updated on public.hawks_leads(updated_at desc);

-- 2. Contact form messages (home page "You already have the idea" form)
create table if not exists public.hawks_contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null default '',
  email text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);
alter table public.hawks_contacts
  add column if not exists status text not null default 'new',
  add column if not exists meeting_date date,
  add column if not exists meeting_time time without time zone,
  add column if not exists meeting_time_zone text not null default '',
  add column if not exists meeting_purpose text not null default '',
  add column if not exists meeting_message text not null default '',
  add column if not exists app_code text not null default '';
create index if not exists hawks_contacts_created on public.hawks_contacts(created_at desc);

-- 3. App specialist enquiries (the public /contact form)
create table if not exists public.hawks_expert_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  company text not null default '',
  industry text not null,
  stage text not null,
  preview_url text not null default '',
  timeline text not null default '',
  budget text not null default '',
  message text not null,
  contact_pref text not null default 'email',
  source_page text not null default '',
  topic text not null default '',
  utm_source text not null default '',
  utm_medium text not null default '',
  utm_campaign text not null default '',
  utm_term text not null default '',
  utm_content text not null default '',
  status text not null default 'new',
  created_at timestamptz not null default now()
);
create index if not exists hawks_expert_leads_created on public.hawks_expert_leads(created_at desc);
create index if not exists hawks_expert_leads_status on public.hawks_expert_leads(status, created_at desc);

-- 4. Admin accounts (which logged-in users can open /admin)
create table if not exists public.hawks_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- 5. Rate limiting (stops spam on forms and logins)
create table if not exists public.hawks_limits (
  key text primary key,
  hits integer not null,
  expires timestamptz not null
);
create or replace function public.hawks_limit(bucket text, ceiling integer)
returns boolean language sql set search_path = '' as $$
 insert into public.hawks_limits as limits values (bucket, 1, now() + interval '10 minutes')
 on conflict (key) do update set
 hits = case when limits.expires <= now() then 1 else limits.hits + 1 end,
 expires = case when limits.expires <= now() then excluded.expires else limits.expires end
 returning hits <= ceiling;
$$;

-- 6. Legacy previews (used by the older /preview and /generate pages)
create table if not exists public.hawks_drafts (
 id uuid primary key default gen_random_uuid(),
 token_hash text unique,
 owner uuid references auth.users(id) on delete cascade,
 pending_owner uuid references auth.users(id) on delete set null,
 name text, email text,
 answers jsonb not null default '[]' check (jsonb_typeof(answers) = 'array'),
 history jsonb not null default '[]' check (jsonb_typeof(history) = 'array'),
 config jsonb check (config is null or jsonb_typeof(config) = 'object'),
 last_completed_step text generated always as (answers -> -1 ->> 'id') stored,
 original_idea text generated always as (history -> 0 -> 'value' ->> 'idea') stored,
 business_name text generated always as (coalesce(answers -> 2 ->> 'value', config ->> 'name')) stored,
 industry text generated always as (coalesce(answers -> 0 -> 'value' ->> 'category', config ->> 'category')) stored,
 version integer not null default 0 check (version >= 0),
 started_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 progress_at timestamptz, signup_at timestamptz, generated_at timestamptz, opened_at timestamptz
);
create index if not exists hawks_owner on public.hawks_drafts(owner, updated_at desc);
create index if not exists hawks_activity on public.hawks_drafts(updated_at desc, id);

-- 7. Security: only the website's server (service role) can read or write.
alter table public.hawks_leads enable row level security;
alter table public.hawks_contacts enable row level security;
alter table public.hawks_admins enable row level security;
alter table public.hawks_limits enable row level security;
alter table public.hawks_drafts enable row level security;
alter table public.hawks_expert_leads enable row level security;
revoke all on public.hawks_leads, public.hawks_contacts, public.hawks_expert_leads, public.hawks_admins, public.hawks_limits, public.hawks_drafts from anon, authenticated;
grant all on public.hawks_leads, public.hawks_contacts, public.hawks_expert_leads, public.hawks_admins, public.hawks_limits, public.hawks_drafts to service_role;
revoke all on function public.hawks_limit(text, integer) from public, anon, authenticated;
grant execute on function public.hawks_limit(text, integer) to service_role;

-- =====================================================================
-- AFTER creating your admin user in Authentication → Users,
-- run this line (change the email to yours) to give it admin access:
--
-- insert into public.hawks_admins (user_id) select id from auth.users where email = 'you@yourcompany.com' on conflict do nothing;
-- =====================================================================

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

create table if not exists public.hawks_meta_conversions (
  id uuid primary key default gen_random_uuid(),
  event_name text not null check (event_name in ('Lead', 'Schedule')),
  source_id uuid not null,
  created_at timestamptz not null default now()
);

create table if not exists public.hawks_meta_conversion_keys (
  identity_key text primary key,
  event_id uuid not null references public.hawks_meta_conversions(id)
);

alter table public.hawks_meta_conversions enable row level security;
alter table public.hawks_meta_conversion_keys enable row level security;
revoke all on public.hawks_meta_conversions, public.hawks_meta_conversion_keys from public, anon, authenticated;
grant select, insert on public.hawks_meta_conversions, public.hawks_meta_conversion_keys to service_role;

create or replace function public.hawks_claim_meta_conversion(p_event text, p_source uuid, p_keys text[])
returns table (id uuid, created_at timestamptz)
language plpgsql set search_path = '' as $$
declare
  claimed public.hawks_meta_conversions%rowtype;
  existing uuid;
begin
  if coalesce(cardinality(p_keys), 0) = 0 then return; end if;

  -- Lock by event type so overlapping email/phone claims serialize even when
  -- neither identity key exists yet. The lock ends with this short transaction.
  perform pg_advisory_xact_lock(1140455038, case when p_event = 'Lead' then 1 else 2 end);
  select k.event_id into existing
    from public.hawks_meta_conversion_keys k
    join public.hawks_meta_conversions c on c.id = k.event_id
    where k.identity_key = any(p_keys) and c.event_name = p_event
    order by c.created_at, c.id
    limit 1;

  if existing is null then
    insert into public.hawks_meta_conversions (event_name, source_id)
    values (p_event, p_source) returning * into claimed;
    existing := claimed.id;
  end if;

  -- Attach newly learned aliases even when the person already has a Lead.
  insert into public.hawks_meta_conversion_keys (identity_key, event_id)
    select distinct unnest(p_keys), existing on conflict (identity_key) do nothing;

  if claimed.id is not null then
    return query select claimed.id, claimed.created_at;
  end if;
end;
$$;
revoke all on function public.hawks_claim_meta_conversion(text, uuid, text[]) from public, anon, authenticated;
grant execute on function public.hawks_claim_meta_conversion(text, uuid, text[]) to service_role;
