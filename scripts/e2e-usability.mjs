// Usability acceptance checks at 390 px and desktop:
// forms open only on click and keep what was typed, menu links open the form, invalid fields are
// marked and focused, the security check loads only when a form opens, the globe starts collapsed,
// the assistant shows nothing until its icon is clicked, no sideways scrolling on phones.
//
//   node scripts/e2e-usability.mjs [baseUrl] [screenshotDir]
//
// Needs a Chromium-based browser (BROWSER_PATH, or Edge on Windows / google-chrome elsewhere).

import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const SHOTS = process.argv[3] || null;
const BROWSER =
  process.env.BROWSER_PATH ||
  (process.platform === 'win32' ? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' : 'google-chrome');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: !!ok, detail });

async function open(width, height, mobile) {
  const port = 9400 + Math.floor(Math.random() * 400);
  const browser = spawn(BROWSER, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--disable-features=WebContentsForceDark,AutoDarkMode',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${mkdtempSync(join(tmpdir(), 'fco-ux-'))}`,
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
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result?.value;
  const key = async (k, code, keyCode) => {
    const text = k === 'Enter' ? String.fromCharCode(13) : undefined;
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: keyCode, text });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: keyCode });
  };
  const shot = async (name) => {
    if (!SHOTS) return;
    const s = await send('Page.captureScreenshot', { format: 'png' });
    if (s.result?.data) writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(s.result.data, 'base64'));
  };
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await send('Page.navigate', { url: `${BASE}/` });
  await wait(4500);
  return { browser, ws, evaluate, key, shot };
}

const button = (label) => `[...document.querySelectorAll('button[aria-expanded]')].find((b) => b.textContent.trim() === ${JSON.stringify(label)})`;

