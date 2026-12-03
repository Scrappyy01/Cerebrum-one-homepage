// Suggested questions shown as buttons in "Ask a question" and the floating assistant.
// Both interfaces turn a button into a question with suggestedQuestion(), so the text sent and the
// answer retrieved are the same everywhere (tests/assistant.test.ts checks every button).

import { faqById, type Faq } from '../../app/content/faq';

/** Popular questions: chips in "Ask a question" and options in the assistant panel */
export const POPULAR = ['what-is-project', 'why-stapylton', 'water', 'cooling', 'noise', 'when'];

/** Questions in the teaser bubble above the floating assistant */
export const TEASER_QUESTIONS = ['what-is-project', 'why-stapylton', 'water'];

/** The question a button asks: its exact text, and the knowledge entry it comes from */
export function suggestedQuestion(id: string): { question: string; entryId: string; faq: Faq } | null {
  const faq = faqById(id);
  return faq ? { question: faq.question, entryId: faq.id, faq } : null;
}
