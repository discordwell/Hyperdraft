page.setDefaultTimeout(40000)
ctx.id = '628e37c042c34fe6'
await page.goto(`${base}/play/${ctx.id}`); await page.waitForSelector('.t-play'); await wait(2500); await shot('c1')
const b = await page.locator('.scp-answers button').first().boundingBox()
await page.mouse.move(b.x + 40, b.y + 20); await wait(700); await shot('c2')
return await st()
