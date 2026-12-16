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

alter table public.hawks_expert_leads enable row level security;
revoke all on public.hawks_expert_leads from anon, authenticated;
grant all on public.hawks_expert_leads to service_role;
