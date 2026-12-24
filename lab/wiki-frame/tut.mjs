// tut.mjs <out> <game…>   the wiki over a tutorial
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, out, ...games] = process.argv, base = `http://127.0.0.1:${process.env.PORT ?? 9791}`, b = await chromium.launch({ args: ['--disable-gpu'] });
for (const g of games) for (const touch of [false, true]) {
  const c = await b.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: touch, isMobile: touch }), p = await c.newPage(), f = `${out}/tut-${g}-${touch ? 'phone' : 'desk'}`;
  p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)));
  await p.goto(`${base}/draft/${g}`); await p.waitForTimeout(2500); const t = p.getByRole('button', { name: /tutorial/i }).first(); if (!(await t.count())) { console.log(g, 'no tutorial button'); await c.close(); continue; }
  await t.click(); await p.waitForURL('**/play/**', { timeout: 20000 }).catch(() => console.log('no match')); await p.waitForTimeout(6000);
  const at = p.url(), said = () => p.evaluate(() => document.querySelector('.t-lesson')?.innerText ?? null); const was = await said(); await p.screenshot({ path: `${f}-0.jpg`, type: 'jpeg', quality: 84 });
  await p.click('[data-opens=wiki]', { timeout: 5000 }).catch((e) => console.log(g, 'no button', String(e).slice(0, 80))); await p.waitForTimeout(2000); await p.screenshot({ path: `${f}-1.jpg`, type: 'jpeg', quality: 84 });
  await p.click('.wk-tab-cards').catch(() => {}); await p.waitForTimeout(900); await p.screenshot({ path: `${f}-2.jpg`, type: 'jpeg', quality: 84 });
  await p.click('[aria-label*="Close"]', { timeout: 3000 }).catch(() => p.keyboard.press('Escape')); await p.waitForTimeout(1200); await p.screenshot({ path: `${f}-3.jpg`, type: 'jpeg', quality: 84 });
  console.log(g, touch ? 'phone' : 'desk', 'same page', p.url() === at, 'no wiki', !(await p.$('.t-wiki')), 'lesson same', was === await said(), JSON.stringify(was)?.slice(0, 90)); await c.close();
}
await b.close();
