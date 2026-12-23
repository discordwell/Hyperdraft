import { open } from '~/tools/browse.mjs'
const [, , base, out] = process.argv
for (const size of ['desk', 'phone']) {
  const { page, close } = await open({ size })
  await page.goto(base); await page.waitForSelector('.shelf-small .shelf-box', { timeout: 30000 }); await page.waitForTimeout(1500)
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)) } scrollTo(0, 0) }); await page.waitForTimeout(800)
  await page.screenshot({ path: `${out}-${size}.png`, fullPage: true }); console.log(size, await page.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollHeight, document.querySelector('.shelf-cards').getBoundingClientRect().top]))
  await close()
}
