import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) {
  const { page, shot, problems, close } = await open({ size, delay: 20 })
  await page.goto('http://127.0.0.1:8312/draft/minecraft/wiki'); await page.waitForSelector('.wiki-rule', { timeout: 60000 }); await wait(2500)
  await shot(`wiki-${size}-top`)
  for (const [n, a] of [['strikes', 'manual-strikes'], ['words', 'wiki-glossary'], ['cards', 'wiki-cards'], ['mon', 'cards-monsters'], ['decks', 'wiki-decks']]) {
    await page.evaluate((id) => document.getElementById(id)?.scrollIntoView(), a); await wait(1500); await shot(`wiki-${size}-${n}`)
  }
  console.log(size, await problems(), await page.evaluate(() => document.documentElement.scrollHeight))
  await close()
}
