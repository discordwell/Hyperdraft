page.setDefaultTimeout(40000)
const api = (path, body) => page.evaluate(async ([path, body]) => (await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json(), [path, body])
await page.goto(`${base}/draft`)
const out = []
for (let seed = 1; seed < 12 && out.length < 2; seed++) {
  const { id } = await api('/api/table', { game: 'scp', level: 'regular', seed, deck: 'graves', foe_deck: 'corridor' })
  for (let n = 0; n < 60; n++) {
    let p; for (let i = 0; i < 80; i++) { p = await api(`/api/table/${id}?since=999999`); if (p.over || p.turn === 'you') break; await wait(60) }
    if (p.over) break
    const m = p.moves.filter((m) => !m.why_not), by = (f) => m.find(f)
    if (m.some((x) => x.kind === 'open') && /office/.test(p.steps?.length ? '' : 'office') && out.inOffice) { out.push(`${seed} ${id}`); break }
    const pick = by((x) => x.kind === 'break') ?? by((x) => x.kind === 'play' && /Sato|Defector/.test(x.label)) ?? (m.some((x) => x.id === 'run:0') && out.crew ? by((x) => x.id === 'run:0') : undefined) ?? by((x) => x.kind === 'drop') ?? by((x) => x.kind === 'back') ?? by((x) => x.kind === 'draw') ?? by((x) => x.kind === 'end_turn') ?? m[0]
    if (pick.kind === 'play') out.crew = true
    out.inOffice = pick.kind === 'break'
    await api(`/api/table/${id}/move`, { move: pick.id, at: p.last })
  }
  out.crew = false
}
return out.join('\n')
