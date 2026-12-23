// a second match, whose first hand is chosen: is it laid out, and does it go into the hand without being let down again
import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'desk' }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto('http://127.0.0.1:8391/draft/hearthstone'); await page.waitForSelector('.t-start')
await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone']))); await page.reload(); await page.waitForSelector('.t-start'); await wait(1200)
await page.locator('.t-start').first().click(); await page.waitForURL(/play/); await wait(2500)
const see = () => page.evaluate(() => JSON.stringify({ lesson: !!document.querySelector('.t-lesson'), opening: document.querySelectorAll('.hs-opening .hs-dealt').length, held: document.querySelectorAll('.hs-hand .hs-held').length, down: document.querySelectorAll('.hs-hand .hs-down').length, end: document.querySelector('.t-end')?.textContent }))
console.log(await see()); await page.locator('.t-end').first().click(); for (const ms of [150, 400, 900, 1500]) { await wait(ms); console.log(ms, await see()) } await close()
