// node wiki.mjs <front port> <outdir>: the chapter "The signs", a card with its signs and a deck, at a desk and on a phone
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [, , port, out] = process.argv; mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ args: ['--disable-gpu'] })
for (const [name, W, H, dpr] of [['desk', 1728, 2400, 1], ['phone', 390, 3200, 1.5]]) {
  const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr, hasTouch: W < 700, isMobile: W < 700, reducedMotion: 'reduce' })).newPage()
  page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 300)))
  await page.goto(`http://127.0.0.1:${port}/draft/minecraft/wiki#manual-signs`); await page.waitForSelector('#manual-signs .mc-told', { timeout: 60000 }); await page.waitForTimeout(1500)
  await page.locator('#manual-signs').screenshot({ path: `${out}/${name}-signs.png` })
  await page.locator('[id^=cards-folk]').screenshot({ path: `${out}/${name}-folk.png` })
  await page.locator('.wiki-deck').first().screenshot({ path: `${out}/${name}-deck.png` })
  console.log(name, 'sideways', await page.evaluate(() => { const e = document.querySelector('.wiki-page'); return e.scrollWidth - e.clientWidth }))
}
await browser.close()
