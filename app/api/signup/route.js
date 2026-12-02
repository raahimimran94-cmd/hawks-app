import { auth, check, claim, db, draft, endpoint, HttpError, json, limit, origin } from '../../../lib/hawks';

export const POST = endpoint(async request => {
  const body = await json(request);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const password = body?.password;
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || name.length > 80
      || typeof password !== 'string' || password.length < 10 || password.length > 128) throw new HttpError(400, 'Enter a name, valid email and password of at least 10 characters.');
  await limit(['signup-email:' + email, 6], ['signup-ip:' + (request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local'), 30]);
  const row = await draft();
  if (!row?.config) throw new HttpError(409, 'Finish the guided chat before creating an account.');
  if (row.pending_owner) return Response.json({ message: 'Check your email for the confirmation link, or log in once confirmed.' });
  const client = await auth(true);
  const { data, error } = await client.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: origin() + '/auth/callback' } });
  if (error || !data.user || data.user.identities?.length === 0) throw new HttpError(400, 'Could not create an account. If you have one, log in.');
  if (data.session) {
    const claimed = await claim(data.user, { ...row, name });
    if (!claimed) throw new HttpError(409, 'Your account is ready. Log in again to reopen your draft.');
    return Response.json({ url: '/generate/' + claimed.id });
  }
  const pending = check(await db().from('hawks_drafts').update({ pending_owner: data.user.id, name })
    .eq('id', row.id).eq('version', row.version).is('owner', null).is('pending_owner', null).select('id').maybeSingle());
  if (!pending) throw new HttpError(409, 'The draft changed during signup. Confirm your email and log in.');
  return Response.json({ message: 'Check your email to confirm your account. Open the link in this browser, then your preview will be ready to generate.' });
});
