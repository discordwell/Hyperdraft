page.setDefaultTimeout(40000)
const phone = (await page.evaluate(() => innerWidth)) < 500, k = phone ? 'p' : 'd'
ctx.id = '7382ecc12ae04603'; await page.goto(`${base}/play/${ctx.id}`); await page.waitForSelector('.t-over'); await wait(4000); await shot('end' + k)
const s = await steps(); return JSON.stringify(s.filter((x) => x.kind === 'back').map((x) => [x.n, x.by])) + JSON.stringify(s.flatMap((x) => x.beats).find((b) => b.what === 'over')).slice(0, 900) + JSON.stringify(await problems())
