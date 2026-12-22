// lift.mjs <port> <id>: taps and presses the first and last card of the hand on a phone; are the buttons free?
import { open } from './browse.mjs'
const [, , port, id] = process.argv
const { page, shot, close } = await open({ size: 'phone', delay: 0 })
await page.goto(`http://127.0.0.1:${port}/draft`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])) })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play .clk', { timeout: 20000 }); await page.waitForTimeout(2500)
const free = () => page.evaluate(() => [...document.querySelectorAll('.clk-box-of-buttons button')].map((b) => { const r = b.getBoundingClientRect(); const pts = [[.5, .5], [.1, .15], [.9, .15], [.5, .1], [.1, .85], [.9, .85]]; return `${b.textContent}: ${pts.filter(([x, y]) => { const e = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y); return e?.closest('button') === b }).length}/6` }))
const cards = () => page.evaluate(() => [...document.querySelectorAll('.t-hand-card')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + 14, y: r.top + r.height * .4 } }))
const cdp = await page.context().newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
console.log('rest', await free())
for (const which of ['first', 'last']) {
  const all = await cards(), c = which === 'first' ? all[0] : all.at(-1)
  await page.touchscreen.tap(c.x, c.y); await page.waitForTimeout(500); console.log(which, 'tapped', await free()); await shot(`lift-${which}-tap`)
  await page.touchscreen.tap(195, 420); await page.waitForTimeout(400)
  await page.keyboard.press('Escape'); await page.waitForTimeout(300)
  await touch('touchStart', c.x, c.y); await page.waitForTimeout(700); console.log(which, 'pressed', await free()); await shot(`lift-${which}-press`); await touch('touchEnd'); await page.waitForTimeout(500); console.log(which, 'let go', await free())
}
await close()
