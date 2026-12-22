import { createRequire } from 'module';
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright');
const [port, size = 'desk'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`;
const b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function once(ms, seed) {
  const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage(); await p.goto(`${base}/draft/hearthstone`);
  const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id; }, { game: 'hearthstone', level: 'regular', seed });
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(2500);
  const now = () => p.evaluate(async (i) => { const s = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: s.last, turn: s.turn, moves: s.moves.filter((m) => !m.why_not) }; }, id);
  await p.evaluate(() => { window.__log = []; for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture', 'dragstart']) addEventListener(t, (e) => t !== 'pointermove' && window.__log.push([t, Math.round(performance.now()), e.target.closest?.('[data-thing]')?.dataset.thing ?? e.target.className?.toString().slice(0, 40)]), true); });
  const keep = p.locator('.t-end, .t-button').filter({ hasText: /keep|start/i }).first(); console.log('buttons', await p.locator('button').allInnerTexts().then((x) => x.join('|').slice(0, 200)));
  await keep.click(); const t0 = Date.now();
  while (true) { const s = await now(); if (s.turn === 'you' && s.moves.some((m) => m.kind === 'play') && !(await p.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching')))) break; await wait(50); if (Date.now() - t0 > 20000) { console.log('no play'); return; } }
  const t1 = Date.now(); await wait(ms);
  const s = await now(), m = s.moves.find((m) => m.kind === 'play' && !m.targets.length); if (!m) { console.log('no plain play'); return; }
  const r = await p.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); const r = e.getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 }; }, m.source);
  await p.mouse.move(r.x, r.y); await p.mouse.down(); const g = { x: 860, y: 480 };
  for (let i = 1; i <= 8; i++) { await p.mouse.move(r.x + (g.x - r.x) * i / 8, r.y + (g.y - r.y) * i / 8); await wait(14); }
  await wait(300); const st = await p.evaluate(() => { const t = document.querySelector('.t-play'); return { attrs: [...t.attributes].map((a) => a.name + '=' + a.value).join(' ').slice(0, 300), held: !!document.querySelector('.t-held, [data-held]') }; });
  await p.screenshot({ path: `/tmp/doorlook/first-${ms}-${seed}.png` }); await p.mouse.up(); await wait(900);
  console.log(`wait ${ms} seed ${seed}: watched ${t1 - t0} ms, ${(await now()).last !== s.last ? 'PLAYED' : 'LOST'}`, JSON.stringify(st), JSON.stringify(await p.evaluate(() => window.__log.slice(-6))));
  await c.close();
}
await Promise.all([[0, 3], [400, 3], [1500, 3], [0, 7], [400, 7], [1500, 7]].map(([a, s], i) => wait(i * 300).then(() => once(a, s)).catch((e) => console.log(a, s, String(e).slice(0, 200)))));
await b.close();
