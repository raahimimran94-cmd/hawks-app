import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { secureCookies } from './lib/site-url';

export async function proxy(request) {
  let response = NextResponse.next({ request });
  if (!process.env.SUPABASE_URL) return response;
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
export const config = { matcher: ['/chat', '/preview/:path*', '/generate/:path*', '/admin/:path*', '/api/preview'] };
