page.setDefaultTimeout(40000)
const api = (path, body) => page.evaluate(async ([path, body]) => (await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json(), [path, body])
await page.goto(`${base}/draft`)
const out = []
for (let seed = 31; seed < 50 && out.length < 3; seed++) {
  const { id } = await api('/api/table', { game: 'scp', level: 'regular', seed, deck: 'graves', foe_deck: ['corridor', 'nightshift', 'secondchance'][seed % 3] })
  for (let n = 0; n < 90; n++) {
    let p; for (let i = 0; i < 100; i++) { p = await api(`/api/table/${id}?since=-1`); if (p.over || p.turn === 'you') break; await wait(60) }
    if (p.over) break
    const b = p.steps.at(-1).board, m = p.moves.filter((m) => !m.why_not), by = (f) => m.find(f), r = b.run
    const cell = r && !r.office ? b.cells[Number(r.place.split('/')[1]) - 1] : null
    if (cell && r.door === null && cell.heat >= 2 && b.cards[cell.card]?.hidden && b.turn > 2) { out.push(`${id} seed${seed} heat${cell.heat} ${JSON.stringify(b.unseen.monsters.map((x) => [x.name, x.need, x.worth, x.left]))} of ${b.unseen.cards}`); break }
    const hot = [...b.cells].sort((x, y) => y.heat - x.heat).find((c) => c.card && c.heat >= 2 && b.cards[c.card]?.hidden)
    const pick = by((x) => x.kind === 'break') ?? by((x) => x.kind === 'way') ?? by((x) => x.kind === 'take') ?? by((x) => x.kind === 'play' && /Sato|Defector|Rookie|Medium/.test(x.label)) ?? (hot && by((x) => x.kind === 'run' && x.placement === hot.place)) ?? by((x) => x.kind === 'drop') ?? by((x) => x.kind === 'back') ?? by((x) => x.kind === 'gain') ?? by((x) => x.kind === 'draw') ?? by((x) => x.kind === 'end_turn') ?? m[0]
    await api(`/api/table/${id}/move`, { move: pick.id, at: p.last })
  }
}
return out.join('\n')
