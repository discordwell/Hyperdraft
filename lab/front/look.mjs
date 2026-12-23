// look.mjs <base> <name>: the front page as a newcomer sees it, desk and phone, whole and first screen.
import { open } from '~/tools/browse.mjs'
const [, , base, name] = process.argv
for (const size of ['desk', 'phone']) {
  const { page, close } = await open({ size, delay: 0 })
  await page.goto(`${base}/`); await page.waitForTimeout(3500)
  await page.screenshot({ path: `${name}-${size}.png` })
  await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 200)) } scrollTo(0, 0) })
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${name}-${size}-whole.png`, fullPage: true })
  console.log(size, await page.evaluate(() => [document.documentElement.scrollHeight, document.title]))
  await close()
}
