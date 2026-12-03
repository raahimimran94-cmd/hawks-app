import { auth, claim, draft, latest, origin } from '../../../lib/hawks';

export async function GET(request) {
  const code = new URL(request.url).searchParams.get('code');
  const redirect = path => Response.redirect(origin() + path, 303);
  if (!code) return redirect('/login?confirmation=failed');
  try {
    const client = await auth(true);
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const claimed = await claim(data.user, await draft(), true);
      if (claimed) return redirect('/generate/' + claimed.id);
      const saved = await latest(data.user);
      return redirect(saved ? (saved.generated_at ? '/preview/' : '/generate/') + saved.id : '/build');
    }
  } catch (error) {
    console.error('Hawks confirmation failed', error.code || error.name);
  }
  return redirect('/login?confirmation=failed');
}
