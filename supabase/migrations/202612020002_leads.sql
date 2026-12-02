create table public.hawks_leads (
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
create index hawks_leads_updated on public.hawks_leads(updated_at desc);
alter table public.hawks_leads enable row level security;
revoke all on public.hawks_leads from anon, authenticated;
grant all on public.hawks_leads to service_role;
