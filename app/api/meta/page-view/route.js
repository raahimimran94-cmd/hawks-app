import { isIP } from 'node:net';
import { isMetaPage } from '../../../../lib/meta-pages';
import { isSameOrigin, siteOrigin } from '../../../../lib/site-url';

export async function POST(request) {
  const { META_PIXEL_ID, META_CAPI_ACCESS_TOKEN, META_CAPI_TEST_EVENT_CODE } = process.env;
  if (!/^\d+$/.test(META_PIXEL_ID || '') || !META_CAPI_ACCESS_TOKEN) {
    return new Response(null, { status: 204 });
  }

  if (!request.headers.get('origin') || !isSameOrigin(request)) {
    return new Response(null, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const { eventId, pathname } = body || {};
  if (typeof eventId !== 'string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(eventId)
      || typeof pathname !== 'string' || !isMetaPage(pathname)) {
    return new Response(null, { status: 400 });
  }

  const userAgent = request.headers.get('user-agent');
  if (!userAgent) return new Response(null, { status: 400 });

  const userData = { client_user_agent: userAgent };
  const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim();
  if (ip && isIP(ip)) userData.client_ip_address = ip;
  for (const name of ['fbp', 'fbc']) {
    const value = request.cookies.get('_' + name)?.value;
    if (value && value.length <= 512 && /^fb\.\d+\.\d+\.[\w-]+$/.test(value)) {
      userData[name] = value;
    }
  }

  const payload = {
    data: [{
      event_name: 'PageView',
      event_time: Math.floor(Date.now() / 1000),
      event_id: eventId,
      action_source: 'website',
      event_source_url: new URL(pathname, siteOrigin()).href,
      user_data: userData,
    }],
  };
  if (META_CAPI_TEST_EVENT_CODE) payload.test_event_code = META_CAPI_TEST_EVENT_CODE;

  try {
    const response = await fetch(`https://graph.facebook.com/v25.0/${META_PIXEL_ID}/events`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${META_CAPI_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) return new Response(null, { status: 204 });
    console.warn('Meta CAPI PageView rejected', response.status);
  } catch {
    console.warn('Meta CAPI PageView request failed');
  }
  return new Response(null, { status: 502 });
}
