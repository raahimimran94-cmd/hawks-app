import { db, endpoint, HttpError, json, limit, check } from '../../../lib/hawks';

const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const industries = new Set(['real-estate', 'salon-beauty', 'fitness', 'restaurant', 'healthcare', 'ecommerce', 'home-services', 'education', 'other']);
const stages = new Set(['exploring', 'have-preview', 'ready-to-build', 'existing-app']);
const timelines = new Set(['', 'asap', '1-3-months', '3-6-months', '6-plus-months']);
const budgets = new Set(['', 'under-5k', '5k-15k', '15k-30k', '30k-plus']);
const contactPrefs = new Set(['email', 'call', 'video']);

function safeUrl(value, label) {
  const raw = clean(value, 2048);
  if (!raw) return '';
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Unsupported protocol');
    return url.toString();
  } catch {
    throw new HttpError(400, `Enter a valid ${label} URL.`);
  }
}

function safeReferrer(value) {
  const raw = clean(value, 1000);
  if (!raw) return '';
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    return url.origin + url.pathname;
  } catch {
    return '';
  }
}

export const POST = endpoint(async request => {
  const body = await json(request);
  if (clean(body?.website, 200)) return Response.json({ ok: true });

  const name = clean(body?.name, 120);
  const email = clean(body?.email, 254).toLowerCase();
  const phone = clean(body?.phone, 40);
  const company = clean(body?.company, 160);
  const industry = clean(body?.industry, 40);
  const stage = clean(body?.stage, 40);
  const previewUrl = safeUrl(body?.preview_url, 'preview');
  const timeline = clean(body?.timeline, 40);
  const budget = clean(body?.budget, 40);
  const message = clean(body?.message, 4000);
  const contactPref = clean(body?.contact_pref, 20);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter your name and a valid email address.');
  if (!industries.has(industry)) throw new HttpError(400, 'Choose a valid industry.');
  if (!stages.has(stage)) throw new HttpError(400, 'Choose your current app stage.');
  if (!timelines.has(timeline)) throw new HttpError(400, 'Choose a valid launch timeline.');
  if (!budgets.has(budget)) throw new HttpError(400, 'Choose a valid budget range.');
  if (!message) throw new HttpError(400, 'Tell us what you want the app to do.');
  if (!contactPrefs.has(contactPref)) throw new HttpError(400, 'Choose how you would like us to contact you.');
  if (!process.env.SUPABASE_URL) throw new HttpError(503, 'The expert request form is unavailable right now. Please try again later.');

  const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local';
  await limit(['expert-lead-ip:' + ip, 8]);

  const topic = clean(body?.topic, 100);
  if (topic && !/^[a-z0-9-]+$/i.test(topic)) throw new HttpError(400, 'Invalid request topic.');
  const utm = key => clean(body?.[key], 200);
  const saved = check(await db().from('hawks_expert_leads').insert({
    name,
    email,
    phone,
    company,
    industry,
    stage,
    preview_url: previewUrl,
    timeline,
    budget,
    message,
    contact_pref: contactPref,
    source_page: safeReferrer(body?.source_page),
    topic,
    utm_source: utm('utm_source'),
    utm_medium: utm('utm_medium'),
    utm_campaign: utm('utm_campaign'),
    utm_term: utm('utm_term'),
    utm_content: utm('utm_content'),
  }).select('id').single());

  return Response.json({ ok: true, id: saved.id });
});
