// A whole road, desk to wall, on Hard: how many come through, with how many districts at each stop, and where the others end.
//   ONLY=anchor node fullside/count/whole.mjs <roads>   with this part from the quay on and with no other all the way; ONLY=none with none
//   TRADE=1                                             all the roads of one trade: 0 One Great Side, 1 The Boats, 2 Give It Back
//   node fullside/count/whole.mjs <roads> [players]      WHO by who fights: THREE,TWO,ATEASE. FROM=0: the first seed. HOW=hard
// The fights are played by the players of minds.mjs. The stops are played by `stop` below, the same for all of them: one trade, picked at the desk, by turns; cards of that trade and no other;
// mends when she is hurt, drills when she is not; a hard fight only with two thirds of her districts. It is a plan a person would have at their second or third road, and no better.
import { fileURLToPath } from 'node:url'
import * as C from '../core.mjs'
import * as toy from '../rules.mjs'
import { road } from '../../../run/road.mjs'
import { QUIET, STOPS, WORKS } from '../../../run/table.mjs'
import { queue } from './count.mjs'
import { PLAYERS, dice } from './minds.mjs'
const { FROM = 0, HOW = 'hard', ONLY, TRADE } = process.env, [, , a, b, c, d, e] = process.argv, R = road(toy), T = toy.ROAD, bare = (id) => id.replace('*', '')
/** The parts that go with each trade, and those that help any deck where there is room. Whoever reads what one of the others takes leaves it: a Signal Mast without boats counts less, not more. */
const FITS = [['gallery', 'passage', 'battery', 'magazine'], ['boatyard', 'deck', 'mast'], ['doors', 'bench', 'ironbow']], ANY = ['battery', 'passage', 'ironbow', 'deck', 'magazine', ...T.ways]
/** Whoever takes boats wants some that stay out before the cards that count them. */
const STAY = ['barge', 'fighters', 'bombers'], COUNT = ['lamp', 'castoff', 'convoy', 'spotter', 'empty', 'allboats'], among = (s, l) => s.deck.filter((id) => l.includes(bare(id))).length
const card = (s, id, trade) => { const [t, r] = T.cards[bare(id)] ?? [trade, 'plain'], has = s.deck.filter((q) => bare(q) === bare(id)).length; return (t === trade ? 2 : -1) + (id !== bare(id)) + { plain: 0, seldom: 0.5, old: 1.5 }[r] - (has > 1 ? 1.5 : 0) - (COUNT.includes(bare(id)) && among(s, COUNT) >= among(s, STAY) ? 1.5 : 0) + (trade === 1 && STAY.includes(bare(id)) && among(s, STAY) < 5 ? 1.5 : 0) }
const part = (s, id, trade) => (ONLY ? -9 : 0) + (FITS[trade].includes(id) ? 3 : ANY.includes(id) ? 1 : -1) + (T.parts[id] === 'great' && FITS[trade].includes(id) ? 1 : 0) - (s.parts.some((p) => T.seats[p] === T.seats[id]) ? 2.5 : 0)
const hurt = (s) => 1 - s.districts / s.of

