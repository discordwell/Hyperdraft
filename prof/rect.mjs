import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [port, game] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--disable-gpu'] });
for (const [w, h] of [[390, 844], [360, 640], [430, 932], [844, 390], [1728, 934]]) {
const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
await page.goto(`http://127.0.0.1:${port}/draft/${game}/wiki`); await page.waitForTimeout(1500);
console.log(w, h, await page.evaluate(() => { const o = []; for (const q of ['.wk-rail', '.wk-back', '.wk-hole', '.t-wiki-door']) { const e = document.querySelector(q), r = e.getBoundingClientRect(), s = getComputedStyle(e); o.push(`${q} ${[r.x, r.y, r.width, r.height].map((n) => Math.round(n * 10) / 10)} m ${s.margin} p ${s.padding} d ${s.display} b ${s.borderWidth} ai ${s.alignItems} z ${s.zIndex}`); } return '\n' + o.join('\n'); })); }
await browser.close();
