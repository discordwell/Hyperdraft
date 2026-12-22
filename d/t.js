await page.addInitScript(() => { window.__slow = 1 })
await page.goto('http://localhost:8272/play/14cbc8fb85bb4435'); await page.waitForSelector('.t-play'); await wait(3500)
await page.locator('.t-controls button').last().click()
const out = [], t0 = Date.now()
while (Date.now() - t0 < 12000) { out.push([Date.now() - t0, ...(await page.evaluate(() => [document.querySelector('.t-strip')?.innerText.replace(/\n/g, ' '), document.querySelectorAll('.mx-blow').length]))].join('|')); await wait(150) }
return out
