// What /api/assistant sends back, shared by the route and the browser.
//
// The answer streams as plain text. When it finishes, the server appends SOURCES_MARKER followed by a
// JSON SourcesPayload. Citation numbers in the text ([1], [2]) refer to `n` in that payload. Links come
// only from the approved knowledge collection, mapped on the server, never from the model.

export const SOURCES_MARKER = '\u001e';

export type AnswerSource = {
  n: number;
  id: string;
  title: string;
  label: string;
  url: string;
  status: string;
  effectiveDate: string;
};

export type SourcesPayload = {
  /** Sources the answer cites */
  cited: AnswerSource[];
  /** Relevant published information that was provided but not cited */
  related: AnswerSource[];
};

export type AssistantRequest = {
  messages: { role: 'user' | 'assistant'; content: string }[];
  /** Set by suggested-question buttons: the knowledge entry the question comes from */
  entryId?: string;
  turnstileToken?: string;
};

/** Splits a streamed body into the visible answer and, once complete, its sources */
export function splitAnswer(body: string): { text: string; sources: SourcesPayload | null } {
  const at = body.indexOf(SOURCES_MARKER);
  if (at === -1) return { text: body, sources: null };
  let sources: SourcesPayload | null = null;
  try {
    sources = JSON.parse(body.slice(at + 1)) as SourcesPayload;
  } catch {
    // Incomplete trailer while streaming
  }
  return { text: body.slice(0, at), sources };
}

/** Removes citation markers that don't point at a returned source */
export function cleanCitations(text: string, sources: SourcesPayload | null) {
  const valid = new Set((sources?.cited ?? []).map((s) => s.n));
  return text.replace(/\s?\[(\d+(?:\s*,\s*\d+)*)\]/g, (match, list: string) => {
    const kept = list
      .split(',')
      .map((x) => Number(x.trim()))
      .filter((x) => valid.has(x));
    return kept.length ? ` [${kept.join(', ')}]` : '';
  });
}
