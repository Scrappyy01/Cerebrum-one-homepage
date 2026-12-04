'use client';

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from 'react';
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
  // Ignores a second submit (double click, or Enter) while the first is still being sent
  const sending = useRef(false);
  useEffect(() => {
    if (!pending) sending.current = false;
  }, [pending]);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;
    const data = new FormData(e.currentTarget);
    startTransition(() => dispatch(data));
  };
  return { state, onSubmit, pending };
}

/**
 * Spread on a <form>: marks fields the browser finds invalid with aria-invalid (highlighted in red by
 * globals.css) and clears the mark once the field is valid. The browser's own validation moves focus
 * to the first invalid field and shows its message, so no new wording is needed.
 */
export const VALIDATION = {
  onInvalidCapture: (e: FormEvent<HTMLFormElement>) => (e.target as HTMLElement).setAttribute('aria-invalid', 'true'),
  onInputCapture: (e: FormEvent<HTMLFormElement>) => {
    const field = e.target as HTMLInputElement;
    if (field.validity?.valid) {
      field.removeAttribute('aria-invalid');
      // Radio and checkbox groups: clear the whole group
      if (field.name) field.form?.querySelectorAll(`[name="${field.name}"]`).forEach((el) => el.removeAttribute('aria-invalid'));
    }
  },
};

/** Spinner shown in a submit button while it sends (decorative: the button text already says so) */
export function Spinner() {
  return (
    <span
      className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent align-[-3px] motion-reduce:animate-none"
      aria-hidden="true"
    />
  );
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
      <input id={id} name={name} type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-brand-accent" />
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
  // Move focus to the message, so keyboard and screen reader users land on it
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, [message]);
  return (
    <p ref={ref} tabIndex={-1} role="alert" className="outline-none border border-red-400/40 bg-red-950/40 px-4 py-3 text-sm text-red-200 light:border-red-300 light:bg-red-50 light:text-red-700">
      {message}
    </p>
  );
}
