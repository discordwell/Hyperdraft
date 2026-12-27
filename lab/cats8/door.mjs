import { open, SIZES } from '~/tools/browse.mjs'
const size = process.argv[2]
const { page, problems, close } = await open({ size, delay: 0 })
await page.goto('http://127.0.0.1:9685/draft/cats'); await page.waitForTimeout(6000)
await page.screenshot({ path: `~/lab/cats8/shots/door-${size}.png` })
console.log(await page.evaluate(() => [...document.querySelectorAll('button,a')].map((b) => b.innerText.slice(0, 40)).join(' | ')))
console.log((await problems()).join('\n')); await close()
