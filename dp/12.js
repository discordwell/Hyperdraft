await page.reload(); await page.waitForSelector('.t-play'); await wait(3500);
const tap = async (p, n) => { await page.touchscreen.tap(p.x, p.y); await wait(700); if (n) await shot(n) }
await tap(await box('f1')); await tap(await box('f0'));
const c = await page.locator('.t-choice-one').count(); if (!c) { await shot('p1'); return 'no choice' }
const b = await page.locator('.t-choice-one').nth(1).boundingBox(); await tap({ x: b.x + b.width / 2, y: b.y + b.height / 2 }, 'p1'); await page.keyboard.press('Escape'); await wait(500);
await tap(await box('f0'), 'p2'); await tap(await box('a7'), 'p3'); await tap(await box('a9'), 'p4'); return ''
