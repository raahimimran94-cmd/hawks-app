alter table public.hawks_contacts
  add column if not exists meeting_time time without time zone,
  add column if not exists meeting_time_zone text not null default '';
