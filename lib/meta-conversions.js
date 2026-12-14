import { after } from 'next/server';
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import { check, db, digest } from './hawks';
import { metaConfig, metaRequestData, sendMetaEvent } from './meta-capi';
import { isSameOrigin, siteOrigin } from './site-url';

export function conversionConfig(request, consent) {
  if (consent === true && request.headers.get('origin') && isSameOrigin(request)) return metaConfig();
  return null;
}

export async function recordMetaConversion(request, config, details) {
  if (!config) return null;
  const { eventName, sourceId, path, name, firstName, email, phone, externalId, meeting } = details;
  try {
    const normalizedEmail = email?.trim().toLowerCase();
    const parsed = phone && parsePhoneNumberFromString(phone, { defaultCountry: 'US', extract: false });
    const normalizedPhone = parsed?.isValid?.() && !parsed.ext ? parsed.number : '';
    const keys = eventName === 'Lead'
      ? [normalizedEmail && 'email:' + normalizedEmail, normalizedPhone && 'phone:' + normalizedPhone].filter(Boolean)
      : ['meeting:' + JSON.stringify([normalizedEmail, ...meeting])];

    const claim = check(await db().rpc('hawks_claim_meta_conversion', {
      p_event: eventName, p_source: sourceId, p_keys: keys.map(digest),
    }).maybeSingle());
    if (!claim) return null;

    const [first, ...last] = (name || '').trim().split(/\s+/);
    const normalizeName = value => value?.toLowerCase().replace(/[^\p{L}\p{M}]/gu, '');
    const userData = metaRequestData(request);
    for (const [key, value] of Object.entries({
      em: normalizedEmail,
      ph: normalizedPhone.replace(/^\+/, ''),
      fn: normalizeName(firstName || first),
      ln: normalizeName(last.join(' ')),
      external_id: externalId || (eventName === 'Lead' ? claim.id : undefined),
    })) {
      if (value) userData[key] = [digest(value)];
    }

    const event = {
      event_name: eventName,
      event_id: claim.id,
      event_time: Math.floor(Date.parse(claim.created_at) / 1000),
      action_source: 'website',
      event_source_url: new URL(path, siteOrigin()).href,
      user_data: userData,
    };
    after(() => sendMetaEvent(config, event, { attempts: 3 }));
    return { eventName, eventId: claim.id, pixelId: config.pixelId };
  } catch (error) {
    console.warn('Meta conversion could not be queued', eventName, error.code || error.name);
    return null;
  }
}
