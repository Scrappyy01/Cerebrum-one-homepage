import { AU_STATES } from '@/app/content/site';

// Contact details collected by "Have your say" and "Stay connected", and their validation.

export type Participant = {
  name: string;
  suburb: string;
  state: (typeof AU_STATES)[number];
  email: string;
  /** Australian mobile in international format, e.g. +61412345678 */
  mobile: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const field = (formData: FormData, key: string) => String(formData.get(key) ?? '').trim();

/** Accepts 0412 345 678, +61 412 345 678 or 61412345678 and returns +61412345678, or null */
export function normaliseMobile(input: string) {
  const digits = input.replace(/[\s()-]/g, '');
  const match = /^(?:\+?61|0)(4\d{8})$/.exec(digits);
  return match ? `+61${match[1]}` : null;
}

export function readParticipant(formData: FormData): { ok: true; value: Participant } | { ok: false; message: string } {
  const name = field(formData, 'name');
  const suburb = field(formData, 'suburb');
  const state = field(formData, 'state');
  const email = field(formData, 'email').toLowerCase();
  const mobile = normaliseMobile(field(formData, 'mobile'));

  if (!name || name.length > 120) return { ok: false, message: 'Please enter your name.' };
  if (!suburb || suburb.length > 80) return { ok: false, message: 'Please enter your suburb.' };
  if (!(AU_STATES as readonly string[]).includes(state)) return { ok: false, message: 'Please select your state.' };
  if (!EMAIL_PATTERN.test(email) || email.length > 254) return { ok: false, message: 'Please enter a valid email address.' };
  if (!mobile) return { ok: false, message: 'Please enter a valid Australian mobile number, e.g. 0412 345 678.' };

  return { ok: true, value: { name, suburb, state: state as Participant['state'], email, mobile } };
}

/** Hides most of an email address or mobile number, for "we sent a code to …" messages */
export function maskDestination(channel: 'email' | 'sms', p: Participant) {
  if (channel === 'sms') return `${p.mobile.slice(0, 5)} ••• ${p.mobile.slice(-3)}`;
  const [user, domain] = p.email.split('@');
  return `${user.slice(0, 2)}•••@${domain}`;
}
