import { check, db, endpoint, HttpError, json } from '../../../../lib/hawks';
import { admin } from '../../../../lib/leads';
export const POST = endpoint(async request => {
  if (!await admin()) throw new HttpError(403, 'Not allowed.');
  const { id, status } = await json(request) || {};
  if (!/^[a-f0-9-]{36}$/i.test(id || '') || !['new', 'contacted'].includes(status)) throw new HttpError(400, 'Invalid request.');
  check(await db().from('hawks_contacts').update({ status }).eq('id', id));
  return Response.json({ ok: true });
});
