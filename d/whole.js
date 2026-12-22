await page.goto('http://localhost:8272/draft/draft/run/RUNID'); await page.waitForSelector('[data-wrap]'); await wait(1500)
const slow = []
for (let i = 0; i < 40; i++) {
  if (await page.locator('.dr-build').count()) break
  if (await page.locator('[data-wrap]').count()) { await page.keyboard.press('Enter'); await page.waitForSelector('[data-pack-card]'); await wait(700) }
  const said = await page.locator('.dr-go').innerText()
  if (!/last/.test(said)) { for (let k = 0; k < 2; k++) { await page.locator('[data-pack-card]').first().click(); await wait(90) } }
  const before = await page.locator('.t-strip-turn').innerText()
  const s = Date.now(); await page.locator('.dr-go').click(); if (i === 2) { await wait(200); await shot('w-pass'); await wait(330); await shot('w-come') }
  await page.waitForFunction((b) => document.querySelector('.t-strip-turn').textContent !== b, before, { timeout: 15000 }); slow.push(Date.now() - s); await wait(150)
}
await wait(1500); await shot('w-build')
// take one out, put one in, a land more
await page.locator('.dr-deck [data-card]').last().click(); await wait(400); const short = await page.locator('.dr-go').innerText(); const n1 = await page.locator('.dr-deck h2').innerText()
await page.locator('.dr-rest [data-card]').first().click({position:{x:60,y:16}}); await wait(900); await shot('w-build2')
await page.locator('.dr-go').click(); await page.waitForSelector('.t-play', { timeout: 20000 }); await wait(2500); await shot('w-match')
return { short, n1, slow, url: page.url() }
