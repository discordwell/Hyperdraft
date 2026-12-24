// tutpage.mjs   the button "Tutorial" on the wiki's own page, in all twelve; and a search over a match that leads to a card on the table
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const base = 'http://127.0.0.1:9791', b = await chromium.launch({ args: ['--disable-gpu'] }), c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage();
p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)));
for (const g of process.argv.slice(2)) { // hearthstone first
  await p.goto(`${base}/draft/${g}/wiki`); await p.waitForSelector('.wk-leaf h1', { timeout: 40000 }); await p.waitForTimeout(500);
  const t = await p.$('[data-wk-tutorial]'); if (!t) { console.log(g, 'no tutorial button'); continue; }
  await t.click(); await p.waitForURL((u) => !u.pathname.endsWith('/wiki'), { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(3500); console.log(g, new URL(p.url()).pathname.replace(/[0-9a-f]{16}/, 'ID'), JSON.stringify(await p.evaluate(() => document.querySelector('.t-lesson')?.innerText?.slice(0, 80) ?? null)));
  if (g === 'hearthstone') {
    await p.click('[data-opens=wiki]'); await p.waitForSelector('.wk-q'); await p.waitForTimeout(700); await p.click('.wk-q'); await p.keyboard.type('golden oath', { delay: 20 }); await p.waitForTimeout(700);
    console.log('see it leads to', await p.$$eval('[data-wk-see]', (x) => x.map((e) => e.getAttribute('data-wk-see') + ' else ' + e.getAttribute('data-wk-else')))); await p.click('[data-wk-see]').catch(() => {}); await p.waitForTimeout(900); await p.screenshot({ path: '~/lab/wiki-frame/new2/see-it.jpg', type: 'jpeg', quality: 86 });
    await p.keyboard.press('Escape'); await p.waitForTimeout(900); console.log('Escape out at once', !(await p.$('.t-wiki')));
  }
}
await b.close();
