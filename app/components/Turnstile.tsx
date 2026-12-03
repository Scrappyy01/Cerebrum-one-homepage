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
      // Allow another attempt
      scriptPromise = null;
      script.remove();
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
  // Each failed load schedules another attempt, so the check can recover without reloading the page
  // (which would lose what the visitor has typed)
  const [attempt, setAttempt] = useState(0);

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
    let retryTimer = 0;
    let resetTimer = 0;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !ref.current) return;
        setFailed(false);
        widgetId.current = api.render(ref.current, {
          sitekey: siteKey,
          // Match the site's current theme
          theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
          size: 'flexible',
          retry: 'auto',
          'refresh-expired': 'auto',
          callback: (token: string) => onTokenRef.current?.(token),
          'expired-callback': () => onTokenRef.current?.(null),
          'error-callback': () => {
            onTokenRef.current?.(null);
            // Start a fresh check after an error
            window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(() => widgetId.current && window.turnstile?.reset(widgetId.current), 3000);
          },
        });
      })
      .catch((err) => {
        console.error(err);
        if (cancelled) return;
        setFailed(true);
        if (attempt < 12) retryTimer = window.setTimeout(() => setAttempt((a) => a + 1), 5000);
      });
    return () => {
      cancelled = true;
      window.clearTimeout(retryTimer);
      window.clearTimeout(resetTimer);
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [attempt]);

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

  // The container stays mounted, so a retry can render into it without touching the rest of the form
  return (
    <div className={className}>
      {failed && (
        <p role="alert" className="text-sm text-red-200 light:text-red-700">
          The security check could not load. Please refresh the page, or allow challenges.cloudflare.com if you use a
          content blocker.
        </p>
      )}
      <div ref={ref} className={failed ? '' : 'min-h-16.5'} />
    </div>
  );
}
