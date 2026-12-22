const count = () => page.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 2500) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 2800)); return Math.round(n / 2.5 * 10) / 10 })
const out = {}
await page.goto('http://localhost:8272/draft/draft'); await wait(4000); out.door = [await count(), await count()]; await shot('door-' + size)
const id = await page.evaluate(async (s) => (await (await fetch('/api/draft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seed: s }) })).json()).id, 3)
await page.goto('http://localhost:8272/draft/draft/run/' + id); await wait(2500); const t0 = Date.now(); await page.locator('.dr-go').click(); await page.waitForSelector('.dr-pack [data-card], [data-card]'); out.open_ms = Date.now() - t0; await wait(3500); out.pack = [await count(), await count()]; await shot('pack-' + size)
const m = await page.evaluate(async () => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'draft', level: 'regular', seed: 3 }) })).json()).id)
await page.goto('http://localhost:8272/play/' + m); await wait(4000); await page.locator('.t-end').first().click().catch(() => {}); await wait(4000); out.match = [await count(), await count()]
const c = await page.evaluate(() => { const r = document.querySelector('.t-hand [data-thing]').getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 } })
await page.mouse.move(c.x, c.y); await page.mouse.down(); let on = true; const c2 = count(); (async () => { for (let i = 0; on; i++) { await page.mouse.move(innerWidthOf(size) * (.5 + .2 * Math.sin(i / 6)), 400 + 100 * Math.cos(i / 6)); await wait(16) } })().catch(() => {}); out.held = await c2; on = false; await wait(100); await shot('held-' + size); await page.keyboard.press('Escape'); await page.mouse.up()
function innerWidthOf(s) { return s === 'phone' ? 390 : 1728 }
return out
