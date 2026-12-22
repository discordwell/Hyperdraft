await page.reload(); await page.waitForSelector('.t-play'); await wait(3500);
await g.pull('b7','shot',{name:'g1'}); await wait(700); await shot('g2'); let s = await g.look('t4a'); return s
