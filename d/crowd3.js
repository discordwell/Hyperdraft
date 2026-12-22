const id = '5dfbeeb023834a71'
await page.goto('http://localhost:8272/play/' + id); await page.waitForSelector('.t-play'); await wait(4000)
await shot('crowd3-' + size)
return await page.evaluate(() => [...document.querySelectorAll('.mx-lanes .mx-unit, .mx-row .mx-unit')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(' ') }))
