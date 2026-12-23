// Who sails a road when a road is counted: it chooses at the stops, and whoever counts plays the fights between them. Any toy with ROAD can use it (../grid/shadow/count.mjs, `sail`).
//   const sails = sailor(R, toy, 1); s = sails(s)     from a stop to the next one or into a fight, with one of the toy's three kinds of card, 0 to 2, or one of the plans of ../grid/players/plans.mjs by its name;
//   'knows' the plan its deck is furthest on the way to, 'any' whatever lies there, 'none' no card at all
// It is a sensible player and no perfect one. It takes cards of its plan, mends when she is hurt, buys a part when it can, and picks its way by what is left of her. It never looks a second time into a wreck and never takes an order on the chart back.
import { ways } from './chart.mjs'
import { cardFor, partFor, PLANS, suits } from '../grid/players/plans.mjs'

/** What a thing is worth, in districts. Guesses, and none of them is a rule of the game. */
const WORTH = { own: 1.2, old: 0.4, other: -0.3, drilled: 0.5, petition: -1.5, part: { small: 3, great: 4 }, way: 0.8, goodwill: 0.05, harder: -1.5, promise: 0.5, low: 0.8 }
/** What a stop costs and brings on the way there: districts, and the rest in the worth of districts. */
const STOP = { fight: [-1, 1.7], hard: [-3, 5], hail: [0, 1], works: [0, 1.5], wreck: [0, 2.5], quiet: [6, 0.3] }
const WALL = 8, SAFE = 5 // what the wall costs her, and what she wants to have left at any fight on the way

export function sailor(R, toy, plan) {
  const T = toy.ROAD, base = Object.fromEntries(Object.entries(T.drilled).map(([a, b]) => [b, a])), first = toy.VOYAGE?.deck ?? Object.values(toy.DECKS)[0]
  const named = (deck) => (plan === 'knows' ? suits(deck.map((id) => base[id] ?? id)) : PLANS[plan] ? plan : null)
  const card = (id, by) => {
    if (id === 'petition') return WORTH.petition; const [trade, how] = T.cards[base[id] ?? id] ?? [], better = base[id] ? WORTH.drilled : 0
    if (by) return cardFor(by, base[id] ?? id) + better
    return (trade === undefined ? 0 : trade === plan || plan === 'any' ? WORTH.own + (how === 'old' ? WORTH.old : 0) : WORTH.other) + better
  }
  const cards = (deck, by) => deck.reduce((n, id) => n + card(id, by), 0) - first.reduce((n, id) => n + card(id, by), 0)
  /** What she is worth when she has sailed from here. */
  const worth = (t, by = named(t.deck)) => t.districts - WORTH.low * Math.max(0, t.of / 2 - t.districts) + cards(t.deck, by) + t.parts.reduce((n, id) => n + ((by && partFor(by, id)) ?? WORTH.part[T.parts[id]]), 0) + t.ways.length * WORTH.way + t.goodwill * WORTH.goodwill + t.next.length * WORTH.harder + t.promises.length * WORTH.promise
  /** The best way on from here for what she is then: every way of the chart that begins as hers did. */
  function way(s, t) {
    let best = null, high = -Infinity
    for (const w of ways(s.chart)) {
      if (s.way.some((l, r) => w[r] !== l) || (s.ordered !== null && w[s.at] !== s.ordered)) continue
      let d = t.districts, v = 0
      for (let r = s.at; r < w.length; r++) { const { kind } = s.chart.rows[r][w[r]], [n, more] = STOP[kind]; if (n < 0) v -= 2 * Math.max(0, SAFE - n - d); d = Math.min(t.of, d + n); v += kind === 'works' && t.goodwill + 12 * (r - s.at) < 40 ? 0 : more }
      v += d - 2 * Math.max(0, WALL + 2 - d); if (v > high) { high = v; best = w }
    }
    return best
  }
  /** At a stop: whatever he can point at there is tried, a few things together, and the best of it is kept. */
  return (s) => {
    let front = [s], best = null, high = -Infinity; const seen = new Set()
    for (let deep = 0; deep < 6 && front.length; deep++) {
      const ranked = front.map((q) => ({ q, v: worth(R.see(q).then), asks: R.see(q).asks })); for (const { q, v, asks } of ranked) if ((!asks || asks === 'course') && v > high) { high = v; best = q }
      front = ranked.sort((a, b) => b.v - a.v).slice(0, 8).flatMap(({ q }) => R.legal(q).filter((k) => k.kind === 'want' && !/^(next|after|further|again)/.test(k.key)).map((k) => R.step(q, k.key).state)).filter((q) => { const k = JSON.stringify(q.want); return !seen.has(k) && seen.add(k) })
    }
    let q = best; const w = s.at < s.chart.rows.length ? way(s, R.see(q).then) : [] // at the chain only the wall is ahead
    for (const key of [s.ordered === null ? `next:${w[s.at]}` : null, `after:${w[s.at + 1]}`]) if (key && R.legal(q).some((k) => k.key === key)) q = R.step(q, key).state
    return R.step(q, 'sail').state
  }
}
