// find.mjs <phase> <deck> <foe> <regex> : a match of mine in that phase, by the API alone; prints its id
const [, , phase, deck, foe, only, level = 'easy'] = process.argv, base = process.env.BASE ?? 'http://127.0.0.1:8691', wait = (ms) => new Promise((r) => setTimeout(r, ms)), re = new RegExp(only)
const j = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
for (let seed = 1; seed < 30; seed++) {
  const r = await j('/api/table', { game: 'cats', level, seed, deck, foe_deck: foe }), id = r.id; if (!id) { console.log(JSON.stringify(r)); break }
  for (let last = -1; ;) {
    const p = await j(`/api/table/${id}?since=-1`); if (p.over) break
    if (p.turn !== 'you') { await wait(60); continue }
    const b = p.steps.at(-1).board; if (b.phase === phase) { console.log(id, 'round', b.turn, 'seed', seed); process.exit() }
    const can = p.moves.filter((m) => !m.why_not), wins = (m) => b.marks[m.source]?.wins ? 1 : 0, m = [...can].sort((x, y) => (re.test(y.label) - re.test(x.label)) + (wins(y) - wins(x)) * 2)[0]
    await j(`/api/table/${id}/move`, { move: m.id, at: p.last })
  }
}
