import { conversionConfig, recordMetaConversion } from '../../../lib/meta-conversions';
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import { encodeApp, INDUSTRIES, normalizeApp } from '../../../lib/templates';
import { check, db, digest, endpoint, HttpError, json, limit, origin } from '../../../lib/hawks';
import { brand } from '../../home/content';
import { sendSupportEmail } from '../../../lib/meeting-email';

// SMS verification through Twilio Verify (https://www.twilio.com/docs/verify/api).
// Needs TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_VERIFY_SID. Without them it reports
// { enabled: false } and the build chat skips the code step.
const env = () => ({ sid: process.env.TWILIO_ACCOUNT_SID, token: process.env.TWILIO_AUTH_TOKEN, service: process.env.TWILIO_VERIFY_SID });
const smsConfigured = () => Object.values(env()).every(Boolean);
const smsEnabled = () => Object.values(env()).some(Boolean);

function buildConfig(raw) {
  if (!raw || !Object.hasOwn(INDUSTRIES, raw.i) || typeof raw.n !== 'string' || !raw.n.trim()
    || !Array.isArray(raw.f) || !raw.f.length || raw.f.some(key => !INDUSTRIES[raw.i].f.includes(key))) {
    throw new HttpError(400, 'Complete the app questions before building.');
  }
  return normalizeApp(raw);
}

async function twilio(path, params) {
  const e = env();
  const res = await fetch(`https://verify.twilio.com/v2/Services/${e.service}/${path}`, {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(e.sid + ':' + e.token).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (out.code === 60200 || out.code === 21211) throw new HttpError(400, 'That phone number doesn’t look right. Check the country code and number.');
    if (out.code === 60203) throw new HttpError(429, 'Too many codes sent to this number. Please wait a few minutes.');
    if (out.code === 20404) throw new HttpError(400, 'That code has expired. Tap “Resend code”.');
    throw new HttpError(503, 'We couldn’t send the code right now. Please try again.');
  }
  return out;
}

export async function GET() { return Response.json({ enabled: smsEnabled() }); }

const lookup = (client, phone) => client.from('hawks_phone_builds')
  .select('phone,owner_hash,lead_id,app_code,recovery_email').eq('phone', phone).maybeSingle();

async function existingApp(row, ownerHash) {
  if (row.owner_hash === ownerHash && /^[A-Za-z0-9_-]{1,4000}$/.test(row.app_code)) {
    return Response.json({ existing: true, appCode: row.app_code });
  }

  let recoverySent = false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.recovery_email || '') && /^[A-Za-z0-9_-]{1,4000}$/.test(row.app_code)) {
    try {
      await limit(['app-recovery:' + row.phone, 2]);
      recoverySent = await sendSupportEmail({
        to: row.recovery_email,
        from: { name: brand.name, address: brand.email },
        replyTo: brand.email,
        subject: 'Open your Hawk Horizon app',
        text: 'You already have a Hawk Horizon app. Open it here:\n' + origin() + '/app/' + row.app_code,
      });
    } catch (error) {
      if (!(error instanceof HttpError)) console.error('App recovery email failed', error.code || error.name);
    }
  }
  return Response.json({ existing: true, recoverySent });
}

export const POST = endpoint(async request => {
  const body = await json(request) || {};
  const parsedPhone = typeof body.phone === 'string'
    ? parsePhoneNumberFromString(body.phone, { defaultCountry: 'US', extract: false })
    : undefined;
  if (parsedPhone?.country !== 'US' || parsedPhone.ext || !parsedPhone.isValid()) {
    throw new HttpError(400, 'Enter a valid US mobile number.');
  }
  const phone = parsedPhone.number;
  if (body.metaConsent !== true) throw new HttpError(400, 'Please agree to share your details with Meta to continue.');
  if (!['start', 'check'].includes(body.action)) throw new HttpError(400, 'Invalid request.');
  if (smsEnabled() && !smsConfigured()) throw new HttpError(503, 'SMS verification is not fully configured yet.');
  if (!process.env.SUPABASE_URL) {
    if (smsEnabled()) throw new HttpError(503, 'App verification storage is unavailable right now.');
    return Response.json({ enabled: false, phone, appCode: body.action === 'start' ? encodeApp(buildConfig(body.config)) : undefined });
  }

  const { id, token } = body;
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/i.test(id) || typeof token !== 'string' || !/^[a-f0-9]{32,64}$/i.test(token)) {
    throw new HttpError(400, 'Invalid session. Reopen the app builder and try again.');
  }
  const client = db();
  const ownerHash = digest(token);
  const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local';
  await limit(['build-phone-ip:' + ip, 20]);
  const prior = check(await lookup(client, phone));
  if (prior?.app_code) return existingApp(prior, ownerHash);

  const tracking = body.action === 'check' && smsConfigured() ? conversionConfig(request, body.metaConsent) : null;
  const lead = check(await client.from('hawks_leads').select(tracking ? 'token_hash,email,first_name' : 'token_hash').eq('id', id).maybeSingle());
  if (lead?.token_hash !== ownerHash) throw new HttpError(409, 'Your session is still saving. Please try again.');

  if (body.action === 'start' && smsEnabled()) {
    const reserved = check(await client.rpc('hawks_reserve_build_sms', { p_phone: phone, p_owner: ownerHash, p_lead: id }));
    if (!reserved) {
      const registered = check(await lookup(client, phone));
      if (registered?.app_code) return existingApp(registered, ownerHash);
      throw new HttpError(429, 'An SMS code was requested recently. Wait 30 seconds before requesting another.');
    }
    await limit(['sms-phone:' + phone, 4]);
    await twilio('Verifications', { To: phone, Channel: 'sms' });
    return Response.json({ enabled: true, sent: true, phone });
  }

  const config = buildConfig(body.config);
  if (smsEnabled()) {
    if (prior?.owner_hash !== ownerHash || prior?.lead_id !== id) throw new HttpError(409, 'Request a code for this session first.');
    const code = typeof body.code === 'string' ? body.code.replace(/[^0-9]/g, '') : '';
    if (!/^\d{6}$/.test(code)) throw new HttpError(400, 'Enter the 6-digit code.');
    await limit(['sms-check:' + phone, 10]);
    const out = await twilio('VerificationCheck', { To: phone, Code: code });
    if (out.status !== 'approved') throw new HttpError(400, 'That code isn’t right. Check the SMS and try again.');
  } else if (body.action !== 'start') {
    throw new HttpError(400, 'Submit your phone number to build.');
  }

  const appCode = encodeApp(config);
  const stored = check(await client.rpc('hawks_complete_phone_build', {
    p_phone: phone, p_owner: ownerHash, p_lead: id, p_code: appCode, p_verified: smsEnabled(),
  }));
  if (!stored) {
    const winner = check(await lookup(client, phone));
    if (winner?.app_code) return existingApp(winner, ownerHash);
    throw new HttpError(409, 'The app could not be saved. Please try again.');
  }

  const meta = await recordMetaConversion(request, tracking, {
    eventName: 'Lead', sourceId: id, path: '/build', email: lead.email, firstName: lead.first_name, phone, externalId: id,
  });
  return Response.json({ enabled: smsEnabled(), verified: smsEnabled(), phone, appCode, meta });
});
