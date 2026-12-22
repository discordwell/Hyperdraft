// Is the second offer a choice? Whole voyages on Hard, played by THREE: the first card by lot, then two fights, and from that very offer the last fight four times, with each of the three cards and with none, all with the same part.
//   node fullside/count/offer.mjs <voyages>      FROM: the first seed, 500. FOES=hard. OUT: a file for every voyage by itself
// The plans are the pools of VOYAGE.cards, and the card that fits is the one of the plan of the first card. So nothing differs but the second card.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as R from '../rules.mjs'
import * as V from '../../board/voyage.js'
import { play, queue } from './count.mjs'

const { FROM = 500, FOES = 'hard', OUT } = process.env, [, , a, b, c] = process.argv, pools = R.VOYAGE.cards, plan = (x) => pools.findIndex((p) => p.includes(x))
const die = (seed, leg) => (Math.imul(seed * 77 + leg + 5, 2654435761) >>> 0) / 4294967296
/** { first, lights, won: { card: 0 or 1 } }, or null when she does not come so far. */
function sail(seed) {
  let v = V.sail(R, seed, FOES), first
  for (const leg of [0, 1]) {
    const s = play(V.fight(R, v), 'THREE'); if (!s.won) return null
    v = V.beaten(R, v, s.end); if (!leg) { first = v.offer.cards[Math.floor(die(seed, 0) * 3)]; v = V.take(v, first) }
  }
  const part = v.offer.parts[Math.floor(die(seed, 1) * v.offer.parts.length)]
  return { seed, first, part, lights: v.lights, won: Object.fromEntries([...v.offer.cards, 'none'].map((card) => [card, play(V.fight(R, V.take(v, card === 'none' ? null : card, part)), 'THREE').won ? 1 : 0])) }
}
if (a === 'job') { const out = []; for (let seed = +b; seed <= +c; seed++) out.push(sail(seed)); console.log(JSON.stringify(out)); process.exit() }
const got = [], jobs = []; for (let i = 1; i <= +a; i += 2) jobs.push([+FROM + i, +FROM + Math.min(+a, i + 1)])
await queue(fileURLToPath(import.meta.url), jobs, (out) => got.push(...out))
if (OUT) writeFileSync(OUT, JSON.stringify(got))
const there = got.filter(Boolean), mean = (l) => l.reduce((x, y) => x + y, 0) / Math.max(1, l.length), pc = (l) => `${Math.round(100 * mean(l))}`
const fits = (q) => Object.keys(q.won).find((x) => x !== 'none' && plan(x) === plan(q.first)), others = (q) => Object.keys(q.won).filter((x) => x !== 'none' && plan(x) !== plan(q.first))
const fit = (q) => q.won[fits(q)], wrong = (q) => mean(others(q).map((x) => q.won[x])), off = (l) => { const m = mean(l); return (100 * Math.sqrt(mean(l.map((x) => (x - m) ** 2)) / Math.max(1, l.length))).toFixed(0) }
const line = (l) => `the plan's card ${pc(l.map(fit))}, a wrong one ${pc(l.map(wrong))}, none ${pc(l.map((q) => q.won.none))} (the plan's against a wrong one ${off(l.map((q) => fit(q) - wrong(q)))} off either way)`
console.log(`${there.length} of ${got.length} voyages come to the last fight, with ${mean(there.map((q) => q.lights)).toFixed(1)} lights. Won of 100 with ${line(there)}`)
pools.forEach((p, i) => { const l = there.filter((q) => plan(q.first) === i); console.log(`  ${p.join('/')} first, ${l.length} times: ${line(l)}`) })
for (const [name, l] of [['the same card again', there.filter((q) => fits(q) === q.first)], ['another card of its plan', there.filter((q) => fits(q) !== q.first)]]) console.log(`  the plan's card is ${name}, ${l.length} times: ${line(l)}`)
for (const x of pools.flat()) { const own = there.filter((q) => fits(q) === x), not = there.filter((q) => others(q).includes(x)), gain = (l) => `${pc(l.map((q) => q.won[x]))} against ${pc(l.map((q) => q.won.none))} with none (${l.length})`; console.log(`  ${x.padEnd(9)} fits: ${gain(own)}; does not: ${gain(not)}`) }
