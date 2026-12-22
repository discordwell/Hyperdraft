import { open } from '~/tools/browse.mjs'
const [, , size = 'desk', seed = '5', deck = 'builder', foe = 'horrors', W, H] = process.argv, base = 'http://127.0.0.1:8312', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size, delay: 20 })
if (W) await page.setViewportSize({ width: +W, height: +H })
await page.goto(`${base}/draft/minecraft`); await wait(300)
const id = await page.evaluate(async ([seed, deck, foe]) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])); localStorage.setItem('hyperdraft:table:pace', '"fast"')
  const j = async (u, b) => (await fetch(u, b && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  const { id } = await j('/api/table', { game: 'minecraft', level: 'regular', seed: +seed, deck, foe_deck: foe })
  for (let i = 0; i < 60; i++) {
    const p = await j(`/api/table/${id}?since=-1`); if (p.over) return id
    if (p.turn !== 'you') { await new Promise((r) => setTimeout(r, 200)); continue }
    const b = p.steps.at(-1).board; if (b.lanes.some((l) => l.foe.mobs.length > 1) && !b.you.acted) return id
    const m = p.moves.filter((m) => !m.why_not), pick = m.find((x) => x.kind === 'mine') ?? m.find((x) => x.kind === 'play') ?? m.find((x) => /end/.test(x.kind)) ?? m[0]
    await j(`/api/table/${id}/move`, { move: pick.id, at: p.last })
  }
  return id
}, [seed, deck, foe])
const t0 = Date.now(); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.mc[data-ready]', { timeout: 60000 }); console.log('ready in', Date.now() - t0); await wait(4000)
const tag = W ? `${W}` : size
await shot(`danger-${tag}-rest`)
const spot = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
const b = await page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=-1`)).json(); const b = p.steps.at(-1).board; return { me: b.you.id, lanes: b.lanes.map((l) => [l.you.mobs.length, l.foe.mobs.length]) } }, id)
console.log(JSON.stringify(b), await problems())
const n = b.lanes.findIndex((l) => l[1] > 1)
const from = await spot(`[data-thing="${b.me}"]`), to = await spot(`[data-place="ground${Math.max(0, n)}"]`)
if (from && to) { await page.mouse.move(from.x, from.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); await wait(30) } await wait(2500); await shot(`danger-${tag}`); await page.keyboard.press('Escape'); await page.mouse.up() }
await close()
