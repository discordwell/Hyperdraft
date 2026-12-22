import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) {
  const { page, close, problems } = await open({ size })
  await page.goto('http://127.0.0.1:8221/draft/depths/wiki'); await page.waitForSelector('.wiki-card'); await wait(1500)
  await page.screenshot({ path: `shots/wiki-${size}.jpg`, type: 'jpeg', quality: 85 })
  for (const [i, a] of [['1', 'manual-guarding'], ['2', 'wiki-glossary'], ['3', 'wiki-cards'], ['4', 'wiki-decks']]) { await page.evaluate((x) => document.getElementById(x).scrollIntoView(), a); await wait(1500); await page.screenshot({ path: `shots/wiki-${size}-${i}.jpg`, type: 'jpeg', quality: 85 }) }
  console.log(size, await problems(), await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).length)); await close()
}
