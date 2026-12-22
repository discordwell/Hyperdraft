import { open } from '~/tools/browse.mjs'
for (const size of (process.argv[2] ?? 'desk,phone').split(',')) {
  const { page, shot, problems, close } = await open({ size, delay: 30 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
  await page.goto('http://127.0.0.1:8251/draft/yugioh/wiki'); await wait(2500); await shot(`${size}-wiki1`)
  for (const [i, a] of [[2, 'manual-guess'], [3, 'glossary-guess'], [4, 'cards-traps'], [5, 'deck-warriors']]) { await page.evaluate((id) => document.getElementById(id)?.scrollIntoView(), a); await wait(900); await shot(`${size}-wiki${i}`) }
  console.log(await problems(), await page.evaluate(() => document.documentElement.scrollWidth)); await close()
}
