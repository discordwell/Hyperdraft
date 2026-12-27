// one Hard match by mouse, as a person: hovers every cat, drags, a picture of every stage. far node match.mjs desk 8201 seed deck foe
import { open } from '~/tools/browse.mjs';
const [, , size, port, seed = 1, deck = 'Shadow Cats', foe = "Greg's Diary", prefix = 'hm'] = process.argv;
const { page, shot, problems, close } = await open({ size, delay: 40 });
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
let m = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: 'cats', deck, foe_deck: foe, level: 'hard', seed: Number(seed) }) })).json();
const id = m.id, now = async () => (m = await (await fetch(`${base}/api/table/${id}`)).json());
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); } catch {} });
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.cats-thing');
const mid = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
let n = 0; const seen = new Set();
for (let k = 0; k < 60; k++) {
  await now(); if (m.over) break;
  const b = m.steps.at(-1).board, mv = m.moves.filter((x) => !x.why_not);
  if (m.turn !== 'you' || !mv.length) { await wait(200); continue; }
  await page.waitForFunction((l) => true, 0); await wait(1500);
  await shot(`${prefix}-${String(n).padStart(2, '0')}-${b.phase}`);
  for (const h of b.you.hand) { const key = b.cards[h].key; if (seen.has(key)) continue; seen.add(key); const p = await mid(`[data-thing="${h}"]`); await page.mouse.move(p.x, p.y, { steps: 3 }); await wait(420); console.log(b.phase, b.cards[h].name, '|', await page.evaluate(() => [...document.querySelectorAll('.cats-words, .t-peek, .t-inspect, .t-card-big')].map((e) => e.innerText.replace(/\s+/g, ' ')).join(' || '))); }
  // win if a place is worth it, otherwise the smallest cat
  const mark = b.marks ?? {}; let pick;
  if (b.phase === 'answer') { const w = mv.filter((x) => mark[x.source]?.wins), pool = w.length && b.foe.bowl?.length !== 4 ? w : mv; pick = pool.sort((x, y) => (mark[x.source]?.number ?? 0) - (mark[y.source]?.number ?? 0))[0]; }
  else pick = mv[(n * 5 + 1) % mv.length];
  const to = pick.targets?.[0] ?? pick.place ?? null;
  console.log(n, b.phase, pick.label, JSON.stringify({ s: pick.source, t: pick.targets, p: pick.place }));
  const before = m.last, a = pick.source && await mid(`[data-thing="${pick.source}"]`), t = (to && (await mid(`[data-place="${to}"]`) ?? await mid(`[data-thing="${to}"]`))) ?? { x: 700, y: 400 };
  if (a && !(pick.kind ?? '').match(/place/)) { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(t.x, t.y, { steps: 12 }); await wait(500); await shot(`${prefix}-${String(n).padStart(2, '0')}-${b.phase}-held`); await page.mouse.up(); }
  else { await page.mouse.move(t.x, t.y, { steps: 4 }); await wait(400); await shot(`${prefix}-${String(n).padStart(2, '0')}-${b.phase}-held`); await page.mouse.click(t.x, t.y); await wait(300); if ((await now()).last === before) await page.mouse.click(t.x, t.y); }
  await wait(400); if ((await now()).last === before) { console.log('not made', JSON.stringify(pick)); await page.mouse.click(t.x, t.y); await wait(300); if ((await now()).last === before) { await fetch(`${base}/api/table/${id}/move`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ move: pick.id, at: m.last }) }); await page.reload(); } }
  for (let q = 0; q < 2; q++) { await wait(700); await shot(`${prefix}-${String(n).padStart(2, '0')}-${b.phase}-then${q}`); }
  n++;
}
await wait(5000); await shot(`${prefix}-end`); console.log(JSON.stringify(m.over)); console.log((await problems()).join('\n')); await close();
