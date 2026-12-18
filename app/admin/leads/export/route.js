import { check, db } from '../../../../lib/hawks';
import { FEATURES, INTENTS } from '../../../../lib/templates';
import { admin, business, filters, industry, list, status, step } from '../../../../lib/leads';

const cell = value => {
  let text = String(value ?? '');
  if (/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"','""') + '"';
};
const values = value => Array.isArray(value) ? value.join('; ') : '';
async function leadDetails(rows) {
  if (!rows.length) return new Map();
  const result = await db().from('hawks_leads').select('id,details').in('id', rows.map(row => row.id));
  if (result.error) {
    if (['42703', 'PGRST204'].includes(result.error.code) && /details/i.test(result.error.message || '')) return new Map();
    throw result.error;
  }
  return new Map(check(result).map(row => [row.id, row.details || {}]));
}
export async function GET(request) {
  if (!await admin()) return new Response(null, { status:404 });
  const filter = filters(Object.fromEntries(new URL(request.url).searchParams));
  const encoder = new TextEncoder();
  let offset = 0;
  const output = new ReadableStream({
    start(controller) { controller.enqueue(encoder.encode('Name,Email,Phone,Business Name,Industry,Status,Last step,Last activity,App link,Goal,Feature,What they Offer,How Customers Find Them\r\n')); },
    async pull(controller) {
      const { rows } = await list(filter,offset,500);
      const details = await leadDetails(rows);
      for (const row of rows) {
        const intent = INTENTS.find(([key]) => key === row.intent)?.[1].replace(/^\S+\s/, '') || '';
        const features = (row.features || []).map(key => FEATURES[key]?.label || key).join('; ');
        const info = details.get(row.id) || {};
        controller.enqueue(encoder.encode([row.first_name,row.email,row.phone,business(row),industry(row),status(row),step(row),row.updated_at,row.app_code ? new URL(request.url).origin + '/app/' + row.app_code : '',intent,features,values(info.answers),values(info.discovery)].map(cell).join(',') + '\r\n'));
      }
      offset += rows.length;
      if (rows.length < 500) controller.close();
    },
  });
  return new Response(output, { headers: { 'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="leads.csv"','Cache-Control':'no-store' } });
}
