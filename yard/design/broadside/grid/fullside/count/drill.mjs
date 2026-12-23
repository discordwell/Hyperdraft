// What a card gives: districts left after the last fights on Hard, with it and without, on the same seeds. A lost fight leaves none.
//   node fullside/count/drill.mjs <fights> [card,card]          drilled: every copy of it in the deck of its own plan is the drilled one; those of no plan in all three decks by turns
//   ADD=2 node fullside/count/drill.mjs <fights> [card,card]    offered: so many copies more, in the deck of its own plan and in each of the two others; `reckon*` is the drilled one
//   ADD=1 node fullside/count/drill.mjs <fights> doors,mast     a part by its name: on her deck, with each of the three decks
// LIGHTS=30 for ADD: with 12, a deck that loses can lose no more and one that wins unhurt can win no more, and a card gives nothing there (2026-12-23).
// The decks: the first one, two of each of two cards of the plan, and for The Boats a Roll Call. 48 fights of one card in one deck are half a minute on eight cores, and then a mean is about 0.6 off.
// LIGHTS=12, FROM=0, WHO=THREE. L: which fights, by turns.
import { fileURLToPath } from 'node:url'
import { SEAT } from '../core.mjs'
import * as R from '../rules.mjs'
import { play, queue } from './count.mjs'
const { LIGHTS = 12, FROM = 0, WHO = 'THREE', L = 'three,behind', ADD = 0 } = process.env, [, , a, b, c, d, e] = process.argv, T = R.ROAD.drilled, fights = L.split(',')
const PLANS = [['breath', 'breath', 'double', 'double'], ['bombers', 'bombers', 'barge', 'barge', 'lamp'], ['trap', 'trap', 'grudge', 'grudge']].map((more) => [...R.DECKS.first, ...more])
if (a === 'job') {
  const part = SEAT[c] && c, deck = c === 'none' || part ? PLANS[b] : +ADD ? [...PLANS[b], ...Array(+ADD).fill(c)] : PLANS[b].map((x) => (x === c ? T[c] : x))
  const out = []; for (let i = +d; i <= +e; i++) { const q = play(R.start(+FROM + i, fights[i % fights.length], 'hard', { deck, parts: part ? [part] : [], lights: +LIGHTS, of: 12 }), WHO); out.push([+b, i, q.won ? q.end.hull : 0]) }
  console.log(JSON.stringify(out)); process.exit()
}
const plan = (id) => R.ROAD.cards[id.replace('*', '')]?.[0], cards = b ? b.split(',') : +ADD ? Object.keys(R.ROAD.cards) : Object.keys(T).filter((id) => PLANS.some((p) => p.includes(id))), got = {}, jobs = []
const decks = (id) => (+ADD || plan(id) === undefined ? [0, 1, 2] : [plan(id)]), n = (id) => Math.ceil(+a / (+ADD ? 1 : decks(id).length)), add = (p, id, n) => { for (let i = 1; i <= n; i += 4) jobs.push([p, id, i, Math.min(n, i + 3)]) }
for (const p of new Set(cards.flatMap(decks))) add(p, 'none', +a)
for (const id of cards) for (const p of decks(id)) add(p, id, n(id))
await queue(fileURLToPath(import.meta.url), jobs, (out, [, id]) => { for (const [p, i, left] of out) (got[id] ??= {})[`${p}.${i}`] = left })
const mean = (l) => l.reduce((x, y) => x + y, 0) / l.length
/** What card id gives in these decks: the mean, how far off it may be, and in how many fights it changed anything. */
const gives = (id, ps) => { const k = Object.keys(got[id]).filter((q) => ps.includes(+q[0])), diff = k.map((q) => got[id][q] - got.none[q]), m = mean(diff); return { without: mean(k.map((q) => got.none[q])), m, off: Math.sqrt(mean(diff.map((x) => (x - m) ** 2)) / k.length), other: 100 * mean(diff.map((x) => +(x !== 0))) } }
const say = ({ m, off }) => `${m >= 0 ? '+' : ''}${m.toFixed(1)} (${off.toFixed(1)})`.padStart(12)
if (+ADD) {
  console.log(`left with none: ${[0, 1, 2].map((p) => `${R.ROAD.trades[p]} ${mean(Object.keys(got.none).filter((q) => +q[0] === p).map((q) => got.none[q])).toFixed(1)}`).join(', ')}\n${ADD} more of   in its own deck   in the others     ${R.ROAD.trades.join(' | ')}`)
  for (const id of cards) console.log(id.padEnd(12), (SEAT[id] ? '' : say(gives(id, [plan(id)]))).padStart(14), say(gives(id, [0, 1, 2].filter((p) => p !== plan(id)))).padStart(18), '     ', [0, 1, 2].map((p) => say(gives(id, [p]))).join(''))
} else {
  console.log('drilled    left without   gives (off by)   another fight in')
  for (const id of cards) { const q = gives(id, decks(id)); console.log(id.padEnd(10), q.without.toFixed(1).padStart(8), say(q).padStart(18), `${Math.round(q.other)} of 100`.padStart(18)) }
}
