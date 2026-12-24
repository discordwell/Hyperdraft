import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 3, viewport: { width: 1300, height: 500 } });
await p.goto('file:///tmp/kin8/sheet.html'); await p.waitForTimeout(300);
await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close();
