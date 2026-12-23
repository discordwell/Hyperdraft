import { open } from '~/tools/browse.mjs'
const [, , base, out, size, ...games] = process.argv
const { page, close } = await open({ size })
for (const g of games) {
  await page.goto(`${base}/draft/${g}/wiki`); await page.waitForSelector('h1'); await page.waitForTimeout(700)
  for (const part of ['Words', 'Cards', 'Decks']) {
    const l = page.getByRole('link', { name: part, exact: true }).or(page.getByRole('button', { name: part, exact: true })).first()
    await l.click({ timeout: 4000 }).catch((e) => console.log(g, part, 'no way in', String(e).slice(0, 80))); await page.waitForTimeout(900)
    await page.screenshot({ path: `${out}/${g}-${size}-${part}.png` })
    console.log(g, part, page.url().replace(base, ''), await page.evaluate(() => [...document.querySelectorAll('img')].filter((i) => i.complete && !i.naturalWidth && i.getBoundingClientRect().top < innerHeight).length), 'broken pictures')
  }
}
await close()
