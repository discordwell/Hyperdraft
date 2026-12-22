import { open } from '~/tools/browse.mjs';
const [,, size] = process.argv;
const { page, shot, problems, close } = await open({ size, delay: 40 });
await page.goto('http://127.0.0.1:8311/draft/minecraft'); await page.waitForTimeout(500);
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'minecraft', level: 'regular', seed: 7, deck: 'raider', foe_deck: 'miner' }) })).json()).id });
await page.goto('http://127.0.0.1:8311/play/' + id);
await page.waitForSelector('.mc[data-ready]', { timeout: 60000 }).catch(() => console.log('never ready'));
await page.waitForTimeout(9000);
await page.evaluate(() => { window.__f = []; const o = WebGL2RenderingContext.prototype.useProgram; let last = 0; WebGL2RenderingContext.prototype.useProgram = function (...a) { const t = performance.now(); if (t - last > 3) window.__f.push(Math.round(t)); last = t; return o.apply(this, a); }; });
const fig = page.locator('[data-thing="p2"]').first();
const b = await fig.boundingBox(); console.log(b);
await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
const t0 = Date.now();
for (let i = 0; i < 20; i++) { await page.mouse.move(b.x + 60 + i * 12, b.y + 60); await page.waitForTimeout(30); }
console.log('20 moves took', Date.now() - t0);
const f = await page.evaluate(() => window.__f); console.log(f.length, f.slice(1).map((v, i) => v - f[i]).slice(0, 40).join(' '));
await shot('mc-held-' + size); await page.mouse.up(); console.log((await problems()).join('\n')); await close();
