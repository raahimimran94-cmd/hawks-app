'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { isMetaPage } from '../lib/meta-pages';

function initPixel(pixelId) {
  if (!window.fbq) {
    const fbq = function (...args) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    };
    window.fbq = window._fbq = fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    fbq('init', pixelId);

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.append(script);
  }
  return window.fbq;
}

const sent = new Set();

export function trackMetaConversion(meta) {
  if (!meta || sent.has(meta.eventId)) return;
  try {
    initPixel(meta.pixelId)('trackSingle', meta.pixelId, meta.eventName, {}, { eventID: meta.eventId });
    sent.add(meta.eventId);
  } catch {
    // Browser privacy tools can block the Pixel independently of the form.
  }
}

export default function MetaPixel({ pixelId, capiEnabled }) {
  const pathname = usePathname();
  const previousPath = useRef(null);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (!pathname || !isMetaPage(pathname)) return;

    initPixel(pixelId);

    const eventId = crypto.randomUUID();
    window.fbq('trackSingle', pixelId, 'PageView', {}, { eventID: eventId });

    if (capiEnabled) {
      fetch('/api/meta/page-view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, pathname }),
        keepalive: true,
      }).catch(() => {});
    }
  }, [pathname, pixelId, capiEnabled]);

  return null;
}
