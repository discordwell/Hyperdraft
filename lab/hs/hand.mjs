// every card of the hand drawn to the fire by a finger: which card is held on the way
import { open } from '~/tools/browse.mjs'
const [, , port, scene] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, close } = await open({ size: 'phone', delay: 30 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 })
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: 9000 + Number(scene) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4000)
const cdp = await page.context().newCDPSession(page), touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] })
const cards = await page.evaluate(() => [...document.querySelectorAll('.t-hand [data-thing]')].map((e) => { const r = e.getBoundingClientRect(); const s = [[.5,.5],[.3,.5],[.15,.45],[.1,.4]].map(([a,b]) => ({ x: r.left + r.width * a, y: r.top + r.height * b })).find((s) => document.elementFromPoint(s.x, s.y)?.closest('[data-thing]') === e); return { id: e.dataset.thing, ...s } }))
const k = await page.evaluate(() => { const r = document.querySelector('.t-board .hs-kiln').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
for (const n of [6, 20]) for (const c of cards) {
  await touch('touchStart', c); for (let i = 1; i <= n; i++) { await touch('touchMove', { x: c.x + (k.x - c.x) * i / n, y: c.y + (k.y - c.y) * i / n }); await wait(12) }
  await wait(250); const held = await page.evaluate(() => { const m = document.querySelector('.t-held-card'); if (!m) return document.querySelector('[data-held]')?.getAttribute('aria-label') ?? null; return m ? m.dataset.thing ?? m.getAttribute('aria-label') ?? m.className : null })
  if (c === cards.at(-1) && n === 6) await shot(`hand-${scene}`)
  for (let i = 1; i <= 4; i++) { await touch('touchMove', { x: k.x + (c.x - k.x) * i / 4, y: k.y + (c.y - k.y) * i / 4 }); await wait(12) }
  await touch('touchEnd'); await wait(350); await page.keyboard.press('Escape'); await wait(150)
  console.log(n, c.id, Math.round(c.x), '->', held)
}
await close()
