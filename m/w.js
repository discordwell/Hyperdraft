await page.goto('http://127.0.0.1:8262/play/00a2c99a1f56490b'); await page.waitForSelector('.t-play',{timeout:60000}); await wait(6000);
await shot('w0-'+size);
const h = page.locator('.ty-hand .t-hand-card').first(); const b = await h.boundingBox(); await page.mouse.click(b.x+b.width/2,b.y+b.height/2); await wait(1500); await shot('w1-'+size);
const f = await page.evaluate(() => { const e=[...document.querySelectorAll('.ty-fig')].filter((e)=>/Squelcher/.test(e.getAttribute('aria-label')??'')).pop(); const r=e.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height*.6]});
await page.mouse.move(f[0],f[1]); await wait(1200); await shot('w2-'+size); await page.mouse.click(f[0],f[1]); await wait(3500); await shot('w3-'+size);
const words = await page.evaluate(() => [...document.querySelectorAll('.ty-buttons button, .mx-asked button, .mx-asked p')].map((b) => b.innerText)); return words;
