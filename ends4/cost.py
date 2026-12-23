p='/tmp/ends4/see-patched.mjs';s=open(p).read()
s=s.replace("await page.screenshot({ path: 'end.png' })","""const count = () => page.evaluate(() => new Promise((done) => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 4000 ? requestAnimationFrame(f) : done((n / 4).toFixed(1)) }; requestAnimationFrame(f) }))
const rates = []; for (let i = 0; i < 3; i++) { await page.evaluate(() => document.getElementById('no')?.remove()); rates.push('all ' + await count()); await page.addStyleTag({ content: '.fi-last-words i { animation: none !important }' }).then((t) => t.evaluate((e) => { e.id = 'no' })); rates.push('letters still ' + await count()); await page.evaluate(() => { document.getElementById('no').textContent += '.fi-last-words, .fi-last-rain { display: none !important }' }); rates.push('no letters ' + await count()) }
tell('PICTURES A SECOND: ' + rates.join(', ')); await page.evaluate(() => document.getElementById('no')?.remove())
await page.screenshot({ path: 'end.png' })""",1)
open('/tmp/ends4/see-cost.mjs','w').write(s)
