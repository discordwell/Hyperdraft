const m = await page.evaluate(async () => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'draft', seed: 9 }) })).json()).id)
await page.goto('http://localhost:8272/play/' + m); await page.waitForSelector('.t-play'); await wait(2000)
await page.locator('.mx-answers .t-main').first().tap(); await wait(400); if (await page.locator('.mx-answers .t-main').count()) await page.locator('.mx-answers .t-main').first().tap(); await wait(1500)
await shot('t1a')
const land = page.locator('[data-thing]').filter({ has: page.locator('.mx-landcard') }).last(); await land.tap({position:{x:20,y:40}}); await wait(500); await shot('t1b')
const n = await page.locator('.mx-land').count()
await page.touchscreen.tap(195, 460); await wait(900); await shot('t1c')
return { m, n, then: await page.locator('.mx-land').count() }
