// the Active as it is, without its foot, and with the old pane's blur, turn and turn about, at rest and with a card in the hand
import { createRequire } from 'module';
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright');
const base = `http://127.0.0.1:${process.argv[2]}`, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
await p.goto(`${base}/draft/pokemon`);
const id = await p.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'pokemon', level: 'regular', seed: 7 }) })).json()).id; });
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play');
for (let i = 0; i < 12; i++) { const s = await p.evaluate(async (i) => (await fetch(`/api/table/${i}?since=999999`)).json(), id); if (s.over) break; if (s.turn !== 'you') { await wait(400); i--; continue; } const m = s.moves.filter((m) => !m.why_not); const mv = m.find((x) => x.kind === 'energy') ?? m.find((x) => /pick|part|promote/.test(x.kind)) ?? m.find((x) => x.kind === 'stop') ?? m.find((x) => x.kind === 'end') ?? m[0]; await p.evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }); }, [id, mv.id, s.last]); await wait(150); }
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.pk-active'); await wait(6000);
await p.addStyleTag({ content: '.nofoot .pk-foot { display: none } .pane .pk-strikes { backdrop-filter: blur(6px) }' });
const count = (held) => p.evaluate(async (held) => { let n = 0; const t0 = performance.now(), c = document.querySelector('.pk-active'); await new Promise((done) => { const f = () => { n++; if (held) c.style.transform = `translate(${Math.sin(n / 5) * 30}px, ${Math.cos(n / 5) * 20}px)`; performance.now() - t0 < 2000 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); c.style.transform = ''; return n / 2; }, held);
const sums = {};
for (let r = 0; r < 4; r++) for (const how of r % 2 ? ['pane', 'nofoot', 'is'] : ['is', 'nofoot', 'pane']) for (const held of [false, true]) { await p.evaluate((h) => { document.documentElement.className = h; }, how); await wait(200); (sums[`${how} ${held ? 'moving' : 'rest'}`] ??= []).push(await count(held)); }
console.log(JSON.stringify(sums)); await b.close();
