create table public.hawks_contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null default '',
  email text not null,
  created_at timestamptz not null default now()
);
create index hawks_contacts_created on public.hawks_contacts(created_at desc);
alter table public.hawks_contacts enable row level security;
revoke all on public.hawks_contacts from anon, authenticated;
grant all on public.hawks_contacts to service_role;
