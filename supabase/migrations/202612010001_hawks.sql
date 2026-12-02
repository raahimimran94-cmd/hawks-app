create table public.hawks_drafts (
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
 progress_at timestamptz,
 signup_at timestamptz,
 generated_at timestamptz,
 opened_at timestamptz
);
create index hawks_owner on public.hawks_drafts(owner, updated_at desc);
create index hawks_activity on public.hawks_drafts(updated_at desc, id);
create table public.hawks_admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table public.hawks_limits (key text primary key, hits integer not null, expires timestamptz not null);
alter table public.hawks_drafts enable row level security;
alter table public.hawks_admins enable row level security;
alter table public.hawks_limits enable row level security;
revoke all on public.hawks_drafts, public.hawks_admins, public.hawks_limits from anon, authenticated;
grant all on public.hawks_drafts, public.hawks_admins, public.hawks_limits to service_role;

create function public.hawks_limit(bucket text, ceiling integer)
returns boolean language sql set search_path = '' as $$
 insert into public.hawks_limits as limits values (bucket, 1, now() + interval '10 minutes')
 on conflict (key) do update set
 hits = case when limits.expires <= now() then 1 else limits.hits + 1 end,
 expires = case when limits.expires <= now() then excluded.expires else limits.expires end
 returning hits <= ceiling;
$$;
revoke all on function public.hawks_limit(text, integer) from public, anon, authenticated;
grant execute on function public.hawks_limit(text, integer) to service_role;
