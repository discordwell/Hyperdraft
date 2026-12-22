// every cat on the sill beside its label: far node sill.mjs desk|phone <port> foe|you [keys]   -> shots/sill-<size>-<who>-<key>.png
import { open } from '~/tools/browse.mjs';
import { readFileSync } from 'node:fs';
const [, , size, port, who, only] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const faces = JSON.parse(readFileSync('~/lab/cats-mend/faces.json')).filter((f) => !only || only.split(',').includes(f.key));
const get = async (p, b) => (await fetch(base + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json();
let m, b;
for (let seed = 1; seed < 60; seed++) { // a match in which they lead a cat in sight
  m = await get('/api/table', { game: 'cats', deck: 'Couch Empire', foe_deck: "Greg's Diary", level: 'regular', seed });
  for (let k = 0; k < 40 && !(m.turn === 'you' && m.moves.length); k++) { await wait(100); m = await get(`/api/table/${m.id}`); }
  b = m.steps.at(-1).board; if (b.phase === 'answer' && b.trick?.lead && b.leader === 'foe') break;
}
const lead = b.trick.lead, { page, problems, close } = await open({ size, delay: 5 });
let face = faces[0];
await page.route('**/api/table/**', async (route) => {
  const res = await route.fetch(), j = await res.json().catch(() => null); if (!j?.steps) return route.fulfill({ response: res });
  for (const s of j.steps) { const x = s.board; if (x?.cards?.[lead]) x.cards[lead] = { ...x.cards[lead], ...face }; if (x?.trick?.lead === lead && !x.trick.answer) { x.trick.smaller_wins = face.breed === 'scrappy'; x.trick.number = face.number; x.trick.parts = [['number', face.number], ['couch', 3], ['next', 5]]; if (who === 'you') { x.trick.by = 'you'; x.leader = 'you'; } } }
  if (who === 'you') { j.turn = 'foe'; j.moves = []; }
  await route.fulfill({ response: res, json: j });
});
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); } catch {} });
const clip = size === 'desk' ? { x: 60, y: 330, width: 1150, height: 180 } : { x: 0, y: 190, width: 390, height: 200 };
for (face of faces) {
  await page.goto(`${base}/play/${m.id}`); await page.waitForSelector('.cats-words', { timeout: 15000 }).catch(() => console.log('no label', face.key)); await wait(1300);
  await page.screenshot({ path: `shots/sill-${size}-${who}-${face.key}.png`, clip });
  const cut = await page.evaluate(() => { const w = document.querySelector('.cats-words'); if (!w) return 'none'; const r = w.getBoundingClientRect(); return [...w.children].filter((c) => { const q = c.getBoundingClientRect(); return q.right > r.right + 1 || q.bottom > r.bottom + 1 || c.scrollWidth > c.clientWidth + 1; }).map((c) => c.textContent).join('|') + (r.height > 130 ? ` high ${r.height}` : ''); });
  if (cut) console.log(size, who, face.key, 'sticks out:', cut);
}
console.log((await problems()).join('\n')); await close();
