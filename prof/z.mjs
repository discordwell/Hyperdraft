import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [port, game, out, css] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 })).newPage();
await page.goto(`http://127.0.0.1:${port}/draft/${game}/wiki`); if (css) await page.addStyleTag({ content: css }); await page.waitForTimeout(3500);
await page.screenshot({ path: out, clip: { x: 0, y: 770, width: 390, height: 74 } });
console.log(await page.evaluate(() => { const o = []; for (let e = document.querySelector('.wk-hole'); e && !e.matches('.t-wiki'); e = e.parentElement ?? e.getRootNode().host) { const s = getComputedStyle(e); o.push(`${e.tagName}.${e.className} ${s.position} z ${s.zIndex}`); } return o.join('\n'); }));
await browser.close();
