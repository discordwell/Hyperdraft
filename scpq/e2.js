page.setDefaultTimeout(40000)
const phone = (await page.evaluate(() => innerWidth)) < 500, k = phone ? 'p' : 'd', side = phone ? 'guards' : 'thieves'
const api = (path, body) => page.evaluate(async ([path, body]) => (await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json(), [path, body])
await page.goto(`${base}/draft`)
const out = []
for (let seed = 90; seed < 120 && out.length < 1; seed++) {
  const { id } = await api('/api/table', { game: 'scp', level: 'regular', seed, ...(phone ? { deck: 'blackfiles', foe_deck: 'graves' } : { deck: 'graves', foe_deck: 'corridor' }) })
  let backs = 0
  for (let n = 0; n < 400; n++) {
    let p; for (let i = 0; i < 200; i++) { p = await api(`/api/table/${id}?since=-1`); if (p.over || p.turn === 'you') break; await wait(50) }
    if (p.over) { const o = p.steps.flatMap((x) => x.beats).find((b) => b.what === 'over'); const foe = p.steps.filter((x) => x.kind === 'back' && p.steps[x.n - 1].board.run.door === null).length; if (o?.behind?.length > 0 && (backs || foe)) out.push(id + JSON.stringify(p.over) + JSON.stringify(o.behind.map((x) => [x.place, x.heat, x.card.name])) + ' backs ' + backs + ' foe ' + foe); break }
    const b = p.steps.at(-1).board, m = p.moves.filter((m) => !m.why_not), by = (f) => m.find(f), r = b.run
    const at = (x) => b.cells[Number(x.placement.split('/')[1]) - 1]
    const pick = side === 'thieves'
      ? ((r && !r.office && r.door === null && backs < 2 && b.cells[Number(r.place.split('/')[1]) - 1].heat > 1 ? (backs++, by((x) => x.kind === 'back')) : null) ?? by((x) => x.kind === 'open') ?? by((x) => x.kind === 'break') ?? by((x) => x.kind === 'take') ?? by((x) => x.kind === 'way') ?? by((x) => x.kind === 'play') ?? m.filter((x) => x.kind === 'run' && x.placement !== 'cell/0').sort((x, y) => at(y).heat - at(x).heat)[0] ?? by((x) => x.kind === 'run') ?? by((x) => x.kind === 'back') ?? by((x) => x.kind === 'end_turn') ?? m[0])
      : (by((x) => x.kind === 'lock') ?? by((x) => x.kind === 'close') ?? by((x) => x.kind === 'drop') ?? by((x) => x.kind === 'pick') ?? m.filter((x) => x.kind === 'lay' && b.cells.filter((c) => c.card).length < 3).sort((x, y) => ((n * 7 + x.id.length) % 3) - 1)[0] ?? by((x) => x.kind === 'heat' && at(x).heat < 3) ?? by((x) => x.kind === 'gain') ?? by((x) => x.kind === 'end_turn') ?? m[0])
    await api(`/api/table/${id}/move`, { move: pick.id, at: p.last })
  }
}
if (!out.length) return 'none'
ctx.id = out[0].slice(0, 16); await page.goto(`${base}/play/${ctx.id}`); await page.waitForSelector('.t-over'); await wait(4000); await shot('end' + k)
return out.join('\n') + JSON.stringify(await problems())
