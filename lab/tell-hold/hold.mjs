// film.mjs <port> <desk|phone> <out> <{file,from,to}> [dt=100] [pace=normal] [most=220]: a recorded stretch of a match in the page by a clock that stands
// still between two pictures. ./shots/<out>/NNN.jpg, and state.json: what floats, what is foretold, what is held up and what falls, picture by picture.
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const [port, size, out, turn, dt = '100', pace = 'normal'] = process.argv.slice(2);
const SIZES = { desk: { width: 1728, height: 934 }, phone: { width: 390, height: 844 } };
const { file, from, to } = JSON.parse(turn), d = JSON.parse(readFileSync(`~/lab/tell/new/${file}`, 'utf8'));
const DT = Number(dt), id = 'rec0rec0rec0rec0', dir = `./shots/${out}`; mkdirSync(dir, { recursive: true });
const deck = (n) => ({ id: n, name: n });
const over = to >= d.steps.length ? d.over : null;
const page_ = (a, b, whose) => ({ id, game: d.game, level: d.level, decks: { you: deck(d.decks.you), foe: deck(d.decks.foe) }, run: null, last: b - 1, steps: d.steps.slice(a, b), turn: whose, watch: false, moving: whose, guest: null,
  ask: whose === 'you' ? 'main' : null, moves: whose === 'you' ? [{ id: 'end', label: 'End turn', kind: 'end_turn', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] }] : [], undo: { can: false, why: null }, over: b === to ? over : null });
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] });
const context = await browser.newContext({ viewport: SIZES[size], hasTouch: size === 'phone', isMobile: size === 'phone', deviceScaleFactor: 1 });
const page = await context.newPage();
const wrong = []; page.on('pageerror', (e) => wrong.push(String(e).slice(0, 300)));
let going = false, given = false;
await page.route('**/api/table/**', async (route) => {
  const url = new URL(route.request().url());
  if (!url.pathname.endsWith(id)) return route.fulfill({ json: { ok: false, reason: 'no' } });
  const since = Number(url.searchParams.get('since') ?? -1);
  if (since < from - 1) return route.fulfill({ json: page_(since + 1, from, 'foe') });
  while (!going) await new Promise((r) => setTimeout(r, 50));
  given = true;
  return route.fulfill({ json: page_(since + 1, to, 'you') }).catch(() => {});
});
await page.addInitScript((pace) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats', 'hearthstone', 'pokemon', 'mtg', 'yugioh', 'depths', 'scp', 'clankers', 'finance', 'minecraft', 'kindling', 'draft']));
  localStorage.setItem('hyperdraft:table:pace', JSON.stringify(pace));
}, pace);

await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForTimeout(7000);
const look = () => page.evaluate(() => { const e = [...document.querySelectorAll('.t-announce-card')].find((x) => Number(getComputedStyle(x).opacity) > 0.6), r = e?.getBoundingClientRect(); return { strip: document.querySelector('.t-strip-said')?.textContent ?? '', card: e?.dataset.card ?? null, at: r ? [r.left, r.top, r.width, r.height].map(Math.round) : null }; });
const t0 = Date.now(), log = (s, x) => console.log(((Date.now() - t0) / 1000).toFixed(1), s, x.strip, '|', x.card, x.at);
await page.mouse.move(700, 800); going = true;
let seen = null; for (let i = 0; i < 200 && !seen; i++) { const x = await look(); if (x.card) seen = x; else await page.waitForTimeout(50); }
await page.waitForTimeout(250); seen = await look(); log('up', seen);
const [l, t, w, h] = seen.at, x = l + w / 2, y = t + Math.min(h / 2, 120);
if (size === 'phone') { const c = await context.newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let i = 0; i < 12; i++) { await page.waitForTimeout(300); log('finger on it', await look()); } await page.screenshot({ path: `${dir}/on.jpg`, type: 'jpeg' }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
else { await page.mouse.move(x - 30, y - 10); await page.mouse.move(x, y, { steps: 4 }); for (let i = 0; i < 12; i++) { await page.waitForTimeout(300); log('pointer on it', await look()); } await page.screenshot({ path: `${dir}/on.jpg`, type: 'jpeg' }); await page.mouse.move(700, 800, { steps: 4 }); }
for (let i = 0; i < 8; i++) { await page.waitForTimeout(300); log('off', await look()); }
await browser.close();
