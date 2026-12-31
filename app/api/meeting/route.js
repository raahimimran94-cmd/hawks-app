import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import { callbackClock, callbackSlots } from '../../../lib/callback-time';
import { conversionConfig, recordMetaConversion } from '../../../lib/meta-conversions';
import { check, db, endpoint, HttpError, json, limit } from '../../../lib/hawks';
import { decodeApp } from '../../../lib/templates';
import { sendMeetingConfirmation } from '../../../lib/meeting-email';
import { meetingDateWindow, validMeetingZone } from '../../../lib/meeting-time';

const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';

export const POST = endpoint(async request => {
  const body = await json(request);
  const callback = body?.kind === 'callback';
  const immediate = callback && body?.immediate === true;
  const parsedPhone = callback && typeof body?.phone === 'string' ? parsePhoneNumberFromString(body.phone, { extract: false }) : null;
  if (callback && (!parsedPhone?.isValid() || parsedPhone.country !== 'US')) throw new HttpError(400, 'Enter a valid US phone number.');
  const phone = callback ? parsedPhone.number : '';
  const name = clean(body?.name, 120);
  const email = clean(body?.email, 254).toLowerCase();
  let date = clean(body?.date, 20);
  let time = typeof body?.time === 'string' ? body.time.trim() : '';
  const timeZone = typeof body?.timeZone === 'string' ? body.timeZone.trim() : '';
  const purpose = clean(body?.purpose, 120);
  const message = clean(body?.message, 500);
  const appCode = body?.appCode ?? '';
  if (typeof appCode !== 'string') throw new HttpError(400, 'Invalid app reference.');
  const requestId = body?.id;

  if (!name) throw new HttpError(400, 'Enter your name.');
  if ((!callback || email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'Enter your name and a valid email address.');
  }
  if (timeZone.length > 80 || !validMeetingZone(timeZone)) throw new HttpError(400, 'Choose a valid time zone.');
  const now = new Date();
  if (immediate) ({ date, time } = callbackClock(timeZone, now));
  const epoch = Date.parse(date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(epoch) || new Date(epoch).toISOString().slice(0, 10) !== date) {
    throw new HttpError(400, 'Choose a valid meeting date.');
  }
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new HttpError(400, 'Choose a valid meeting time.');
  const dateWindow = meetingDateWindow(timeZone, now);
  if (date < dateWindow.min || date > dateWindow.max) throw new HttpError(400, 'Choose a date within the next 7 days.');
  if (callback && !immediate && !callbackSlots(date, timeZone, now).includes(time)) throw new HttpError(400, 'That time has passed. Choose another time.');
  if (!purpose) throw new HttpError(400, 'Enter a meeting purpose.');
  const app = typeof appCode === 'string' && /^[A-Za-z0-9_-]{1,4000}$/.test(appCode) ? decodeApp(appCode) : null;
  if (appCode && !app) {
    throw new HttpError(400, 'The app reference is invalid. Reopen the meeting form and try again.');
  }
  if (typeof requestId !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(requestId)) {
    throw new HttpError(400, 'Reopen the meeting form and try again.');
  }
  if (!process.env.SUPABASE_URL) throw new HttpError(503, 'Meeting requests are unavailable right now.');

  await limit(['meeting-ip:' + (request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local'), 8]);
  const inserted = check(await db().from('hawks_contacts').upsert({
    id: requestId, name, email, phone, meeting_date: date, meeting_time: time, meeting_time_zone: timeZone,
    meeting_purpose: immediate ? 'Call as soon as available: ' + purpose : purpose,
    meeting_message: message, app_code: appCode,
  }, { onConflict: 'id', ignoreDuplicates: true }).select('id').maybeSingle());
  const meta = inserted ? await recordMetaConversion(request, conversionConfig(request, body.metaConsent), {
    eventName: 'Schedule', sourceId: inserted.id, path: app ? '/app' : '/build', name, email, phone,
    meeting: [appCode, date, time, timeZone],
  }) : null;
  let emailSent = false;
  if (inserted && email) {
    try {
      emailSent = await sendMeetingConfirmation({ name, email, date, time, timeZone, appCode, appName: app?.n || 'your app idea' });
    } catch (error) {
      console.error('Meeting confirmation email failed', error.code || error.name);
    }
  }
  return Response.json({ ok: true, emailSent, meta });
});
