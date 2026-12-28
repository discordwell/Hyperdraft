// doors.mjs BASE OUT GAME:WxH...: a picture of each game's first page
import { createRequire } from 'node:module'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const [base, out, ...all] = process.argv.slice(2)
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
for (const one of all) {
  const [game, size] = one.split(':'), [width, height] = size.split('x').map(Number), touch = width < 900
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 })
  await page.goto(`${base}/draft/${game}`)
  await page.waitForSelector('.t-seat-deck', { timeout: 15000 }).catch(() => null)
  await page.waitForTimeout(2500)
  await page.screenshot({ path: `${out}/door-${game}-${size}.jpg`, type: 'jpeg', quality: 85 })
  await page.close()
}
await browser.close()
