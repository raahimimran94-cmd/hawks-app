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
