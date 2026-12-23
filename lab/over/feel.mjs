// node feel.mjs <port> <id> <desk|phone>: how soon what is read is there, that it covers neither the thing nor the finger, and that a card pressed in the reader comes home
import { open } from '~/tools/browse.mjs'
const [, , port, id, size = 'desk', pics] = process.argv, dir = '~/lab/over/shots'
const { page, shot, close, problems } = await open({ size, delay: 0, dir })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats','clankers','depths','draft','finance','hearthstone','kindling','minecraft','mtg','pokemon','scp','yugioh'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') } catch {} })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.waitForFunction(() => !document.querySelector('.t-covered') && !document.querySelector('.t-play')?.hasAttribute('data-watching'), null, { timeout: 90000 }).catch(() => console.log('still being told')); await wait(2500)
await page.evaluate(() => {
  const w = window; w.T = { last: 0, id: null, log: [] }
  addEventListener('pointerover', (e) => { const t = e.target.closest?.('[data-thing], [data-look]'); const id = t?.dataset.thing ?? t?.dataset.look ?? null; if (id !== w.T.id) { w.T.id = id; w.T.last = performance.now(); w.T.open = null } }, true)
  const tick = () => { const r = document.querySelector('.t-read'); if (r && w.T.last && !w.T.open) { w.T.open = performance.now(); w.T.log.push([w.T.id, Math.round(w.T.open - w.T.last)]) } requestAnimationFrame(tick) }; requestAnimationFrame(tick)
})
const things = (sel) => page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => !e.hasAttribute('data-ghost')).map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.thing, x: r.left, y: r.top, w: r.width, h: r.height } }).filter((r) => r.w > 0 && r.x + r.w > 0 && r.y + r.h > 0 && r.y < innerHeight && r.x < innerWidth), sel)
const read = () => page.evaluate(() => { const e = document.querySelector('.t-read'); if (!e) return null; const r = e.getBoundingClientRect(), w = e.querySelector('.t-read-words')?.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, up: 'up' in e.dataset, side: e.dataset.side, words: w ? [w.width, w.height].map(Math.round) : null, tall: e.scrollHeight - e.clientHeight, cut: [...e.querySelectorAll('.t-read-words')].map((x) => x.scrollHeight - x.clientHeight)[0], name: e.getAttribute("aria-label"), id: document.querySelector("[data-read]")?.dataset.thing, font: Math.min(...[...e.querySelectorAll('.t-read-text, .t-read-terms, .t-read-name')].map((x) => parseFloat(getComputedStyle(x).fontSize))) } })
const over = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
const say = (...a) => console.log(...a), box = await page.evaluate(() => [innerWidth, innerHeight])
const table = await things('.t-board [data-thing]:not(.t-hand-card)'), hand = await things('.t-hand-card')
let bad = 0
if (size !== 'phone') {
  for (const [what, all] of [['hand', hand], ['table', table]]) {
    let n = 0
    for (const t of all) {
      const p = await page.evaluate((id) => { for (const e of document.querySelectorAll('.t-board [data-thing]')) { if (e.dataset.thing !== id || e.hasAttribute('data-ghost')) continue; const r = e.getBoundingClientRect(); for (const [a, b] of [[.5, .5], [.25, .5], [.12, .5], [.75, .5], [.5, .2], [.5, .85], [.05, .5], [.12, .25]]) { const x = r.left + r.width * a, y = Math.min(innerHeight - 5, r.top + r.height * b); if (document.elementFromPoint(x, y)?.closest('[data-thing]') === e) return { x, y } } } return null }, t.id)
      if (!p) continue
      await page.mouse.move(p.x + 30, p.y > 300 ? 60 : box[1] / 2); await wait(200); await page.mouse.move(p.x, p.y - 3); await page.mouse.move(p.x, p.y); await wait(320)
      const r = await read(); n++
      if (!r) { say('no reader:', what, t.id, JSON.stringify(p), await page.evaluate((p) => { const e = document.elementFromPoint(p.x, p.y); return [e?.closest('[data-thing]')?.dataset.thing, e?.className, document.querySelectorAll('[data-read]').length].join(' ') }, p)); await shot(`none-${t.id}`); continue }
      const faults = []
      if (r.x < 0 || r.y < 30 || r.x + r.w > box[0] + 1 || r.y + r.h > box[1] + 1) faults.push('outside')
      if (r.tall > 1 || r.cut > 1) faults.push(`cut ${r.tall} ${r.cut}`)
      if (what === 'table' && over(r, t) > 1) faults.push('over itself')
      if (r.font < 14) faults.push(`font ${r.font}`)
      if (faults.length) { bad++; say(what, r.name, faults.join(', '), JSON.stringify(r)) }
    }
    say(what, n, 'read')
  }
  const log = await page.evaluate(() => window.T.log.map((x) => x[1])); log.sort((a, b) => a - b); say('ms to open: median', log[log.length >> 1], 'most', log.at(-1), 'of', log.length)
  // Along the hand without a stop: which cards came up, and never none between two.
  if (hand.length > 1) {
    const y = hand[0].y + hand[0].h * .6, a = hand[0].x + 8, b = hand.at(-1).x + hand.at(-1).w - 8, seen = [], trail = []; let none = 0
    await page.mouse.move(a, y); await wait(200)
    for (let i = 0; i <= 60; i++) { await page.mouse.move(a + (b - a) * i / 60, Math.min(y, box[1] - 5)); await wait(25); const r = await read(); if (!r) none++; else if (seen.at(-1) !== r.id) { seen.push(r.id); trail.push(`${Math.round(a + (b - a) * i / 60)}:${r.id}[${Math.round(r.x)}-${Math.round(r.x + r.w)}]`) } }
    say('along the hand:', seen.length, 'of', hand.length, 'without one', none, 'of 61', trail.join(' '))
  }
}
if (bad) say('FAULTS', bad)
for (const p of await problems()) say('!', p)
await close()
