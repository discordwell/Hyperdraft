// Who sails a run when runs are counted: it chooses at the stops, and whoever counts plays the fights between them. Any toy with ROAD can use it (../grid/shadow/count.mjs, `sail`).
//   const sails = sailor(R, toy, 1); s = sails(s)     from a stop to the next one or into a fight, with one of the three kinds of card, 0 to 2, or one of the plans of ../grid/players/plans.mjs by its name;
//   sails.keys(s): the same as the keys that do it
//   'best' by what each card and part was worth in matches (VALUES of plans.mjs), the best chooser there is; 'lean' the same, but a thick deck costs something, so it refuses and strikes off; 'knows' the plan its deck is furthest on the way to, 'any' whatever lies there, 'none' no card at all
// It is a sensible player and no perfect one. It takes cards of its kind, mends when she is hurt, buys a part when it can, and picks its way by what is left of her. It never looks further into a wreck and never turns her off a way.
import { ways } from './chart.mjs'
import { ACTS, WRECK, YARD } from './table.mjs'
import { cardFor, deckIs, partFor, partIn, PLANS, suits, VALUES } from '../grid/players/plans.mjs'

/** What a thing is worth, in sections of her hull. Guesses, and none of them is a rule of the game. `steel` in all, however much she has, and most of it comes with the first `much`: whoever has two hundred waits for nothing. */
const WORTH = { own: 1.2, old: 0.4, other: -0.3, refitted: 0.5, jammed: -0.3, part: { small: 0.3, great: 0.4 }, steel: 0.4, much: 13, harder: -1.5, low: 0.8 }
/** What a stop costs and brings on the way there: hull, and the rest in what it is worth in every match that is still ahead. `yard`: with steel for a part. PAYS: what a stop on the way brings in steel, about. */
const STOP = { fight: [-1, 0.2], captain: [-2.5, 0.5], signal: [0, 0.1], yard: [0, 0.5], quiet: [4, 0.1] }, PAYS = 2
/** The matches of an act on a way like most, its end among them. What a card, a part or steel is worth is what it is worth in one match, times all that lie ahead: a part bought early pays in ten of them, and at the last stop steel is worth nothing. (The lead, 2026-12-23: he never bought a part and ended with 300 steel.) */
const MATCHES = ACTS.map(({ captains: { least, most } }) => (least + most) / 2 + 1)
const lying = (s) => MATCHES.slice(s.act + 1).reduce((n, m) => n + m, 0) + Math.max(1, MATCHES[s.act] * (1 - s.at / (ACTS[s.act].rows + 1)))
/** A deck is thick from so many cards on, and each more takes so much from the others in every match. 105 matches each, the same decks and seeds (count.mjs wear, 23 December 2026): with 12 cards one struck off cost 1.7 hull and four more saved 2.2; from 17 on neither cost nor saved anything. */
const THICK = { from: 16, each: 0.3 }
const LAST = 8, SAFE = 5 // what the end of an act costs her, and what she wants to have left at any fight on the way

