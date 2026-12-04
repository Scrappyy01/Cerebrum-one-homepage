// Approved project knowledge and the app-side retrieval used by the project assistant.
// Shared by the browser (prepared answers) and the server (/api/assistant), so both find the same entries.
//
// Source of truth: app/content/knowledge/entries.json. See docs/knowledge/document-register.md for how
// entries are added, approved and retired.

import collection from '../app/content/knowledge/entries.json';

export type EntryStatus = 'confirmed' | 'proposed' | 'target' | 'under-assessment' | 'background';
export type EntryApproval = 'published' | 'approved' | 'pending-approval';

export type KnowledgeEntry = {
  /** Source ID: stable, never reused */
  id: string;
  version: number;
  title: string;
  /** Questions this entry answers; the first is the one shown in the browsable list */
  questions: string[];
  /** Approved public wording, used verbatim */
  text: string;
  /** Points the assistant must keep when it uses this entry */
  qualifications: string[];
  keywords: string[];
  /** Topic in the browsable question list (FAQ entries only) */
  topic: string | null;
  related: string[];
  /** Shown in the browsable question list and as suggested questions */
  faq: boolean;
  status: EntryStatus;
  approval: EntryApproval;
  source: { label: string; url: string };
  effectiveDate: string;
  /** Older entry ids this entry replaces */
  supersedes: string[];
  retired: boolean;
  /** Passage ids (prepared questions) or the official document a passage comes from */
  docRefs?: string[];
  retiredReason?: string;
};

export const KNOWLEDGE_META = collection.meta;
export const ALL_ENTRIES = collection.entries as KnowledgeEntry[];

export const STATUS_LABEL: Record<EntryStatus, string> = {
  confirmed: 'Confirmed',
  proposed: 'Proposed',
  target: 'Target',
  'under-assessment': 'Under assessment',
  background: 'General background',
};

/**
 * Entries that may be served. Pending-approval entries are included only when asked for (Preview).
 * An entry is dropped when another servable entry supersedes it.
 */
export function activeEntries({ includePending = false } = {}): KnowledgeEntry[] {
  const servable = ALL_ENTRIES.filter((e) => !e.retired && (includePending || e.approval !== 'pending-approval'));
  const replaced = new Set(servable.flatMap((e) => e.supersedes));
  return servable.filter((e) => !replaced.has(e.id));
}

/** The servable entry for an id, following "supersedes" when the id has been replaced */
export function resolveEntry(id: string, entries: KnowledgeEntry[]): KnowledgeEntry | null {
  return entries.find((e) => e.id === id) ?? entries.find((e) => e.supersedes.includes(id)) ?? null;
}

// --- Retrieval: field-weighted BM25 with light stemming, plus a bonus for an exact question match ---

const STOPWORDS = new Set(
  'a an and are as at be been but by can could do does for from going had has have how i if in into is it its me my of on or our so that the their them there these they this to was we were what when where which who why will with would you your about any also than then just get'.split(
    ' ',
  ),
);

const SUFFIXES = ['ations', 'ation', 'ities', 'ity', 'ings', 'ing', 'ies', 'ied', 'ed', 'es', 'al', 'ly', 's', 'y', 'e'];

export const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function stem(word: string) {
  let w = word;
  if (w.length > 3) {
    for (const s of SUFFIXES) {
      if (w.endsWith(s) && w.length - s.length >= 3) {
        w = w.slice(0, -s.length);
        break;
      }
    }
  }
  return w.slice(0, 6);
}

export const terms = (text: string) =>
  normalise(text)
    .split(' ')
    .filter((t) => t && !STOPWORDS.has(t))
    .map(stem);

type Indexed = { entry: KnowledgeEntry; tf: Map<string, number>; length: number; questions: string[]; phrases: string[] };

// Field weights: questions and keywords say what an entry is about; body text adds supporting evidence
const W_QUESTION = 3;
const W_KEYWORD = 3;
const W_TITLE = 2;
const W_TEXT = 1;
const K1 = 1.2;
const B = 0.75;

