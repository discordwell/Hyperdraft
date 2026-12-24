import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--disable-gpu'] }), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage();
for (const [g, q] of [['hearthstone', 'taunt'], ['cats', 'couch']]) {
  await p.goto(`http://127.0.0.1:9791/draft/${g}/wiki`); await p.waitForSelector('.wk-q', { timeout: 40000 }); await p.waitForTimeout(1200); await p.tap('.wk-q'); await p.keyboard.type(q, { delay: 20 }); await p.waitForTimeout(700);
  console.log(JSON.stringify(await p.evaluate(() => ['.wk-found', '.wk-shown', '.wk-hits', '.wk-hits > *', '.wk-hits .wk-row', '.wk-hits .wk-row > *'].map((s) => { const e = document.querySelector(s); if (!e) return [s]; const r = e.getBoundingClientRect(), t = getComputedStyle(e); return [s, e.className, Math.round(r.x), Math.round(r.width), t.display, t.columns, t.gridTemplateColumns]; }))));
  await p.screenshot({ path: `~/lab/wiki-frame/new2/hits-${g}.jpg`, type: 'jpeg', quality: 86 });
}
await b.close();
