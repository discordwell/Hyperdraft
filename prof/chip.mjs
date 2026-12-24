import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [port, ...games] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
for (const game of games) { const page = await context.newPage();
await page.goto(`http://127.0.0.1:${port}/draft/${game}/wiki`); await page.waitForTimeout(3500);
await page.screenshot({ path: `/tmp/prof/chip-${game}.png`, clip: { x: 0, y: 770, width: 390, height: 74 } });
console.log(game, JSON.stringify(await page.evaluate(() => { const r = document.querySelector('.t-wiki-door').getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }))); await page.close(); }
await browser.close();
