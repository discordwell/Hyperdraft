await page.goto('http://localhost:8272/play/48d573f875724894'); await page.waitForSelector('.t-play'); await wait(2500)
const at = (id) => page.evaluate((i) => { const e = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => x.dataset.thing === i); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, id)
const pl = (n) => page.evaluate((n) => { const e = document.querySelector(`.t-board [data-place="${n}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null }, n)
const p = await at('c74'); await page.mouse.click(p.x, p.y); await wait(500); await shot('b1-' + size)
const u = await pl('use:0'); if (u) { await page.mouse.click(u.x, u.y); await wait(500) } await shot('b2-' + size)
const f = await at('c36'); await page.mouse.move(f.x, f.y); await wait(600); await shot('b3-' + size)
return u
