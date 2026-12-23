import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'desk' }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto('http://127.0.0.1:8391/draft/hearthstone'); await page.waitForSelector('.t-start'); await wait(1500)
await page.locator('.t-start').first().click(); await page.waitForURL(/play/); 
for (let i = 0; i < 12; i++) { console.log(i * 150, await page.evaluate(() => JSON.stringify({ down: document.querySelectorAll('.hs-down').length, dealt: document.querySelectorAll('.hs-dealt').length, held: document.querySelectorAll('.hs-hand .hs-held').length, arriving: !!document.querySelector('.hs[data-arriving]'), anim: document.querySelector('.hs-held') && getComputedStyle(document.querySelector('.hs-held')).animationName }))); await wait(150) }
const id = page.url().split('/').pop(); console.log(JSON.stringify((await page.evaluate(async (i) => await (await fetch(`/api/table/${i}?since=-1`)).json(), id)).steps.map((s) => [s.n, s.kind, s.by, s.board.phase, s.board.you.hand.length]))); await close()
