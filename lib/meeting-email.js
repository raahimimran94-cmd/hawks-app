import nodemailer from 'nodemailer';
import { brand } from '../app/home/content.js';
import { meetingZoneLabel } from './meeting-time.js';
import { siteOrigin } from './site-url.js';

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function meetingConfirmation({ name, email, date, time, timeZone, appCode, appName }) {
  const origin = siteOrigin();
  const url = appCode ? origin + '/app/' + encodeURIComponent(appCode) : origin + '/build';
  const linkLabel = appCode ? 'View your app' : 'Continue building your app';
  const preferred = date + ' at ' + time + ' · ' + meetingZoneLabel(timeZone);
  const subject = 'We received your meeting request | Hawk Horizon Apps';

  return {
    from: { name: 'Hawk Horizon Apps', address: brand.email },
    replyTo: brand.email,
    to: email,
    subject,
    text: [
      'Hi ' + name + ',', '',
      'Thanks for requesting a meeting about ' + appName + '. Our team will email you shortly to confirm a time.',
      'Preferred time: ' + preferred, '',
      linkLabel + ': ' + url, '',
      'Questions? Reply to this email or contact ' + brand.email + '.',
      'Hawk Horizon Apps',
    ].join('\n'),
    html: `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&amp;display=swap">
</head><body style="margin:0;background:#f1f5f9">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;font-family:Poppins,Arial,sans-serif;color:#17253a">
<tr><td style="padding:26px 28px">
<img src="${escapeHtml(origin + '/brand/logo-dark.png')}" width="145" alt="Hawk Horizon Apps" style="display:block;width:145px;max-width:100%;height:auto;margin-bottom:24px">
<h1 style="font-size:24px;line-height:1.3;margin:0 0 16px">We received your meeting request</h1>
<p style="font-size:15px;line-height:1.65;margin:0 0 10px">Hi ${escapeHtml(name)},</p>
<p style="font-size:15px;line-height:1.65;margin:0 0 18px">Thanks for requesting a meeting about <strong>${escapeHtml(appName)}</strong>. Our team will email you shortly to confirm a time.</p>
<p style="margin:0 0 22px;padding:14px;background:#eff6fb;border-radius:8px;font-size:14px;line-height:1.6"><strong>Preferred time</strong><br>${escapeHtml(preferred)}</p>
<a href="${escapeHtml(url)}" style="display:inline-block;background:#1072b7;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:600">${linkLabel}</a>
<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #e2e8f0;color:#526175;font-size:13px;line-height:1.6">Questions? Reply to this email or contact <a href="mailto:${brand.email}" style="color:#0a609b">${brand.email}</a>.</p>
</td></tr></table></td></tr></table></body></html>`,
  };
}

export const sendMeetingConfirmation = details => sendSupportEmail(meetingConfirmation(details));

export async function sendSupportEmail(message) {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_PORT = '587' } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return false;
  const port = Number(SMTP_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid SMTP port');

  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 7000,
    greetingTimeout: 7000,
    socketTimeout: 10000,
  });
  const result = await transport.sendMail(message);
  return result.accepted.length > 0;
}
