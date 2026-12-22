import { open } from '~/tools/browse.mjs'
const [,, what='first', size='desk'] = process.argv
const B='http://127.0.0.1:8101'
const { page, shot, problems, close } = await open({ size, delay: 60, dir: '/tmp/frame/shots' })
const P = (n) => `${size}-${what}-${n}`
await page.goto(B+'/draft/hearthstone'); await page.waitForSelector('.t-start'); await page.waitForTimeout(400); await shot(P('door'))
console.log(await problems())
await page.click('.t-start'); await page.waitForSelector('.t-play'); await page.waitForTimeout(700); await shot(P('intro'))
await page.click('.t-intro .t-main'); await page.click('.t-intro .t-main'); await page.waitForTimeout(500)
for (let i=0;i<40 && !(await page.locator('.t-end:not([disabled])').filter({hasText:'End turn'}).count());i++) await page.waitForTimeout(300)
await page.waitForTimeout(300); await shot(P('turn')); console.log(await problems())
await close()
