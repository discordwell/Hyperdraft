// a creature on the bench dragged onto its shadow, and let go: does it grow, and how long until the server has it
import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) {
  const { page, shot, problems, close } = await open({ size, delay: 60 }); page.setDefaultTimeout(120000)
  await page.goto('http://127.0.0.1:8291/draft/kindling', { waitUntil: 'commit' }); await page.waitForSelector('.t-table')
  let done = 0
  for (const seed of [77, 78, 79, 80, 81, 82, 83, 84]) {
    if (done >= 3) break
    const id = await page.evaluate(async (seed) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['kindling'])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'kindling', level: 'regular', seed, deck: 'dawn', foe_deck: 'fen' }) })).json()).id }, seed)
    const get = (s = 0) => page.evaluate(async ([id, s]) => (await fetch(`/api/table/${id}?since=${s}`)).json(), [id, s])
    const send = (m, at) => page.evaluate(async ([id, m, at]) => fetch(`/api/table/${id}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: m, at }) }), [id, m, at])
    let m = null
    for (let i = 0; i < 300; i++) {
      const p = await get(); if (p.over) break; if (p.turn !== 'you' || !p.steps?.length) { await wait(150); continue }
      const b = p.steps.at(-1).board, can = p.moves.filter((m) => !m.why_not); m = can.find((m) => m.kind === 'grow' && b.you.bench.includes(m.source)); if (m) break
      const bench = can.filter((m) => m.kind === 'feed' && b.you.bench.includes(m.targets[0]) && b.cards[m.targets[0]].can_become)
      const R = { open: 0, promote: 0, take: 0, lay: 1, feed: 3, attack: 8, end_turn: 9 }; const go = bench[0] ?? can.filter((m) => m.kind in R).sort((x, y) => R[x.kind] - R[y.kind])[0]; await send(go.id, p.last)
    }
    if (!m) continue
    await page.goto(`http://127.0.0.1:8291/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500)
    const box = (sel, t) => page.evaluate(([sel, t]) => { for (const e of document.querySelectorAll(sel)) if (!t || e.dataset.thing === t) { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .45 } } return null }, [sel, t])
    const a = await box('.t-board [data-thing]', m.source), z = await box(`[data-place="${m.placement}"]`), last = (await get()).last
    if (size === 'phone' && done === 1) { await page.touchscreen.tap(a.x, a.y); await wait(500); await page.touchscreen.tap(z.x, z.y); await wait(700); await page.touchscreen.tap(z.x, z.y) }
    else { await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(a.x + (z.x - a.x) * i / 10, a.y + (z.y - a.y) * i / 10); await wait(16) } await wait(350); if (!done) await shot(`grow-${size}`); await page.mouse.up() }
    const t = Date.now(); let grew = false; while (Date.now() - t < 6000) { if ((await get()).last !== last) { grew = true; break } await wait(60) }
    console.log(size, seed, m.label, grew ? `after ${Date.now() - t} ms` : 'DID NOT', await page.evaluate(() => [...document.querySelectorAll('.t-choice-one, .t-asked')].map((e) => e.textContent).slice(0, 4))); done++
  }
  console.log(size, await problems()); await close()
}
