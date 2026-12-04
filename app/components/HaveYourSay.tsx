"use client";

import { useState } from "react";
import {
  requestCode,
  restartHaveYourSay,
  submitSurvey,
  verifyCode,
  type StepState,
} from "../actions/have-your-say";
import {
  FEEDBACK_MAX,
  OTHER_MAX,
  SURVEY,
  selectionHint,
  type Question,
} from "../content/survey";
import {
  FormError,
  ParticipantFields,
  TermsCheckbox,
  useFormAction,
  Spinner,
  VALIDATION,
} from "./forms";
import Turnstile from "./Turnstile";
import { BUTTON, BUTTON_PRIMARY, CARD, H3, INPUT, LABEL, LINK } from "./ui";

type Step = "details" | "verify" | "survey" | "done";

const INITIAL: StepState = { status: "idle", message: "" };
const STEPS: { id: Step; label: string }[] = [
  { id: "details", label: "Your details" },
  { id: "verify", label: "Verify" },
  { id: "survey", label: "Survey" },
];

function Progress({ step }: { step: Step }) {
  const current = STEPS.findIndex((s) => s.id === step);
  return (
    <ol
      className="mb-6 flex items-center gap-2 text-xs tracking-widest sm:gap-3 sm:text-xs"
      aria-label="Progress"
    >
      {STEPS.map((s, i) => (
        <li
          key={s.id}
          className="flex items-center gap-2 sm:gap-3"
          aria-current={i === current ? "step" : undefined}
        >
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs ${
              i <= current
                ? "border-brand-accent bg-brand-accent text-onaccent"
                : "border-white/30 text-white/75"
            }`}
          >
            {i + 1}
          </span>
          <span
            className={`uppercase ${i === current ? "text-brand-accent-light" : "text-white/75"}`}
          >
            {s.label}
          </span>
          {i < STEPS.length - 1 && (
            <span className="h-px w-4 bg-white/25 sm:w-8" aria-hidden="true" />
          )}
        </li>
      ))}
    </ol>
  );
}

function DetailsStep({ onSent }: { onSent: (destination: string) => void }) {
  const { state, onSubmit, pending } = useFormAction(
    async (prev: StepState, data: FormData) => {
      const result = await requestCode(prev, data);
      if (result.status === "ok") onSent(result.destination ?? "");
      return result;
    },
    INITIAL,
  );

  return (
    <form
      onSubmit={onSubmit}
      {...VALIDATION}
      aria-busy={pending}
      className="space-y-5"
    >
      <p className="text-sm leading-relaxed text-white/80">
        To keep the survey fair, we ask participants to confirm their details.
        We&apos;ll send you a 6-digit code to verify your email address or
        mobile number.
      </p>
      <ParticipantFields idPrefix="hys" />
      <fieldset>
        <legend className={LABEL}>SEND MY CODE BY</legend>
        <div className="flex flex-wrap gap-6 text-sm">
          {[
            { value: "email", label: "Email" },
            { value: "sms", label: "SMS to my mobile" },
          ].map((c) => (
            <label
              key={c.value}
              className="flex cursor-pointer items-center gap-2"
            >
              <input
                type="radio"
                name="channel"
                value={c.value}
                defaultChecked={c.value === "email"}
                className="h-5 w-5 accent-brand-accent"
              />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>
      <TermsCheckbox id="hys-terms" name="terms" />
      <Turnstile resetKey={state} />
      {state.status === "error" && <FormError message={state.message} />}
      <button
        type="submit"
        disabled={pending}
        className={`${BUTTON_PRIMARY} w-full`}
      >
        {pending && <Spinner />}
        {pending ? "SUBMITTING…" : "SUBMIT DETAILS"}
      </button>
    </form>
  );
}

function VerifyStep({
  destination,
  onVerified,
  onBack,
}: {
  destination: string;
  onVerified: () => void;
  onBack: () => void;
}) {
  const { state, onSubmit, pending } = useFormAction(
    async (prev: StepState, data: FormData) => {
      const result = await verifyCode(prev, data);
      if (result.status === "ok") onVerified();
      return result;
    },
    INITIAL,
  );

  return (
    <form
      onSubmit={onSubmit}
      {...VALIDATION}
      aria-busy={pending}
      className="space-y-5"
    >
      <p className="text-sm leading-relaxed text-white/80">
        We sent a 6-digit code to{" "}
        <strong className="font-medium text-white">{destination}</strong>. It
        expires in 10 minutes.
      </p>
      <div>
        <label htmlFor="hys-code" className={LABEL}>
          VERIFICATION CODE
        </label>
        <input
          id="hys-code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          maxLength={7}
          placeholder="123456"
          className={`${INPUT} max-w-48 text-center text-lg tracking-[0.4em]`}
        />
      </div>
      <Turnstile resetKey={state} />
      {state.status === "error" && <FormError message={state.message} />}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={pending}
          className={`${BUTTON_PRIMARY} sm:flex-1`}
        >
          {pending && <Spinner />}
          {pending ? "CHECKING…" : "VERIFY"}
        </button>
        <button type="button" onClick={onBack} className={BUTTON}>
          CHANGE DETAILS OR RESEND
        </button>
      </div>
    </form>
  );
}

function QuestionField({
  q,
  number,
  selected,
  onChange,
}: {
  q: Question;
  number: number;
  selected: string[];
  onChange: (v: string[]) => void;
}) {
  const single = q.max === 1;
  const hint = selectionHint(q);
  const showOther = q.options.some(
    (o) => o.other && selected.includes(o.value),
  );

  const toggle = (value: string, checked: boolean) => {
    if (single) return onChange([value]);
    const option = q.options.find((o) => o.value === value);
    if (!checked) return onChange(selected.filter((v) => v !== value));
    if (option?.exclusive) return onChange([value]);
    const withoutExclusive = selected.filter(
      (v) => !q.options.find((o) => o.value === v)?.exclusive,
    );
    if (withoutExclusive.length >= q.max) return; // limit reached
    onChange([...withoutExclusive, value]);
  };

  return (
    <fieldset className="border-t border-brand-accent/20 pt-6">
      <legend className="float-left w-full text-base text-white">
        <span className="mr-2 text-brand-accent-light">{number}.</span>
        {q.text}
        {hint && (
          <span className="mt-1 block text-xs tracking-wide text-white/75">
            {hint}
          </span>
        )}
      </legend>
      <div className="clear-both grid grid-cols-1 gap-2 pt-4 sm:grid-cols-2">
        {q.options.map((o) => {
          const checked = selected.includes(o.value);
          const limitReached =
            !single &&
            !checked &&
            !o.exclusive &&
            selected.filter(
              (v) => !q.options.find((x) => x.value === v)?.exclusive,
            ).length >= q.max;
          return (
            <label
              key={o.value}
              className={`flex min-h-12 cursor-pointer items-start gap-3 border px-3 py-3 text-sm transition-colors ${
                checked
                  ? "border-brand-accent bg-brand-accent/15"
                  : "border-white/10 hover:border-brand-accent/50"
              } ${limitReached ? "cursor-not-allowed opacity-50" : ""}`}
            >
              <input
                type={single ? "radio" : "checkbox"}
                name={q.id}
                value={o.value}
                checked={checked}
                disabled={limitReached}
                required={single}
                onChange={(e) => toggle(o.value, e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-brand-accent"
              />
              <span className="leading-snug text-white/90">{o.label}</span>
            </label>
          );
        })}
      </div>
      {showOther && (
        <div className="mt-3">
          <label htmlFor={`${q.id}-other`} className="sr-only">
            Please specify
          </label>
          <input
            id={`${q.id}-other`}
            name={`${q.id}-other`}
            maxLength={OTHER_MAX}
            placeholder="Please specify"
            className={INPUT}
          />
        </div>
      )}
    </fieldset>
  );
}

function SurveyStep({ onDone }: { onDone: () => void }) {
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState("");
  const { state, onSubmit, pending } = useFormAction(
    async (prev: StepState, data: FormData) => {
      const result = await submitSurvey(prev, data);
      if (result.status === "ok") onDone();
      return result;
    },
    INITIAL,
  );

  return (
    <form
      onSubmit={onSubmit}
      {...VALIDATION}
      aria-busy={pending}
      className="space-y-6"
    >
      <p className="text-sm text-white/80">
        Thanks, you&apos;re verified. Please answer the following ten questions.
      </p>
      {SURVEY.map((q, i) => (
        <QuestionField
          key={q.id}
          q={q}
          number={i + 1}
          selected={answers[q.id] ?? []}
          onChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
        />
      ))}
      <div className="border-t border-brand-accent/20 pt-6">
        <label htmlFor="hys-feedback" className="block text-base text-white">
          Optional additional feedback
        </label>
        <textarea
          id="hys-feedback"
          name="feedback"
          rows={3}
          maxLength={FEEDBACK_MAX}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          className={`${INPUT} mt-3`}
          aria-describedby="hys-feedback-count"
        />
        <p
          id="hys-feedback-count"
          className="mt-1 text-right text-xs text-white/75"
        >
          {feedback.length}/{FEEDBACK_MAX}
        </p>
      </div>
      {state.status === "error" && <FormError message={state.message} />}
      <button
        type="submit"
        disabled={pending}
        className={`${BUTTON_PRIMARY} w-full`}
      >
        {pending && <Spinner />}
        {pending ? "SUBMITTING…" : "SUBMIT MY RESPONSE"}
      </button>
    </form>
  );
}

export default function HaveYourSay({
  className = "",
}: {
  className?: string;
}) {
  const [step, setStep] = useState<Step>("details");
  const [destination, setDestination] = useState("");

  const backToDetails = async () => {
    await restartHaveYourSay();
    setStep("details");
  };

  return (
    <div
      className={`${CARD} p-6 text-left hover:border-brand-accent/40 md:p-8 ${className}`}
    >
      {step === "done" ? (
        <div role="status" className="py-6 text-center">
          <h3 className={H3}>THANK YOU</h3>
          <p className="mt-4 text-base leading-relaxed text-white/90">
            Your response has been received and will help inform the project as
            it progresses. We&apos;ve also added you to our updates list so you
            can stay informed.
          </p>
          <p className="mt-4 text-sm text-white/70">
            Have a question in the meantime? Try our{" "}
            <a href="#ask-a-question" className={LINK}>
              project information assistant
            </a>
            .
          </p>
        </div>
      ) : (
        <>
          <Progress step={step} />
          {step === "details" && (
            <DetailsStep
              onSent={(d) => {
                setDestination(d);
                setStep("verify");
              }}
            />
          )}
          {step === "verify" && (
            <VerifyStep
              destination={destination}
              onVerified={() => setStep("survey")}
              onBack={backToDetails}
            />
          )}
          {step === "survey" && <SurveyStep onDone={() => setStep("done")} />}
        </>
      )}
    </div>
  );
}
