import { open } from '~/tools/browse.mjs';
const [, , size, port] = process.argv, { page, shot, problems, close } = await open({ size, delay: 20 });
const base = `http://127.0.0.1:${port}`;
const m = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: 'cats', level: 'regular', seed: 3 }) })).json();
await page.goto(`${base}/play/${m.id}`); await page.waitForSelector('.t-intro'); await page.waitForTimeout(3500);
const at = async (t) => page.evaluate((t) => document.getAnimations().forEach((a) => { if (/cats-intro/.test(a.animationName)) { a.pause(); a.currentTime = t } }), t);
for (const t of [600, 2700, 4500]) { await at(t); await shot(`intro-${size}-a${t}`) }
await page.locator('.t-intro-foot button').last().click(); await page.waitForTimeout(2500);
for (const t of [600, 2300, 4500]) { await at(t); await shot(`intro-${size}-b${t}`) }
console.log((await problems()).join('\n')); await close();
