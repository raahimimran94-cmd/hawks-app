import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { secureCookies } from './lib/site-url';

function requestIps(request) {
  const values = [
    request.ip,
    request.headers.get('x-vercel-forwarded-for'),
    request.headers.get('x-vercel-proxied-for'),
    request.headers.get('x-real-ip'),
    request.headers.get('x-client-ip'),
    request.headers.get('x-forwarded-for'),
    request.headers.get('cf-connecting-ip'),
  ].filter(Boolean);

  return new Set(values.flatMap(value => String(value).split(','))
    .map(value => {
      let ip = value.trim().replace(/^::ffff:/, '');
      const bracketed = ip.match(/^\[([^\]]+)\](?::\d+)?$/);
      if (bracketed) ip = bracketed[1];
      else if (ip.split(':').length === 2) ip = ip.split(':')[0];
      return ip;
    })
    .filter(Boolean));
}

export async function proxy(request) {
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  const adminPath = ['/admin', '/api/admin', '/login', '/api/login', '/api/logout']
    .some(route => path === route || path.startsWith(route + '/'));
  const assetPath = path.startsWith('/_next/') || /\.[^/]+$/.test(path);
  const ips = requestIps(request);
  const allowedIps = ['39.57.176.11', '119.73.96.55', '39.51.64.247', '119.73.96.214', ...(process.env.ALLOWED_IPS || '').split(',')]
    .map(value => value.trim())
    .filter(Boolean);
  const allowedIp = allowedIps.some(ip => ips.has(ip));
  const country = request.headers.get('x-vercel-ip-country');
  const allowedCountry = country === 'US' || (adminPath && country === 'PK');
  if (process.env.VERCEL === '1' && !allowedIp && !allowedCountry && !assetPath) {
    return new NextResponse(null, {
      status: 403,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
  const needsAuth = ['/admin', '/preview', '/generate'].some(route => path === route || path.startsWith(route + '/')) || path === '/api/preview';
  if (!needsAuth || !process.env.SUPABASE_URL) return response;
  const client = createServerClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: { httpOnly: true, sameSite: 'lax', secure: secureCookies() },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (changes, headers) => {
        changes.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        changes.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers || {}).forEach(([key,value]) => response.headers.set(key,value));
      },
    },
  });
  await client.auth.getUser();
  response.headers.set('Cache-Control','private, no-store');
  return response;
}
export const config = { matcher: ['/:path*'] };
