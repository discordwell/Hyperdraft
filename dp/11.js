await page.reload(); await page.waitForSelector('.t-play'); await wait(3500);
const tap = async (p, n) => { await page.touchscreen.tap(p.x, p.y); await wait(700); if (n) await shot(n) }
await tap(await box('f1')); await tap(await box('f0'), 'p1');
const w = async () => { const b = await page.locator('.t-choice-one').nth(1).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
const o1 = await w(); await tap(o1, 'p2'); await wait(300); await tap(o1, 'p3'); await wait(1200); const a = await g.look('p4'); await g.end(); await wait(1500); return a.split('last:')[1].split('\n').slice(-2).join('\n') + '\n' + await g.look('p5')
