import { check, db, digest, endpoint, HttpError, json, limit } from '../../../lib/hawks';
import { FEATURES, INDUSTRIES } from '../../../lib/templates';

const s = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
// 'visit' = opened /build, 'ping' = still on the page (only refreshes updated_at).
const STEPS = ['visit', 'industry', 'intent', 'detail', 'business', 'features', 'style', 'first', 'discover', 'phone', 'email', 'logo', 'built'];

export const POST = endpoint(async request => {
  const body = await json(request);
  const id = s(body?.id, 36), token = s(body?.token, 64);
  if (!/^[a-f0-9-]{36}$/i.test(id) || !/^[a-f0-9]{32,64}$/i.test(token)) throw new HttpError(400, 'Invalid session.');
  if (!process.env.SUPABASE_URL) return Response.json({ saved: false });
  const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local';
  await limit(['lead-ip:' + ip, 300], ['lead:' + id, 120]);
  const hash = digest(token);
  const now = new Date().toISOString();
  const existing = check(await db().from('hawks_leads').select('token_hash,completed_at').eq('id', id).maybeSingle());
  if (existing && existing.token_hash !== hash) throw new HttpError(403, 'Invalid session.');

  if (existing?.completed_at) return Response.json({ saved: true });
  if (body?.step === 'built') throw new HttpError(409, 'Complete phone verification before registering the app.');

  if (body?.step === 'ping') {
    if (existing) check(await db().from('hawks_leads').update({ updated_at: now }).eq('id', id));
    return Response.json({ saved: Boolean(existing) });
  }

  const d = body?.data || {};
  const email = s(d.email, 254).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  const phone = s(d.phone, 20);
  if (phone && !/^\+1\d{10}$/.test(phone)) throw new HttpError(400, 'Enter a valid US mobile number.');
  const row = {
    ...(phone ? { phone } : {}),
    first_name: s(d.first, 60), email, business_name: s(d.business, 80),
    industry: Object.hasOwn(INDUSTRIES, d.industry) ? INDUSTRIES[d.industry].label : '', idea: s(d.idea, 300), intent: s(d.intent, 20),
    features: Array.isArray(d.features) ? d.features.filter(k => Object.hasOwn(FEATURES, k)).slice(0, 10) : [],
    color: s(d.color, 9), style: s(d.style, 12), step: STEPS.includes(body?.step) ? body.step : '',
    updated_at: now,
    // Business details from the chat (industry question, discovery channels, logo).
    details: {
      answers: Array.isArray(d.detail) ? d.detail.filter(x => typeof x === 'string').map(x => x.slice(0, 60)).slice(0, 12) : [],
      discovery: Array.isArray(d.discover) ? d.discover.filter(x => typeof x === 'string').map(x => x.slice(0, 60)).slice(0, 12) : [],
      logo: d.logo === 'yes' ? 'yes' : d.logo === 'no' ? 'no' : '',
      question: s(d.detailQ, 120),
    },
  };
  // If the 'details' column hasn't been added in Supabase yet, save everything else.
  const run = async r => {
    const res = existing ? await db().from('hawks_leads').update(r).eq('id', id).is('completed_at', null) : await db().from('hawks_leads').insert({ id, token_hash: hash, ...r, created_at: now });
    if (res.error && r.details && /details/.test(res.error.message || '')) { const { details, ...rest } = r; return run(rest); }
    return check(res);
  };
  if (existing && row.step === 'visit') return Response.json({ saved: true });
  await run(row);
  return Response.json({ saved: true });
});
