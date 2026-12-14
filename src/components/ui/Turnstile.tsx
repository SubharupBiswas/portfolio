'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';

type TurnstileAPI = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function Turnstile({ onToken }: { onToken: (value: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!sitekey) return;
    const timer = setTimeout(() => setFailed(true), 30000);
    const api = (window as Window & { turnstile?: TurnstileAPI }).turnstile;
    if (!loaded || !box.current || !api) return () => clearTimeout(timer);
    let widget: string | undefined;
    function fail() {
      onToken('');
      setFailed(true);
    }
    try {
      widget = api.render(box.current, {
        sitekey,
        action: 'contact',
        size: 'flexible',
        appearance: 'interaction-only',
        callback: (value: string) => {
          clearTimeout(timer);
          setFailed(false);
          onToken(value);
        },
        'expired-callback': () => onToken(''),
        'error-callback': fail,
        'timeout-callback': fail,
      });
    } catch {
      fail();
    }
    return () => {
      clearTimeout(timer);
      if (widget !== undefined) api.remove(widget);
    };
  }, [loaded, retry, onToken]);

  return (
    <>
      {sitekey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
      <div ref={box} />
      {(!sitekey || failed) && (
        <p role="alert" className="text-sm">
          Verification unavailable. Use direct email below.
          {loaded && (
            <button
              type="button"
              className="underline ml-2"
              onClick={() => {
                setFailed(false);
                setRetry((n) => n + 1);
              }}
            >
              Retry verification
            </button>
          )}
        </p>
      )}
    </>
  );
}
