await page.goto('http://127.0.0.1:8262/play/ID'); await page.waitForSelector('.t-play',{timeout:60000}); await wait(5000); await shot('k0-'+size);
const out=[await page.evaluate(()=>document.querySelector('.ty-buttons').innerText)];
if(size==='phone'){ await page.locator('[aria-label="Where you stop"]').click(); await wait(800); await shot('k1-'+size); await page.locator('.ty-turn .mg-flag').nth(3).click(); await wait(1500); await shot('k2-'+size); await page.locator('[aria-label="Where you stop"]').click(); await wait(500);}
await page.locator('.ty-never').click(); await wait(2500); await shot('k3-'+size);
const p=await (await fetch('http://127.0.0.1:8261/api/table/ID?since=999999')).json(); out.push(p.turn, p.moves.length, await page.evaluate(()=>document.querySelector('.ty-buttons')?.innerText+'|'+document.querySelector('.t-play')?.innerText.slice(0,60))); return out
