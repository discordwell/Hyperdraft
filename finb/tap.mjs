import { open } from '~/tools/browse.mjs';
const base = 'http://127.0.0.1:8177';
const { page, shot, close } = await open({ size: 'phone', delay: 60, dir: '/tmp/finb' });
await page.goto(base + '/draft/finance');
const id = await page.evaluate(async () => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', seed: 6 }) })).json()).id);
const now = async () => page.evaluate(async (i) => (await (await fetch(`/api/table/${i}`)).json()), id);
const make = async (m, at) => page.evaluate(async ([i, move, at]) => (await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) })).status, [id, m, at]);
let one = null;
for (let k = 0; k < 80 && !one; k++) {
  const p = await now(); if (p.over) break; if (p.turn !== 'you' || !p.moves.length) { await page.waitForTimeout(500); continue }
  const ok = p.moves.filter((m) => !m.why_not), b = ok.filter((m) => m.kind === 'borrow'), by = {}; b.forEach((m) => (by[m.source] ??= []).push(m));
  one = Object.values(by).find((l) => l.length === 1)?.[0]; if (one) break;
  const play = ok.find((m) => m.kind === 'play') ?? ok.find((m) => /end|pass|done|keep/.test(m.kind)) ?? ok[0];
  await make(play.id, p.last);
}
console.log('one', JSON.stringify(one));
await page.evaluate(() => { for (const k of ['finance']) localStorage.setItem('x', k); });
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(2500);
await page.locator('.t-intro button, [aria-label="Close"]').first().click().catch(() => {}); await page.waitForTimeout(400);
const mid = async (sel) => page.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel);
const from = await mid(`[data-thing="${one.source}"]`), before = (await now()).last;
await page.touchscreen.tap(from.x, from.y); await page.waitForTimeout(500); await shot('t1');
const held = () => page.evaluate(() => ({ hold: document.querySelector('.t-play')?.outerHTML.slice(0, 200), held: [...document.querySelectorAll('[data-held],[data-lifted],[data-holding]')].map((e) => e.className + ' ' + (e.dataset.thing ?? '')).slice(0, 5) }));
console.log(await held());
const to = await mid('[data-place=pump]'); await page.touchscreen.tap(to.x, to.y); await page.waitForTimeout(500); await shot('t2'); console.log('after tap 1', (await now()).last - before);
await page.touchscreen.tap(to.x, to.y); await page.waitForTimeout(700); await shot('t3'); console.log('after tap 2', (await now()).last - before);
await close(); process.exit(0);
