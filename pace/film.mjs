// film.mjs <port> <size> <out> <json of the turn: {file,from,to}> [warm]: a recorded turn in the page, a frame each 125 ms of the page's own time
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const [port, size, out, turn, warm] = process.argv.slice(2);
const SIZES = { desk: { width: 1728, height: 934 }, phone: { width: 390, height: 844 } };
const { file, from, to } = JSON.parse(turn), d = JSON.parse(readFileSync(`/tmp/pace/m/${file}`, 'utf8'));
const DT = 125, id = 'rec0rec0rec0rec0', dir = `/tmp/pace/film/${out}`; mkdirSync(dir, { recursive: true });
const deck = (n) => ({ id: n, name: n });
const page_ = (a, b, whose) => ({ id, game: d.game, level: d.level, decks: { you: deck(d.decks.you), foe: deck(d.decks.foe) }, run: null, last: b - 1, steps: d.steps.slice(a, b), turn: whose, watch: false, moving: whose, guest: null,
  ask: whose === 'you' ? 'main' : null, moves: whose === 'you' ? [{ id: 'end', label: 'End turn', kind: 'end_turn', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] }] : [], undo: { can: false, why: null }, over: null });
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
await page.addInitScript(([warm, names]) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats', 'hearthstone', 'pokemon', 'mtg', 'yugioh', 'depths', 'scp', 'clankers', 'finance', 'minecraft', 'kindling', 'draft']));
}, [!!warm, []]);
await page.clock.install({ time: new Date('2026-12-22T12:00:00Z') });
await page.goto(`http://127.0.0.1:${port}/play/${id}`);
await page.waitForTimeout(6000); await page.clock.pauseAt(new Date('2026-12-22T13:00:00Z')); for (let i = 0; i < 20; i++) { await page.clock.runFor(100); await page.waitForTimeout(60); }
await page.evaluate(() => {
  const at = new WeakMap();
  window.__step = (ms) => { for (const a of document.getAnimations()) { try {
    if (!at.has(a)) { at.set(a, Number(a.currentTime ?? 0)); a.pause(); a.currentTime = 0; at.set(a, 0); continue; }
    const end = a.effect?.getComputedTiming().endTime ?? Infinity, t = at.get(a) + ms; at.set(a, t);
    if (t >= end) a.finish(); else a.currentTime = t;
  } catch { /* gone */ } } };
});
going = true;
const said = [];
for (let i = 0; i < 200; i++) {
  if (!given) { await page.waitForTimeout(100); await page.clock.runFor(1); i--; continue; }
  await page.waitForTimeout(i === 0 ? 300 : 0);
  await page.clock.runFor(DT); await page.evaluate((ms) => window.__step(ms), DT); await page.waitForTimeout(25);
  await page.screenshot({ path: `${dir}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 70 });
  const s = await page.evaluate(() => ({ strip: document.querySelector('.t-strip-said')?.textContent ?? '', held: document.querySelector('.t-announce-card')?.dataset.card ?? null }));
  said.push(`${((i + 1) * DT / 1000).toFixed(2)} ${s.strip}${s.held ? `  [held ${s.held}]` : ''}`);
  if (/^Your turn/.test(s.strip) && i > 3) { if (said.filter((x) => /Your turn/.test(x)).length > 5) break; }
}
writeFileSync(`${dir}/said.txt`, said.join('\n') + '\n' + wrong.join('\n'));
console.log(out, d.game, file, 'frames', said.length, 'errors', wrong.length, wrong[0] ?? '');
await browser.close();
