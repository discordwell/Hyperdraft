import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) {
  const { page, shot, close, problems } = await open({ size })
  const t = Date.now()
  await page.goto('http://127.0.0.1:8221/draft/depths'); await page.waitForSelector('.t-start'); await page.waitForSelector('.dp-door canvas'); console.log(size, 'sea after', Date.now() - t); await wait(900); await shot(`door-${size}`)
  if (size === 'phone') await page.screenshot({ path: 'shots/door-phone-full.png', fullPage: true })
  console.log(await problems()); await close()
}
