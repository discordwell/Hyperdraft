// looks at a match at a given size: node one.mjs <size> <seed> <out> [deck foe] [wait]
import { open } from '~/tools/browse.mjs';
const [,, size, seed, name, deck = 'raider', foe = 'miner', wait = '6000'] = process.argv;
const { page, shot, problems, close } = await open({ size, delay: 40 });
await page.goto('http://127.0.0.1:8311/draft/minecraft'); await page.waitForTimeout(500);
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'minecraft', level: 'regular', seed: +seed, deck, foe_deck: foe });
await page.goto('http://127.0.0.1:8311/play/' + id);
const t = Date.now();
await page.waitForSelector('.mc[data-ready]', { timeout: 60000 }).catch(() => console.log('never ready'));
console.log('ready', Date.now() - t);
await page.evaluate(() => { window.__f = 0; const o = WebGL2RenderingContext.prototype.clearColor; WebGL2RenderingContext.prototype.clearColor = function (...a) { window.__f++; return o.apply(this, a); }; });
await page.waitForTimeout(+wait); console.log('frames in', wait, await page.evaluate(() => window.__f));
await shot(name); console.log((await problems()).join('\n')); await close();
