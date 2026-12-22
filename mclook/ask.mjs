import { open } from '~/tools/browse.mjs'
const [, , size = 'desk', card = 'Villager Mason', deck = 'builder', foe = 'raider'] = process.argv, base = 'http://127.0.0.1:8312', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size, delay: 20 })
await page.goto(`${base}/draft/minecraft`); await wait(300)
const id = await page.evaluate(async ([card, deck, foe]) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])); localStorage.setItem('hyperdraft:table:pace', '"fast"')
  const j = async (u, b) => (await fetch(u, b && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  for (let seed = 1; seed < 24; seed++) {
    const { id } = await j('/api/table', { game: 'minecraft', level: 'regular', seed, deck, foe_deck: foe })
    for (let i = 0; i < 90; i++) {
      const p = await j(`/api/table/${id}?since=-1`); if (p.over) break
      if (p.turn !== 'you') { await new Promise((r) => setTimeout(r, 150)); continue }
      const m = p.moves.filter((m) => !m.why_not)
      if (m[0]?.kind === 'choose') return [id, m.map((x) => [x.kind, x.label, x.targets, x.placement])]
      const pick = m.find((x) => x.kind === 'play' && x.label.includes(card)) ?? m.find((x) => x.kind === 'mine' && (card === 'Villager Mason' || /cave/i.test(x.label))) ?? m.find((x) => x.kind === 'mine') ?? m.find((x) => x.kind === 'end_turn') ?? m[0]
      await j(`/api/table/${id}/move`, { move: pick.id, at: p.last })
    }
  }
  return null
}, [card, deck, foe])
console.log(JSON.stringify(id)); if (!id) { await close(); process.exit() }
await page.goto(`${base}/play/${id[0]}`); await page.waitForSelector('.mc[data-ready]', { timeout: 80000 }); await wait(4000)
const spot = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
const last = id[1].at(-1), sel = last[3] ? `[data-place="${last[3]}"]` : `[data-thing="${last[2][0]}"]`, at = await spot(sel); console.log(sel, at)
const tag = `ask-${size}-${card.split(' ').pop().toLowerCase()}`; await shot(tag)
if (at) { const go = () => size === 'desk' ? page.mouse.click(at.x, at.y) : page.touchscreen.tap(at.x, at.y); if (size === 'desk') { await page.mouse.move(at.x, at.y); await wait(500) } else { await go(); await wait(500) } await shot(tag + '-aim'); await go(); await wait(900); await shot(tag + '-marked'); if (size === 'desk') await go(); await wait(2500); await shot(tag + '-done')
  console.log(await page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=-1`)).json(); return JSON.stringify([p.steps.at(-1).label, p.steps.at(-1).board.asked]) }, id[0])) }
console.log(await problems()); await close()
