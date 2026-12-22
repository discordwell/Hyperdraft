// Reads Magic's introduction in a fresh browser and watches whether the page still answers two minutes later.
import { open } from '~/tools/browse.mjs'
const { page, shot, close } = await open({ size: process.argv[3] ?? 'desk', delay: 30 })
await page.goto(`http://127.0.0.1:${process.argv[2]}/draft/mtg`); await page.waitForSelector('.t-start, .t-door-ready'); await page.locator('.t-start, .t-door-ready .t-button').first().click().catch(() => {})
await page.waitForTimeout(3000); await shot('intro-open')
for (let i = 0; i < 4; i++) { const b = page.locator('.t-intro button, .t-sheet button').last(); if (await b.count()) await b.click().catch(() => {}); await page.waitForTimeout(700) }
const t = Date.now(); let worst = 0
while (Date.now() - t < 125000) { const a = Date.now(); const heap = await Promise.race([page.evaluate(() => Math.round(performance.memory.usedJSHeapSize / 1e6)), new Promise((r) => setTimeout(() => r('no answer'), 15000))]).catch((e) => 'dead: ' + e.message.slice(0, 60)); worst = Math.max(worst, Date.now() - a); if (typeof heap === 'string') { console.log(heap, Date.now() - t); break } await page.waitForTimeout(5000); if ((Date.now() - t) % 30000 < 5200) console.log(Math.round((Date.now() - t) / 1000) + ' s', heap + ' MB') }
console.log('slowest answer', worst, 'ms'); await shot('intro-after'); await close()
