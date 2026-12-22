// touches every cat of every deck once: is its label whole, does its card come up and fit? far node fit.mjs desk 8201
import { open } from '~/tools/browse.mjs';
const [, , size, port] = process.argv, base = `http://127.0.0.1:${port}`;
const { page, shot, problems, close } = await open({ size, delay: 5 });
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); } catch {} });
const decks = ['Couch Empire', 'Naptime Tyrants', 'Snack Rush', 'Shadow Cats', "Greg's Diary", 'Naptime Denial'], seen = new Set(); let bad = 0, shots = 0, times = [];
for (const deck of decks) for (let seed = 1; seed < Number(process.argv[4] ?? 9); seed++) {
  const m = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: 'cats', deck, level: 'regular', seed: seed * 17 }) })).json();
  const b = m.steps.at(-1).board, fresh = b.you.hand.filter((h) => !seen.has(b.cards[h].key)); if (!fresh.length) continue;
  await page.goto(`${base}/play/${m.id}`); await page.waitForSelector('.cats-label'); await page.waitForTimeout(700);
  for (const h of fresh) {
    const key = b.cards[h].key, sel = `[data-thing="${h}"]`; if (!(await page.locator(sel).count())) continue;
    seen.add(key);
    const cut = await page.evaluate((s) => { const l = document.querySelector(s + ' .cats-label'), r = l.getBoundingClientRect(); return [...l.children].some((c) => c.scrollWidth > l.clientWidth + 1) || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1; }, sel);
    if (cut) { bad++; console.log(size, 'label cut:', key); if (shots++ < 3) await shot(`fit-${size}-${key}`); }
    const p = await page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel), t0 = Date.now();
    if (size === 'desk') { await page.mouse.move(3, 300); await page.waitForTimeout(120); await page.mouse.move(p.x, p.y, { steps: 3 }); }
    else { const c = await page.context().newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }); globalThis.up = () => c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    const big = await page.waitForSelector('.t-inspect, .cats-ribbon', { timeout: 4000 }).catch(() => null);
    if (!big) { bad++; console.log(size, 'nothing said for', key); if (shots++ < 3) await shot(`fit-${size}-${key}`); }
    else { times.push(Date.now() - t0); const r = await big.boundingBox(); if (r && (r.x < -1 || r.y < -1 || r.x + r.width > page.viewportSize().width + 1 || r.y + r.height > page.viewportSize().height + 1)) { bad++; console.log(size, 'card sticks out', key, r); } }
    if (globalThis.up) { await globalThis.up(); await page.waitForTimeout(150); if (await page.locator('.t-inspect').count()) { await page.touchscreen.tap(195, 60); await page.waitForTimeout(150); } if (await page.locator('.t-inspect').count()) console.log('will not close', key); }
  }
}
console.log(size, seen.size, 'cats touched,', bad, 'wrong; the card comes after ms', times.sort((a, b) => a - b)[times.length >> 1]); console.log((await problems()).join('\n')); await close();
