page.setDefaultTimeout(40000)
ctx.id = '628e37c042c34fe6'
await page.goto(`${base}/draft`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])))
await page.goto(`${base}/play/${ctx.id}`); await page.waitForSelector('.t-play'); await wait(2500); await shot('p1')
return (await problems()).join('\n')
