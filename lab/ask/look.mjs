// node look.mjs <port> <desk|phone> <id letter:name[:press]>...
import { open } from '~/tools/browse.mjs'
const [, , port, size, ...them] = process.argv
await Promise.all(them.map(async (t) => {
  const [letter, name, press] = t.split(':')
  const { page, shot, problems, close } = await open({ size, delay: 30 })
  await page.goto(`http://127.0.0.1:${port}/`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['mtg'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
  await page.goto(`http://127.0.0.1:${port}/play/${letter.repeat(16)}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await new Promise((r) => setTimeout(r, 2500))
  await shot(`${name}-${size}`)
  if (press) { const b = page.locator(press).first(); size === 'phone' ? await b.tap() : await b.click(); await new Promise((r) => setTimeout(r, 1500)); await shot(`${name}-${size}-after`) }
  console.log(name, JSON.stringify(await problems())); await close()
}))
