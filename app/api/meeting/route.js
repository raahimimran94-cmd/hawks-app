import { conversionConfig, recordMetaConversion } from '../../../lib/meta-conversions';
import { check, db, endpoint, HttpError, json, limit } from '../../../lib/hawks';
import { decodeApp } from '../../../lib/templates';
import { sendMeetingConfirmation } from '../../../lib/meeting-email';
import { meetingDateWindow, validMeetingZone } from '../../../lib/meeting-time';

const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';

export const POST = endpoint(async request => {
  const body = await json(request);
  const name = clean(body?.name, 120);
  const email = clean(body?.email, 254).toLowerCase();
  const date = clean(body?.date, 20);
  const time = typeof body?.time === 'string' ? body.time.trim() : '';
  const timeZone = typeof body?.timeZone === 'string' ? body.timeZone.trim() : '';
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
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new HttpError(400, 'Choose a valid meeting time.');
  if (timeZone.length > 80 || !validMeetingZone(timeZone)) throw new HttpError(400, 'Choose a valid time zone.');
  const dateWindow = meetingDateWindow(timeZone);
  if (date < dateWindow.min || date > dateWindow.max) throw new HttpError(400, 'Choose a date within the next 7 days.');
  if (!purpose) throw new HttpError(400, 'Enter a meeting purpose.');
  const app = typeof appCode === 'string' && /^[A-Za-z0-9_-]{1,4000}$/.test(appCode) ? decodeApp(appCode) : null;
  if (!app) {
    throw new HttpError(400, 'Open a completed app before requesting a meeting.');
  }
  if (typeof requestId !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(requestId)) {
    throw new HttpError(400, 'Reopen the meeting form and try again.');
  }
  if (!process.env.SUPABASE_URL) throw new HttpError(503, 'Meeting requests are unavailable right now.');

  await limit(['meeting-ip:' + (request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local'), 8]);
  const inserted = check(await db().from('hawks_contacts').upsert({
    id: requestId, name, email, meeting_date: date, meeting_time: time, meeting_time_zone: timeZone,
    meeting_purpose: purpose,
    meeting_message: message, app_code: appCode,
  }, { onConflict: 'id', ignoreDuplicates: true }).select('id').maybeSingle());
  const meta = inserted ? await recordMetaConversion(request, conversionConfig(request, body.metaConsent), {
    eventName: 'Schedule', sourceId: inserted.id, path: '/app', name, email,
    meeting: [appCode, date, time, timeZone],
  }) : null;
  let emailSent = false;
  if (inserted) {
    try {
      emailSent = await sendMeetingConfirmation({ name, email, date, time, timeZone, appCode, appName: app.n });
    } catch (error) {
      console.error('Meeting confirmation email failed', error.code || error.name);
    }
  }
  return Response.json({ ok: true, emailSent, meta });
});
