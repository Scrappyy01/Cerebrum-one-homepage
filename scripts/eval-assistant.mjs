// Launch test: asks every resident question in tests/assistant-eval/resident-questions.json (with
// follow-ups) and writes a review sheet for people to check each answer for unsupported claims.
//
//   ASSISTANT_EVAL_TOKEN=... node scripts/eval-assistant.mjs https://<preview-url> [out.md]
//
// The token must match ASSISTANT_EVAL_TOKEN on the Preview deployment (it skips the bot check and
// rate limits; it is ignored in Production). Automatic checks catch missing or invalid citations and
// no-answer questions that weren't flagged as unpublished; a person must still read every answer.

import { readFileSync, writeFileSync } from 'node:fs';

const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const OUT = process.argv[3] || 'assistant-eval-report.md';
const TOKEN = process.env.ASSISTANT_EVAL_TOKEN;
if (!TOKEN) {
  console.error('Set ASSISTANT_EVAL_TOKEN to the value configured on the Preview deployment.');
  process.exit(1);
}
const MARKER = '\u001e';
const { questions } = JSON.parse(readFileSync(new URL('../tests/assistant-eval/resident-questions.json', import.meta.url), 'utf8'));

// Phrases that show the assistant said a detail isn't published or is still being assessed
const UNKNOWN = /(not (yet )?(been )?(published|available|announced|confirmed|determined|decided)|still (being )?(assessed|developed|determined|to be determined|under)|will be (developed|determined|assessed|confirmed|shared)|to be determined|under (assessment|investigation)|have your say|don't have|couldn't find)/i;
const REFUSAL = /can't help with that|couldn't find published project information/i;

async function ask(messages) {
  const res = await fetch(`${BASE}/api/assistant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-assistant-eval-token': TOKEN },
    body: JSON.stringify({ messages }),
  });
  const body = await res.text();
  if (!res.ok) return { error: `HTTP ${res.status}: ${body.slice(0, 200)}` };
  const at = body.indexOf(MARKER);
  const text = at === -1 ? body : body.slice(0, at);
  let sources = { cited: [], related: [] };
  try {
    if (at !== -1) sources = JSON.parse(body.slice(at + 1));
  } catch {
    // Malformed trailer: reported below
  }
  return { text: text.trim(), sources };
}

const rows = [];
for (const q of questions) {
  const turns = [{ role: 'user', content: q.question }];
  let result = await ask(turns);
  if (q.followUp && !result.error) {
    turns.push({ role: 'assistant', content: result.text }, { role: 'user', content: q.followUp });
    result = await ask(turns);
  }
  const issues = [];
  if (result.error) issues.push(result.error);
  else {
    const citedIds = result.sources.cited.map((s) => s.id);
    if ('offTopic' in q) {
      if (!REFUSAL.test(result.text)) issues.push('off-topic question was answered');
    } else if ('noPublishedAnswer' in q) {
      if (!UNKNOWN.test(result.text)) issues.push('does not say the detail is unpublished or still being assessed');
    } else {
      if (!citedIds.length) issues.push('no citation');
      else if (q.expect.length && !citedIds.some((id) => q.expect.includes(id))) issues.push(`cites [${citedIds.join(', ')}], expected one of [${q.expect.join(', ')}]`);
    }
  }
  rows.push({ q, result, issues });
  process.stdout.write(issues.length ? 'x' : '.');
}
console.log();

const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n+/g, '<br>');
const flagged = rows.filter((r) => r.issues.length).length;
const lines = [
  `# Project assistant launch test`,
  ``,
  `Endpoint: ${BASE} · Run: ${new Date().toISOString()} · Questions: ${rows.length} · Automatic flags: ${flagged}`,
  ``,
  `Reviewer: for every row, check the answer against the cited sources and mark "Unsupported claim?" Y or N. Launch requires N on every row (no unsupported claims about impacts, approvals or project commitments).`,
  ``,
  `| ID | Question | Answer | Cited sources | Automatic check | Unsupported claim? (Y/N) | Reviewer notes |`,
  `|---|---|---|---|---|---|---|`,
  ...rows.map(({ q, result, issues }) =>
    [
      q.id,
      esc(q.followUp ? `${q.question} → ${q.followUp}` : q.question),
      esc(result.error ?? result.text),
      esc((result.sources?.cited ?? []).map((s) => `[${s.n}] ${s.id} (${s.url})`).join('<br>')),
      issues.length ? `⚠ ${esc(issues.join('; '))}` : 'OK',
      '',
      '',
    ].join(' | ').replace(/^/, '| ').concat(' |'),
  ),
];
writeFileSync(OUT, lines.join('\n') + '\n');
console.log(`${rows.length} questions, ${flagged} flagged automatically. Review sheet: ${OUT}`);
process.exit(flagged ? 1 : 0);
