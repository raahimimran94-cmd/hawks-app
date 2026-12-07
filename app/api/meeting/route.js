import { check, db, endpoint, HttpError, json, limit } from '../../../lib/hawks';
import { decodeApp } from '../../../lib/templates';

const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';

export const POST = endpoint(async request => {
  const body = await json(request);
  const name = clean(body?.name, 120);
  const email = clean(body?.email, 254).toLowerCase();
  const date = clean(body?.date, 20);
  const purpose = clean(body?.purpose, 120);
  const message = clean(body?.message, 500);
  const appCode = body?.appCode;
  const requestId = body?.id;

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'Enter your name and a valid email address.');
  }
  const epoch = Date.parse(date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(epoch) || new Date(epoch).toISOString().slice(0, 10) !== date) {
    throw new HttpError(400, 'Choose a valid meeting date.');
  }
  if (!purpose) throw new HttpError(400, 'Enter a meeting purpose.');
  if (typeof appCode !== 'string' || !/^[A-Za-z0-9_-]{1,4000}$/.test(appCode) || !decodeApp(appCode)) {
    throw new HttpError(400, 'Open a completed app before requesting a meeting.');
  }
  if (typeof requestId !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(requestId)) {
    throw new HttpError(400, 'Reopen the meeting form and try again.');
  }
  if (!process.env.SUPABASE_URL) throw new HttpError(503, 'Meeting requests are unavailable right now.');

  await limit(['meeting-ip:' + (request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local'), 8]);
  check(await db().from('hawks_contacts').upsert({
    id: requestId, name, email, meeting_date: date, meeting_purpose: purpose,
    meeting_message: message, app_code: appCode,
  }, { onConflict: 'id', ignoreDuplicates: true }));
  return Response.json({ ok: true });
});
