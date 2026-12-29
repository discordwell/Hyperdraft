// node point.mjs SIZE OUTDIR DECK FOE SEED TURNS...  deals a match on 8451, ends TURNS turns, then points at (or holds a finger on) each card of the hand
import { open } from '../table/lead/browse.mjs'
const [, , size, dir, deck, foe, seed = '7', skip = '0'] = process.argv, base = `http://127.0.0.1:${process.env.PORT ?? 8451}`
const { page, touch, close, context } = await open({ size, delay: 20, dir })
const wait = (ms) => page.waitForTimeout(ms)
await page.goto(`${base}/draft/mtg`)
const id = await page.evaluate(async (asked) => {
  localStorage.setItem('hyperdraft:table:intro', '["mtg"]'); localStorage.setItem('hyperdraft:table:lesson', '{"mtg":null}'); localStorage.setItem('hyperdraft:table:seasoned', '["mtg","draft"]'); localStorage.setItem('hyperdraft:table:pace', '"fast"')
  return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(asked) })).json()).id
}, { game: 'mtg', level: 'regular', seed: Number(seed), deck, foe_deck: foe })
const now = () => page.evaluate(async (i) => (await fetch(`/api/table/${i}?since=999999`)).json(), id)
const act = (move, at) => page.evaluate(([i, move, at]) => fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }).then((r) => r.status), [id, move, at])
let turns = 0
for (let i = 0; i < 80; i++) {
  const s = await now(); if (s.turn !== 'you') { await wait(300); continue }
  const can = s.moves.filter((m) => !m.why_not), m = can.find((m) => m.kind === 'keep') ?? (turns < Number(skip) ? can.find((m) => m.kind === 'land') ?? can.find((m) => m.kind === 'cast' && !m.targets.length) ?? can.find((m) => ['end', 'pass', 'done', 'choose', 'attack'].includes(m.kind)) : null)
  if (!m) break
  if (m.kind === 'end') turns++
  await act(m.id, s.last)
}
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-hand-card', { timeout: 20000 }); await wait(4500)
await page.screenshot({ path: `${dir}/board.png` })
const cards = await page.$$eval('.t-hand-card', (all) => all.map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.thing, x: r.left + Math.min(28, r.width * 0.3), y: Math.min(innerHeight - 16, r.top + r.height * 0.5) } }))
console.log(cards.length, id)
const cdp = touch ? await context.newCDPSession(page) : null
for (const [i, c] of cards.entries()) {
  if (touch) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y }] }); await wait(900) }
  else { await page.mouse.move(c.x, c.y, { steps: 4 }); if (i === 1) { for (const ms of [30, 60, 90]) { await page.screenshot({ path: `${dir}/card-${i}-${ms}.png` }) } } await wait(500) }
  await page.screenshot({ path: `${dir}/card-${i}.png` })
  if (touch) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(300); await page.keyboard.press('Escape'); await wait(300) }
}
await close()
