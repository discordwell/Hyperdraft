page.setDefaultTimeout(40000)
ctx.id = '7d26e73a957e4edd'
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
await page.goto(`${base}/play/${ctx.id}`); await page.waitForSelector('.t-play'); await wait(3000); await shot('p2')
const b = await page.locator('.scp-table button').nth(1).boundingBox()
await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await wait(700); await shot('p3')
await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2 - 14); await wait(1600); await shot('p4')
return (await problems()).join('\n') + '\n' + (await st()).split('\n').slice(0, 4).join('\n')
