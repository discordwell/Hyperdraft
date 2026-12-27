// lifts the first and the last card of a full hand by a tap: are the buttons free?
import { open } from '~/tools/browse.mjs'
const [, , port, scene = '5'] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, close } = await open({ size: 'phone', delay: 30 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 })
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: 9000 + Number(scene) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4000)
const free = () => page.evaluate(() => [...document.querySelectorAll('.t-controls button, .t-choice button')].map((b) => { const r = b.getBoundingClientRect(); const hit = [[.5,.5],[.2,.5],[.8,.5],[.5,.2]].filter(([x, y]) => b.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height * y))).length; return `${b.textContent.slice(0, 16)}:${hit}/4` }).join(' '))
console.log('rest', await free())
for (const which of [0, 7]) {
  const c = await page.evaluate((k) => { const e = [...document.querySelectorAll('.t-hand [data-thing]')][k], r = e.getBoundingClientRect(); return [[.5,.5],[.15,.45],[.1,.4]].map(([a,b]) => ({ x: r.left + r.width * a, y: r.top + r.height * b })).find((s) => document.elementFromPoint(s.x, s.y)?.closest('[data-thing]') === e) }, which)
  await page.touchscreen.tap(c.x, c.y); await wait(700); await shot(`lift-${which}`); console.log(which, 'lifted', await free())
  await page.locator('.t-controls .t-end').click(); await wait(600); console.log(which, 'back', await free())
}
await close()
