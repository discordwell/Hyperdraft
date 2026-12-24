import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, out, g] = process.argv, base = `http://127.0.0.1:9791`, b = await chromium.launch({ args: ['--disable-gpu'] });
const list = (await (await fetch(`${base}/api/table/games`)).json()).games, { first } = list.find((x) => x.id === g);
for (const touch of [false, true]) {
  const { id } = await (await fetch(`${base}/api/table`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: g, deck: first.you, foe_deck: first.foe, level: 'regular', seed: 7 }) })).json();
  const c = await b.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: touch, isMobile: touch }), p = await c.newPage();
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('[data-opens=wiki]'); await p.waitForTimeout(5000); await p.keyboard.press('Escape'); await p.waitForTimeout(1500);
  if (g === 'pokemon') { for (const s of ['Go first', 'Go second']) { const x = await p.$(`button:has-text("${s}")`); if (x) { await x.click(); break; } } await p.waitForTimeout(6000); }
  const things = await p.$$eval('[data-thing]', (x) => x.map((e) => { const r = e.getBoundingClientRect(); return [e.className, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }).filter((r) => r[3] > 20)); console.log(JSON.stringify(things.slice(0, 14)));
  const t = things.find((x) => x[0].includes('t-hand-card')) ?? things.at(-1), x = t[1] + t[3] / 2, y = Math.min(t[2] + t[4] / 2, touch ? 830 : 920);
  if (touch) { const d = await c.newCDPSession(p); await d.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await p.waitForTimeout(1000); await d.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  else { await p.mouse.move(x, y, { steps: 6 }); await p.waitForTimeout(400); await p.mouse.click(x, y, { button: 'right' }); }
  await p.waitForTimeout(1200); console.log(touch, await p.$eval('.t-read', (e) => e.outerHTML.slice(0, 900)).catch(() => 'no .t-read')); await p.screenshot({ path: `${out}/pin-${g}-${touch ? 'phone' : 'desk'}.jpg`, type: 'jpeg', quality: 86 }); await c.close();
}
await b.close();