function build(entries: KnowledgeEntry[]) {
  const docs: Indexed[] = entries.map((entry) => {
    const tf = new Map<string, number>();
    const add = (text: string, weight: number) => {
      for (const t of terms(text)) tf.set(t, (tf.get(t) ?? 0) + weight);
    };
    entry.questions.forEach((q) => add(q, W_QUESTION));
    entry.keywords.forEach((k) => add(k, W_KEYWORD));
    add(entry.title, W_TITLE);
    add(entry.text, W_TEXT);
    const length = [...tf.values()].reduce((s, v) => s + v, 0);
    return {
      entry,
      tf,
      length,
      questions: entry.questions.map(normalise),
      phrases: entry.keywords.map(normalise).filter((k) => k.includes(' ')),
    };
  });
  const df = new Map<string, number>();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const avgLength = docs.reduce((s, d) => s + d.length, 0) / Math.max(docs.length, 1);
  return { docs, df, avgLength, n: docs.length };
}

const indexCache = new WeakMap<KnowledgeEntry[], ReturnType<typeof build>>();
const indexFor = (entries: KnowledgeEntry[]) => {
  let index = indexCache.get(entries);
  if (!index) {
    index = build(entries);
    indexCache.set(entries, index);
  }
  return index;
};

export type Hit = { entry: KnowledgeEntry; score: number };

/** Minimum score for an entry to count as relevant (tuned on tests/assistant-eval/resident-questions.json) */
export const MIN_SCORE = 3;

/**
 * Most relevant entries for a question. `context` (for example the previous question) helps with
 * follow-ups such as "what about at night?". `entryId` pins an entry first (suggested-question buttons).
 */
export function retrieve(
  question: string,
  entries: KnowledgeEntry[],
  options: { context?: string; entryId?: string; limit?: number } = {},
): Hit[] {
  const hits = rank(question, entries, options);
  // A short follow-up ("what about at night?") may only make sense with the previous question
  if (!hits.length && options.context) return rank(`${question} ${options.context}`, entries, { ...options, context: '' });
  return hits;
}

function rank(
  question: string,
  entries: KnowledgeEntry[],
  { context = '', entryId, limit = 4 }: { context?: string; entryId?: string; limit?: number },
): Hit[] {
  const { docs, df, avgLength, n } = indexFor(entries);
  const q = normalise(question);
  const qTerms = [...new Set(terms(question))];
  const cTerms = [...new Set(terms(context))].filter((t) => !qTerms.includes(t));

  const scored: Hit[] = docs.map((d) => {
    const termScore = (t: string) => {
      const f = d.tf.get(t);
      if (!f) return 0;
      const idf = Math.log(1 + (n - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
      return (idf * (f * (K1 + 1))) / (f + K1 * (1 - B + (B * d.length) / avgLength));
    };
    let score = qTerms.reduce((s, t) => s + termScore(t), 0);
    // Context terms help, at half weight
    score += cTerms.reduce((s, t) => s + termScore(t) * 0.5, 0);
    // Keyword phrases written out in the question
    for (const p of d.phrases) if (` ${q} `.includes(` ${p} `)) score += 2;
    // The exact question this entry answers
    if (d.questions.includes(q)) score += 100;
    return { entry: d.entry, score };
  });

  scored.sort((a, b) => b.score - a.score);
  let hits = scored.filter((h) => h.score >= MIN_SCORE);
  // Keep entries that are reasonably close to the best match, so weak matches don't pad the context
  if (hits.length) hits = hits.filter((h) => h.score >= Math.min(hits[0].score, 100) * 0.3);

  if (entryId) {
    const pinned = resolveEntry(entryId, entries);
    if (pinned) hits = [{ entry: pinned, score: Infinity }, ...hits.filter((h) => h.entry.id !== pinned.id)];
  }
  return hits.slice(0, limit);
}
