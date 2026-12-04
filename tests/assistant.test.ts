// Project assistant tests: knowledge integrity, retrieval, the suggested-question buttons on both
// interfaces, citation mapping and rate limiting. Run with `npm test`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALL_ENTRIES, activeEntries, resolveEntry, retrieve } from '../lib/knowledge';
import { FAQS, faqById, findFaq } from '../app/content/faq';
import { POPULAR, suggestedQuestion } from '../lib/assistant/suggested';
import { mapCitations } from '../lib/assistant/citations';
import { SOURCES_MARKER, cleanCitations, splitAnswer } from '../lib/assistant/protocol';
import { LIMITS, resetRateLimits, takeToken } from '../lib/assistant/rate-limit';
import evalSet from './assistant-eval/resident-questions.json';

const PUBLISHED = activeEntries();
const PREVIEW = activeEntries({ includePending: true });
const WATER_QUESTION = 'How much water will the data centre use?';

// --- Knowledge collection ---

test('every entry is complete and valid', () => {
  const ids = new Set<string>();
  for (const e of ALL_ENTRIES) {
    assert.ok(!ids.has(e.id), `duplicate id ${e.id}`);
    ids.add(e.id);
    assert.ok(e.title && e.text && e.questions.length, `${e.id}: title, text and questions are required`);
    assert.match(e.effectiveDate, /^\d{4}-\d{2}-\d{2}$/, `${e.id}: effectiveDate`);
    assert.ok(['confirmed', 'proposed', 'target', 'under-assessment', 'background'].includes(e.status), `${e.id}: status`);
    assert.ok(['published', 'approved', 'pending-approval'].includes(e.approval), `${e.id}: approval`);
    assert.ok(e.source.label && /^(\/|https:\/\/)/.test(e.source.url), `${e.id}: source must be a public link or page section`);
    if (e.faq) assert.ok(e.topic, `${e.id}: FAQ entries need a topic`);
  }
  for (const e of ALL_ENTRIES) {
    for (const s of e.supersedes) assert.ok(ids.has(s), `${e.id} supersedes unknown entry ${s}`);
    for (const r of e.related) assert.ok(ids.has(r), `${e.id} relates to unknown entry ${r}`);
  }
});

test('no two servable entries answer the same question word for word', () => {
  for (const entries of [PUBLISHED, PREVIEW]) {
    const seen = new Map<string, string>();
    for (const e of entries) {
      for (const q of e.questions) {
        const key = q.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
        assert.ok(!seen.has(key), `"${q}" is answered by both ${seen.get(key)} and ${e.id}`);
        seen.set(key, e.id);
      }
    }
  }
});

test('pending-approval wording is never in the published set', () => {
  assert.ok(PUBLISHED.every((e) => e.approval !== 'pending-approval'));
  assert.ok(FAQS.every((f) => PUBLISHED.some((e) => e.id === f.id)));
});

test('a superseding entry retires the one it replaces', () => {
  const v1 = { ...ALL_ENTRIES.find((e) => e.id === 'water')! };
  const v2 = { ...v1, id: 'water-new', version: 3, supersedes: ['water'] };
  const set = activeEntries();
  // Simulate the collection with a replacement entry
  const withV2 = [...set.filter((e) => e.id !== 'water'), v2];
  assert.equal(resolveEntry('water', withV2)?.id, 'water-new');
  assert.equal(resolveEntry('water', set)?.id, 'water');
});

// --- Official document: every served answer is verbatim document text ---

