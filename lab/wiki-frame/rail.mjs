// rail.mjs   whether every name on the rail fits it, in all twelve on a phone
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--disable-gpu'] }), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage();
for (const g of process.argv.length > 2 ? process.argv.slice(2) : ['mtg', 'draft', 'hearthstone', 'pokemon', 'yugioh', 'kindling', 'minecraft', 'cats', 'scp', 'depths', 'clankers', 'finance']) {
  await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.PORT ?? 9791}/draft/${g}/wiki`); await p.waitForSelector('.wk-tab b', { timeout: 40000 }); await p.waitForTimeout(1200);
  console.log(g, JSON.stringify(await p.evaluate(() => { const rail = document.querySelector('.wk-rail').getBoundingClientRect(); return { rail: Math.round(rail.width), over: [...document.querySelectorAll('.wk-tab b, .wk-back b')].map((e) => { const r = e.getBoundingClientRect(); return [e.textContent, Math.round(r.width), Math.round(r.left - rail.left)]; }).filter((x) => x[2] < 1 || x[1] > rail.width - 2) }; })));
}
await b.close();
