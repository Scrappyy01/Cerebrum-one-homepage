// Browser regression test: clicks "How much water will the data centre use?" in "Ask a question" and in
// the floating assistant, and checks both answers are about water (not the definition of a data centre).
//
//   node scripts/e2e-assistant-buttons.mjs [baseUrl]
//
// baseUrl defaults to http://localhost:3000. Needs a Chromium-based browser: set BROWSER_PATH, or it
// uses Microsoft Edge on Windows / google-chrome elsewhere. In AI mode the site must use Cloudflare's
// Turnstile test keys (they pass automatically), as local development and Preview do.

import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const QUESTION = 'How much water will the data centre use?';
const DEFINITION = 'purpose-built facility that houses';
const BROWSER =
  process.env.BROWSER_PATH ||
  (process.platform === 'win32' ? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' : 'google-chrome');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9400 + Math.floor(Math.random() * 400);
const browser = spawn(BROWSER, [
  '--headless=new',
  '--disable-gpu',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'fco-e2e-'))}`,
  'about:blank',
]);

let targets;
for (let i = 0; i < 60 && !targets; i++) {
  try {
    targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  } catch {
    await wait(250);
  }
}
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m);
    pending.delete(m.id);
  }
});
// Every browser command gets an answer or times out, so the test can't hang
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const i = ++id;
    const timer = setTimeout(() => {
      pending.delete(i);
      resolve({ result: {} });
    }, 15_000);
    pending.set(i, (m) => {
      clearTimeout(timer);
      resolve(m);
    });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
// Hard stop for the whole run
setTimeout(() => {
  console.log('FAIL  test run timed out');
  browser.kill();
  process.exit(1);
}, 240_000).unref();
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result?.value;

/** Waits until fn (an expression) returns a truthy value */
async function until(expression, timeoutMs = 45_000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const v = await evaluate(expression);
    if (v) return v;
    await wait(300);
  }
  return null;
}

const clickButtonWithText = (scope, text) => `(() => {
  const root = ${scope};
  const b = root && [...root.querySelectorAll('button')].find((x) => x.textContent.trim().startsWith(${JSON.stringify(text)}));
  if (!b) return false;
  b.click();
  return true;
})()`;

// The finished answer under the question (text, and whether it has a sources list)
const lastAnswer = (scope) => `(() => {
  const root = ${scope};
  if (!root || root.innerText.includes('Thinking…')) return null;
  const text = root.innerText;
  // First occurrence: the visitor's question (the sources list repeats it as a title further down)
  const at = text.indexOf(${JSON.stringify(QUESTION)});
  if (at === -1) return null;
  const after = text.slice(at + ${QUESTION.length});
  // Finished only once the answer's sources are shown (the chips also contain the question text)
  return /Sources:|Related published information:/.test(after) ? after : null;
})()`;

const results = [];
function check(name, answer) {
  const problems = [];
  if (!answer) problems.push('no answer');
  else {
    if (!/water/i.test(answer)) problems.push('answer does not mention water');
    if (answer.includes(DEFINITION)) problems.push('answer is the definition of a data centre');
    if (!/Sources:|Related published information:/.test(answer)) problems.push('answer has no sources');
  }
  results.push({ name, ok: problems.length === 0, problems, answer: answer?.slice(0, 300) });
}

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${BASE}/` });
await wait(4000);

// 1. "Ask a question" section
const SECTION = "document.querySelector('#ask-a-question')";
await evaluate(`${SECTION}.scrollIntoView({ block: 'start', behavior: 'instant' })`);
await until(`(() => { const s = ${SECTION}; return s && [...s.querySelectorAll('button')].some((b) => b.textContent.includes(${JSON.stringify(QUESTION)})); })()`, 15_000);
const clicked1 = await evaluate(clickButtonWithText(SECTION, QUESTION));
check('Ask a question: water chip', clicked1 ? await until(lastAnswer(SECTION)) : null);

// 2. Floating assistant
await send('Page.navigate', { url: `${BASE}/` });
await wait(4000);
await evaluate(`document.querySelector('button[aria-label="Open the project assistant"]').click()`);
const PANEL = "document.querySelector('#widget-input')?.closest('div.fixed') ?? document.querySelector('#widget-input')?.closest('form')?.parentElement";
await until(`(() => { const p = ${PANEL}; return p && [...p.querySelectorAll('button')].some((b) => b.textContent.includes(${JSON.stringify(QUESTION)})); })()`, 15_000);
const clicked2 = await evaluate(clickButtonWithText(PANEL, QUESTION));
check('Floating assistant: water option', clicked2 ? await until(lastAnswer(PANEL)) : null);

ws.close();
browser.kill();

for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : `: ${r.problems.join('; ')}`}`);
  if (!r.ok && r.answer) console.log(`      answer: ${r.answer.replace(/\s+/g, ' ')}`);
}
process.exit(results.every((r) => r.ok) ? 0 : 1);