for (const [name, width, height, mobile] of [
  ['390px', 390, 844, true],
  ['desktop', 1440, 900, false],
]) {
  const page = await open(width, height, mobile);
  const { evaluate, key, shot } = page;
  const tag = (s) => `${name}: ${s}`;

  // Nothing covers the content: no assistant bubbles after waiting, chat panel closed
  await wait(5000);
  check(tag('assistant shows no question bubbles before its icon is clicked'), !(await evaluate(`!!document.querySelector('[role=dialog]')`)) && !(await evaluate(`[...document.querySelectorAll('button')].some((b) => b.className.includes('animate-teaser-in'))`)));

  // No sideways scrolling; section dots hidden on phones
  check(tag('no horizontal scrolling'), await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), `${await evaluate('document.documentElement.scrollWidth')} vs ${width}`);
  if (mobile) check(tag('section dots hidden'), await evaluate(`[...document.querySelectorAll('button[aria-label^="Go to "]')].every((b) => b.offsetParent === null)`));

  // Forms start closed, security check not loaded
  check(tag('Have your say form starts closed'), (await evaluate(`${button('Have your say')}?.getAttribute('aria-expanded')`)) === 'false' && !(await evaluate(`!!document.querySelector('#hys-name')`)));
  check(tag('Stay connected form starts closed'), (await evaluate(`${button('Register for updates')}?.getAttribute('aria-expanded')`)) === 'false' && !(await evaluate(`!!document.querySelector('#sc-name')`)));
  check(tag('security check not loaded before a form opens'), !(await evaluate(`[...document.scripts].some((s) => s.src.includes('challenges.cloudflare.com'))`)));

  // Open with the keyboard: focus the button, press Enter
  await evaluate(`${button('Have your say')}.scrollIntoView({ block: 'center' }); ${button('Have your say')}.focus()`);
  await key('Enter', 'Enter', 13);
  // The first opening can take a moment while the form is created
  let focused = false;
  for (let i = 0; i < 30 && !focused; i++) {
    await wait(100);
    focused = (await evaluate(`${button('Have your say')}.getAttribute('aria-expanded') === 'true' && document.activeElement?.id === 'hys-name'`)) === true;
  }
  check(tag('Have your say opens with Enter and focuses the first field'), focused);
  check(tag('security check loads when the form opens'), await evaluate(`[...document.scripts].some((s) => s.src.includes('challenges.cloudflare.com'))`));
  if (mobile) check(tag('form fields in one column'), await evaluate(`(() => { const a = document.querySelector('#hys-name').getBoundingClientRect(); const b = document.querySelector('#hys-suburb').getBoundingClientRect(); return Math.abs(a.left - b.left) < 2 && b.top > a.top; })()`));
  check(tag('fields at least 48px tall with 16px text'), await evaluate(`(() => { const f = document.querySelector('#hys-email'); const cs = getComputedStyle(f); return f.getBoundingClientRect().height >= 47.5 && parseFloat(cs.fontSize) >= 16; })()`));
  check(tag('email and mobile fields use the right keyboard and autocomplete'), await evaluate(`document.querySelector('#hys-email').type === 'email' && document.querySelector('#hys-email').autocomplete === 'email' && document.querySelector('#hys-mobile').getAttribute('inputmode') === 'tel' && document.querySelector('#hys-name').autocomplete === 'name'`));

  // Submit empty: first invalid field marked and focused
  await evaluate(`document.querySelector('#hys-name').closest('form').requestSubmit()`);
  await wait(400);
  check(tag('empty submit marks and focuses the first invalid field'), (await evaluate(`document.activeElement?.id`)) === 'hys-name' && (await evaluate(`document.querySelector('#hys-name').getAttribute('aria-invalid')`)) === 'true');
  await shot(`${name}-hys-invalid`);

  // Typed text survives closing and reopening (✕ icon, then the button)
  await evaluate(`(() => { const i = document.querySelector('#hys-name'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'Test Resident'); i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  check(tag('field mark clears once valid'), !(await evaluate(`document.querySelector('#hys-name').hasAttribute('aria-invalid')`)));
  const closeIcon = `document.getElementById(${button('Have your say')}.getAttribute('aria-controls')).querySelector('button[aria-hidden="true"]')`;
  await evaluate(`${closeIcon}.click()`);
  await wait(600);
  check(tag('✕ closes the form and focus returns to the button'), (await evaluate(`${button('Have your say')}.getAttribute('aria-expanded')`)) === 'false' && (await evaluate(`document.activeElement === ${button('Have your say')}`)));
  check(tag('closed form is out of the tab order'), await evaluate(`!!document.querySelector('#hys-name').closest('[inert]')`));
  await evaluate(`${button('Have your say')}.click()`);
  await wait(700);
  check(tag('typed text kept after closing and reopening'), (await evaluate(`document.querySelector('#hys-name').value`)) === 'Test Resident');
  await key('Escape', 'Escape', 27);
  await wait(500);
  check(tag('Esc closes the form'), (await evaluate(`${button('Have your say')}.getAttribute('aria-expanded')`)) === 'false');

  // Menu link opens Stay connected
  if (mobile) {
    await evaluate(`document.querySelector('button[aria-label="Toggle menu"]').click()`);
    await wait(500);
  }
  await evaluate(`[...document.querySelectorAll('header a, nav a')].find((a) => a.getAttribute('href') === '/#stay-connected' && a.offsetParent !== null)?.click()`);
  await wait(1500);
  check(tag('menu link opens Register for updates'), (await evaluate(`${button('Register for updates')}?.getAttribute('aria-expanded')`)) === 'true' && (await evaluate(`!!document.querySelector('#sc-name')`)));
  await shot(`${name}-stay-open`);

  // Globe collapsed, opens from its existing title
  const globeBtn = `[...document.querySelectorAll('button[aria-expanded]')].find((b) => b.textContent.includes('GLOBAL HYPERSCALE DATA CENTRES'))`;
  check(tag('globe and list start collapsed'), (await evaluate(`${globeBtn}?.getAttribute('aria-expanded')`)) === 'false' && !(await evaluate(`!!document.querySelector('#digital-world canvas')`)));
  await evaluate(`${globeBtn}.scrollIntoView({ block: 'start' }); ${globeBtn}.click()`);
  await wait(2500);
  check(tag('title opens the globe and list'), (await evaluate(`${globeBtn}.getAttribute('aria-expanded')`)) === 'true' && (await evaluate(`!!document.querySelector('#digital-world canvas') && !!document.querySelector('#dc-search')`)));
  check(tag('globe filters have accessible names'), await evaluate(`[...document.querySelectorAll('#digital-world select')].every((s) => s.getAttribute('aria-label'))`));
  await shot(`${name}-globe-open`);

  // Assistant: questions appear once the icon is clicked
  await evaluate(`document.querySelector('button[aria-label="Open the project assistant"]').click()`);
  await wait(800);
  check(tag('assistant icon opens the panel with suggested questions'), await evaluate(`(() => { const d = document.querySelector('[role=dialog]'); return !!d && [...d.querySelectorAll('button')].some((b) => b.textContent.includes('How much water will the data centre use?')); })()`));
  await key('Escape', 'Escape', 27);
  await wait(400);
  check(tag('Esc closes the assistant and returns focus to its icon'), !(await evaluate(`!!document.querySelector('[role=dialog]')`)) && (await evaluate(`document.activeElement?.getAttribute('aria-label') === 'Open the project assistant'`)));

  page.ws.close();
  page.browser.kill();
}

let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok || !r.detail ? '' : ` (${r.detail})`}`);
}
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
