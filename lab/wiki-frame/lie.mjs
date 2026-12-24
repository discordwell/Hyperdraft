// lie.mjs <outdir> <desk|phone> <game>…   the wiki over a match: opened by its button, a thing pointed at, its page, and shut again; and whether the board stands as it stood
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, out, form, ...games] = process.argv, port = process.env.PORT ?? 9791, base = `http://127.0.0.1:${port}`;
const size = { desk: { width: 1728, height: 934 }, phone: { width: 390, height: 844 } }[form], touch = form !== 'desk';
const all = (await (await fetch(`${base}/api/table/games`)).json()); const list = Array.isArray(all) ? all : all.games;
const b = await chromium.launch({ args: ['--disable-gpu'] });
for (const g of games) {
  const c = await b.newContext({ viewport: size, hasTouch: touch, isMobile: touch }), p = await c.newPage();
  await c.addInitScript(() => { const was = JSON.parse; });
  p.on('pageerror', (e) => console.log(g, 'ERR', String(e).slice(0, 300)));
  p.on('console', (m) => m.type() === 'error' && console.log(g, 'CON', m.text().slice(0, 300)));
  try {
    const { first } = list.find((x) => x.id === g);
    const made = await (await fetch(`${base}/api/table`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: g, deck: first.you, foe_deck: first.foe, level: 'regular', seed: 7 }) })).json();
    await p.goto(`${base}/draft/${g}`); await p.waitForTimeout(300);
    await p.goto(`${base}/play/${made.id}`); await p.waitForSelector('.t-play', { timeout: 30000 });
    await p.waitForTimeout(1500);
    if (await p.$('.t-intro, .t-overlay [role=dialog]')) { await p.keyboard.press('Escape'); }
    await p.waitForTimeout(6500);
    const things = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.t-play [data-thing]:not([data-ghost])')].map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.thing, [r.x, r.y, r.width, r.height].map(Math.round)]; })));
    const shot = (n) => p.screenshot({ path: `${out}/over-${g}-${form}-${n}.jpg`, type: 'jpeg', quality: 86 });
    await p.mouse.move(size.width / 2, 60); await p.waitForTimeout(400);
    const before = await things(), address = p.url(); await shot('0');
    const press = async (sel) => (touch ? p.tap(sel) : p.click(sel));
    const t0 = Date.now(); await press('[data-opens=wiki]'); await p.waitForSelector('.wk-root', { timeout: 15000 }); const took = Date.now() - t0;
    await p.waitForTimeout(900); await shot('1');
    const lit = await p.$$eval('[data-wk-lit]', (all) => all.map((e) => e.getAttribute('aria-label')));
    if (lit.length) {
      const one = p.locator('[data-wk-lit]').last();
      if (touch) await one.tap({ force: true }); else await one.hover({ force: true }); await p.waitForTimeout(500); await shot('2');
      if (touch) await one.tap({ force: true }); else await one.click({ force: true }); await p.waitForTimeout(700); await shot('3');
      const deep = p.url(); await p.keyboard.press('Escape'); await p.waitForTimeout(400); console.log(g, 'went', deep.replace(base, ''), 'back', p.url().replace(base, ''));
    }
    await press('[data-wk-shut]'); await p.waitForTimeout(1200); await shot('4');
    const after = await things(), moved = Object.keys(before).filter((k) => !after[k] || after[k].some((x, i) => Math.abs(x - before[k][i]) > 2));
    console.log(JSON.stringify({ g, form, took, lit: lit.length, some: lit.slice(0, 5), things: Object.keys(before).length, moved: moved.slice(0, 6).map((k) => [k, before[k], after[k]]), same: address === p.url(), left: await p.evaluate(() => [!!document.querySelector('.t-wiki, .t-table[inert]'), document.querySelector('.t-table')?.style.transform]) }));
  } catch (e) { console.log(g, 'STOPPED', String(e).slice(0, 300)); await p.screenshot({ path: `${out}/over-${g}-${form}-stopped.jpg`, type: 'jpeg', quality: 70 }).catch(() => {}); }
  await c.close();
}
await b.close();
