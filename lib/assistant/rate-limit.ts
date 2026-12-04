// Per-visitor request limits for the public assistant endpoint.
//
// This is a fixed-window counter held in the server instance's memory. On Vercel each instance keeps
// its own counts, so it is a first line of defence, not a hard global cap. The global caps are the
// OpenAI project's own limits and budget alerts (see docs/knowledge/assistant-setup.md); a Vercel
// Firewall rate-limit rule on /api/assistant adds a shared limit across instances.

type Window = { count: number; resetAt: number };

const buckets = new Map<string, Window>();
let lastSweep = 0;

export type Limit = { max: number; windowMs: number };

export const LIMITS: Record<'minute' | 'day', Limit> = {
  minute: { max: Number(process.env.ASSISTANT_RATE_PER_MINUTE ?? 8), windowMs: 60_000 },
  day: { max: Number(process.env.ASSISTANT_RATE_PER_DAY ?? 80), windowMs: 24 * 60 * 60_000 },
};

/** Counts one request; returns the seconds to wait when a limit is exceeded, or 0 when allowed */
export function takeToken(visitor: string, now = Date.now()): number {
  // Drop expired windows now and then so memory stays bounded
  if (now - lastSweep > 60_000) {
    for (const [key, w] of buckets) if (w.resetAt <= now) buckets.delete(key);
    lastSweep = now;
  }
  let wait = 0;
  for (const [name, limit] of Object.entries(LIMITS)) {
    const key = `${name}:${visitor}`;
    let w = buckets.get(key);
    if (!w || w.resetAt <= now) {
      w = { count: 0, resetAt: now + limit.windowMs };
      buckets.set(key, w);
    }
    w.count += 1;
    if (w.count > limit.max) wait = Math.max(wait, Math.ceil((w.resetAt - now) / 1000));
  }
  return wait;
}

/** Best-effort visitor key from the proxy headers Vercel sets */
export function visitorKey(headers: Headers) {
  return headers.get('x-real-ip') || headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

/** Test helper */
export function resetRateLimits() {
  buckets.clear();
}
