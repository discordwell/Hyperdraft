await page.reload(); await page.waitForSelector('.t-play'); await wait(3500);
const tap = async (p, n) => { await page.touchscreen.tap(p.x, p.y); await wait(700); if (n) await shot(n) }
const left = async (id) => { const b = await page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === t); const r = e.getBoundingClientRect(); return { x: r.left + 14, y: r.top + r.height * 0.6 } }, id); return b }
await tap(await left('b4'), 'p1'); await tap(await box('f0'), 'p2'); await tap(await box('f0'), 'p3'); await wait(1200);
await tap(await left('b2'), 'p4'); const d = await place('depth_3'); await tap(d, 'p5'); await tap(d, 'p6'); await wait(900);
await tap(await box('f1'), 'p7'); await tap(await box('f0'), 'p8'); 
const n = await page.locator('.t-choice-one').count(); if (n) { const b = await page.locator('.t-choice-one').nth(1).boundingBox(); await tap({ x: b.x + b.width / 2, y: b.y + b.height / 2 }, 'p9'); await wait(1200) }
return n + '\n' + await g.look('p10')
