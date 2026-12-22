const tap = async (p, n) => { await page.touchscreen.tap(p.x, p.y); await wait(700); if (n) await shot(n) }
await page.keyboard.press('Escape'); await wait(400);
await tap(await box('t1')); const p = await box('t4');
const r = await page.evaluate((p) => document.elementsFromPoint(p.x, p.y).slice(0, 6).map((e) => `${e.className} ${e.dataset.thing ?? ''} ${e.dataset.place ?? ''} ${getComputedStyle(e).pointerEvents}`), p);
await tap(p, 'p2'); return JSON.stringify(p) + '\n' + r.join('\n') + '\n' + await page.evaluate(() => [...document.querySelectorAll('.t-note')].map((e) => e.textContent).join('|'))
