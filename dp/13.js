await g.start({ seed: 9005, deck: 'silent', foe_deck: 'wolfpack' }); await wait(1000);
const tap = async (p, n) => { await page.touchscreen.tap(p.x, p.y); await wait(700); if (n) await shot(n) }
await tap(await box('t1')); await tap(await box('f0')); const c = await page.locator('.t-choice-one').count();
if (c) { const b = await page.locator('.t-choice-one').nth(1).boundingBox(); await tap({ x: b.x + b.width / 2, y: b.y + b.height / 2 }, 'p1') } else await shot('p1')
await page.keyboard.press('Escape'); await wait(500); await tap(await box('t1')); await tap(await box('t4'), 'p2'); await page.keyboard.press('Escape'); await wait(400); await g.pull('t1','t5',{name:'p3'}); await shot('p4'); return String(c)
