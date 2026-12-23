// What a drilled card gives: districts left after the last fights on Hard, with every copy of it drilled and with none, on the same seeds.
//   node fullside/count/drill.mjs <fights> [card,card]      each card in the deck of its own plan, those of no plan in all three by turns; 48 fights are about four minutes on eight cores, and then a mean is 1 off either way
// The decks: the first one, two of each of two cards of the plan, and for The Boats a Roll Call. LIGHTS=12, FROM=0, WHO=THREE. L: which fights, by turns.
import { fileURLToPath } from 'node:url'
import * as R from '../rules.mjs'
import { play, queue } from './count.mjs'
const { LIGHTS = 12, FROM = 0, WHO = 'THREE', L = 'three,behind' } = process.env, [, , a, b, c, d, e] = process.argv, T = R.ROAD.drilled, fights = L.split(',')
const PLANS = [['breath', 'breath', 'double', 'double'], ['bombers', 'bombers', 'barge', 'barge', 'lamp'], ['trap', 'trap', 'grudge', 'grudge']].map((more) => [...R.DECKS.first, ...more])
if (a === 'job') {
  const out = []; for (let i = +d; i <= +e; i++) { const q = play(R.start(+FROM + i, fights[i % fights.length], 'hard', { deck: PLANS[b].map((x) => (x === c ? T[c] : x)), parts: [], lights: +LIGHTS, of: 12 }), WHO); out.push([+b, i, q.won ? q.end.hull : 0]) }
  console.log(JSON.stringify(out)); process.exit()
}
const cards = b ? b.split(',') : Object.keys(T).filter((id) => PLANS.some((p) => p.includes(id))), got = {}, jobs = [], own = (id) => (R.ROAD.cards[id] ? [R.ROAD.cards[id][0]] : [0, 1, 2])
for (const p of new Set(cards.flatMap(own))) for (let i = 1; i <= +a; i += 4) jobs.push([p, 'none', i, Math.min(+a, i + 3)])
for (const id of cards) for (const p of own(id)) for (let i = 1; i <= +a / own(id).length; i += 4) jobs.push([p, id, i, Math.min(+a / own(id).length, i + 3)])
await queue(fileURLToPath(import.meta.url), jobs, (out, [, id]) => { for (const [p, i, left] of out) (got[id] ??= {})[`${p}.${i}`] = left })
const mean = (l) => l.reduce((x, y) => x + y, 0) / l.length
console.log('drilled    left without, with   gives (off by)   another fight in')
for (const id of cards) { const k = Object.keys(got[id]), diff = k.map((q) => got[id][q] - got.none[q]), m = mean(diff), off = Math.sqrt(mean(diff.map((x) => (x - m) ** 2)) / k.length); console.log(id.padEnd(10), mean(k.map((q) => got.none[q])).toFixed(1).padStart(8), mean(k.map((q) => got[id][q])).toFixed(1).padStart(8), `${m >= 0 ? '+' : ''}${m.toFixed(1)}`.padStart(12), `(${off.toFixed(1)})`, `${Math.round(100 * mean(diff.map((x) => +(x !== 0))))} of 100`.padStart(18)) }
