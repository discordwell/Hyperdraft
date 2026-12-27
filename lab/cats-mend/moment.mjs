// far node moment.mjs desk|phone <port> <moment> : finds a match in which it comes to the moment, and photographs it
import { open } from '~/tools/browse.mjs';
const [, , size, port, what] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get = async (p, b) => (await fetch(base + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json();
const key = (b, id) => b.cards[id]?.key, breed = (b, id) => b.cards[id]?.breed;
const M = {
  walks: { decks: ['Couch Empire', "Greg's Diary"], find: (b) => b.phase === 'answer' && b.trick.lead && ['cinnamon', 'biscuit', 'pillow'].includes(key(b, b.trick.lead)) && b.you.hand.find((c) => b.marks[c].wins && key(b, c) !== 'whiskers' && !b.bets[c]) },
  picks: { decks: ['Couch Empire', "Greg's Diary"], find: (b) => b.phase === 'answer' && b.trick.lead && breed(b, b.trick.lead) === 'fluffy' && b.you.hand.find((c) => b.marks[c].wins && key(b, c) === 'whiskers') },
  scrappy: { decks: ['Couch Empire', 'Naptime Denial'], find: (b) => b.phase === 'answer' && b.trick.smaller_wins && b.you.hand.find((c) => b.marks[c].wins) },
  asks: { decks: ['Couch Empire', 'Snack Rush'], find: (b) => b.phase === 'answer' && b.trick.lead && b.trick.by === 'foe' && b.you.hand.find((c) => b.bets[c]?.asks[0] === 'foe') },
  steal: { decks: ['Shadow Cats', 'Couch Empire'], find: (b) => b.phase === 'lead' && b.leader === 'you' && b.you.score > 2 && b.you.hand.find((c) => { const x = b.bets[c]?.sunbeam; return x && !x.won && x.asks.length && x.rivals.length < 3 && x.lost.you.points[0] < 0; }), place: 'sunbeam' },
};
const { decks, find, place } = M[what]; let m, b, cat;
const mine = async () => { for (let k = 0; k < 300 && !m.over && !(m.turn === 'you' && m.moves.length); k++) { await wait(60); m = await get(`/api/table/${m.id}?since=${m.last - 1}&wait=1`); } b = m.steps.at(-1).board; };
hunt: for (let seed = 1; seed < 80; seed++) {
  m = await get('/api/table', { game: 'cats', deck: decks[0], foe_deck: decks[1], level: 'regular', seed });
  for (let i = 0; i < 40; i++) { await mine(); if (m.over) break; if ((cat = find(b))) break hunt; const ms = m.moves.filter((x) => !x.why_not); m = await get(`/api/table/${m.id}/move`, { move: ms[(i * 5 + seed) % ms.length].id, at: m.last }); }
}
if (!cat) { console.log(what, 'not found'); process.exit(1); }
console.log(what, m.id, key(b, cat), 'against', b.trick?.lead && key(b, b.trick.lead), JSON.stringify(place ? b.bets[cat][place] : b.bets[cat] ?? null));
const { page, shot, problems, close } = await open({ size, delay: 20 }), name = (n) => `mom-${size}-${what}-${n}`;
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); } catch {} });
await page.goto(`${base}/play/${m.id}`); await page.waitForSelector('.cats-thing'); await wait(3500);
const mid = (s) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, s);
const a = await mid(`[data-thing="${cat}"]`), t = await mid(`[data-place="${place ?? b.trick.place}"]`), one = page.locator('.t-strip-said, .t-strip-turn');
const said = async () => (await page.locator('.t-strip').innerText()).replace(/\n/g, ' | ');
if (size === 'desk') { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(t.x, t.y, { steps: 12 }); } else { await page.touchscreen.tap(a.x, a.y); await wait(500); await page.touchscreen.tap(t.x, t.y); }
await wait(900); await shot(name('held'));
if (!['asks', 'steal'].includes(what)) {
  if (size === 'desk') await page.mouse.up(); else { const undo = await page.locator('.t-ghost, [data-ghost]').count(); if (undo) await page.touchscreen.tap(t.x, t.y); }
  await page.waitForSelector('[data-bout]', { timeout: 9000 }).catch(() => console.log('no bout')); await wait(250); await shot(name('bout')); console.log(await said());
  await wait(1700); await shot(name('home')); console.log(await said());
  if (what === 'picks') { await wait(2500); await shot(name('pick')); const c = await mid('[data-place="couch"]'); if (size === 'desk') { await page.mouse.move(c.x, c.y); await wait(500); await shot(name('over')); await page.mouse.click(c.x, c.y); } else { await page.touchscreen.tap(c.x, c.y); await wait(400); await page.touchscreen.tap(c.x, c.y); } for (let k = 0; k < 4; k++) { await wait(500); console.log(await said()); if (k === 1) await shot(name('gone')); } }
}
console.log((await problems()).join('\n')); await close();
