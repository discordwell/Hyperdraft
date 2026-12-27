// node deal.mjs <port> <game> <turns> [seed] [deck] [foe]  -> a match some turns in, played by a simple hand; prints its id
const [, , port, game, turns = '3', seed = '7', deck, foe] = process.argv, base = `http://127.0.0.1:${port}/api/table`
const post = async (u, b) => { const r = await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); if (!r.ok) throw new Error(`${r.status} ${await r.text()}`); return r.json() }
const { id } = await post('', { game, level: 'regular', seed: Number(seed), ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) })
const get = async () => (await fetch(`${base}/${id}?since=999999&wait=5`)).json()
const most = Number(process.env.MOST ?? 260); let ended = 0, p = await get(), n = 0
const isEnd = (m) => /^(end|end_turn|pass|done)$/.test(m.kind)
while (!p.over && n < most) {
  if (p.turn !== 'you') { p = await get(); continue }
  const can = p.moves.filter((m) => !m.why_not); if (!can.length) { p = await get(); continue }
  const acts = can.filter((m) => !isEnd(m) && !/attack|strike|retreat|burn|discard|toss|hold|stop|mana|concede/.test(m.kind)); const end = can.find(isEnd)
  if (ended >= Number(turns) && end) break
  const m = acts.length ? acts[Math.floor(((n * 7919 + Number(seed)) % 97) / 97 * acts.length)] : end ?? can[0]
  if (m === end) ended++
  try { p = await post(`/${id}/move`, { move: m.id, at: p.last }) } catch (e) { p = await get() } n++
}
console.log(JSON.stringify({ game, id, moves: n, over: p.over, turn: p.turn }))
