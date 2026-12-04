"use client";

import { registerForUpdates, type FormState } from "../actions/stay-connected";
import {
  FormError,
  ParticipantFields,
  Spinner,
  TermsCheckbox,
  VALIDATION,
  useFormAction,
} from "./forms";
import Turnstile from "./Turnstile";
import { BUTTON_PRIMARY, CARD } from "./ui";

const INITIAL: FormState = { status: "idle", message: "" };

export default function StayConnectedForm({
  className = "",
}: {
  className?: string;
}) {
  const { state, onSubmit, pending } = useFormAction(
    registerForUpdates,
    INITIAL,
  );

  if (state.status === "success") {
    return (
      <p
        role="status"
        className={`${CARD} p-8 text-center text-base ${className}`}
      >
        {state.message}
      </p>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      {...VALIDATION}
      aria-busy={pending}
      className={`${CARD} space-y-5 p-6 text-left md:p-8 ${className}`}
    >
      <ParticipantFields idPrefix="sc" />
      <TermsCheckbox id="sc-consent" name="consent">
        I agree to receive project updates from Fortis Cerebrum One and accept
        the
      </TermsCheckbox>
      <Turnstile resetKey={state} />
      {state.status === "error" && <FormError message={state.message} />}
      <button
        type="submit"
        disabled={pending}
        className={`${BUTTON_PRIMARY} w-full`}
      >
        {pending && <Spinner />}
        {pending ? "SENDING…" : "SUBMIT DETAILS"}
      </button>
    </form>
  );
}
