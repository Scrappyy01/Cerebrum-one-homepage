'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FAQS, FAQ_TOPICS, faqById } from '../content/faq';
import AnswerSources from './AnswerSources';
import Turnstile from './Turnstile';
import useAssistant, { POPULAR } from './useAssistant';
import { BUTTON_PRIMARY, CARD, INPUT } from './ui';

const MAX_LENGTH = 600;

function Chip({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer rounded-full border border-brand-accent/40 px-4 py-2 text-left text-xs text-white/85 transition-colors hover:border-brand-accent hover:bg-brand-accent/15"
    >
      {children}
    </button>
  );
}

export default function AskQuestion({ className = '' }: { className?: string }) {
  const { messages, busy, error, draft, setDraft, ask, askFaq, ai } = useAssistant();
  const [browsing, setBrowsing] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setBrowsing(false);
    ask(draft);
  };

  const pick = (id: string) => {
    setBrowsing(false);
    askFaq(id);
  };

  const lastIndex = messages.length - 1;

  return (
    <div className={`${CARD} flex flex-col text-left hover:border-brand-accent/40 ${className}`}>
      <div ref={logRef} className="max-h-[60vh] min-h-64 space-y-4 overflow-y-auto p-5 md:p-6" aria-live="polite">
        {messages.length === 0 && (
          <div>
            <p className="text-sm text-white/70">Popular questions, or type your own below:</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {POPULAR.map((id) => (
                <Chip key={id} onClick={() => pick(id)}>
                  {faqById(id)?.question}
                </Chip>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i}>
            <div className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
              <p
                className={`max-w-[85%] whitespace-pre-wrap px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user' ? 'bg-brand-accent text-onaccent' : 'border border-brand-accent/30 bg-black/50 text-white/90'
                }`}
              >
                {m.content || <span className="inline-block animate-pulse text-brand-accent-light">Thinking…</span>}
              </p>
            </div>
            {m.role === 'assistant' && <AnswerSources sources={m.sources} />}
            {/* Follow-up suggestions under the latest answer */}
            {i === lastIndex && m.role === 'assistant' && m.related && !busy && (
              <div className="mt-3">
                <p className="text-xs text-white/55">Related questions:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {m.related.map((id) => (
                    <Chip key={id} onClick={() => pick(id)}>
                      {faqById(id)?.question}
                    </Chip>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {busy && !ai.enabled && (
          <div className="flex justify-start">
            <p className="border border-brand-accent/30 bg-black/50 px-4 py-3 text-sm text-brand-accent-light">
              <span className="inline-block animate-pulse">Thinking…</span>
            </p>
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="space-y-3 border-t border-brand-accent/30 p-4 md:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="ask-input" className="sr-only">Your question</label>
          <input
            id="ask-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={MAX_LENGTH}
            placeholder="Ask a question about Fortis Cerebrum One"
            autoComplete="off"
            className={`${INPUT} sm:flex-1`}
          />
          <button type="submit" disabled={busy || !draft.trim()} className={BUTTON_PRIMARY}>
            {busy ? 'ANSWERING…' : 'ASK'}
          </button>
        </div>

        {ai.enabled && ai.needsCheck && <Turnstile resetKey={ai.checkKey} onToken={ai.onToken} />}
        {ai.checking && (
          <p role="status" className="text-sm text-brand-accent-light">
            Checking you&apos;re not a robot. Your question will be sent automatically…
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-200 light:text-red-700">
            {error}
          </p>
        )}

        {/* Browse every prepared question, grouped by topic */}
        <div>
          <button
            type="button"
            onClick={() => setBrowsing((b) => !b)}
            aria-expanded={browsing}
            className="cursor-pointer text-xs tracking-widest text-brand-accent-light hover:text-white"
          >
            {browsing ? '− HIDE ALL QUESTIONS' : '+ BROWSE ALL QUESTIONS'}
          </button>
          {browsing && (
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {FAQ_TOPICS.map((topic) => (
                <div key={topic}>
                  <p className="text-xs tracking-widest text-white/55">{topic.toUpperCase()}</p>
                  <ul className="mt-2 space-y-1.5">
                    {FAQS.filter((f) => f.topic === topic).map((f) => (
                      <li key={f.id}>
                        <button
                          type="button"
                          onClick={() => pick(f.id)}
                          className="cursor-pointer text-left text-sm text-white/85 hover:text-brand-accent-light"
                        >
                          {f.question}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-xs leading-relaxed text-white/50">
          {ai.enabled
            ? 'Answers are generated by AI from approved project information, with sources, and may not be complete. '
            : 'Answers are based on published project information and general information about data centres. '}
          Please don&apos;t share personal details here. For formal feedback, use Have your say.
        </p>
      </form>
    </div>
  );
}
