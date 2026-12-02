import { auth, endpoint, origin } from '../../../lib/hawks';
export const POST = endpoint(async () => {
  const client = await auth(true);
  await client.auth.signOut({ scope: 'local' });
  return Response.redirect(origin(), 303);
});
