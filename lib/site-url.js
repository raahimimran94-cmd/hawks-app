export function siteOrigin(env = process.env) {
  const configured = env.HAWKS_URL ? new URL(env.HAWKS_URL) : null;
  const deploymentHost = env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL;
  const local = configured && ['localhost', '127.0.0.1', '[::1]'].includes(configured.hostname);
  if (deploymentHost && (!configured || local)) return new URL('https://' + deploymentHost).origin;
  return configured?.origin || 'http://localhost:3000';
}

export const secureCookies = () => siteOrigin().startsWith('https:');

export function isSameOrigin(request, env = process.env) {
  const source = request.headers.get('origin');
  if (!source) return true;
  const requestUrl = new URL(request.url);
  const host = request.headers.get('host') || requestUrl.host;
  const protocol = env.VERCEL || env.VERCEL_URL || env.VERCEL_PROJECT_PRODUCTION_URL ? 'https:' : requestUrl.protocol;
  return source === protocol + '//' + host;
}
