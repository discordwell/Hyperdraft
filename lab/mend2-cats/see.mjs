// far node see.mjs desk|phone <port> <moment> [name] : finds a match in which it comes to the moment, holds the cat there and photographs it
import { open } from '~/tools/browse.mjs';
const [, , size, port, what, tag = 'a', from = '1'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get = async (p, b) => (await fetch(base + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json();
const key = (b, id) => b.cards[id]?.key, breed = (b, id) => b.cards[id]?.breed, wide = (s) => s && s[0] !== s[2];
const lead = (b, test) => { if (b.phase !== 'lead' || b.leader !== 'you') return null; for (const c of b.you.hand) for (const p of ['bowl', 'sunbeam', 'couch']) { const x = b.bets[c]?.[p]; if (x?.won && x.lost && test(x, c, p, b)) return [c, p]; } return null; };
const M = {
  fluffy: { decks: ['Snack Rush', 'Naptime Denial'], find: (b) => b.turn > 3 && lead(b, (x, c, p) => p === 'bowl' && breed(b, c) === 'fluffy') },
  twoways: { decks: ['Snack Rush', 'Naptime Denial'], find: (b) => b.turn > 3 && lead(b, (x, c, p) => p !== 'couch' && breed(b, c) === 'fluffy' && String(x.won.you.points) !== String(x.lost.you.points) && wide(x.won.you.points)) },
  couch: { decks: ['Naptime Tyrants', 'Couch Empire'], find: (b) => lead(b, (x, c, p) => p === 'couch' && breed(b, c) === 'fluffy') },
  thief: { decks: ['Shadow Cats', 'Couch Empire'], find: (b) => b.turn > 3 && lead(b, (x) => x.lost.you.points[0] < 0 && x.won.you.points[1] > 0) },
  plain: { decks: ['Shadow Cats', 'Couch Empire'], find: (b) => b.turn > 2 && lead(b, (x, c, p) => p === 'sunbeam' && String(x.lost.you.points) === '0,0,0' && String(x.won.foe.points) === '0,0,0') },
  both: { decks: ['Naptime Denial', 'Shadow Cats'], find: (b) => b.turn > 3 && lead(b, (x) => [x.won.you, x.lost.you, x.won.foe, x.lost.foe].every((h) => h.points[1]) && String(x.won.you.points) !== String(x.lost.you.points) && String(x.won.foe.points) !== String(x.lost.foe.points)) },
  blanket: { decks: ['Snack Rush', 'Shadow Cats'], find: (b) => { if (b.phase !== 'answer' || !b.trick?.covered || b.trick.by !== 'foe' || !b.trick.place || b.trick.place === 'couch') return null; const c = b.you.hand.find((c) => breed(b, c) === 'fluffy' && b.bets[c]?.won && b.bets[c].lost); return c ? [c, b.trick.place] : null; } },
  picks: { decks: ['Snack Rush', 'Naptime Denial'], find: (b) => { if (b.phase !== 'answer' || !b.trick.lead || breed(b, b.trick.lead) !== 'fluffy') return null; const c = b.you.hand.find((c) => b.marks[c].wins && key(b, c) === 'whiskers'); return c ? [c, b.trick.place] : null; } },
};
const { decks, find } = M[what]; let m, b, got;
const mine = async () => { for (let k = 0; k < 300 && !m.over && !(m.turn === 'you' && m.moves.length); k++) { await wait(60); m = await get(`/api/table/${m.id}?since=${m.last - 1}&wait=1`); } b = m.steps.at(-1).board; };
hunt: for (let seed = Number(from); seed < 90; seed++) {
  m = await get('/api/table', { game: 'cats', deck: decks[0], foe_deck: decks[1], level: 'regular', seed });
  for (let i = 0; i < 40; i++) { await mine(); if (m.over) break; if ((got = find(b))) break hunt; const ms = m.moves.filter((x) => !x.why_not); m = await get(`/api/table/${m.id}/move`, { move: ms[(i * 5 + seed) % ms.length].id, at: m.last }); }
}
if (!got) { console.log(what, 'not found'); process.exit(1); }
const [cat, place] = got, bet = b.bets[cat]?.[place] ?? b.bets[cat];
console.log(what, m.id, 'round', b.turn, key(b, cat), place, 'scores', b.you.score, b.foe.score, JSON.stringify({ won: bet?.won, lost: bet?.lost, asks: bet?.asks }));
const { page, shot, problems, close } = await open({ size, delay: 20 }), name = (n) => `${tag}-${size}-${what}-${n}`;
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); } catch {} });
await page.goto(`${base}/play/${m.id}`); await page.waitForSelector('.cats-thing'); await wait(4000);
const mid = (s) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, s);
const boxes = (s) => page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return `"${(e.getAttribute('aria-label') ?? e.innerText).replace(/\n/g, ' / ')}" ${[r.left, r.top, r.right, r.bottom].map(Math.round)}${e.scrollHeight > e.clientHeight + 1 ? ` SPILLS ${e.scrollHeight}>${e.clientHeight}` : ''}`; }).join('\n  '), s);
const a = await mid(`[data-thing="${cat}"]`), t = await mid(`[data-place="${place}"]`);
if (size === 'desk') { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(t.x, t.y, { steps: 12 }); } else { await page.touchscreen.tap(a.x, a.y); await wait(500); if (b.phase === 'lead') await page.touchscreen.tap(t.x, t.y); }
await wait(900); await shot(name('held')); console.log('tickets\n ', await boxes('.cats-ticket')); console.log('buttons\n ', await boxes('.t-controls button'));
if (what === 'picks') {
  if (size === 'desk') await page.mouse.up(); else { await page.touchscreen.tap(t.x, t.y); await wait(500); if (!(await page.locator('[data-bout]').count())) await page.touchscreen.tap(t.x, t.y); }
  await wait(6000); await shot(name('asked'));
  for (const p of ['bowl', 'sunbeam', 'couch']) { const c = await mid(`[data-place="${p}"]`); if (size === 'desk') await page.mouse.move(c.x, c.y); else { await page.touchscreen.tap(c.x, c.y); } await wait(700); await shot(name(p)); console.log(p, 'buttons\n ', await boxes('.t-controls button')); break; }
  if (size === 'phone') { await page.evaluate(() => { document.querySelector('.t-end').textContent = 'Take The Magnificent Bartholomew from their sunbeam, the one from their deck'; }); await wait(200); await shot(name('long')); console.log('long\n ', await boxes('.t-controls button')); }
}
console.log((await problems()).join('\n')); await close();
