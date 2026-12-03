'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { TEASER_QUESTIONS } from '@/lib/assistant/suggested';
import { faqById } from '../content/faq';
import AnswerSources from './AnswerSources';
import BrainGlyph from './BrainGlyph';
import Turnstile from './Turnstile';
import useAssistant, { POPULAR } from './useAssistant';

// Floating project assistant: a launcher that alternates between an "AI" badge and the brain symbol,
// a teaser with suggested questions, and a chat panel. Shares its answers with "Ask a question".

const GRADIENT = 'bg-linear-to-br from-brand-accent to-[#7857e1]';
const TEASER_KEY = 'fco-assistant-teaser-dismissed';

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3.4 20.4l17.45-7.48a1 1 0 000-1.84L3.4 3.6a.99.99 0 00-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z" />
    </svg>
  );
}

function Avatar() {
  return (
    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${GRADIENT}`} aria-hidden="true">
      <BrainGlyph className="h-auto w-6 text-onaccent" />
    </span>
  );
}

/** Button-style suggestion with an arrow, like a menu option */
function Option({ onClick, children, external = false }: { onClick: () => void; children: React.ReactNode; external?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-brand-accent/60 bg-white/[0.03] px-3.5 py-2.5 text-left text-sm text-white/90 transition-colors hover:border-brand-accent-light hover:bg-brand-accent/15"
    >
      <span>{children}</span>
      {external ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-brand-accent-light" aria-hidden="true">
          <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />
        </svg>
      ) : (
        <span className="shrink-0 text-brand-accent-light" aria-hidden="true">→</span>
      )}
    </button>
  );
}

export default function ChatWidget() {
  const { messages, busy, error, draft, setDraft, ask, askFaq, reset, ai } = useAssistant();
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [showBrain, setShowBrain] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Launcher alternates between the "AI" badge and the brain symbol
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setShowBrain((b) => !b), 3500);
    return () => window.clearInterval(id);
  }, []);

  // Suggested questions pop up a few seconds after the page loads, until dismissed this session
  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(TEASER_KEY) === '1';
    } catch {
      // Storage unavailable (private mode): show the teaser anyway
    }
    if (dismissed) return;
    const id = window.setTimeout(() => setTeaser(true), 4000);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const dismissTeaser = () => {
    setTeaser(false);
    try {
      sessionStorage.setItem(TEASER_KEY, '1');
    } catch {
      // Ignore: the teaser just shows again next visit
    }
  };

  const openWith = (action?: () => void) => {
    dismissTeaser();
    setOpen(true);
    action?.();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(draft);
  };

  const goToSection = () => {
    setOpen(false);
    document.getElementById('ask-a-question')?.scrollIntoView({ behavior: 'smooth' });
  };

  const lastIndex = messages.length - 1;

  return (
    <>
      {/* Teaser: suggested questions above the launcher */}
      {teaser && !open && (
        <div className="fixed right-5 bottom-24 z-40 flex max-w-[calc(100vw-2.5rem)] flex-col items-end gap-2 md:right-8 md:bottom-28">
          <button
            type="button"
            onClick={dismissTeaser}
            aria-label="Hide suggested questions"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/80 text-xs text-black/70 hover:bg-white"
          >
            ✕
          </button>
          {TEASER_QUESTIONS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => openWith(() => askFaq(id))}
              className="animate-teaser-in cursor-pointer rounded-lg border border-brand-accent/70 bg-brand-bg/95 px-3.5 py-2 text-left text-sm text-brand-accent-light shadow-[0_4px_16px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-colors hover:bg-brand-accent/20 hover:text-white"
            >
              {faqById(id)?.question}
            </button>
          ))}
        </div>
      )}

      {/* Chat panel: full screen on phones, floating window from sm up */}
      {open && (
        <div
          role="dialog"
          aria-label="Fortis Cerebrum One project assistant"
          className="fixed inset-0 z-50 flex flex-col overflow-hidden border-brand-accent/40 bg-[#0c1322] shadow-[0_12px_48px_rgba(0,0,0,0.6)] light:bg-[#ffffff] light:shadow-[0_12px_48px_rgba(13,27,46,0.18)] sm:inset-auto sm:right-6 sm:bottom-24 sm:h-[min(620px,calc(100vh-8rem))] sm:w-[380px] sm:rounded-2xl sm:border md:right-8 md:bottom-28"
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
            <Avatar />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">Project assistant</p>
              <p className="truncate text-xs text-white/55">Fortis Cerebrum One</p>
            </div>
            {ai.enabled && (
              <span className="rounded border border-white/60 px-1 text-[10px] font-semibold text-white" title="AI-generated answers">
                AI
              </span>
            )}
            <button
              type="button"
              onClick={reset}
              aria-label="Start a new conversation"
              title="Start a new conversation"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-white/70 hover:bg-white/10 hover:text-white"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Minimise"
              title="Minimise"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-white/70 hover:bg-white/10 hover:text-white"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M5 12h14" />
              </svg>
            </button>
          </div>

          {/* Conversation */}
          <div ref={logRef} className="flex-1 space-y-5 overflow-y-auto px-4 py-5" aria-live="polite">
            <div className="flex gap-2.5">
              <Avatar />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-white/50">Project assistant</p>
                <p className="mt-1 text-sm leading-relaxed text-white/90">
                  Hi! I can answer questions about the proposed Fortis Cerebrum One data centre at Stapylton. What would
                  you like to know?
                </p>
                {messages.length === 0 && (
                  <div className="mt-3 space-y-2">
                    {POPULAR.slice(0, 4).map((id) => (
                      <Option key={id} onClick={() => askFaq(id)}>
                        {faqById(id)?.question}
                      </Option>
                    ))}
                    <Option onClick={goToSection} external>
                      See all questions
                    </Option>
                  </div>
                )}
              </div>
            </div>

            {messages.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className="flex flex-col items-end">
                  <p className="text-xs text-white/50">You {m.time}</p>
                  <p className="mt-1 max-w-[85%] rounded-xl rounded-tr-sm bg-white/90 px-3.5 py-2 text-sm text-[#0c1322] light:bg-brand-accent light:text-onaccent">{m.content}</p>
                </div>
              ) : (
                <div key={i} className="flex gap-2.5">
                  <Avatar />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-white/50">Project assistant {m.time}</p>
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-white/90">
                      {m.content || <span className="animate-pulse text-brand-accent-light">Thinking…</span>}
                    </p>
                    <AnswerSources sources={m.sources} onNavigate={() => setOpen(false)} />
                    {i === lastIndex && m.related && !busy && (
                      <div className="mt-3 space-y-2">
                        {m.related.map((id) => (
                          <Option key={id} onClick={() => askFaq(id)}>
                            {faqById(id)?.question}
                          </Option>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}

            {busy && !ai.enabled && (
              <div className="flex gap-2.5">
                <Avatar />
                <p className="mt-2 animate-pulse text-sm text-brand-accent-light">Thinking…</p>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={onSubmit} className={`${GRADIENT} p-3`}>
            {ai.enabled && ai.needsCheck && <Turnstile resetKey={ai.checkKey} onToken={ai.onToken} className="mb-2" />}
            {(error || ai.checking) && (
              <p role="status" className="mb-2 text-xs text-onaccent">
                {error || 'Checking you’re not a robot. Your question will be sent automatically…'}
              </p>
            )}
            <div className="flex items-center gap-2 rounded-lg bg-[#ffffff] px-3">
              <label htmlFor="widget-input" className="sr-only">Your question</label>
              <input
                ref={inputRef}
                id="widget-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={600}
                placeholder="Hello! How can I help you?"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-[#0c1322] placeholder:text-[#0c1322]/45 focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy || !draft.trim()}
                aria-label="Send"
                className="cursor-pointer text-[#7857e1] transition-colors hover:text-brand-accent disabled:cursor-default disabled:text-black/25"
              >
                <SendIcon />
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] text-onaccent/85">
              {ai.enabled ? 'AI-generated answers from approved project information, with sources.' : 'Answers from published project information.'}
            </p>
          </form>
        </div>
      )}

      {/* Launcher */}
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openWith())}
        aria-label={open ? 'Close the project assistant' : 'Open the project assistant'}
        aria-expanded={open}
        className={`fixed right-5 bottom-5 z-50 h-14 w-14 cursor-pointer rounded-full ${GRADIENT} text-onaccent shadow-[0_6px_20px_rgba(0,0,0,0.45),0_0_22px_rgba(120,87,225,0.55)] transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:right-8 md:bottom-8 md:h-16 md:w-16 ${
          open ? 'hidden sm:block' : ''
        }`}
      >
        {open ? (
          <span className="flex items-center justify-center text-2xl leading-none" aria-hidden="true">
            ✕
          </span>
        ) : (
          <>
            <span className="animate-launcher-pulse pointer-events-none absolute inset-0 rounded-full" aria-hidden="true" />
            <span
              className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${showBrain ? 'opacity-0' : 'opacity-100'}`}
              aria-hidden="true"
            >
              <span className="rounded-md border-2 border-onaccent px-1.5 py-0.5 text-base leading-tight font-bold md:text-lg">AI</span>
            </span>
            <span
              className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${showBrain ? 'opacity-100' : 'opacity-0'}`}
              aria-hidden="true"
            >
              {/* Speech bubble: alternates with the AI badge */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
                className="h-7 w-7 text-onaccent drop-shadow-[0_0_4px_rgba(255,255,255,0.6)] md:h-8 md:w-8"
                aria-hidden="true"
              >
                <path d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.6 0 2.1 1 4 2.6 5.4L5.5 20.5l4.3-2a9.6 9.6 0 002.2.2c4.7 0 8.5-3.4 8.5-7.6S16.7 3.5 12 3.5z" />
              </svg>
            </span>
          </>
        )}
      </button>
    </>
  );
}
