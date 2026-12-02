import { createDraft, draft, draftHash, issueDraftCookie, db, check, digest, endpoint, HttpError, json, limit } from '../../../lib/hawks';
import { configuration, question, stages, validate } from '../../../lib/chat';

const state = row => ({ answers: row?.answers || [], version: row?.version || 0, complete: Boolean(row?.config), pending: Boolean(row?.pending_owner) });
export const GET = endpoint(async () => {
  if (!await draftHash()) await issueDraftCookie();
  return Response.json(state(await draft()), { headers: { 'Cache-Control': 'no-store' } });
});
export const POST = endpoint(async request => {
  const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local';
  const { id, value, version, operation } = await json(request) || {};
  if (id === 'start') {
    const hash = await draftHash();
    if (!hash) throw new HttpError(409, 'Reload the chat to establish your draft.');
    if (!process.env.SUPABASE_URL) return Response.json(state(null));
    const existing = await draft();
    if (existing) return Response.json(state(existing));
    await limit(['draft-ip:' + ip, 180]);
    return Response.json(state(await createDraft(hash)));
  }
  const index = stages.indexOf(id);
  if (index < 0 || !Number.isInteger(version) || !/^[a-f0-9-]{36}$/i.test(operation || '')) throw new HttpError(400, 'Invalid step.');
  await limit(['draft-ip:' + ip, 180]);
  let row = await draft();
  if (row?.history.some(entry => entry.operation === operation)) return Response.json(state(row));
  if (row?.pending_owner) throw new HttpError(409, 'Confirm your email to continue with this draft.');
  if (version !== (row?.version || 0) || index > (row?.answers.length || 0)) throw new HttpError(409, 'This draft has changed. Reload to continue.');
  const current = (row?.answers || []).slice(0, index);
  const validated = validate(index, value, current);
  if (validated === null) throw new HttpError(400, 'Enter a valid answer for this step.');
  if (!row) {
    const hash = await draftHash();
    if (!hash) throw new HttpError(409, 'Reload the chat to establish your draft.');
    row = await createDraft(hash);
    if (row.history.some(entry => entry.operation === operation)) return Response.json(state(row));
  }
  if (row.history.length >= 200) throw new HttpError(429, 'This draft has reached its editing limit.');
  await limit(['draft:' + digest(row.id), 90]);
  const now = new Date().toISOString();
  const entry = { id, operation, value: validated, text: question(index, current).text, sequence: row.history.length + 1, at: now };
  const unchanged = row.answers[index] && JSON.stringify(row.answers[index].value) === JSON.stringify(validated);
  const answers = unchanged ? [...current, entry, ...row.answers.slice(index + 1)] : [...current, entry];
  const updated = check(await db().from('hawks_drafts').update({
    answers, history: [...row.history, entry], version: version + 1, config: configuration(answers),
    updated_at: now, progress_at: row.progress_at || now,
  }).eq('id', row.id).eq('version', version).is('owner', null).is('pending_owner', null).select().maybeSingle());
  if (!updated) throw new HttpError(409, 'This draft has changed. Reload to continue.');
  return Response.json(state(updated));
});
