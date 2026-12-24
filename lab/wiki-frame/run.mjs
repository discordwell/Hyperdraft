// run.mjs <out>   the wiki over a pack of the draft
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const out = process.argv[2], b = await chromium.launch({ args: ['--disable-gpu'] });
for (const form of ['desk', 'phone']) {
  const touch = form !== 'desk', c = await b.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: touch, isMobile: touch }), p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)));
  await p.goto('http://127.0.0.1:9791/draft/draft'); await p.click('text=Regular'); await p.waitForURL('**/play/**', { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(5000);
  for (let i = 0; i < 4 && await p.$('.t-intro'); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(600); }
  const at = p.url(); await p.screenshot({ path: `${out}/run-${form}-0.jpg`, type: 'jpeg', quality: 86 });
  await p.click('[data-opens=wiki]', { timeout: 5000 }).catch((e) => console.log('no button', String(e).slice(0, 100))); await p.waitForTimeout(1800); await p.screenshot({ path: `${out}/run-${form}-1.jpg`, type: 'jpeg', quality: 86 });
  console.log(form, at, p.url(), await p.$$eval('[data-wk-lit]', (x) => x.length));
  await p.keyboard.press('Escape'); await p.waitForTimeout(900); console.log(p.url() === at, await p.$('.t-wiki') === null); await p.screenshot({ path: `${out}/run-${form}-2.jpg`, type: 'jpeg', quality: 86 }); await c.close();
}
await b.close();
