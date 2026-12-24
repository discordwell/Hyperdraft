import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--disable-gpu'] }); const c = await b.newContext({ viewport: { width: 1728, height: 934 } });
await Promise.all(['pokemon','draft','clankers'].map(async (g) => { const p = await c.newPage();
  await p.goto(`http://127.0.0.1:8139/draft/${g}`); const r = p.getByRole('button', { name: /^Regular/ }).first(); await r.waitFor({ timeout: 40000 }); await r.click();
  await p.waitForSelector('button[aria-label^="Wiki"], button:has-text("Wiki")', { timeout: 40000 }); await p.waitForTimeout(3500);
  await p.screenshot({ path: `~/lab/tall/ef/b-${g}.jpg`, type: 'jpeg', quality: 80 });
  console.log(g, JSON.stringify(await p.evaluate(() => ({ look: [...document.querySelectorAll('[data-look]')].map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.look, e.className.slice?.(0,30), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }).slice(0, 14), things: [...document.querySelectorAll('[data-thing]')].map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.thing, e.className.slice?.(0,30), e.textContent.slice(0,20), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }).slice(0, 14) }))));
  await p.close(); }));
await b.close();
