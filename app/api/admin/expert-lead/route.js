import { check, db, endpoint, HttpError, json } from '../../../../lib/hawks';
import { admin } from '../../../../lib/leads';

export const POST = endpoint(async request => {
  if (!await admin()) throw new HttpError(403, 'Not allowed.');
  const { id, status } = await json(request) || {};
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id || '') || !['new', 'contacted'].includes(status)) {
    throw new HttpError(400, 'Invalid request.');
  }
  const updated = check(await db().from('hawks_expert_leads').update({ status }).eq('id', id).select('id').maybeSingle());
  if (!updated) throw new HttpError(404, 'Expert lead not found.');
  return Response.json({ ok: true });
});
