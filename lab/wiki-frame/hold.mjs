// hold.mjs <out> <game…>   a card asked about in play (right button, or a finger that rests on it): its "Wiki", where it leads, and Escape back to the match
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, out, ...games] = process.argv, base = `http://127.0.0.1:${process.env.PORT ?? 9791}`, b = await chromium.launch({ args: ['--disable-gpu'] });
const list = (await (await fetch(`${base}/api/table/games`)).json()).games;
const deal = async (g) => { const { first } = list.find((x) => x.id === g); return (await (await fetch(`${base}/api/table`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: g, deck: first.you, foe_deck: first.foe, level: 'regular', seed: 7 }) })).json()).id; };
for (const g of games) for (const touch of [false, true]) {
  const c = await b.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: touch, isMobile: touch }), p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)));
  await p.goto(`${base}/play/${await deal(g)}`); await p.waitForSelector('[data-opens=wiki]', { timeout: 30000 }); await p.waitForTimeout(3000);
  for (let i = 0; i < 4 && await p.$('.t-intro'); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(700); }
  for (let i = 0; i < 3; i++) { const keep = await p.$('button:has-text("Keep"), button:has-text("Begin"), button:has-text("Start")'); if (!keep) break; await keep.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(3500); }
  await p.waitForTimeout(3000);
  const at = p.url(), before = await p.evaluate(() => document.querySelector('.t-play')?.innerText.length);
  const spots = await p.$$eval('.t-hand-card, .t-play [data-thing]', (x) => x.map((e) => { const r = e.getBoundingClientRect(), X = r.left + r.width / 2, Y = Math.min(r.top + r.height / 2, innerHeight - 12); return { x: X, y: Y, w: r.width, hand: e.matches('.t-hand-card'), on: e.contains(document.elementFromPoint(X, Y)) }; }).filter((s) => s.on && s.w > 20).sort((a, b) => b.hand - a.hand).slice(0, 8));
  let got = false;
  for (const s of spots) {
    if (touch) { const d = await c.newCDPSession(p); await d.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: s.x, y: s.y }] }); await p.waitForTimeout(900); await d.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else await p.mouse.click(s.x, s.y, { button: 'right' });
    await p.waitForTimeout(700);
    if (await p.$('.t-read-wiki')) { got = true; await p.screenshot({ path: `${out}/hold-${g}-${touch ? 'phone' : 'desk'}-0.jpg`, type: 'jpeg', quality: 86 }); const r = await (await p.$('.t-read-wiki')).boundingBox();
      if (touch) await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); else await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
      await p.waitForSelector('.wk-leaf h1, .wk-leaf .wk-onetop', { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(800);
      const h = await p.$eval('.wk-leaf h1', (e) => e.textContent).catch(() => null), to = p.url().replace(base, ''); await p.screenshot({ path: `${out}/hold-${g}-${touch ? 'phone' : 'desk'}-1.jpg`, type: 'jpeg', quality: 86 });
      await p.keyboard.press('Escape'); await p.waitForTimeout(900); console.log(g, touch ? 'phone' : 'desk', `button ${Math.round(r.width)}x${Math.round(r.height)}`, `leads to ${h}`, to, 'back:', p.url() === at && !(await p.$('.t-wiki')), before, await p.evaluate(() => document.querySelector('.t-play')?.innerText.length)); break; }
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  }
  if (!got) { console.log(g, touch ? 'phone' : 'desk', 'NO wiki', spots.length); await p.screenshot({ path: `${out}/hold-${g}-${touch ? 'phone' : 'desk'}-no.jpg`, type: 'jpeg', quality: 86 }); }
  await c.close();
}
await b.close();
