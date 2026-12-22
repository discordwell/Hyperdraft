await page.reload(); await page.waitForSelector('.t-play'); await wait(3000);
g.way = async (n) => { await wait(300); const c = page.locator('.t-choice-one'); if (await c.count() > n) { await c.nth(n).click(); await wait(1800); return true } return false }
await g.pull('b3','f0'); const w1 = await g.way(1); await shot('w1'); await g.pull('f1','f0'); const w2 = await g.way(1); await shot('w2');
const a = await g.look('t2c'); await g.end(); await wait(1500); await shot('foe2'); return w1 + ' ' + w2 + '\n' + a + '\n=====\n' + await g.look('t3a')
