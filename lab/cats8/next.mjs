// a match of mine in which my next cat is better while a cat of theirs is on the sill; prints its id
const base = 'http://127.0.0.1:8681', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const j = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
let found = 0
for (let seed = 1; seed < 40 && found < 2; seed++) {
  const { id } = await j('/api/table', { game: 'cats', level: 'regular', seed, deck: 'Naptime Tyrants', foe_deck: 'Couch Empire' })
  for (;;) {
    const p = await j(`/api/table/${id}?since=-1`); if (p.over) break
    if (p.turn !== 'you') { await wait(60); continue }
    const b = p.steps.at(-1).board; if (b.phase === 'answer' && b.you.next > 0) { console.log(id, 'round', b.turn, b.cards[b.trick.lead]?.says); found++; break }
    const can = p.moves.filter((m) => !m.why_not), m = can.find((x) => /Biscuit/.test(x.label)) ?? can[0]
    await j(`/api/table/${id}/move`, { move: m.id, at: p.last })
  }
}
