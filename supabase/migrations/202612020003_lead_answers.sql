alter table public.hawks_leads
  add column if not exists details jsonb not null default '{}'::jsonb,
  add column if not exists phone_verified boolean not null default false;
