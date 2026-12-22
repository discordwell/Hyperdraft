// play one move by mouse in a running match and see what comes: far node turn.mjs desk 8201 <new|id> [cat-key] [place|-] prefix
import { open } from '~/tools/browse.mjs';
import { writeFileSync } from 'node:fs';
const [, , size, port, id0, key, place, prefix = 't', deck = 'Shadow Cats', foe = 'Couch Empire', level = 'hard', seed = 3] = process.argv;
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get = async (p, b) => (await fetch(base + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json();
let m = id0 === 'new' ? await get('/api/table', { game: 'cats', deck, foe_deck: foe, level, seed: Number(seed) }) : await get(`/api/table/${id0}`);
const id = m.id, now = async () => (m = await get(`/api/table/${id}`));
const { page, shot, problems, close } = await open({ size, delay: 40 });
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); } catch {} });
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.cats-thing'); await wait(2500);
const mid = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
const ready = async () => { for (let k = 0; k < 100; k++) { await now(); if (m.over || (m.turn === 'you' && m.moves.length)) return; await wait(150); } };
await ready();
if (key) {
  let b = m.steps.at(-1).board; const cat = Object.keys(b.cards).find((c) => !c.startsWith('~') && b.cards[c].key === key && b.you.hand.includes(c)), last = m.last;
  const a = cat && await mid(`[data-thing="${cat}"]`), t = (place !== '-' && (await mid(`[data-place="${place}"]`) ?? await mid(`[data-look="${place}"]`))) || { x: size === 'desk' ? 640 : 190, y: size === 'desk' ? 400 : 260 };
  if (a) { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(t.x, t.y, { steps: 12 }); await wait(600); await shot(`${prefix}-held`); await page.mouse.up(); }
  else { await page.mouse.move(t.x, t.y, { steps: 4 }); await wait(500); await shot(`${prefix}-held`); await page.mouse.click(t.x, t.y); }
  const t0 = Date.now(); for (let k = 0; k < 3; k++) { await wait(150); await shot(`${prefix}-f${k}`); }
  await ready(); console.log('move made:', m.last > last, 'ready after', Date.now() - t0, 'ms'); await wait(2500);
}
await shot(`${prefix}-now`);
const b = m.steps.at(-1).board, name = (c) => `${b.cards[c]?.key}${b.marks[c] ? `[${b.marks[c].number ?? '?'}${b.marks[c].wins ? ' wins' : ''}]` : ''}`;
console.log('id', id, 'round', b.turn, b.phase, 'leader', b.leader, 'trick', JSON.stringify(b.trick && { ...b.trick, parts: undefined }), m.over ? JSON.stringify(m.over) : '');
for (const w of ['you', 'foe']) { const h = b[w]; console.log(w, h.score, 'couch', h.couch.map(name).join(), '| sun', h.sunbeam.map(name).join(), '| bowl', h.bowl.map(name).join(), '| hand', h.hand.map(name).join(), h.hand_size); }
console.log('moves', m.moves.map((x) => x.label + (x.why_not ? ' (no)' : '')).slice(0, 16).join(' / '));
console.log((await problems()).join('\n')); await close();
