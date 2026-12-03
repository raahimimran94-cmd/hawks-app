import { check, db, digest, endpoint, HttpError, json, limit } from '../../../lib/hawks';
import { FEATURES, INDUSTRIES } from '../../../lib/templates';

const s = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
// 'visit' = opened /build, 'ping' = still on the page (only refreshes updated_at).
const STEPS = ['visit', 'industry', 'intent', 'first', 'business', 'email', 'features', 'style', 'built'];

export const POST = endpoint(async request => {
  const body = await json(request);
  const id = s(body?.id, 36), token = s(body?.token, 64);
  if (!/^[a-f0-9-]{36}$/i.test(id) || !/^[a-f0-9]{32,64}$/i.test(token)) throw new HttpError(400, 'Invalid session.');
  if (!process.env.SUPABASE_URL) return Response.json({ saved: false });
  const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local';
  await limit(['lead-ip:' + ip, 300], ['lead:' + id, 120]);
  const hash = digest(token);
  const now = new Date().toISOString();
  const existing = check(await db().from('hawks_leads').select('token_hash').eq('id', id).maybeSingle());
  if (existing && existing.token_hash !== hash) throw new HttpError(403, 'Invalid session.');

  if (body?.step === 'ping') {
    if (existing) check(await db().from('hawks_leads').update({ updated_at: now }).eq('id', id));
    return Response.json({ saved: Boolean(existing) });
  }

  const d = body?.data || {};
  const email = s(d.email, 254).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  const row = {
    first_name: s(d.first, 60), email, phone: s(d.phone, 24).replace(/[^0-9+ ()-]/g, ''), business_name: s(d.business, 80),
    industry: Object.hasOwn(INDUSTRIES, d.industry) ? INDUSTRIES[d.industry].label : '', idea: s(d.idea, 300), intent: s(d.intent, 20),
    features: Array.isArray(d.features) ? d.features.filter(k => Object.hasOwn(FEATURES, k)).slice(0, 10) : [],
    color: s(d.color, 9), style: s(d.style, 12), step: STEPS.includes(body?.step) ? body.step : '', app_code: s(d.code, 4000),
    updated_at: now,
  };
  if (row.step === 'built') row.completed_at = now;
  if (existing) {
    if (row.step === 'visit') return Response.json({ saved: true });
    check(await db().from('hawks_leads').update(row).eq('id', id));
  } else check(await db().from('hawks_leads').insert({ id, token_hash: hash, ...row, created_at: now }));
  return Response.json({ saved: true });
});
