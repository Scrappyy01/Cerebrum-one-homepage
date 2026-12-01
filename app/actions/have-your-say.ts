'use server';

import { randomBytes, randomInt } from 'node:crypto';
import { cookies } from 'next/headers';
import { FEEDBACK_MAX, OTHER_MAX, SURVEY, type SurveyAnswer } from '@/app/content/survey';
import { upsertContact } from '@/lib/crm';
import { sendEmail, sendSms } from '@/lib/messaging';
import { field, maskDestination, readParticipant, type Participant } from '@/lib/participant';
import { hmac, safeEqual, sign, unsign } from '@/lib/signed';
import { TURNSTILE_FIELD, verifyTurnstile } from '@/lib/turnstile';

// "Have your say" runs in three steps:
//   1. requestCode: contact details, terms acceptance and bot check, then a 6-digit code by email or SMS
//   2. verifyCode:  the visitor enters the code (with a fresh bot check, so codes cannot be brute-forced)
//   3. submitSurvey: answers go to the project inbox and the visitor joins the CRM updates list
// Progress is kept in signed, http-only cookies, so no database is needed.

export type StepState = { status: 'idle' | 'ok' | 'error'; message: string; destination?: string };

type Channel = 'email' | 'sms';
type Pending = { p: Participant; ch: Channel; h: string; n: string; a: number; t: string };
type Verified = { p: Participant; ch: Channel; t: string };

const PENDING_COOKIE = 'hys_pending';
const VERIFIED_COOKIE = 'hys_verified';
const CODE_TTL = 10 * 60; // seconds
const VERIFIED_TTL = 2 * 60 * 60;
const MAX_ATTEMPTS = 5;

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
});

const codeHash = (code: string, nonce: string) => hmac(`hys-code:${nonce}:${code}`);
const BOT_CHECK_FAILED: StepState = { status: 'error', message: 'We could not confirm you are not a robot. Please try again.' };

export async function requestCode(_prev: StepState, formData: FormData): Promise<StepState> {
  if (field(formData, 'company')) return { status: 'error', message: 'Something went wrong. Please try again.' };

  const participant = readParticipant(formData);
  if (!participant.ok) return { status: 'error', message: participant.message };
  if (formData.get('terms') !== 'on') {
    return { status: 'error', message: 'Please accept the terms and conditions and privacy policy to continue.' };
  }
  const channel: Channel = field(formData, 'channel') === 'sms' ? 'sms' : 'email';
  if (!(await verifyTurnstile(field(formData, TURNSTILE_FIELD)))) return BOT_CHECK_FAILED;

  const p = participant.value;
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const nonce = randomBytes(12).toString('base64url');
  const message = `Your Fortis Cerebrum One "Have your say" code is ${code}. It expires in 10 minutes.`;

  const sent =
    channel === 'sms'
      ? await sendSms(p.mobile, message)
      : await sendEmail({
          to: p.email,
          subject: `Your verification code: ${code}`,
          text: `Hi ${p.name},\n\n${message}\n\nIf you did not request this code, you can ignore this email.\n\nFortis Cerebrum One`,
        });
  if (!sent) {
    return { status: 'error', message: 'We could not send your code right now. Please try again shortly.' };
  }

  const pending: Pending = { p, ch: channel, h: codeHash(code, nonce), n: nonce, a: 0, t: new Date().toISOString() };
  const jar = await cookies();
  jar.set(PENDING_COOKIE, sign(pending, CODE_TTL), cookieOptions(CODE_TTL));
  jar.delete(VERIFIED_COOKIE);
  return { status: 'ok', message: '', destination: maskDestination(channel, p) };
}

export async function verifyCode(_prev: StepState, formData: FormData): Promise<StepState> {
  const jar = await cookies();
  const pending = unsign<Pending>(jar.get(PENDING_COOKIE)?.value);
  if (!pending) return { status: 'error', message: 'Your code has expired. Please go back and request a new one.' };

  const code = field(formData, 'code').replace(/\s/g, '');
  if (!/^\d{6}$/.test(code)) return { status: 'error', message: 'Please enter the 6-digit code we sent you.' };
  if (!(await verifyTurnstile(field(formData, TURNSTILE_FIELD)))) return BOT_CHECK_FAILED;

  if (!safeEqual(codeHash(code, pending.n), pending.h)) {
    const attempts = pending.a + 1;
    if (attempts >= MAX_ATTEMPTS) {
      jar.delete(PENDING_COOKIE);
      return { status: 'error', message: 'Too many incorrect attempts. Please go back and request a new code.' };
    }
    const remainingSeconds = Math.max(1, Math.round((pending.exp - Date.now()) / 1000));
    // sign() sets a fresh expiry, so the original deadline is kept by passing the time remaining
    jar.set(PENDING_COOKIE, sign({ ...pending, a: attempts }, remainingSeconds), cookieOptions(remainingSeconds));
    return { status: 'error', message: 'That code is not correct. Please check it and try again.' };
  }

  const verified: Verified = { p: pending.p, ch: pending.ch, t: pending.t };
  jar.delete(PENDING_COOKIE);
  jar.set(VERIFIED_COOKIE, sign(verified, VERIFIED_TTL), cookieOptions(VERIFIED_TTL));
  return { status: 'ok', message: '' };
}

