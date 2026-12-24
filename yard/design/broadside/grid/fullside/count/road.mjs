// What a fight of the road costs her: lights of 12, on Hard, for a player with nearly the first deck.
//   node fullside/count/road.mjs <seeds> [fight,fight]     every fight of ../road.mjs, or these, with each of three decks; 12 seeds are a minute on eight cores
// WHO=THREE,TWO. LIGHTS=12 when the fight begins. A lost fight counts as all of them. MORE=2: two of each of the two cards of a plan, as she is after some stops. PARTS=a~b on her deck. NEXT=tailed.
import { fileURLToPath } from 'node:url'
import * as R from '../rules.mjs'
import { play, queue } from './count.mjs'
const { MORE = 1, WHO = 'THREE', LIGHTS = 12, PARTS = '', NEXT = '' } = process.env, [, , a, b, c, d, e, f] = process.argv
const DECKS = [['double', 'breath'], ['barge', 'bombers'], ['trap', 'grudge']] // the first deck and one card of each of two offers
if (a === 'job') {
  const out = []
  for (let i = +c; i <= +d; i++) { const seed = 900 + i, q = play(R.start(seed, b, 'hard', { deck: [...R.DECKS.first, ...Array(+MORE).fill(DECKS[e]).flat()], parts: PARTS.split('~').filter(Boolean), lights: +LIGHTS, of: 12, next: NEXT.split(',').filter(Boolean) }), f); out.push([+e, q.won ? +LIGHTS - q.end.hull : +LIGHTS, q.won ? 1 : 0, q.turns, q.wheel, q.end.lost]) }
  console.log(JSON.stringify(out)); process.exit()
}
const all = [...R.LINEUPS, ...R.ROAD.lineups].map((l) => l.id), ids = b ? b.split(',') : R.ROAD.lineups.map((l) => l.id), got = {}, jobs = []
for (const id of ids) { if (!all.includes(id)) throw Error(`no fight ${id}`); for (const who of WHO.split(',')) for (const k of DECKS.keys()) for (let i = 1; i <= +a; i += 6) jobs.push([id, i, Math.min(+a, i + 5), k, who]) }
await queue(fileURLToPath(import.meta.url), jobs, (out, [id, , , , who]) => (got[`${id} ${who}`] ??= []).push(...out))
const mean = (l, k) => l.reduce((n, q) => n + q[k], 0) / Math.max(1, l.length)
console.log('fight'.padEnd(20), 'costs   by deck: great, boats, back    nothing  5 or more  lost   turns  wheel')
for (const id of ids) for (const who of WHO.split(',')) { const l = got[`${id} ${who}`], pc = (g) => `${Math.round(100 * l.filter(g).length / l.length)}`.padStart(3); console.log(`${who === 'THREE' ? id : `  ${who}`}`.padEnd(20), mean(l, 1).toFixed(1).padStart(4), '        ', DECKS.map((_, k) => mean(l.filter((q) => q[0] === k), 1).toFixed(1).padStart(5)).join(''), '           ', pc((q) => q[1] <= 0), '    ', pc((q) => q[1] >= 5), '    ', pc((q) => !q[2]), '  ', mean(l, 3).toFixed(1).padStart(4), '  ', mean(l, 4).toFixed(1)) }
