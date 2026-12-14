import { isMetaPage } from '../../../../lib/meta-pages';
import { isSameOrigin, siteOrigin } from '../../../../lib/site-url';
import { metaConfig, metaRequestData, sendMetaEvent } from '../../../../lib/meta-capi';

export async function POST(request) {
  const config = metaConfig();
  if (!config) return new Response(null, { status: 204 });

  if (!request.headers.get('origin') || !isSameOrigin(request)) {
    return new Response(null, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const { eventId, pathname } = body || {};
  if (typeof eventId !== 'string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(eventId)
      || typeof pathname !== 'string' || !isMetaPage(pathname)) {
    return new Response(null, { status: 400 });
  }

  const userData = metaRequestData(request);
  if (!userData.client_user_agent) return new Response(null, { status: 400 });

  const sent = await sendMetaEvent(config, {
    event_name: 'PageView',
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId,
    action_source: 'website',
    event_source_url: new URL(pathname, siteOrigin()).href,
    user_data: userData,
  });
  return new Response(null, { status: sent ? 204 : 502 });
}