function readAnswers(formData: FormData): { ok: true; value: SurveyAnswer[] } | { ok: false; message: string } {
  const answers: SurveyAnswer[] = [];
  for (const [index, q] of SURVEY.entries()) {
    const number = index + 1;
    const allowed = new Map(q.options.map((opt) => [opt.value, opt]));
    const picked = [...new Set(formData.getAll(q.id).map(String))].filter((v) => allowed.has(v));

    if (picked.length === 0) return { ok: false, message: `Please answer question ${number}.` };
    if (picked.length > q.max) return { ok: false, message: `Please choose no more than ${q.max} options for question ${number}.` };
    if (picked.length > 1 && picked.some((v) => allowed.get(v)?.exclusive)) {
      return { ok: false, message: `Question ${number}: "${q.options.find((o) => o.exclusive)?.label}" can't be combined with other options.` };
    }

    const answer: SurveyAnswer = { question: q.id, choices: picked.map((v) => allowed.get(v)!.label) };
    if (picked.some((v) => allowed.get(v)?.other)) {
      const other = field(formData, `${q.id}-other`).slice(0, OTHER_MAX);
      if (other) answer.other = other;
    }
    answers.push(answer);
  }
  return { ok: true, value: answers };
}

export async function submitSurvey(_prev: StepState, formData: FormData): Promise<StepState> {
  const jar = await cookies();
  const verified = unsign<Verified>(jar.get(VERIFIED_COOKIE)?.value);
  if (!verified) {
    return { status: 'error', message: 'Your session has expired. Please start again and verify your details.' };
  }

  const answers = readAnswers(formData);
  if (!answers.ok) return { status: 'error', message: answers.message };
  const feedback = field(formData, 'feedback');
  if (feedback.length > FEEDBACK_MAX) {
    return { status: 'error', message: `Additional feedback is limited to ${FEEDBACK_MAX} characters.` };
  }

  const inbox = process.env.SURVEY_TO_EMAIL;
  if (!inbox) {
    console.error('Survey inbox is not configured: set SURVEY_TO_EMAIL.');
    return { status: 'error', message: 'The survey is temporarily unavailable. Please try again later.' };
  }

  const p = verified.p;
  const lines = [
    `Name: ${p.name}`,
    `Suburb: ${p.suburb}`,
    `State: ${p.state}`,
    `Email: ${p.email}`,
    `Mobile: ${p.mobile}`,
    `Verified by: ${verified.ch === 'sms' ? 'SMS' : 'email'}`,
    `Terms and privacy policy accepted: ${verified.t}`,
    `Submitted: ${new Date().toISOString()}`,
    '',
    ...answers.value.flatMap((a, i) => [
      `${i + 1}. ${SURVEY[i].text}`,
      ...a.choices.map((c) => `   - ${c}`),
      ...(a.other ? [`   Other: ${a.other}`] : []),
      '',
    ]),
    'Additional feedback:',
    feedback || '(none)',
  ];

  const delivered = await sendEmail({
    to: inbox,
    replyTo: p.email,
    subject: `Have your say response from ${p.name} (${p.suburb})`,
    text: lines.join('\n'),
  });
  if (!delivered) {
    return { status: 'error', message: 'Something went wrong submitting your response. Please try again.' };
  }

  // Everyone who completes the survey is added to the updates list. A CRM outage should not lose
  // the response, which has already been delivered, so it is logged rather than shown as an error.
  if (!(await upsertContact(p, 'have-your-say'))) {
    console.error(`Have your say: response delivered but CRM update failed for ${p.email}.`);
  }

  jar.delete(VERIFIED_COOKIE);
  return { status: 'ok', message: '' };
}

/** Lets the visitor go back to the details step, e.g. to fix a typo or get a new code */
export async function restartHaveYourSay() {
  const jar = await cookies();
  jar.delete(PENDING_COOKIE);
  jar.delete(VERIFIED_COOKIE);
}
