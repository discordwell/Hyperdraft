// as thieves: break into every cell until The Helpful Knife is about to be opened; found by playing each seed twice
const api = (path, body) => page.evaluate(async ([p, b]) => (await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json(), [path, body])
const pick = (p) => { const m = p.moves.filter((x) => !x.why_not); const f = (k) => m.find((x) => x.kind === k)
  return f('open') ?? f('break') ?? f('way') ?? f('take') ?? m.find((x) => x.kind === 'run' && x.placement !== 'cell/0') ?? f('draw') ?? f('pick') ?? f('drop') ?? f('end_turn') ?? m[0] }
const play = async (seed, upto) => {
  const { id } = await api('/api/table', { game: 'scp', deck: 'graves', foe_deck: 'nightshift', level: 'regular', seed }); const did = []
  for (let i = 0; i < 60; i++) {
    let p; for (let k = 0; k < 100; k++) { p = await api(`/api/table/${id}?since=-1`); if (p.over || p.turn === 'you') break; await wait(80) }
    if (p.over) return { id, did, over: p.over }
    const last = p.steps.at(-1)
    const m = pick(p); if (upto !== undefined && did.length === upto) return { id, did, next: m }
    await api(`/api/table/${id}/move`, { move: m.id, at: p.last }); did.push(m.id)
    const q = await api(`/api/table/${id}?since=${p.last}`)
    for (const s of q.steps) { const st = s.beats.find((b) => b.what === 'steal'); if (st && s.board.cards[st.card]?.name === 'The Helpful Knife') return { id, did, knife: did.length - 1, m: m.id, beats: s.beats.map((b) => b.what) } }
  }
  return { id, did }
}
const out = []
for (let seed = 1; seed < 14; seed++) { const r = await play(seed); if (r.knife === undefined) continue
  const again = await play(seed, r.knife); out.push([seed, r.m, r.beats, again.next?.id]); if (again.next?.id !== r.m) continue
  ctx.id = again.id; return { found: out, id: again.id } }
return out
