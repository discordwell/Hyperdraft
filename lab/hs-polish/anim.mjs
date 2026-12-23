import { open } from '~/tools/browse.mjs'
import { listenIn } from '~/tools/film.mjs'
const { page, close } = await open({ size: process.argv[2] || 'desk', delay: 0, reduced: process.argv[3] === 'still' })
if (process.argv[3] === 'still') await page.emulateMedia({ reducedMotion: 'reduce' })
await listenIn(page)
await page.addInitScript(() => { window.__a = []; document.addEventListener('animationstart', (e) => /hs-low/.test(e.animationName) && window.__a.push([Math.round(performance.now()), e.animationName, e.target.className]), true) })
await page.goto('http://127.0.0.1:8391/draft/hearthstone'); await page.waitForSelector('.t-start'); await page.waitForTimeout(3000)
await page.locator('.t-start').first().click(); await page.waitForTimeout(5000)
for (let i = 0; i < 2; i++) { const b = page.locator('.t-intro .t-button'); if (await b.count()) { await b.last().click(); await page.waitForTimeout(2000) } }
console.log(JSON.stringify(await page.evaluate(() => ({ heard: window.__film.log.map((l) => [Math.round(l.ms - performance.timeOrigin), l.name]), a: window.__a, now: performance.now(), css: getComputedStyle(document.querySelector('.hs-dealt') ?? document.body).animation }))))
await close()
