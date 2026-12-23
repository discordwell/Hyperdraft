// ahead(base, game, {seed, turns, level, deck, foe}): a match played on at the server (no page) until so many turns of yours have gone; returns its id with your move due
export async function ahead(base, game, { seed = 7, turns = 6, level = 'regular', deck, foe, moves = 90, stop } = {}) {
  let r = seed * 7919 + 13; const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
  const post = async (u, b) => (await fetch(`${base}${u}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  const { id } = await post('/api/table', { game, level, seed, ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) })
  const now = async () => (await fetch(`${base}/api/table/${id}?since=999999`)).json()
  let done = 0, ends = 0, said = []
  for (let i = 0; i < 900 && done < moves; i++) {
    const s = await now(); if (s.over) { said.push('OVER'); break }
    if (s.turn !== 'you' || !s.moves?.length) { await new Promise((k) => setTimeout(k, 60)); continue }
    const can = s.moves.filter((m) => !m.why_not && !/concede|give/.test(m.kind) && !/^(Stop at|Do not stop|Keep priority|Let your own|Always stop|Never stop)/.test(m.label)); if (!can.length) { await new Promise((k) => setTimeout(k, 60)); continue }
    const end = can.filter((m) => /^(end|pass|done|end_turn|next|stop)/.test(m.kind)), rest = can.filter((m) => !end.includes(m)), first = rest.filter((m) => !/attack|strike|fight|burn|borrow|undo|raid|retreat|mulligan|hand|mana/.test(m.kind + m.label.toLowerCase()))
    if (ends >= turns && (!stop || stop(s, can))) break
    const pick = first.length && rnd() < 0.93 ? first : rest.length && rnd() < 0.55 ? rest : end.length ? end : rest
    const m = pick[Math.floor(rnd() * pick.length)]; if (/^(end|end_turn|pass)$/.test(m.kind) || /end turn/i.test(m.label)) ends++
    const got = await post(`/api/table/${id}/move`, { move: m.id, at: s.last }); done++; said.push(m.label); if (got.detail) said.push('! ' + JSON.stringify(got.detail).slice(0, 100))
  }
  await new Promise((k) => setTimeout(k, 400)); if (!said.includes('OVER') && (await now()).over) said.push('OVER')
  return { id, said, done, ends }
}
if (process.argv[1].endsWith("ahead.mjs")) { const o = await ahead(process.argv[2], process.argv[3], { seed: +(process.argv[4] ?? 7), turns: +(process.argv[5] ?? 5) }); console.log(o.id, o.done, o.ends, o.said.join(' | ').slice(0, 1500)) }
