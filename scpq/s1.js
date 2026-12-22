page.setDefaultTimeout(40000)
const phone = (await page.evaluate(() => innerWidth)) < 500
for (const [i, id] of ['46052329fc604b28', '52a5b49b60784054'].entries()) { ctx.id = id; await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(2500); await shot(`sus${phone ? 'p' : 'd'}${i}`) }
return JSON.stringify(await problems())
