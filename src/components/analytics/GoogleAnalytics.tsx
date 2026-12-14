'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';

export function GoogleAnalytics({ GA_MEASUREMENT_ID: id }: { GA_MEASUREMENT_ID: string }) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (
      !id ||
      !['subharup.com', 'www.subharup.com'].includes(location.hostname) ||
      navigator.doNotTrack === '1' ||
      ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl)
    )
      return;
    const controller = new AbortController();
    function start() {
      controller.abort();
      const analytics = window as Window & { dataLayer?: unknown[] };
      analytics.dataLayer ??= [];
      function gtag(...args: unknown[]) {
        analytics.dataLayer?.push(arguments);
      }
      gtag('js', new Date());
      gtag('config', id, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      setEnabled(true);
    }
    for (const event of ['scroll', 'pointerdown', 'keydown']) {
      window.addEventListener(event, start, {
        passive: true,
        signal: controller.signal,
      });
    }
    return () => controller.abort();
  }, [id]);
  return enabled ? (
    <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="lazyOnload" />
  ) : null;
}
