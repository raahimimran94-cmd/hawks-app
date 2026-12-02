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
    start(controller) { controller.enqueue(encoder.encode('Name,Email,Phone,Business,Industry,Status,Last step,Last activity,App link\r\n')); },
    async pull(controller) {
      const { rows } = await list(filter,offset,500);
      for (const row of rows) controller.enqueue(encoder.encode([row.first_name,row.email,row.phone,business(row),industry(row),status(row),step(row),row.updated_at,row.app_code ? new URL(request.url).origin + '/app/' + row.app_code : ''].map(cell).join(',') + '\r\n'));
      offset += rows.length;
      if (rows.length < 500) controller.close();
    },
  });
  return new Response(output, { headers: { 'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="leads.csv"','Cache-Control':'no-store' } });
}
