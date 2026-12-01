import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

// Tamper-proof values for cookies: the payload is readable JSON, and an HMAC signature proves the
// server wrote it. Used for the verification steps of "Have your say" and the assistant session,
// so no database is needed to remember who has verified.

// Development only: a per-process secret so the site works locally without .env.local.
// Cookies signed with it stop working when the dev server restarts, which is fine locally.
let devSecret: string | null = null;

function secret() {
  const value = process.env.SESSION_SECRET;
  if ((!value || value.length < 32) && process.env.NODE_ENV === 'development') {
    if (!devSecret) {
      devSecret = randomBytes(48).toString('base64url');
      console.warn('SESSION_SECRET is not set: using a temporary development secret.');
    }
    return devSecret;
  }
  if (!value || value.length < 32) {
    throw new Error('SESSION_SECRET must be set to a random string of at least 32 characters.');
  }
  return value;
}

export function hmac(data: string) {
  return createHmac('sha256', secret()).update(data).digest('base64url');
}

/** Signs a payload that expires after `ttlSeconds` */
export function sign<T extends object>(payload: T, ttlSeconds: number) {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + ttlSeconds * 1000 })).toString('base64url');
  return `${body}.${hmac(body)}`;
}

/** Returns the payload if the signature is valid and it has not expired, otherwise null */
export function unsign<T extends object>(token: string | undefined): (T & { exp: number }) | null {
  if (!token) return null;
  const [body, signature] = token.split('.');
  if (!body || !signature || !safeEqual(signature, hmac(body))) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return typeof payload?.exp === 'number' && payload.exp > Date.now() ? payload : null;
  } catch {
    return null;
  }
}

export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
