// open.mjs desk|phone : the page before the first turn, then after "Keep"
import { open } from '~/tools/browse.mjs';
const size = process.argv[2] ?? 'desk', at = 'http://127.0.0.1:5183', { page, close, problems, shot } = await open({ size, delay: 0, dir: '~/lab/draft2/out/shots' }), wait = (n) => new Promise((ok) => setTimeout(ok, n));
await page.goto(at + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["draft"]'));
const got = await page.evaluate(async (seed) => (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'draft', level: 'regular', seed }) })).json(), Number(process.env.SEED ?? 7));
console.log(JSON.stringify(got).slice(0, 200));
await page.goto(`${at}/play/${got.id}`); await page.waitForSelector('.mx', { timeout: 25000 }); await wait(5000);
await shot(`open-${size}`);
if (size === 'desk') { await page.hover('.mx-beside button'); await wait(700); await shot(`open-${size}-new`); await page.mouse.move(5, 500); }
const press = (r) => page.evaluate((r) => { const e = [...document.querySelectorAll('button')].find((x) => new RegExp(r).test(x.textContent.trim())); e?.click(); return e?.textContent; }, r);
if (process.env.NEW) { console.log(await press('^New hand')); await wait(3000); await shot(`open-${size}-2`); }
console.log(await press('^Keep')); await wait(500); await shot(`open-${size}-a`); await wait(3500); await shot(`open-${size}-b`);
console.log(JSON.stringify((await problems()).filter((p) => !/404/.test(p)))); await close();
