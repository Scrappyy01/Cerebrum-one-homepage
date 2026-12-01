'use client';

import { startTransition, useActionState, type FormEvent } from 'react';
import Link from 'next/link';
import { AU_STATES } from '../content/site';
import { INPUT, LABEL, LINK } from './ui';

/**
 * useActionState, submitted from onSubmit instead of the form's action prop. React resets a form
 * after an action-prop submission, which would wipe what the visitor typed whenever there is an error.
 */
export function useFormAction<S>(action: (state: S, data: FormData) => Promise<S>, initial: S) {
  const [state, dispatch, pending] = useActionState<S, FormData>(
    action as (state: Awaited<S>, data: FormData) => Promise<S>,
    initial as Awaited<S>,
  );
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => dispatch(data));
  };
  return { state, onSubmit, pending };
}

/** Name, suburb, state, email and mobile, shared by "Have your say" and "Stay connected" */
export function ParticipantFields({ idPrefix }: { idPrefix: string }) {
  const id = (name: string) => `${idPrefix}-${name}`;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor={id('name')} className={LABEL}>NAME</label>
        <input id={id('name')} name="name" type="text" required maxLength={120} autoComplete="name" className={INPUT} />
      </div>
      <div>
        <label htmlFor={id('suburb')} className={LABEL}>SUBURB</label>
        <input id={id('suburb')} name="suburb" type="text" required maxLength={80} autoComplete="address-level2" className={INPUT} />
      </div>
      <div>
        <label htmlFor={id('state')} className={LABEL}>STATE</label>
        <select id={id('state')} name="state" required defaultValue="QLD" autoComplete="address-level1" className={INPUT}>
          {AU_STATES.map((s) => (
            <option key={s} value={s} className="bg-brand-bg">
              {s}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={id('email')} className={LABEL}>EMAIL</label>
        <input id={id('email')} name="email" type="email" required maxLength={254} autoComplete="email" className={INPUT} />
      </div>
      <div>
        <label htmlFor={id('mobile')} className={LABEL}>MOBILE</label>
        <input
          id={id('mobile')}
          name="mobile"
          type="tel"
          required
          maxLength={20}
          autoComplete="tel"
          placeholder="04xx xxx xxx"
          inputMode="tel"
          className={INPUT}
        />
      </div>
      {/* Honeypot field for spam bots, hidden from people and screen readers */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
    </div>
  );
}

export function TermsCheckbox({ name, id, children }: { name: string; id: string; children?: React.ReactNode }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-white/85">
      <input id={id} name={name} type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-brand-accent" />
      <span>
        {children ?? 'I have read and accept the'}{' '}
        <Link href="/terms" target="_blank" className={LINK}>
          terms and conditions and privacy policy
        </Link>
        .
      </span>
    </label>
  );
}

export function FormError({ message }: { message: string }) {
  return (
    <p role="alert" className="border border-red-400/40 bg-red-950/40 px-4 py-3 text-sm text-red-200 light:border-red-300 light:bg-red-50 light:text-red-700">
      {message}
    </p>
  );
}
