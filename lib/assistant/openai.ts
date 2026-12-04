// Minimal streaming client for the OpenAI Responses API (POST {base}/responses with stream: true).
// Server-only: it needs OPENAI_API_KEY. Nothing here logs prompts, answers or the key.

export const DEFAULT_BASE_URL = 'https://api.openai.com/v1';
export const DEFAULT_MODEL = 'gpt-6-luna';

export type OpenAIConfig = {
  apiKey: string;
  /** https://au.api.openai.com/v1 for Australian regional processing (eligible organisations only) */
  baseUrl: string;
  model: string;
  maxOutputTokens: number;
};

export function openAIConfig(env: NodeJS.ProcessEnv = process.env): OpenAIConfig | null {
  const apiKey = env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;
  return {
    apiKey,
    baseUrl: (env.OPENAI_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, ''),
    model: env.OPENAI_MODEL?.trim() || DEFAULT_MODEL,
    maxOutputTokens: Number(env.OPENAI_MAX_OUTPUT_TOKENS ?? 1200),
  };
}

export class OpenAIError extends Error {
  constructor(
    readonly kind: 'auth' | 'rate-limit' | 'bad-request' | 'unavailable' | 'timeout',
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type Message = { role: 'user' | 'assistant'; content: string };

export type StreamEvent =
  | { type: 'text'; text: string }
  | { type: 'refusal' }
  | { type: 'incomplete'; reason: string }
  | { type: 'done' };

/** Starts a streamed response. Throws OpenAIError before any text if the request is rejected. */
export async function streamResponse(
  config: OpenAIConfig,
  { instructions, input, signal }: { instructions: string; input: Message[]; signal: AbortSignal },
): Promise<AsyncGenerator<StreamEvent>> {
  let res: Response;
  try {
    res = await fetch(`${config.baseUrl}/responses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model: config.model,
        instructions,
        input,
        max_output_tokens: config.maxOutputTokens,
        stream: true,
        // Don't keep resident questions on OpenAI's side beyond what the API needs to answer
        store: false,
      }),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === 'TimeoutError') throw new OpenAIError('timeout', 504, 'Request timed out');
    throw err;
  }

  if (!res.ok || !res.body) {
    // The error body describes the problem (never contains the key); keep only its message
    const detail = await res.text().catch(() => '');
    let message = `HTTP ${res.status}`;
    try {
      message = (JSON.parse(detail) as { error?: { message?: string } }).error?.message ?? message;
    } catch {
      // Not JSON
    }
    const kind = res.status === 401 || res.status === 403 ? 'auth' : res.status === 429 ? 'rate-limit' : res.status < 500 ? 'bad-request' : 'unavailable';
    throw new OpenAIError(kind, res.status, message);
  }

  return events(res.body);
}

async function* events(body: ReadableStream<Uint8Array>): AsyncGenerator<StreamEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const chunks = buffer.split('\n\n');
      buffer = chunks.pop() ?? '';
      for (const chunk of chunks) {
        const data = chunk
          .split('\n')
          .filter((l) => l.startsWith('data:'))
          .map((l) => l.slice(5).trim())
          .join('');
        if (!data || data === '[DONE]') continue;
        let event: {
          type?: string;
          delta?: string;
          message?: string;
          code?: string;
          error?: { message?: string; code?: string };
          response?: { incomplete_details?: { reason?: string }; error?: { message?: string; code?: string } };
        };
        try {
          event = JSON.parse(data);
        } catch {
          continue;
        }
        switch (event.type) {
          case 'response.output_text.delta':
            if (event.delta) yield { type: 'text', text: event.delta };
            break;
          case 'response.refusal.delta':
          case 'response.refusal.done':
            yield { type: 'refusal' };
            break;
          case 'response.incomplete':
            yield { type: 'incomplete', reason: event.response?.incomplete_details?.reason ?? 'unknown' };
            return;
          case 'response.completed':
            yield { type: 'done' };
            return;
          case 'response.failed': {
            const e = event.response?.error;
            throw new OpenAIError('unavailable', 502, `${e?.code ? `${e.code}: ` : ''}${e?.message ?? 'Response failed'}`);
          }
          case 'error': {
            // e.g. credit_balance_exhausted / insufficient_quota when the account has no credit
            const code = event.code ?? event.error?.code;
            const message = event.message ?? event.error?.message ?? 'Stream error';
            const kind = /quota|credit|rate/i.test(`${code} ${message}`) ? 'rate-limit' : 'unavailable';
            throw new OpenAIError(kind, kind === 'rate-limit' ? 429 : 502, `${code ? `${code}: ` : ''}${message}`);
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
