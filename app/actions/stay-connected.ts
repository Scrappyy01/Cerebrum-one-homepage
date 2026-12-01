'use server';

import { upsertContact } from '@/lib/crm';
import { field, readParticipant } from '@/lib/participant';
import { TURNSTILE_FIELD, verifyTurnstile } from '@/lib/turnstile';

export type FormState = { status: 'idle' | 'success' | 'error'; message: string };

/** "Stay connected": adds the visitor to the project updates list in the CRM */
export async function registerForUpdates(_prev: FormState, formData: FormData): Promise<FormState> {
  // Honeypot: real visitors never see or fill this field, bots usually do.
  if (field(formData, 'company')) return { status: 'success', message: 'Thanks for registering.' };

  const participant = readParticipant(formData);
  if (!participant.ok) return { status: 'error', message: participant.message };
  if (formData.get('consent') !== 'on') {
    return { status: 'error', message: 'Please accept the terms and privacy policy to register.' };
  }
  if (!(await verifyTurnstile(field(formData, TURNSTILE_FIELD)))) {
    return { status: 'error', message: 'We could not confirm you are not a robot. Please try again.' };
  }

  if (!(await upsertContact(participant.value, 'stay-connected'))) {
    return { status: 'error', message: 'Registration is temporarily unavailable. Please try again later.' };
  }
  return {
    status: 'success',
    message: `Thanks, ${participant.value.name.split(/\s+/)[0]}. You're on the list for Fortis Cerebrum One project updates.`,
  };
}
