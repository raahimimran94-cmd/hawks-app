import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';

import { siteOrigin, secureCookies, isSameOrigin } from './site-url';

export const origin = siteOrigin;
const url = () => process.env.SUPABASE_URL;
const cookie = 'hawks_draft';
export const digest = value => createHash('sha256').update(value).digest('hex');
export const db = () => createClient(url(), process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
export async function auth(write = false) {
  const jar = await cookies();
  return createServerClient(url(), process.env.SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: { httpOnly: true, sameSite: 'lax', secure: secureCookies() },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: changes => { if (write) changes.forEach(({ name, value, options }) => jar.set(name, value, options)); },
    },
  });
}
export async function user() {
  if (!url()) return null;
  const client = await auth();
  return (await client.auth.getUser()).data.user;
}
export function isSuperAdmin(account) {
  return Boolean(account?.email_confirmed_at && account.email?.toLowerCase() === 'traheel05@gmail.com');
}
export async function isAdmin(account) {
  if (!account) return false;
  if (isSuperAdmin(account)) return true;
  return Boolean(check(await db().from('hawks_admins').select('user_id').eq('user_id', account.id).maybeSingle()));
}
export function check(result) {
  if (result.error) throw result.error;
  return result.data;
}
export async function draftHash() {
  const token = (await cookies()).get(cookie)?.value;
  return token && /^[a-f0-9]{64}$/.test(token) ? digest(token) : null;
}
export async function draft() {
  const hash = await draftHash();
  if (!hash || !url()) return null;
  return check(await db().from('hawks_drafts').select('*').eq('token_hash', hash).is('owner', null).maybeSingle());
}
export async function issueDraftCookie() {
  const token = randomBytes(32).toString('hex');
  (await cookies()).set(cookie, token, { httpOnly: true, secure: secureCookies(), sameSite: 'lax', path: '/', maxAge: 2592000 });
  return digest(token);
}
export async function createDraft(hash) {
  const table = () => db().from('hawks_drafts');
  check(await table().upsert({ token_hash: hash }, { onConflict: 'token_hash', ignoreDuplicates: true }));
  return check(await table().select('*').eq('token_hash', hash).is('owner', null).single());
}
export async function clearDraft() {
  (await cookies()).delete(cookie);
}
export async function latest(account) {
  return check(await db().from('hawks_drafts').select('id,generated_at').eq('owner', account.id)
    .order('updated_at', { ascending: false }).limit(1).maybeSingle());
}
export async function claim(account, row, requirePending = false) {
  if (!row?.config || (requirePending && row.pending_owner !== account.id)
      || (row.pending_owner && row.pending_owner !== account.id)) return null;
  const now = new Date().toISOString();
  let query = db().from('hawks_drafts').update({
    owner: account.id, name: row.name || account.user_metadata?.name || null, email: account.email,
    signup_at: now, updated_at: now, token_hash: null, pending_owner: null,
  }).eq('id', row.id).eq('version', row.version).eq('token_hash', row.token_hash).is('owner', null);
  query = row.pending_owner ? query.eq('pending_owner', account.id) : query.is('pending_owner', null);
  const claimed = check(await query.select('id').maybeSingle());
  if (claimed) await clearDraft();
  return claimed;
}
export async function limit(...buckets) {
  for (const [key, ceiling] of buckets) {
    if (!check(await db().rpc('hawks_limit', { bucket: digest(key), ceiling }))) {
      throw new HttpError(429, 'Too many attempts. Please try again in a few minutes.');
    }
  }
}
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function endpoint(handler) {
  return async request => {
    try {
      if (request.method !== 'GET' && !isSameOrigin(request)) {
        throw new HttpError(403, 'Request origin is invalid.');
      }
      return await handler(request);
    } catch (error) {
      if (!(error instanceof HttpError)) console.error('Hawks request failed', error.code || error.name);
      return Response.json({ message: error instanceof HttpError ? error.message : 'Hawks could not complete the request. Check the connection and try again.' },
        { status: error.status || 503 });
    }
  };
}
export async function json(request) {
  const raw = await request.text();
  if (raw.length > 8192) throw new HttpError(413, 'Request is too large.');
  try { return JSON.parse(raw); } catch { throw new HttpError(400, 'Invalid request.'); }
}
