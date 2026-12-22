process.env.STAY = '1'
const { page, close, problems } = await import('/tmp/finb/t/see.mjs')
const name = process.argv[2]
await page.waitForTimeout(1500); await page.screenshot({ path: `shots/${name}-over.png` })
console.log(await page.locator('.t-over').innerText().catch(() => 'no end'))
const back = page.getByText('Look back'); if (await back.count()) await back.first().click()
await page.waitForTimeout(500)
if (!(await page.locator('.t-log, [aria-label*="appened"]').count())) await page.locator('header button, .t-strip button').first().click().catch(() => {})
await page.waitForTimeout(700); await page.screenshot({ path: `shots/${name}-log.png` }); console.log(await problems()); await close()
