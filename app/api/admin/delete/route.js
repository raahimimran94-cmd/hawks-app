import { check, db, endpoint, HttpError, isSuperAdmin, json, user } from '../../../../lib/hawks';
const tables = { lead: 'hawks_leads', enquiry: 'hawks_contacts', expert: 'hawks_expert_leads' };
export const DELETE = endpoint(async request => {
  if (!isSuperAdmin(await user())) throw new HttpError(403, 'Not allowed.');
  const { id, type } = await json(request) || {};
  if (typeof type !== 'string' || !Object.hasOwn(tables, type) || typeof id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)) throw new HttpError(400, 'Invalid request.');
  const row = check(await db().from(tables[type]).delete().eq('id', id).select('id').maybeSingle());
  if (!row) throw new HttpError(404, 'Record not found.');
  return Response.json({ ok: true });
});
