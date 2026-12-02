import { DatabaseSync } from 'node:sqlite';
import { createClient } from '@supabase/supabase-js';

const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const source = new DatabaseSync(process.env.LEGACY_SQLITE_PATH || 'data/firstbuild.sqlite', { readOnly:true });
const accounts = new Map();
for (let page = 1; ; page++) {
  const { data, error } = await client.auth.admin.listUsers({ page, perPage: 200 });
  if (error) throw error;
  for (const user of data.users) if (user.email_confirmed_at) accounts.set(user.email?.toLowerCase(), user.id);
  if (!data.nextPage || data.users.length === 0) break;
}
let transferred = 0;
let skipped = 0;
for (const row of source.prepare('select p.id, p.draft, p.created, u.name, u.email from previews p join users u on u.id = p.user_id').iterate()) {
  const owner = accounts.get(row.email.toLowerCase());
  if (!owner) { skipped++; continue; }
  const created = new Date(row.created.replace(' ', 'T') + 'Z').toISOString();
  const { error } = await client.from('hawks_drafts').upsert({
    id:row.id, owner, name:row.name, email:row.email, config:JSON.parse(row.draft),
    started_at:created, updated_at:created, signup_at:created, generated_at:created,
  }, { onConflict:'id', ignoreDuplicates:true });
  if (error) throw new Error('Preview import failed: ' + error.code);
  transferred++;
}
source.close();
console.log({ processed: transferred, missingConfirmedAccount: skipped });
if (skipped) process.exitCode = 1;
