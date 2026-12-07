import { encodeApp, INDUSTRIES, normalizeApp } from '../../../lib/templates';
import { check, db, digest, endpoint, HttpError, json, limit } from '../../../lib/hawks';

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

export const POST = endpoint(async request => {
  const body = await json(request) || {};
  const phone = typeof body.phone === 'string' ? '+' + body.phone.replace(/[^0-9]/g, '') : '';
  if (!/^\+[1-9][0-9]{7,14}$/.test(phone)) throw new HttpError(400, 'Enter a valid mobile number with country code.');
  if (!['start', 'check'].includes(body.action)) throw new HttpError(400, 'Invalid request.');
  if (!smsEnabled()) {
    const appCode = body.action === 'start' && body.config ? encodeApp(buildConfig(body.config)) : undefined;
    return Response.json({ enabled: false, appCode });
  }
  if (!smsConfigured()) throw new HttpError(503, 'SMS verification is not fully configured yet. Please try again later.');
  const config = body.config ? buildConfig(body.config) : null;
  const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local';

  if (body.action === 'start') {
    if (process.env.SUPABASE_URL) await limit(['sms-phone:' + phone, 4], ['sms-ip:' + ip, 15]);
    await twilio('Verifications', { To: phone, Channel: 'sms' });
    return Response.json({ enabled: true, sent: true });
  }
  if (body.action === 'check') {
    const code = typeof body.code === 'string' ? body.code.replace(/\D/g, '') : '';
    if (!/^\d{4,10}$/.test(code)) throw new HttpError(400, 'Enter the 6-digit code.');
    if (process.env.SUPABASE_URL) await limit(['sms-check:' + phone, 10]);
    const out = await twilio('VerificationCheck', { To: phone, Code: code });
    if (out.status !== 'approved') throw new HttpError(400, 'That code isn’t right. Check the SMS and try again.');
    // Mark the lead's phone as verified (only the lead that owns this session token).
    const id = typeof body.id === 'string' ? body.id : '', token = typeof body.token === 'string' ? body.token : '';
    if (process.env.SUPABASE_URL && /^[a-f0-9-]{36}$/i.test(id) && /^[a-f0-9]{32,64}$/i.test(token)) {
      const row = check(await db().from('hawks_leads').select('token_hash').eq('id', id).maybeSingle());
      if (row && row.token_hash === digest(token)) {
        const r = await db().from('hawks_leads').update({ phone, phone_verified: true, updated_at: new Date().toISOString() }).eq('id', id);
        if (r.error) await db().from('hawks_leads').update({ phone, updated_at: new Date().toISOString() }).eq('id', id);
      }
    }
    return Response.json({ enabled: true, verified: true, appCode: config ? encodeApp(config) : undefined });
  }
  throw new HttpError(400, 'Invalid request.');
});
