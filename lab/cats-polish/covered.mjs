// node covered.mjs <port> <deck> <foe>: a match standing before a move of yours after which they lead under a blanket: its id, the cat and the place
const [, , port, deck, foe] = process.argv, base = `http://127.0.0.1:${port}`
const api = async (p, b) => (await fetch(base + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json()
const ready = async (m) => { for (let k = 0; k < 300 && !m.over && !(m.turn === 'you' && m.moves.length); k++) { await new Promise((r) => setTimeout(r, 60)); m = await api(`/api/table/${m.id}?since=${m.last - 1}&wait=1`) } return m }
let found = 0
for (let seed = 1; seed < 40 && found < 3; seed++) {
  const deal = () => api('/api/table', { game: 'cats', deck, foe_deck: foe, level: 'regular', seed }).then(ready)
  let m = await deal(); const done = []
  for (let i = 0; i < 24 && !m.over; i++) {
    const b = m.steps.at(-1).board, pick = m.moves.filter((x) => !x.why_not)
    if (b.trick?.covered && b.trick.by === 'foe' && done.length) {
      let n = await deal()
      for (const id of done.slice(0, -1)) n = await ready(await api(`/api/table/${n.id}/move`, { move: id, at: n.last }))
      const mv = n.moves.find((x) => x.id === done.at(-1)), nb = n.steps.at(-1).board
      console.log(seed, n.id, nb.phase, mv?.label, nb.cards[mv?.source]?.key, mv?.placement); found++; break
    }
    const mv = pick[(i * 7 + 3) % pick.length]; done.push(mv.id)
    m = await ready(await api(`/api/table/${m.id}/move`, { move: mv.id, at: m.last }))
  }
}
