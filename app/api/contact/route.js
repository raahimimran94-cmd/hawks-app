import { conversionConfig, recordMetaConversion } from '../../../lib/meta-conversions';
import { check, db, endpoint, HttpError, json, limit } from '../../../lib/hawks';

const clean = (value, size) => typeof value === 'string' ? value.trim().slice(0, size) : '';

export const POST = endpoint(async request => {
  const body = await json(request);
  const name = clean(body?.name, 120);
  const phone = clean(body?.phone, 40);
  const email = clean(body?.email, 254).toLowerCase();
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter your name and a valid email address.');
  if (!process.env.SUPABASE_URL) throw new HttpError(503, 'The contact form is not connected yet. Please email us instead.');
  await limit(['contact-ip:' + (request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local'), 8]);
  const saved = check(await db().from('hawks_contacts').insert({ name, phone, email }).select('id').single());
  const meta = await recordMetaConversion(request, conversionConfig(request, body.metaConsent), {
    eventName: 'Lead', sourceId: saved.id, path: '/', name, phone, email,
  });
  return Response.json({ ok: true, meta });
});
