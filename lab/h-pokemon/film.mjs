// film.mjs PATH SIZE X,Y SECONDS OUT [WORD]: opens a page of my server, presses there, and takes a picture as often as it can; with WORD only while the page says it.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const [path, size, at, seconds, out, word] = process.argv.slice(2)
const [, w, h, f] = /^(\d+)x(\d+)(f?)$/.exec(size), [x, y] = at.split(',').map(Number)
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
const context = await browser.newContext({ viewport: { width: +w, height: +h }, ...(f ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}) })
const page = await context.newPage()
await page.goto(`http://127.0.0.1:8420${path}`)
await page.waitForTimeout(6000)
await page.screenshot({ path: `${out}/000.jpg`, type: 'jpeg', quality: 80 })
if (f) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y)
const from = Date.now()
let n = 0
while (Date.now() - from < seconds * 1000 && n < 80) {
  const says = await page.evaluate(() => document.body.innerText)
  if (word && !says.includes(word)) { await page.waitForTimeout(60); continue }
  await page.screenshot({ path: `${out}/${String(++n).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 70 })
}
console.log(n, 'pictures')
await browser.close()
