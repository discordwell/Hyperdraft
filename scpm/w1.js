// a thief who breaks into every cell, against the Night Shift on Regular, through the page's own server: what stands before the cells
const api = (path, body) => page.evaluate(async ([p, b]) => (await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json(), [path, body]), out = []
for (const seed of [1, 2, 3, 4, 5, 6]) {
  const { id } = await api('/api/table', { game: 'scp', deck: 'graves', foe_deck: 'nightshift', level: 'regular', seed }); const rounds = []; let turn = 0, met = 0, scene = null
  for (let i = 0; i < 140; i++) {
    let p; for (let k = 0; k < 100; k++) { p = await api(`/api/table/${id}?since=-1`); if (p.over || p.turn === 'you') break; await wait(60) }
    const b = p.steps.at(-1).board
    if (p.over) { rounds.push(`${p.over.winner ?? JSON.stringify(p.over)} ${b.you.score}-${b.foe.score} round ${b.turn}`); break }
    if (b.turn !== turn) { turn = b.turn; if (turn <= 4) rounds.push(b.cells.filter((c) => c.card).map((c) => c.doors.length).join('') || '-') }
    const m = p.moves.filter((x) => !x.why_not), f = (k) => m.find((x) => x.kind === k)
    if (b.run?.door && !scene) scene = turn
    const go = f('open') ?? f('break') ?? f('way') ?? f('take') ?? f('back') ?? (m.find((x) => x.kind === 'play' && b.cards[x.source]?.kind === 'crew')) ?? (b.you.hand_size > 2 ? m.find((x) => x.kind === 'run' && x.placement !== 'cell/0') : undefined) ?? f('draw') ?? f('gain') ?? f('pick') ?? f('drop') ?? f('end_turn') ?? m[0]
    await api(`/api/table/${id}/move`, { move: go.id, at: p.last })
  }
  out.push([seed, 'doors before laid cards, rounds 1-4: ' + rounds.join(' | '), 'first closed door met in round ' + scene])
}
return out
