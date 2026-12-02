import { cookies } from 'next/headers';
import { auth, endpoint } from '../../../lib/hawks';
import { DEMO_COOKIE } from '../../../lib/demo';
export const POST = endpoint(async () => {
  (await cookies()).delete(DEMO_COOKIE);
  if (process.env.SUPABASE_URL) {
    const client = await auth(true);
    await client.auth.signOut({ scope: 'local' });
  }
  return new Response(null, { status: 303, headers: { Location: '/login' } });
});
