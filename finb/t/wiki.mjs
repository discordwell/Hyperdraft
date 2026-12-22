import { open } from '~/tools/browse.mjs'
for (const size of ['desk', 'phone']) {
  const { page, shot, problems, close } = await open({ size, delay: 20 })
  await page.goto('http://127.0.0.1:8301/draft/finance/wiki'); await page.waitForTimeout(2500)
  for (const [i, h] of ['The Rate and the bill', 'Words', 'Bear Raid', 'Decks'].entries()) {
    await page.evaluate((h) => [...document.querySelectorAll('h2,h3,h1')].find(e => e.textContent.trim() === h)?.scrollIntoView(), h); await page.waitForTimeout(1500); await shot(`wiki-${size}-${i}`) }
  console.log(await problems()); await close()
}
