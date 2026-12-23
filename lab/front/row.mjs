import { createRequire } from 'node:module';
const { chromium } = createRequire('~/tools/x.js')('playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1728, height: 934 }, deviceScaleFactor: 1.5 });
await p.goto('http://127.0.0.1:9471/'); await p.waitForSelector('.shelf-small .shelf-box'); await p.waitForTimeout(4000);
await p.locator('.shelf-row').first().screenshot({ path: '~/lab/front/row1.png' });
await p.evaluate(() => { const r = document.querySelector('.shelf-row'), y = [...r.children].find((c) => /Yu-Gi/.test(c.textContent)); r.scrollTo({ left: y.offsetLeft - 60, behavior: 'instant' }); });
await p.waitForTimeout(2500);
await p.locator('.shelf-row').first().screenshot({ path: '~/lab/front/row2.png' });
await b.close();
