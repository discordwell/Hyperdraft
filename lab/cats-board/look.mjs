// far node look.mjs <desk|phone> <port> k=v ... : opens a match, makes some moves, takes pictures of the page.
// moves=3 prefix=look deck= foe= seed=5 do=still|lead|answer|... wait=2500
import { open } from '~/tools/browse.mjs';
const [, , size = 'desk', port = '8201', ...rest] = process.argv;
const o = { moves: 0, prefix: 'look', deck: 'Couch Empire', foe: 'Snack Rush', seed: 5, do: 'still', wait: 2600, phase: '', level: 'regular', ...Object.fromEntries(rest.map((r) => r.split(/=(.*)/s).slice(0, 2))) };
const { page, context, shot, problems, close } = await open({ size, delay: 40 });
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json();
const deal = (k) => api('/api/table', { game: 'cats', deck: o.deck, foe_deck: o.foe, level: o.level, seed: Number(o.seed) + k });
let m = await deal(0);
if (!m.id) { console.log(JSON.stringify(m).slice(0, 400)); process.exit(1); }
const mine = async () => { for (let k = 0; k < 200 && !m.over && !(m.turn === 'you' && m.moves.length); k++) { await wait(100); m = await api(`/api/table/${m.id}?since=${m.last - 1}&wait=1`); } };
const board = () => m.steps?.at(-1)?.board;
const step = async (i) => { const pick = m.moves.filter((x) => !x.why_not), mv = pick[(i * 7 + 3) % pick.length]; m = await api(`/api/table/${m.id}/move`, { move: mv.id, at: m.last }); };
await mine();
let i = 0;
const fit = (h) => { const b = board(); return (!o.breed || b.cards[h].breed === o.breed) && (!o.key || b.cards[h].key === o.key) && (b.phase !== 'answer' || !(o.breed || o.key) || b.marks[h]?.wins === (o.wins !== '0')) };
const want = () => (!(o.breed || o.key) || board()?.you.hand.some(fit)) && new RegExp(o.phase).test(`${board()?.phase} ${board()?.trick?.place ?? ''} ${board()?.trick?.covered ? 'covered' : ''} ${board()?.you.sick || board()?.foe.sick ? 'sick' : ''} n${board()?.you.hand.length} r${board()?.turn}.`);
const later = Number(o.after ?? 0);
for (let k = 1; k < 40; k++) {
  for (i = 0; i < 60 && !m.over && (i < Number(o.moves) || (o.phase && !(want() && board().turn >= later))); i++) { await step(i + k); await mine(); }
  if (!o.phase || !m.over) break;
  m = await deal(k); await mine();
}
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); } catch {} });
await page.goto(`${base}/play/${m.id}`);
await page.waitForSelector('.cats-thing', { timeout: 20000 }).catch(() => {});
await wait(Number(o.wait));
await shot(`${o.prefix}-0`);
const box = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, sel);
const drag = async (a, b) => { await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let k = 1; k <= 10; k++) { await page.mouse.move(a.x + (b.x - a.x) * k / 10, a.y + (b.y - a.y) * k / 10); await wait(16); } };
const b = board(), hand = b?.you.hand ?? [];
const slow = Number(o.slow ?? 8), cdp = await context.newCDPSession(page);
const slower = async () => { await page.evaluate((k) => { const was = window.setTimeout; window.setTimeout = (f, ms, ...a) => was(f, ms > 60 ? ms * k : ms, ...a); }, slow); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / slow }); };
const freeze = async () => { await page.waitForSelector('[data-bout]', { timeout: 60000 }); for (const t of (o.at ?? '300,540,720').split(',')) { await page.evaluate((t) => document.getAnimations().forEach((a) => { if (/^cats-(sleek|fluffy|scrappy|sneaky|lost|blow|dust)/.test(a.animationName ?? '')) { a.pause(); a.currentTime = t } }), Number(t)); await shot(`${o.prefix}-b${t}`) } };
const film = async (name, n, gap) => { for (let k = 0; k < n; k++) { await shot(`${o.prefix}-${name}${k}`); await wait(gap); } };
if (o.do === 'hover') { const p = await box(`[data-thing="${hand[Number(o.n ?? 1)]}"]`); await page.mouse.move(p.x - 5, p.y - 4); await page.mouse.move(p.x, p.y); await wait(250); await shot(`${o.prefix}-1`); await wait(700); await shot(`${o.prefix}-2`); }
if (o.do === 'look') { const p = await box(o.sel); await page.mouse.move(p.x - 5, p.y - 4); await page.mouse.move(p.x, p.y); await wait(900); await shot(`${o.prefix}-1`); }
if (o.do === 'drag') { // hold a cat over a place (lead) or the board (answer); go=1 lets go and films
  const id = (o.breed || o.key ? hand.find(fit) : hand[Number(o.n ?? 1)]) ?? hand[0]; console.log('takes', id, b?.cards[id]?.key); const p = await box(`[data-thing="${id}"]`), t = o.place ? await box(`[data-place="${o.place}"]`) : { x: 700, y: 380 };
  await drag(p, t); await wait(700); await shot(`${o.prefix}-1`);
  if (o.go) { await slower(); await page.mouse.up(); await (o.bout ? freeze() : film('f', Number(o.film ?? 10), Number(o.gap ?? 120))); }
}
if (o.do === 'tap') { const p = await box(`[data-thing="${(o.breed || o.key ? hand.find(fit) : hand[Number(o.n ?? 1)]) ?? hand[0]}"]`); await page.touchscreen.tap(p.x, p.y); await wait(500); await shot(`${o.prefix}-1`);
  const t = o.place ? await box(`[data-place="${o.place}"]`) : { x: 190, y: 420 }; if (o.bout) await slower(); await page.touchscreen.tap(t.x, t.y); if (o.bout) await freeze(); await wait(600); await shot(`${o.prefix}-2`);
  if (o.go && !o.bout) { await slower(); await page.touchscreen.tap(t.x, t.y); await (o.bout ? freeze() : film('f', Number(o.film ?? 8), Number(o.gap ?? 150))); } }
console.log(m.id, 'phase', b?.phase, 'trick', JSON.stringify(b?.trick), 'hand', hand.map((h) => b.cards[h].key).join());
console.log((await problems()).join('\n'));
await close();
