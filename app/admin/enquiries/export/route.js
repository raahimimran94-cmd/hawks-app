import { admin, contacts } from '../../../../lib/leads';
import { siteOrigin } from '../../../../lib/site-url';
const cell = value => {
  let text = String(value ?? '');
  if (/^[\s﻿]*[=+@-]|^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
};
export async function GET(request) {
  if (!await admin()) return new Response(null, { status: 404 });
  const p = new URL(request.url).searchParams;
  const rows = await contacts({ q: (p.get('q') || '').slice(0, 100), status: p.get('status') || '', type: p.get('type') || '' });
  const csv = 'Name,Email,Phone,Status,Received,Meeting date,Meeting time (24h),Time zone,Purpose,Message,App URL\r\n' + rows.map(r => [r.name, r.email, r.phone, r.status, r.created_at, r.meeting_date, r.meeting_time?.slice(0, 5), r.meeting_time_zone, r.meeting_purpose, r.meeting_message, r.app_code ? siteOrigin() + '/app/' + r.app_code : ''].map(cell).join(',')).join('\r\n');
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="enquiries.csv"', 'Cache-Control': 'no-store' } });
}
