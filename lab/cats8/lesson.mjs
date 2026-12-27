import { open } from '~/tools/browse.mjs'
const size = process.argv[2]
const { page, problems, close } = await open({ size, delay: 0 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto('http://127.0.0.1:9685/draft/cats'); await page.waitForSelector('.t-start'); await wait(2500)
await page.getByText('First lesson').click(); await wait(4000)
for (let i = 0; i < 4; i++) { await page.screenshot({ path: `~/lab/cats8/shots/les-${size}-${i}.png` }); const b = page.locator('.t-intro button, .t-page button').last(); if (await b.count()) { await b.click(); await wait(2500) } else break }
console.log((await problems()).join('\n')); await close()
