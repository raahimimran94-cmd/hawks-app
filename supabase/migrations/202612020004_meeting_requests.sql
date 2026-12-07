alter table public.hawks_contacts
  add column if not exists status text not null default 'new',
  add column if not exists meeting_date date,
  add column if not exists meeting_purpose text not null default '',
  add column if not exists meeting_message text not null default '',
  add column if not exists app_code text not null default '';