export function sailor(R, toy, plan) {
  const T = toy.ROAD, first = toy.VOYAGE?.deck ?? Object.values(toy.DECKS)[0]
  let left = lying({ act: 0, at: 0 })
  const lean = plan === 'lean'; if (lean) plan = 'best'
  const named = (deck) => (plan === 'knows' ? suits(deck.map(R.plain)) : PLANS[plan] ? plan : null)
  const card = (id, by) => { if (id === 'jammed') return left * WORTH.jammed; const itself = left * (VALUES[id] ?? VALUES[R.plain(id)] ?? 0); if (plan === 'best') return itself; const [kind, how] = T.cards[R.plain(id)] ?? []; if (by) return itself + 0.4 * left * cardFor(by, R.plain(id)); return (kind === undefined ? 0 : kind === plan || plan === 'any' ? WORTH.own + (how === 'old' ? WORTH.old : 0) : WORTH.other) + (R.plain(id) !== id ? WORTH.refitted : 0) }
  const all = (deck, by) => (plan === 'best' ? left * (deckIs(deck) + WORTH.jammed * deck.filter((id) => id === 'jammed').length) : deck.reduce((n, id) => n + card(id, by), 0))
  const cards = (deck, by) => all(deck, by) - all(first, by) - (lean ? left * THICK.each * Math.max(0, deck.length - THICK.from) : 0)
  const part = (id, by, deck) => left * (plan === 'best' ? Math.max(0.1, partIn(id, deck)) : by && partFor(by, id) ? partFor(by, id) / 5 : WORTH.part[R.PARTS[id]]), rich = (steel) => left * WORTH.steel * (1 - Math.exp(-steel / WORTH.much))
  /** What a wreck costs and brings: what lies in it stands on the map. She leaves it there when it is not worth its hull to her as she is. */
  const sunk = (t, stop, hull) => { const q = R.lies(t, stop), by = named(t.deck), v = q.steel ? rich(t.steel + q.steel) - rich(t.steel) : q.part ? part(q.part, by, t.deck) : all([...t.deck, q.card], by) - all(t.deck, by), n = q.steel ? 0 : WRECK.looks[0]; return q.steel || (hull - n >= SAFE && v > n) ? [-n, v] : [0, 0] }
  /** What she is worth when she has sailed from here. */
  const worth = (t, by = named(t.deck)) => t.hull - WORTH.low * Math.max(0, t.of / 2 - t.hull) + cards(t.deck, by) + t.parts.reduce((n, id) => n + part(id, by, t.deck), 0) + rich(t.steel) + t.next.length * WORTH.harder
  /** The best way on from here for what she is then: every way of the chart that begins as hers did. */
  function way(s, t) {
    let best = null, high = -Infinity
    for (const w of ways(s.chart)) {
      if (s.way.some((l, r) => w[r] !== l) || (s.ordered !== null && w[s.at] !== s.ordered)) continue
      let hull = t.hull, v = 0
      for (let r = s.at; r < w.length; r++) { const stop = s.chart.rows[r][w[r]], { kind } = stop, [n, more] = kind === 'wreck' ? sunk(t, stop, hull) : STOP[kind]; if (n < 0) v -= 2 * Math.max(0, SAFE - n - hull); hull = Math.min(t.of, hull + n); v += kind === 'yard' && t.steel + PAYS * (r - s.at) < YARD.price.small ? 0 : kind === 'wreck' ? more : more * left }
      v += hull - 2 * Math.max(0, LAST + 2 - hull); if (v > high) { high = v; best = w }
    }
    return best
  }
  /** What is tried there one after the other. Of the steel for her hull only as much as she can use or pay then, for whatever else is bought is tried before it, and half of that. */
  const points = (q) => { const all = R.legal(q).filter((k) => k.kind === 'want' && !/^(next|after|further|place|plates|ship)/.test(k.key)).map((k) => k.key), most = R.legal(q).reduce((n, { key }) => Math.max(n, +(/^plates:(\d+)$/.exec(key)?.[1] ?? 0)), 0); return [...all, ...[most, most >> 1].filter((n) => n > (q.want.plates ?? 0)).map((n) => `plates:${n}`)] }
  /** At a stop: whatever he can point at there is tried, a few things together, and the best of it is kept. */
  const keys = (s) => {
    left = lying(s)
    let front = [s], best = null, high = -Infinity; const seen = new Set(), by = new Map([[s, []]]), on = (q, key) => { let to = R.step(q, key).state, did = [...by.get(q), key]; while (R.see(to).asks === 'place') { const bays = R.legal(to).filter((k) => k.key.startsWith('place:') && !R.see(to).seats.places.includes(+k.key.slice(6))).map((k) => ({ key: k.key, to: R.step(to, k.key).state })), of = bays.map((b) => worth(R.see(b.to).then)), b = bays[of.indexOf(Math.max(...of))]; to = b.to; did = [...did, b.key] } by.set(to, did); return to } // by: the keys that lead there. A part comes to a free bay, or takes the place of the poorest
    for (let deep = 0; deep < 5 && front.length; deep++) {
      const ranked = front.map((q) => { const v = R.see(q); return { q, v: worth(v.then), asks: v.asks } }); for (const { q, v, asks } of ranked) if ((!asks || asks === 'course') && v > high) { high = v; best = q }
      front = ranked.sort((a, b) => b.v - a.v).slice(0, 8).flatMap(({ q }) => points(q).map((key) => on(q, key))).filter((q) => { const k = JSON.stringify(q.want); return !seen.has(k) && seen.add(k) })
    }
    let q = best; const w = s.at < ACTS[s.act].rows ? way(s, R.see(q).then) : [] // behind the last row only the end is ahead
    for (const key of [s.ordered === null ? `next:${w[s.at]}` : null, `after:${w[s.at + 1]}`]) if (key && R.legal(q).some((k) => k.key === key)) q = on(q, key)
    return [...by.get(q), 'sail']
  }
  return Object.assign((s) => keys(s).reduce((q, key) => R.step(q, key).state, s), { keys })
}
