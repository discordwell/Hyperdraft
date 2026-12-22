// a real match played on by the server's own first moves until it is night in my turn, then things held over things
import { open } from '~/tools/browse.mjs'
const [, , size = 'desk', seed = '5', deck = 'builder', foe = 'horrors'] = process.argv, base = 'http://127.0.0.1:8312', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size, delay: 20 })
await page.goto(`${base}/draft/minecraft`); await wait(300)
const id = await page.evaluate(async ([seed, deck, foe]) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])); localStorage.setItem('hyperdraft:table:pace', '"fast"')
  const j = async (u, b) => (await fetch(u, b && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  const { id } = await j('/api/table', { game: 'minecraft', level: 'regular', seed: +seed, deck, foe_deck: foe })
  for (let i = 0; i < 200; i++) {
    const p = await j(`/api/table/${id}?since=-1`); if (p.over) return id
    if (p.turn !== 'you') { await new Promise((r) => setTimeout(r, 200)); continue }
    const b = p.steps.at(-1).board; if (b.clock.now === 'night') return id
    const m = p.moves.filter((m) => !m.why_not), pick = m.find((x) => x.kind === 'mine') ?? m.find((x) => x.kind === 'play') ?? m.find((x) => /end/.test(x.kind)) ?? m[0]
    await j(`/api/table/${id}/move`, { move: pick.id, at: p.last })
  }
  return id
}, [seed, deck, foe])
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.mc[data-ready]', { timeout: 60000 }); await wait(6000)
await shot(`night-${size}-rest`)
const spot = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
const dark = await page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=-1`)).json(); const b = p.steps.at(-1).board; return { q: b.you.base.map((s, q) => (!s.piece && !s.lit ? q : -1)).filter((q) => q >= 0), wood: b.you.materials, moves: p.moves.length, hand: b.you.hand.map((h) => b.cards[h].name) } }, id)
console.log(JSON.stringify(dark))
const from = await spot('[data-thing="torch"]'), to = await spot(`[data-place="sq${dark.q[Math.floor(dark.q.length / 2)]}"]`)
if (from && to) { await page.mouse.move(from.x, from.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); await wait(30) } await wait(5000); await shot(`night-${size}-torch`); await page.keyboard.press('Escape'); await page.mouse.up(); await wait(500) }
const ids = await page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=-1`)).json(); const b = p.steps.at(-1).board; return { foe: b.lanes.flatMap((l) => l.foe.mobs)[0], own: b.lanes.flatMap((l) => l.you.mobs)[0], wall: b.you.base.map((s) => s.piece).find((x) => x) } }, id)
for (const [n, t] of Object.entries(ids)) { const p = t && await spot(`.t-board [data-thing="${t}"]`); if (!p) { console.log('no', n); continue }
  if (size === 'desk') { await page.mouse.move(p.x + 40, p.y - 60); await wait(200); await page.mouse.move(p.x, p.y, { steps: 5 }); await wait(1400) }
  else { const cdp = await page.context().newCDPSession(page); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }); await wait(900); await shot(`hold-${size}-${n}`); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(300) }
  if (size === 'desk') await shot(`hold-${size}-${n}`); else await page.keyboard.press('Escape') }
console.log(await problems()); await close()
