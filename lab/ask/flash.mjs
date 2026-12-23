// node flash.mjs <port> <desk|phone> <id letter>: open the match, take the graveyard's card, press things in turn, a picture after each
import { open } from '~/tools/browse.mjs'
const [, , port, size, letter, ...names] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 30 })
await page.goto(`http://127.0.0.1:${port}/draft`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
await page.goto(`http://127.0.0.1:${port}/play/${letter.repeat(16)}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await new Promise((r) => setTimeout(r, 2500))
await shot(`flash-${size}-0`)
let n = 1
for (const name of names) {
  const box = await page.evaluate((name) => {
    const all = [...document.querySelectorAll('[data-thing],[aria-label],button')].filter((e) => (e.getAttribute('aria-label') ?? e.textContent ?? '').startsWith(name)).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width > 8 && r.bottom > 0 && r.top < innerHeight)
    return all.map(([e, r]) => ({ x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 40), w: r.width, h: r.height, tag: e.tagName, cls: String(e.className).slice(0, 60) }))
  }, name)
  console.log(name, JSON.stringify(box.slice(0, 4)))
  if (!box.length) break
  size === 'phone' ? await page.touchscreen.tap(box[0].x, box[0].y) : await page.mouse.click(box[0].x, box[0].y)
  await new Promise((r) => setTimeout(r, 1200)); await shot(`flash-${size}-${n++}`)
}
console.log(JSON.stringify(await problems())); await close()
