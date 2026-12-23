// The same page under the same load: the sky moving, the sky held still, the sky gone, turn and turn about.
import { createRequire } from 'module';
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright');
const base = `http://127.0.0.1:${process.argv[2]}`, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
await p.goto(`${base}/draft/pokemon`);
const id = await p.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'pokemon', level: 'regular', seed: 7 }) })).json()).id; });
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000);
const count = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(); await new Promise((done) => { const f = () => { n++; performance.now() - t0 < 2500 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); return n / 2.5; });
const set = (how) => p.evaluate((h) => { for (const e of document.querySelectorAll('.pk-sky')) { e.style.animationPlayState = h === 'moving' ? 'running' : 'paused'; e.style.display = h === 'gone' ? 'none' : ''; } }, how);
const sums = { moving: [], still: [], gone: [] };
for (let i = 0; i < 6; i++) for (const how of i % 2 ? ['gone', 'still', 'moving'] : ['moving', 'still', 'gone']) { await set(how); await wait(300); sums[how].push(await count()); }
for (const [how, l] of Object.entries(sums)) console.log(how.padEnd(7), 'median', l.slice().sort((x, y) => x - y)[3].toFixed(1), l.map((x) => x.toFixed(0)).join(' '));
await b.close();
