const id = '767b7cba0e5a4a3b'; await page.goto('http://localhost:8272/play/' + id); await page.waitForSelector('.t-play'); await wait(2500)
const spot = (n) => page.evaluate((n) => { const e = [...document.querySelectorAll('.t-hand [data-thing]')][n]; if (!e) return null; const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y); return { id: e.dataset.thing, x, y, on: t?.closest('[data-thing]')?.dataset.thing ?? t?.className } }, n)
const last = () => page.evaluate(async (i) => (await (await fetch(`/api/table/${i}?since=99999`)).json()).last, id)
const tap = async (p) => size === 'phone' ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y)
const out = [], l0 = await last()
for (const n of [0, 3, 6]) { const p = await spot(n); await tap(p); await wait(90); const q = await spot(n); await tap(q); await wait(500); out.push([p, q, await last() - l0]); if (await last() !== l0) { await shot('p1-' + size); await page.locator('.t-undo').click(); await wait(1200) } await page.keyboard.press('Escape') }
return out
