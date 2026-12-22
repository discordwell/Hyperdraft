// find a match where the thieves' press conference asks us
const api = (path, body) => page.evaluate(async ([path, body]) => (await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json(), [path, body])
const out = []
for (let seed = 1; seed < 30; seed++) {
  const { id } = await api('/api/table', { game: 'scp', level: 'regular', seed, deck: 'blackfiles', foe_deck: 'redrite' })
  for (let n = 0; n < 60; n++) {
    let p; for (let i = 0; i < 80; i++) { p = await api(`/api/table/${id}?since=999999`); if (p.over || p.turn === 'you') break; await wait(60) }
    if (p.over) break
    if (p.moves.some((m) => /^pick/.test(m.id) && /Pay/.test(m.label))) { out.push(`${seed} ${id}`); break }
    const m = p.moves.filter((m) => !m.why_not), pick = m.find((x) => x.kind === 'lay') ?? m.find((x) => x.kind === 'leave') ?? m.find((x) => x.kind === 'drop') ?? m.find((x) => x.kind === 'end_turn') ?? m[0]
    await api(`/api/table/${id}/move`, { move: pick.id, at: p.last })
  }
  if (out.length >= 2) break
}
return out.join('\n')
