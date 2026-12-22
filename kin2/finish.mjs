// finish.mjs <seed> [level] [deck,foe] [leave=0]   a match played on by a plain hand until it is over; prints its id
const [, , seed, level = 'regular', decks = 'dawn,thieves', leave = '0'] = process.argv, base = 'http://127.0.0.1:8291/api/table', [deck, foe_deck] = decks.split(',')
const post = async (p, b) => (await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const id = (await post('', { game: 'kindling', level, seed: +seed, deck, foe_deck })).id
let fails = 0, p, n = 0
const value = (m) => ({ promote: 90, open: 90, take: 90, grow: 80, lay: 70, feed: 60, power: 55, play: 50, step: -5, attack: 10, end_turn: 0 }[m.kind] ?? 1) + (m.kind === 'feed' && m.placement?.startsWith('mouth_') ? (p.steps.at(-1).board.cards[m.placement.slice(6)]?.can_become?.length ? 5 : 0) + (p.steps.at(-1).board.you.front === m.placement.slice(6) ? 2 : 0) : 0)
for (; n < 500; n++) {
  p = await (await fetch(`${base}/${id}?since=-1&wait=5`)).json(); if (p.over) break
  if (p.turn !== 'you') continue
  const ms = p.moves.filter((m) => !m.why_not).sort((a, b) => value(b) - value(a)); if (!ms.length) continue
  const b = p.steps.at(-1).board; if (+leave && (b.you.candles <= +leave || b.foe.candles <= +leave)) break
  const r = await post(`/${id}/move`, { move: ms[0].id, at: p.steps.at(-1).n }); if (r.refused || r.detail) { console.log(r.refused ?? r.detail, ms[0].label); if (++fails > 5) break }
}
const b = p.steps.at(-1).board; console.log('MATCH', id, 'over', JSON.stringify(p.over), 'turn', b.turn, 'candles', b.you.candles, b.foe.candles, 'steps', p.steps.length)
