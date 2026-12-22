// node tap.mjs <port> <desk|phone> <letter:name:x:y>...   opens the match and presses one spot
import { open } from '~/tools/browse.mjs'
const [, , port, size, ...them] = process.argv
await Promise.all(them.map(async (t) => {
  const [letter, name, x, y] = t.split(':')
  const { page, shot, close } = await open({ size, delay: 30 })
  await page.goto(`http://127.0.0.1:${port}/`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['mtg'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
  await page.goto(`http://127.0.0.1:${port}/play/${letter.repeat(16)}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await new Promise((r) => setTimeout(r, 2000))
  size === 'phone' ? await page.touchscreen.tap(+x, +y) : await page.mouse.click(+x, +y)
  await new Promise((r) => setTimeout(r, 1500)); await shot(`${name}-${size}-open`); await close()
}))
