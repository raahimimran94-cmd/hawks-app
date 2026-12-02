import { check, claim, db, draft, endpoint, HttpError, json, limit, user } from '../../../lib/hawks';

export const POST = endpoint(async request => {
  const account = await user();
  if (!account) throw new HttpError(401, 'Log in to continue.');
  await limit(['preview:' + account.id, 50]);
  const { id, action } = await json(request) || {};
  if (action === 'claim') {
    const result = await claim(account, await draft());
    if (!result) throw new HttpError(409, 'This draft could not be attached to your account.');
    return Response.json(result);
  }
  if (!/^[a-f0-9-]{36}$/i.test(id || '') || !['generate','open'].includes(action)) throw new HttpError(400, 'Invalid preview.');
  const field = action === 'generate' ? 'generated_at' : 'opened_at';
  const now = new Date().toISOString();
  const table = () => db().from('hawks_drafts');
  let query = table().update({ [field]: now, updated_at: now }).eq('id', id).eq('owner', account.id).is(field, null).not('config','is',null);
  if (action === 'open') query = query.not('generated_at','is',null);
  const result = check(await query.select('id').maybeSingle()) || check(await table().select('id').eq('id', id).eq('owner', account.id).not(field,'is',null).maybeSingle());
  if (!result) throw new HttpError(404, 'Preview not found.');
  return Response.json(result);
});
