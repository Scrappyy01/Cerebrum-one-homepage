'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Turnstile from './Turnstile';
import { BUTTON_PRIMARY, CARD, INPUT } from './ui';

type Message = { role: 'user' | 'assistant'; content: string };

const MAX_LENGTH = 600;
const SUGGESTIONS = [
  'Why was Stapylton chosen?',
  'How much water will the data centre use?',
  'What is liquid-to-chip cooling?',
  'When could construction start?',
  'How will noise and traffic be managed?',
];

export default function AskQuestion({ className = '' }: { className?: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // The first question needs a bot check; later ones use the session cookie set by the server
  const [needsCheck, setNeedsCheck] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [checkKey, setCheckKey] = useState(0);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages]);

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    if (needsCheck && !token) {
      setError('Please complete the check below so we know you are not a robot.');
      return;
    }

    const history: Message[] = [...messages, { role: 'user', content: text }];
    setMessages([...history, { role: 'assistant', content: '' }]);
    setInput('');
    setError('');
    setBusy(true);

    const showAnswer = (content: string) =>
      setMessages((prev) => [...prev.slice(0, -1), { role: 'assistant', content }]);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.filter((m) => m.content), turnstileToken: needsCheck ? token : undefined }),
      });

      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setMessages(messages);
        setInput(text);
        if (res.status === 403) {
          setNeedsCheck(true);
          setError('Please complete the check below, then ask again.');
        } else {
          setError(data?.error ?? 'Something went wrong. Please try again.');
        }
        setToken(null);
        setCheckKey((k) => k + 1);
        return;
      }

      setNeedsCheck(false);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        showAnswer(answer);
      }
      if (!answer) showAnswer('Sorry, I could not answer that. Please try asking another way.');
    } catch {
      showAnswer('Sorry, the connection was interrupted. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <div className={`${CARD} flex flex-col text-left hover:border-brand-accent/40 ${className}`}>
      <div ref={logRef} className="max-h-[55vh] min-h-64 space-y-4 overflow-y-auto p-5 md:p-6" aria-live="polite">
        {messages.length === 0 ? (
          <div>
            <p className="text-sm text-white/70">Try one of these, or ask your own question:</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => (needsCheck && !token ? setInput(s) : ask(s))}
                  className="cursor-pointer rounded-full border border-brand-accent/40 px-4 py-2 text-xs text-white/85 transition-colors hover:border-brand-accent hover:bg-brand-accent/15"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
              <p
                className={`max-w-[85%] whitespace-pre-wrap px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user' ? 'bg-brand-accent text-white' : 'border border-brand-accent/30 bg-black/50 text-white/90'
                }`}
              >
                {m.content || <span className="inline-block animate-pulse text-brand-accent-light">Thinking…</span>}
              </p>
            </div>
          ))
        )}
      </div>

      <form onSubmit={onSubmit} className="space-y-3 border-t border-brand-accent/30 p-4 md:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="ask-input" className="sr-only">Your question</label>
          <input
            id="ask-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={MAX_LENGTH}
            placeholder="Ask a question about Fortis Cerebrum One"
            autoComplete="off"
            className={`${INPUT} sm:flex-1`}
          />
          <button type="submit" disabled={busy || !input.trim()} className={BUTTON_PRIMARY}>
            {busy ? 'ANSWERING…' : 'ASK'}
          </button>
        </div>
        {needsCheck && <Turnstile resetKey={checkKey} onToken={setToken} />}
        {error && (
          <p role="alert" className="text-sm text-red-200">
            {error}
          </p>
        )}
        <p className="text-xs leading-relaxed text-white/50">
          Answers are generated by AI from published project information and may not be complete. Please don&apos;t
          share personal details here. For formal feedback, use Have your say.
        </p>
      </form>
    </div>
  );
}