const OFFICIAL = readFileSync(new URL('./fixtures/official-document.txt', import.meta.url), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter(Boolean);

test('every served answer is made only of paragraphs from the official document', () => {
  for (const entries of [PUBLISHED, PREVIEW]) {
    for (const e of entries) {
      for (const block of e.text.split('\n\n')) {
        for (const line of block.split('\n')) {
          assert.ok(OFFICIAL.includes(line.trim()), `${e.id}: "${line.slice(0, 80)}…" is not in the official document`);
        }
      }
    }
  }
});

test('wording that is not in the official document is never served', () => {
  const retired = ALL_ENTRIES.filter((e) => e.retired);
  assert.ok(retired.some((e) => e.id === 'water-v2'));
  for (const entries of [PUBLISHED, PREVIEW]) assert.ok(!entries.some((e) => e.retired));
});

// --- Regression: noise and water returned the same generic answer (the definition of a data centre) ---

test('regression: the water question finds the water answer, not the data centre definition', () => {
  for (const entries of [PUBLISHED, PREVIEW]) {
    const [top] = retrieve(WATER_QUESTION, entries);
    assert.equal(top?.entry.id, 'water');
    assert.notEqual(top?.entry.id, 'what-is-data-centre');
  }
  assert.equal(findFaq(WATER_QUESTION)?.id, 'water');
  assert.match(findFaq(WATER_QUESTION)!.answer, /^Water is a valuable resource/);
});

test('regression: noise and water get different answers from the document', () => {
  const noise = findFaq('Will the data centre be noisy?');
  const water = findFaq(WATER_QUESTION);
  assert.equal(noise?.id, 'noise');
  assert.notEqual(noise?.answer, water?.answer);
  assert.match(noise!.answer, /consider noise, traffic, visual amenity/);
  assert.equal(suggestedQuestion('noise')?.faq.answer, noise?.answer);
});

test('regression: the water button sends the exact question and pins the water entry (both interfaces)', () => {
  // "Ask a question" (POPULAR chips) and the floating assistant (POPULAR options in the panel) both call
  // askFaq(id) -> suggestedQuestion(id)
  assert.ok(POPULAR.slice(0, 4).includes('water'), 'water is offered in both the section and the assistant panel');
  const s = suggestedQuestion('water');
  assert.ok(s);
  assert.equal(s.question, WATER_QUESTION);
  assert.equal(s.faq.answer, faqById('water')?.answer);
  assert.match(s.faq.answer, /water/i);
  assert.equal(retrieve(s.question, PREVIEW, { entryId: s.entryId })[0].entry.id, 'water');
  assert.equal(retrieve(s.question, PUBLISHED, { entryId: s.entryId })[0].entry.id, 'water');
});

test('both interfaces send suggested questions through askFaq', () => {
  const ask = readFileSync(new URL('../app/components/AskQuestion.tsx', import.meta.url), 'utf8');
  const widget = readFileSync(new URL('../app/components/ChatWidget.tsx', import.meta.url), 'utf8');
  assert.match(ask, /POPULAR\.map\(\(id\) => \([\s\S]*?pick\(id\)/);
  assert.match(ask, /askFaq\(id\)/);
  assert.match(widget, /POPULAR\.slice\(0, 4\)\.map\(\(id\) => \([\s\S]*?askFaq\(id\)/);
  const hook = readFileSync(new URL('../app/components/useAssistant.ts', import.meta.url), 'utf8');
  assert.match(hook, /const askFaq = \(id: string\) => \{[\s\S]*?suggestedQuestion\(id\)/);
});

test('every suggested and listed question retrieves its own answer', () => {
  const ids = new Set([...POPULAR, ...FAQS.map((f) => f.id), ...FAQS.flatMap((f) => f.related ?? [])]);
  for (const id of ids) {
    const s = suggestedQuestion(id);
    assert.ok(s, `no suggested question for ${id}`);
    // Prepared-answer mode
    assert.equal(findFaq(s.question)?.id, s.entryId, `findFaq("${s.question}")`);
    // AI mode: the text alone, without the pinned id, must also rank the entry first
    for (const entries of [PUBLISHED, PREVIEW]) {
      const expected: string = resolveEntry(s.entryId, entries)!.id;
      assert.equal(retrieve(s.question, entries)[0]?.entry.id, expected, `retrieve("${s.question}")`);
      assert.equal(retrieve(s.question, entries, { entryId: s.entryId })[0]?.entry.id, expected);
    }
  }
});

// --- Retrieval on the resident launch questions ---

test('resident questions retrieve the expected approved information', () => {
  for (const entries of [PUBLISHED, PREVIEW]) {
    for (const q of evalSet.questions) {
      if ('offTopic' in q) continue; // checked on the answers (scripts/eval-assistant.mjs)
      if (!q.expect.length) continue;
      const text = q.followUp ?? q.question;
      const ids = retrieve(text, entries, { context: q.followUp ? q.question : '' }).map((h) => h.entry.id);
      assert.ok(
        ids.some((id) => q.expect.includes(id)),
        `${q.id}: "${text}" retrieved [${ids.join(', ')}], expected one of [${q.expect.join(', ')}]`,
      );
    }
  }
});

test('the launch set has around 50 questions, with follow-ups and no-answer questions', () => {
  const qs = evalSet.questions;
  assert.ok(qs.length >= 50);
  assert.ok(qs.some((q) => 'followUp' in q));
  assert.ok(qs.filter((q) => 'noPublishedAnswer' in q).length >= 10);
});

// --- Citations ---

test('citations map only to the excerpts the model was given', () => {
  const hits = retrieve(WATER_QUESTION, PREVIEW).slice(0, 2);
  const payload = mapCitations('Recirculates [1]. Investigating wastewater [1, 9]. Volumes TBC [3].', hits);
  assert.deepEqual(
    payload.cited.map((s) => s.n),
    [1],
  );
  assert.equal(payload.cited[0].id, 'water');
  assert.equal(payload.cited[0].url, '/#responsible-design');
  assert.equal(cleanCitations('Recirculates [1]. Investigating [1, 9]. Volumes [3].', payload), 'Recirculates [1]. Investigating [1]. Volumes.');
});

test('the stream trailer separates the answer from its sources', () => {
  const sources = { cited: [], related: [] };
  assert.deepEqual(splitAnswer(`Hello${SOURCES_MARKER}${JSON.stringify(sources)}`), { text: 'Hello', sources });
  assert.deepEqual(splitAnswer('Partial answer'), { text: 'Partial answer', sources: null });
});

// --- Rate limiting ---

test('rate limit allows a burst then asks the visitor to wait', () => {
  resetRateLimits();
  const t = 1_000_000;
  for (let i = 0; i < LIMITS.minute.max; i++) assert.equal(takeToken('1.2.3.4', t), 0);
  assert.ok(takeToken('1.2.3.4', t) > 0);
  assert.equal(takeToken('5.6.7.8', t), 0, 'other visitors are unaffected');
  assert.equal(takeToken('1.2.3.4', t + 61_000), 0, 'the minute window resets');
});
