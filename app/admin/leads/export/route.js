import { admin, business, filters, industry, list, status, step } from '../../../../lib/leads';

const cell = value => {
  let text = String(value ?? '');
  if (/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"','""') + '"';
};
export async function GET(request) {
  if (!await admin()) return new Response(null, { status:404 });
  const filter = filters(Object.fromEntries(new URL(request.url).searchParams));
  const encoder = new TextEncoder();
  let offset = 0;
  const output = new ReadableStream({
    start(controller) { controller.enqueue(encoder.encode('Name,Email,Business,Industry,Status,Last step,Last activity\r\n')); },
    async pull(controller) {
      const { rows } = await list(filter,offset,500);
      for (const row of rows) controller.enqueue(encoder.encode([row.owner ? row.name : 'Anonymous Draft',row.email,business(row),industry(row),status(row),step(row),row.updated_at].map(cell).join(',') + '\r\n'));
      offset += rows.length;
      if (rows.length < 500) controller.close();
    },
  });
  return new Response(output, { headers: { 'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="hawks-leads.csv"','Cache-Control':'no-store' } });
}
