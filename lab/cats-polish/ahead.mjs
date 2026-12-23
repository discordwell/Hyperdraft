// node ahead.mjs <port> <deck> <foe> [by=1] [n=24]: plays many matches fairly well and names those standing before their last answer with you so far ahead
const [, , port, deck, foe, by = 1, n = 24] = process.argv, base = `http://127.0.0.1:${port}`
const api = async (p, b) => (await fetch(base + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json()
const one = async (seed) => {
  let m = await api('/api/table', { game: 'cats', deck, foe_deck: foe, level: 'regular', seed })
  for (let i = 0; i < 60 && !m.over; i++) {
    for (let k = 0; k < 300 && !m.over && !(m.turn === 'you' && m.moves.length); k++) { await new Promise((r) => setTimeout(r, 100)); m = await api(`/api/table/${m.id}?since=${m.last - 1}&wait=1`) }
    if (m.over) return `${m.id} over ${m.steps.at(-1).board.you.score}:${m.steps.at(-1).board.foe.score}`
    const b = m.steps.at(-1).board, pick = m.moves.filter((x) => !x.why_not)
    if (b.turn >= b.rounds && b.phase === 'answer') return `${b.you.score - b.foe.score >= by ? 'AHEAD' : 'behind'} ${m.id} ${b.you.score}:${b.foe.score}`
    let mv = pick[0]
    if (b.phase === 'answer') {
      const num = (x) => b.marks[x.source]?.number ?? 0, wins = pick.filter((x) => b.marks[x.source]?.wins)
      mv = (wins.length ? wins : pick).sort((x, y) => num(x) - num(y))[0]
    } else if (b.phase === 'lead') {
      const worth = (x) => { const t = b.bets[x.source]?.[x.placement]; if (!t) return -9; const r = t.rivals.length || 1, lose = t.rivals.filter(([, , w]) => w !== false).length / r; return (1 - lose) * ((t.won?.you.points[1] ?? 0) - (t.won?.foe.points[1] ?? 0)) + lose * ((t.lost?.you.points[1] ?? 0) - (t.lost?.foe.points[1] ?? 0)) }
      mv = [...pick].sort((x, y) => worth(y) - worth(x))[0]
    }
    m = await api(`/api/table/${m.id}/move`, { move: mv.id, at: m.last })
  }
}
const seeds = Array.from({ length: Number(n) }, (_, i) => 100 + i)
await Promise.all(Array.from({ length: 8 }, async () => { while (seeds.length) console.log(await one(seeds.shift())) }))
