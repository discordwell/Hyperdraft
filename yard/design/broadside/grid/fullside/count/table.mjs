// Which card goes with which: two of every card and then two of every other one, or nothing, in the last fights on Hard, on the same seeds, with the same part by lot for a seed. The second card lies in the first hand, as after an offer.
//   node fullside/count/table.mjs <seeds>      12 of them, 864 fights, take 6 minutes on eight cores; one field of the table is then 14 off either way, a mean of a line 3 to 5. LIGHTS=9, FROM=100, OUT: every fight by itself
// The plans are the pools of VOYAGE.cards. The same card again stands there too, though an offer never brings it (VOYAGE.fresh).
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as R from '../rules.mjs'
import { play, queue } from './count.mjs'
const { LIGHTS = 9, FROM = 100, OUT } = process.env, [, , a, b, c, d] = process.argv, pools = R.VOYAGE.cards, all = pools.flat(), plan = (x) => pools.findIndex((p) => p.includes(x)), parts = R.VOYAGE.parts.map((p) => p.id)
if (a === 'job') {
  const [x, y] = b.split('+'), out = []
  for (let i = +c; i <= +d; i++) { const seed = +FROM + i, more = y === 'none' ? [] : [y, y]; out.push([x, y, i, play(R.start(seed, i % 2 ? 'three' : 'behind', 'hard', { deck: [...R.DECKS.first, x, x, ...more], parts: [parts[Math.floor(i / 2) % parts.length]], lights: +LIGHTS, taken: more }), 'THREE').won ? 1 : 0]) }
  console.log(JSON.stringify(out)); process.exit()
}
const got = [], jobs = []; for (let i = 1; i <= +a; i += 4) for (const x of all) for (const y of [...all, 'none']) jobs.push([`${x}+${y}`, i, Math.min(+a, i + 3)])
await queue(fileURLToPath(import.meta.url), jobs, (out) => got.push(...out)); if (OUT) writeFileSync(OUT, JSON.stringify(got))
const of = (f) => { const l = got.filter(f); return Math.round(100 * l.reduce((n, q) => n + q[3], 0) / Math.max(1, l.length)) }, same = ([x, y]) => x === y, own = ([x, y]) => x !== y && plan(x) === plan(y), wrong = ([x, y]) => y !== 'none' && plan(x) !== plan(y), none = ([, y]) => y === 'none'
const line = (g) => `another of its plan ${of((q) => own(q) && g(q))}, the same again ${of((q) => same(q) && g(q))}, a wrong one ${of((q) => wrong(q) && g(q))}, none ${of((q) => none(q) && g(q))}`
console.log(`${got.length} fights. Won of 100 with ${line(() => true)}`)
pools.forEach((p, i) => console.log(`  ${p.join('/')} first: ${line((q) => plan(q[0]) === i)}`))
console.log(`${'second:'.padStart(18)} ${[...all, 'none'].map((y) => y.padStart(9)).join('')}`)
for (const x of all) console.log(`  ${`${x} first`.padEnd(16)} ${[...all, 'none'].map((y) => `${of((q) => q[0] === x && q[1] === y)}${plan(x) === plan(y) ? '*' : ' '}`.padStart(9)).join('')}`)
for (const [i, p] of parts.entries()) console.log(`  with ${p}: ${line((q) => Math.floor(q[2] / 2) % parts.length === i)}`)
