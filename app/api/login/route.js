import { auth, claim, draft, endpoint, HttpError, isAdmin, json, latest, limit } from '../../../lib/hawks';

export const POST = endpoint(async request => {
  const body = await json(request);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email || email.length > 254 || typeof body?.password !== 'string' || body.password.length > 128) throw new HttpError(400, 'Enter your email and password.');
  if (!process.env.SUPABASE_URL) throw new HttpError(503, 'Login is not connected yet. Add the Supabase settings in Vercel.');
  await limit(['login-email:' + email, 8], ['login-ip:' + (request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local'), 40]);
  const client = await auth(true);
  const { data, error } = await client.auth.signInWithPassword({ email, password: body.password });
  if (error) throw new HttpError(401, 'Incorrect email or password.');
  if (await isAdmin(data.user)) return Response.json({ url: '/admin' });
  const claimed = await claim(data.user, await draft());
  if (claimed) return Response.json({ url: '/generate/' + claimed.id });
  const saved = await latest(data.user);
  return Response.json({ url: saved ? (saved.generated_at ? '/preview/' : '/generate/') + saved.id : '/build' });
});
