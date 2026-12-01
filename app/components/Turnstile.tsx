'use client';

import { useEffect, useRef, useState } from 'react';

// Cloudflare Turnstile bot check. Inside a <form> it adds a hidden "cf-turnstile-response" field.
// Tokens are single-use: change `resetKey` after each submission to get a fresh one.

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile missing')));
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('Turnstile failed to load'));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

type Props = {
  resetKey?: unknown;
  /** Receives the token, or null when it expires. Useful outside forms. */
  onToken?: (token: string | null) => void;
  className?: string;
};

// Cloudflare's published test site key (always passes), used only in development when no key is set
const SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
  (process.env.NODE_ENV === 'development' ? '1x00000000000000000000AA' : undefined);

export default function Turnstile({ resetKey, onToken, className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  const [failed, setFailed] = useState(!SITE_KEY);

  useEffect(() => {
    onTokenRef.current = onToken;
  });

  useEffect(() => {
    const siteKey = SITE_KEY;
    if (!siteKey) {
      console.error('Bot check is not configured: set NEXT_PUBLIC_TURNSTILE_SITE_KEY.');
      return;
    }
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !ref.current) return;
        widgetId.current = api.render(ref.current, {
          sitekey: siteKey,
          // Match the site's current theme
          theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
          size: 'flexible',
          callback: (token: string) => onTokenRef.current?.(token),
          'expired-callback': () => onTokenRef.current?.(null),
          'error-callback': () => onTokenRef.current?.(null),
        });
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, []);

  // Fresh token after each submission
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (widgetId.current) {
      window.turnstile?.reset(widgetId.current);
      onTokenRef.current?.(null);
    }
  }, [resetKey]);

  if (failed) {
    return (
      <p role="alert" className={`text-sm text-red-200 light:text-red-700 ${className}`}>
        The security check could not load. Please refresh the page, or allow challenges.cloudflare.com if you use a
        content blocker.
      </p>
    );
  }
  return <div ref={ref} className={`min-h-16.5 ${className}`} />;
}
