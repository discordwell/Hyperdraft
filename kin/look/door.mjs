import { open } from '~/tools/browse.mjs'
const [, , size, port] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 60 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`http://127.0.0.1:${port}/draft/kindling`, { waitUntil: 'commit' }); await page.waitForSelector('.t-start'); await wait(1500); await shot(`d-${size}-door`)
await page.locator('.t-main').last().click(); await page.waitForSelector('.t-play', { timeout: 60000 }); await wait(2500); await shot(`d-${size}-1`); for (const t of ['a','b','c','d']) { await wait(900); await shot(`d-${size}-1-${t}`) }
const next = page.locator('.t-intro .t-main, .t-intro button.t-main').first(); console.log(await next.count(), await page.evaluate(() => document.querySelector('.t-overlay')?.className ?? document.querySelector('[class*=intro]')?.className))
if (await next.count()) { await next.click(); await wait(1200); await shot(`d-${size}-2`); for (const t of ['a','b','c']) { await wait(1000); await shot(`d-${size}-2-${t}`) } await next.click().catch(() => {}); await wait(1500); await shot(`d-${size}-3`); console.log(await page.evaluate(() => ['.t-announce-card', '.t-announce-face', '.t-announce-face .kin-slip', '.t-announce-words'].map((q) => { const r = document.querySelector(q)?.getBoundingClientRect(); return r && [q, r.top, r.bottom, r.width] }))) }
console.log(await problems()); await close()
