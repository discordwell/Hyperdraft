const id = '209bc96993b74b6a'
await page.goto('http://localhost:8272/play/' + id); await page.waitForSelector('.t-play'); await wait(4000)
const mid = (sel, i) => page.evaluate(([s, i]) => { const r = document.querySelectorAll(s)[i].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, [sel, i])
const names = () => page.evaluate(() => [...document.querySelectorAll('.mx-lane')].map((l) => [...l.querySelectorAll('.mx-unit')].map((u) => u.getAttribute('aria-label')?.slice(0, 18)).join(' x ')))
const before = await names()
// drag the blocker from its lane to the 11th attacker, then tap it and tap the 2nd
const b = await page.evaluate(() => { const u = [...document.querySelectorAll('.mx-lane')].find((l) => l.querySelectorAll('.mx-unit').length > 1).querySelectorAll('.mx-unit')[1]; const r = u.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
const t = await page.evaluate(() => { const u = document.querySelectorAll('.mx-lane')[10].querySelector('.mx-unit'); const r = u.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
await page.mouse.move(b.x, b.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(b.x + (t.x - b.x) * i / 8, b.y + (t.y - b.y) * i / 8); await wait(20) }
await wait(700); await shot('crowd2-aim-' + size); await page.mouse.up(); await wait(1500)
const after = await names()
await shot('crowd2-' + size)
return { before, after }
