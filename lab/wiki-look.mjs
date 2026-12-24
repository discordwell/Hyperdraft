// wiki-look.mjs <outdir> <desk|phone> <game> …   from the door into a match, the book beside the menu, its first page, a card, a search; one picture each (PORT)
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, out, form, ...games] = process.argv, port = process.env.PORT ?? 8795, desk = form === 'desk';
const b = await chromium.launch({ args: ['--disable-gpu'] });
const c = await b.newContext({ viewport: desk ? { width: 1728, height: 934 } : { width: 390, height: 844 }, hasTouch: !desk, isMobile: !desk });
for (const g of games) {
  const p = await c.newPage(); p.on('pageerror', (e) => console.log(g, 'ERR', String(e).slice(0, 200)));
  const shot = (n) => p.screenshot({ path: `${out}/${g}-${form}-${n}.jpg`, type: 'jpeg', quality: 84 });
  try {
    for (const [n, page] of [['1cards', '#cards'], ['2how', '#how'], ['3words', '#words']]) {
      await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${port}/draft/${g}/wiki${page}`); await p.waitForSelector('.wk-root', { timeout: 40000 });
      await p.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(500); await shot(n);
    }
    const r = await p.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, places: [...document.querySelectorAll('[data-wk-to]')].length }));
    console.log(g, form, JSON.stringify(r));
  } catch (e) { console.log(g, form, 'FAILED', String(e).slice(0, 200)); await shot('fail').catch(() => {}); }
  await p.close();
}
await b.close();
