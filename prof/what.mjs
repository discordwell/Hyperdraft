// CPU profile of the long task after the wiki stands: node what.mjs <port> <game> [slow]
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [port, game] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
const page = await context.newPage(), cdp = await context.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await page.goto(`http://127.0.0.1:${port}/draft/${game}/wiki`); await page.waitForTimeout(2500);
await browser.startTracing(page, { path: `/tmp/prof/trace-${game}.json`, categories: ['devtools.timeline', 'v8.execute', 'blink', 'cc', 'disabled-by-default-devtools.timeline'] });
await page.reload(); await page.waitForTimeout(3500);
await browser.stopTracing(); await browser.close();
