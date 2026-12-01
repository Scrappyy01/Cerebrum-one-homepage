import { headers } from 'next/headers';

// Cloudflare Turnstile: the bot check on every public form. Each token can be verified once only,
// which also limits how fast anyone can guess verification codes.
// https://developers.cloudflare.com/turnstile/get-started/server-side-validation/

export const TURNSTILE_FIELD = 'cf-turnstile-response';

export async function clientIp() {
  const h = await headers();
  return h.get('cf-connecting-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? undefined;
}

// Cloudflare's published test secret (always passes). Used only in development when no key is set,
// so the forms and the assistant work locally without a Cloudflare account.
const DEV_TEST_SECRET = '1x0000000000000000000000000000000AA';

export async function verifyTurnstile(token: string | null | undefined): Promise<boolean> {
  const secret =
    process.env.TURNSTILE_SECRET_KEY || (process.env.NODE_ENV === 'development' ? DEV_TEST_SECRET : undefined);
  if (!secret) {
    console.error('Bot check is not configured: set TURNSTILE_SECRET_KEY.');
    return false;
  }
  if (!token || token.length > 2048) return false;

  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  const ip = await clientIp();
  if (ip) body.append('remoteip', ip);

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const result = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (!result.success) console.warn('Bot check failed:', result['error-codes']);
    return result.success === true;
  } catch (err) {
    console.error('Bot check request failed:', err);
    return false;
  }
}
