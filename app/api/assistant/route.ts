import { timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { activeEntries, retrieve } from '@/lib/knowledge';
import { mapCitations } from '@/lib/assistant/citations';
import { NO_SOURCE_REPLY, REFUSAL_REPLY, buildInstructions } from '@/lib/assistant/prompt';
import { OpenAIError, openAIConfig, streamResponse } from '@/lib/assistant/openai';
import { SOURCES_MARKER, type SourcesPayload } from '@/lib/assistant/protocol';
import { takeToken, visitorKey } from '@/lib/assistant/rate-limit';
import { sign, unsign } from '@/lib/signed';
import { verifyTurnstile } from '@/lib/turnstile';

// "Ask a question" and the floating project assistant both post here.
//
// Each question is answered by OpenAI (Responses API, OPENAI_MODEL, default gpt-6-luna) from approved
// project information only: the server finds the most relevant entries in app/content/knowledge,
// passes those excerpts with numbers, and maps the numbers the answer cites back to approved links.
// When nothing approved matches, the server answers itself without calling the model.
//
// Abuse and cost controls: a bot check on a session's first question, a signed session cookie that
// caps questions per session, per-visitor rate limits, input and output limits, and a timeout. This
// route is separate from the survey and its verification codes (different cookie, no shared state).

export const maxDuration = 60;

const SESSION_COOKIE = 'assistant_session';
const SESSION_TTL = 30 * 60; // seconds
const MAX_QUESTIONS_PER_SESSION = 30;
const MAX_HISTORY = 8; // previous messages sent with a question
const MAX_QUESTION_LENGTH = 600;
const MAX_MESSAGE_LENGTH = 2000; // earlier answers are trimmed to this
const TIMEOUT_MS = Number(process.env.ASSISTANT_TIMEOUT_MS ?? 30_000);

// Pending-approval wording is served in Preview only, for testing and sign-off
const INCLUDE_PENDING = process.env.ASSISTANT_INCLUDE_PENDING === 'true' && process.env.VERCEL_ENV !== 'production';
const ENTRIES = activeEntries({ includePending: INCLUDE_PENDING });

const UNAVAILABLE = 'The assistant is temporarily unavailable. Please try again later, or browse the prepared questions.';
const BUSY = 'The assistant is busy right now. Please try again in a minute.';
const NOT_CONFIGURED =
  process.env.NODE_ENV === 'development'
    ? 'Assistant not configured: set OPENAI_API_KEY in .env.local and restart the dev server.'
    : UNAVAILABLE;

type Session = { q: number };
type Message = { role: 'user' | 'assistant'; content: string };

function sessionCookie(questions: number) {
  const token = sign<Session>({ q: questions }, SESSION_TTL);
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL}${secure}`;
}

/** Cleans the conversation sent by the browser: alternating turns, starting and ending with a question */
function parseMessages(value: unknown): Message[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const messages: Message[] = [];
  for (const m of value.slice(-(MAX_HISTORY + 1))) {
    const role = m?.role === 'assistant' ? 'assistant' : 'user';
    const content = typeof m?.content === 'string' ? m.content.trim().slice(0, MAX_MESSAGE_LENGTH) : '';
    if (!content) continue;
    const previous = messages.at(-1);
    if (previous?.role === role) previous.content += `\n\n${content}`;
    else messages.push({ role, content });
  }
  while (messages.length && messages[0].role !== 'user') messages.shift();
  const last = messages.at(-1);
  if (!last || last.role !== 'user' || last.content.length > MAX_QUESTION_LENGTH) return null;
  return messages;
}

/** Preview-only key that lets the launch test script skip the bot check and rate limits */
function isEvalRequest(request: Request) {
  const expected = process.env.ASSISTANT_EVAL_TOKEN;
  const given = request.headers.get('x-assistant-eval-token');
  if (!expected || !given || process.env.VERCEL_ENV === 'production') return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

const json = (status: number, error: string, headers?: HeadersInit) => Response.json({ error }, { status, headers });

const textResponse = (stream: ReadableStream<Uint8Array>, cookie: string | null) =>
  new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      ...(cookie ? { 'Set-Cookie': cookie } : {}),
    },
  });

/** A fixed answer (no model call), in the same format as a streamed one */
function fixedAnswer(text: string, sources: SourcesPayload, cookie: string | null) {
  const body = `${text}${SOURCES_MARKER}${JSON.stringify(sources)}`;
  return textResponse(new Response(body).body!, cookie);
}

export async function POST(request: Request) {
  try {
    sign({}, 1);
  } catch (err) {
    console.error('Assistant: SESSION_SECRET is not configured.', (err as Error).message);
    return json(503, UNAVAILABLE);
  }

  let body: { messages?: unknown; entryId?: unknown; turnstileToken?: unknown };
  try {
    body = await request.json();
  } catch {
    return json(400, 'Invalid request.');
  }
  const messages = parseMessages(body.messages);
  if (!messages) return json(400, `Please ask a question of up to ${MAX_QUESTION_LENGTH} characters.`);
  const entryId = typeof body.entryId === 'string' ? body.entryId.slice(0, 80) : undefined;

  const evalRun = isEvalRequest(request);

  // Per-visitor rate limits
  if (!evalRun) {
    const wait = takeToken(visitorKey(request.headers));
    if (wait) return json(429, 'You have asked a lot of questions in a short time. Please wait a little and try again.', { 'Retry-After': String(wait) });
  }

  // Bot check on the first question, then a capped number of questions per session
  let asked = 0;
  if (!evalRun) {
    const session = unsign<Session>((await cookies()).get(SESSION_COOKIE)?.value);
    asked = session?.q ?? 0;
    if (!session || asked >= MAX_QUESTIONS_PER_SESSION) {
      const token = typeof body.turnstileToken === 'string' ? body.turnstileToken : null;
      if (!(await verifyTurnstile(token))) return json(403, 'verification-required');
      asked = 0;
    }
  }
  const cookie = evalRun ? null : sessionCookie(asked + 1);

  // Find the approved information for this question (the previous question helps with follow-ups)
  const question = messages.at(-1)!.content;
  const previousQuestion = messages.slice(0, -1).filter((m) => m.role === 'user').at(-1)?.content ?? '';
  const hits = retrieve(question, ENTRIES, { context: previousQuestion, entryId });

  // Nothing approved to answer from: say so without calling the model
  if (!hits.length) return fixedAnswer(NO_SOURCE_REPLY, { cited: [], related: [] }, cookie);

  const config = openAIConfig();
  if (!config) {
    console.error('Assistant: OPENAI_API_KEY is not set.');
    return json(503, NOT_CONFIGURED);
  }

  const upstream = new AbortController();
  const signal = AbortSignal.any([request.signal, upstream.signal, AbortSignal.timeout(TIMEOUT_MS)]);

  let events: Awaited<ReturnType<typeof streamResponse>>;
  try {
    events = await streamResponse(config, { instructions: buildInstructions(hits), input: messages, signal });
  } catch (err) {
    if (err instanceof OpenAIError) {
      // Logged without the question, the answer or the key
      console.error(`Assistant: OpenAI ${err.kind} (${err.status}): ${err.message}`);
      if (err.kind === 'auth') return json(503, NOT_CONFIGURED);
      if (err.kind === 'rate-limit') return json(429, BUSY);
      if (err.kind === 'timeout') return json(504, 'The assistant took too long to answer. Please try again.');
      return json(502, UNAVAILABLE);
    }
    if (request.signal.aborted) return new Response(null, { status: 499 });
    console.error('Assistant: could not reach OpenAI.', (err as Error).name);
    return json(502, UNAVAILABLE);
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let answer = '';
      let refused = false;
      try {
        for await (const event of events) {
          if (event.type === 'text') {
            answer += event.text;
            controller.enqueue(encoder.encode(event.text));
          } else if (event.type === 'refusal') {
            refused = true;
          } else if (event.type === 'incomplete') {
            console.warn(`Assistant: answer incomplete (${event.reason}).`);
            const note = '\n\nSorry, that answer was cut short. Please try asking a narrower question.';
            answer += note;
            controller.enqueue(encoder.encode(note));
          }
        }
        if (refused && !answer) {
          answer = REFUSAL_REPLY;
          controller.enqueue(encoder.encode(REFUSAL_REPLY));
        }
        controller.enqueue(encoder.encode(SOURCES_MARKER + JSON.stringify(mapCitations(answer, hits))));
      } catch (err) {
        if (!request.signal.aborted) {
          const timedOut = (err as Error).name === 'TimeoutError';
          console.error(`Assistant: stream ${timedOut ? 'timed out' : 'failed'}.`, err instanceof OpenAIError ? err.message : (err as Error).name);
          controller.enqueue(
            encoder.encode(`${answer ? '\n\n' : ''}Sorry, the answer was interrupted. Please try again.${SOURCES_MARKER}${JSON.stringify(mapCitations(answer, hits))}`),
          );
        }
      } finally {
        try {
          controller.close();
        } catch {
          // Already closed because the visitor left
        }
      }
    },
    cancel() {
      upstream.abort();
    },
  });

  return textResponse(stream, cookie);
}
