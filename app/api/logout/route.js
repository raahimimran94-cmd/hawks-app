import { auth, endpoint } from '../../../lib/hawks';
export const POST = endpoint(async () => {
  if (process.env.SUPABASE_URL) {
    const client = await auth(true);
    await client.auth.signOut({ scope: 'local' });
  }
  return new Response(null, { status: 303, headers: { Location: '/login' } });
});