/** Everything he points at here before she sails, one key at a time: the next key, or `sail`. */
export function stop(s, trade) {
  const v = R.see(s), keys = R.legal(s).map((k) => k.key), can = (k) => keys.includes(k) && k, w = s.want, h = s.here, best = (l, f) => l.slice().sort((x, y) => f(y) - f(x))[0]
  if (v.asks === 'off') { if (w.part) return 'part:leave'; const mine = [...s.parts, ...s.ways]; return can(`off:${best(mine.filter((id) => can(`off:${id}`)), (id) => -(T.parts[id] ? part({ ...s, parts: [] }, id, trade) : 2))}`) }
  if (h?.offer && w.card === undefined) { const i = best([...h.offer.keys()], (i) => card(s, h.offer[i], trade)); return can(h.offer.length && (v.stop.kind === 'desk' || card(s, h.offer[i], trade) > 0) ? `card:${i}` : 'card:none') }
  if (v.stop.kind === 'hard' && h.part && w.part === true && part(s, h.part, trade) < 1) return 'part:leave'
  if (v.answers && !w.answer) {
    const worth = ([costs, gives]) => -(costs.districts ?? 0) * (0.6 + 2 * hurt(s)) - (costs.goodwill ?? 0) / 20 - 1.5 * (costs.petition ?? 0) - (costs.next ? 1 + 2 * hurt(s) : 0) - (costs.now ? 3 : 0)
      + Math.min(gives.districts ?? 0, s.of - s.districts) + (gives.goodwill ?? 0) / 20 + (gives.ship ? (trade === 1 ? 2.5 : 0.5) : 0) + (gives.order ? Math.max(0, card(s, h.card ?? 'shell', trade)) : 0) + (gives.machine ? Math.max(0, part(s, h.part, trade)) : 0) + (gives.drill ? 1.5 : 0)
    return `answer:${best(v.answers.filter((q) => can(`answer:${q.id}`)), (q) => worth(STOPS[h.hail].choices[q.id])).id}`
  }
  const drills = keys.filter((k) => k.startsWith('drill:')), drill = drills.length && best(drills, (k) => { const id = k.slice(6); return card(s, id, trade) + (T.cards[id] ? 1 : 0) + (id === 'shell' ? 0.5 : 0) })
  if (v.asks === 'drill') return drill
  if (v.stop.kind === 'wreck' && w.keep?.[0] === undefined && h.finds) { const f = h.finds[0]; return can((f.card ? card(s, f.card, trade) : f.part ? part(s, f.part, trade) : 1) > 0 ? 'keep:0' : 'leave:0') }
  if (v.stop.kind === 'quiet' && v.watches.left) { const missing = v.then.of - v.then.districts; const k = (missing >= (v.watches.left > 2 ? 4 : 1) && can('mend')) || (v.watches.left >= QUIET.drill.watches && drill) || can('answer') || (missing > 0 && can('mend')); if (k) return k }
  if (v.stop.kind === 'works' && !(w.buys ?? []).length) { const p = best(h.stock.filter((q) => can(`buy:${q.id}`)), (q) => part(s, q.id, trade)); if (p && part(s, p.id, trade) >= 1 && p.price <= s.goodwill && WORKS.price) return `buy:${p.id}` }
  if (v.asks === 'course') {
    const left = v.then.districts / v.then.of, likes = { quiet: left < 0.75 ? 6 : 3, works: s.goodwill >= 40 ? 5 : 2, hail: 3, wreck: 4, fight: left > 0.5 ? 4 : 1, hard: left >= 0.67 ? 5 : -5 }, row = v.course.next === null ? s.at : s.at + 1, to = v.course.next === null ? v.course.nexts : v.course.afters
    const like = (r, l) => { const q = s.chart.rows[r][l]; return likes[q.kind] + (q.trade === trade ? 1 : 0) }
    return `${v.course.next === null ? 'next' : 'after'}:${best(to, (l) => like(row, l))}`
  }
  return 'sail'
}
/** One road to its end: { won, at: the stop where it ended, log: every fight, parts, deck }. */
export function sail(seed, who) {
  const trade = TRADE ? +TRADE : seed % 3; let s = R.start(seed, HOW), n = 0; if (ONLY && ONLY !== 'none') s = { ...s, [T.ways.includes(ONLY) ? 'ways' : 'parts']: [ONLY] }
  while (!R.over(s)) {
    if (n++ > 900) throw Error(`no end: ${seed} ${JSON.stringify(s.want)}`)
    if (s.place === 'fight') { let f = s.fight; dice(f); for (let t = 0; t < 40 && !toy.over(f); t++) { f = PLAYERS[who](f); delete f.did; delete f.log; C.listen(null); C.end(f) } if (!toy.over(f)) f.over = 'lost'; s = R.stands(s, f, true) } else s = R.step(s, stop(s, trade)).state
  }
  return { won: s.end === 'won', at: s.at, trade, log: s.log.map(({ at, kind, id, before, left }) => [at, kind, id, before, left]), parts: [...s.parts, ...s.ways], deck: s.deck.length, drilled: s.deck.filter((id) => id.endsWith('*')).length }
}
if (a === 'job') { const out = []; for (let i = +c; i <= +d; i++) out.push([e, sail(+FROM + i, e)]); console.log(JSON.stringify(out)); process.exit() }
if (a) {
  const all = {}, mean = (l) => (l.length ? l.reduce((x, y) => x + y, 0) / l.length : 0)
  await queue(fileURLToPath(import.meta.url), (b ?? 'THREE,TWO,ATEASE').split(',').flatMap((who) => Array.from({ length: +a }, (_, i) => ['x', i + 1, i + 1, who])), (out) => { for (const [who, q] of out) (all[who] ??= []).push(q) })
  for (const [who, l] of Object.entries(all)) {
    const wall = R.HARBOR.rows + 1, reach = l.filter((q) => q.log.some((f) => f[0] === wall)), rows = Array.from({ length: wall + 1 }, (_, r) => l.flatMap((q) => q.log.filter((f) => f[0] === r)))
    console.log(`${ONLY ? `${ONLY}, ` : ''}${who}: ${l.length} roads${TRADE ? ` of ${T.trades[TRADE]}` : ''}. Through: ${Math.round(100 * l.filter((q) => q.won).length / l.length)} of 100. At the wall: ${Math.round(100 * reach.length / l.length)}, with ${mean(reach.map((q) => q.log.at(-1)[3])).toFixed(1)} districts. ${TRADE ? '' : `By trade: ${[0, 1, 2].map((t) => { const m = l.filter((q) => q.trade === t); return `${T.trades[t]} ${Math.round(100 * m.filter((q) => q.won).length / m.length)}` }).join(', ')}`}`)
    console.log(`  ${mean(l.map((q) => q.log.length)).toFixed(1)} fights a road, ${mean(l.map((q) => q.deck)).toFixed(0)} cards, ${mean(l.map((q) => q.drilled)).toFixed(1)} drilled, ${mean(l.map((q) => q.parts.length)).toFixed(1)} parts`)
    console.log('  stop    fights   comes with   costs   ended here'); rows.forEach((f, r) => { if (f.length) console.log(`  ${(r === wall ? 'wall' : String(r)).padEnd(6)} ${String(f.length).padStart(6)} ${mean(f.map((q) => q[3])).toFixed(1).padStart(11)} ${mean(f.map((q) => q[3] - q[4])).toFixed(1).padStart(8)} ${String(f.filter((q) => q[4] <= 0).length).padStart(8)}`) })
    const lost = l.filter((q) => q.won).map((q) => q.log.reduce((n, f) => n + f[3] - f[4], 0)); if (lost.length) console.log(`  who came through lost ${mean(lost).toFixed(1)} districts on the way, at least ${Math.min(...lost)}; ${lost.filter((n) => !n).length} of ${lost.length} none; and left the wall with ${mean(l.filter((q) => q.won).map((q) => q.log.at(-1)[4])).toFixed(1)}`)
    console.log(`  where they ended: ${l.filter((q) => !q.won).map((q) => { const f = q.log.at(-1); return `${['Side', 'Boats', 'Back'][q.trade]} ${f[0] === wall ? 'wall' : `${f[0]} ${f[2].replace('road.', '')}`} with ${f[3]}` }).join(', ')}`)
    const by = {}; for (const f of l.flatMap((q) => q.log)) (by[f[2]] ??= []).push(f); console.log(`  what each costs: ${Object.entries(by).sort().map(([id, f]) => `${id.replace('road.', '')} ${mean(f.map((q) => q[3] - q[4])).toFixed(1)}${f.some((q) => q[4] <= 0) ? ` (${f.filter((q) => q[4] <= 0).length} of ${f.length} ended)` : ''}`).join(', ')}`)
  }
}
