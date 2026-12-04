// Prepared questions and answers for "Ask a question" and the floating assistant.
// The wording lives in app/content/knowledge/entries.json (one source for the browsable list, the
// suggested questions and the AI assistant). This file only shapes it for the question list.
//
// The browser only sees published or approved entries: pending-approval wording is for Preview testing
// through /api/assistant and never appears in the prepared answers.

import { activeEntries, resolveEntry, retrieve, type KnowledgeEntry } from '../../lib/knowledge';

export type Faq = {
  id: string;
  topic: string;
  question: string;
  answer: string;
  related?: string[];
  source: KnowledgeEntry['source'];
};

export const FAQ_TOPICS = [
  'About the project',
  'Data centres explained',
  'Location',
  'Energy and cooling',
  'Community and environment',
  'Timeline and approvals',
  'Getting involved',
] as const;

const PUBLIC_ENTRIES = activeEntries();
const FAQ_ENTRIES = PUBLIC_ENTRIES.filter((e) => e.faq && e.topic);

const toFaq = (e: KnowledgeEntry): Faq => ({
  id: e.id,
  topic: e.topic ?? '',
  question: e.questions[0],
  answer: e.text,
  related: e.related,
  source: e.source,
});

export const FAQS: Faq[] = FAQ_ENTRIES.map(toFaq);

/** Prepared answer by id; an id that has been superseded returns the entry that replaced it */
export function faqById(id: string): Faq | undefined {
  const entry = resolveEntry(id, FAQ_ENTRIES);
  return entry ? toFaq(entry) : undefined;
}

/** Best-matching prepared answer for a free-text question, or null when nothing matches well enough */
export function findFaq(question: string): Faq | null {
  const [best] = retrieve(question, FAQ_ENTRIES, { limit: 1 });
  return best ? toFaq(best.entry) : null;
}
