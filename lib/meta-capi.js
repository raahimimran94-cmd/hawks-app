import { isIP } from 'node:net';

export function metaConfig(env = process.env) {
  const { META_PIXEL_ID: pixelId, META_CAPI_ACCESS_TOKEN: token, META_CAPI_TEST_EVENT_CODE: testCode } = env;
  return /^\d+$/.test(pixelId || '') && token ? { pixelId, token, testCode } : null;
}

export function metaRequestData(request) {
  const data = {};
  const agent = request.headers.get('user-agent');
  if (agent) data.client_user_agent = agent;
  const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim();
  if (ip && isIP(ip)) data.client_ip_address = ip;
  for (const name of ['fbp', 'fbc']) {
    const value = request.cookies.get('_' + name)?.value;
    if (value && value.length <= 512 && /^fb\.\d+\.\d+\.[\w-]+$/.test(value)) data[name] = value;
  }
  return data;
}

export async function sendMetaEvent(config, event, { attempts = 1, fetchEvent = fetch } = {}) {
  const payload = { data: [event] };
  if (config.testCode) payload.test_event_code = config.testCode;
  const body = JSON.stringify(payload);

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetchEvent(`https://graph.facebook.com/v25.0/${config.pixelId}/events`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(5000),
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.events_received === 1) return true;
      console.warn('Meta CAPI event rejected', event.event_name, response.status, result?.error?.code);
      const retryable = [408, 429].includes(response.status) || response.status >= 500 || result?.error?.is_transient === true;
      if (!retryable) return false;
    } catch {
      console.warn('Meta CAPI request failed', event.event_name);
    }
    if (attempt < attempts) await new Promise(resolve => setTimeout(resolve, 250 * 2 ** (attempt - 1)));
  }
  return false;
}
