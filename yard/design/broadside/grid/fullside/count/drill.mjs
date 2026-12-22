// What a drilled card gives: the last fights on Hard with a deck of each plan as it is, and with one card of it drilled, on the same seeds.
//   node fullside/count/drill.mjs <seeds> [card,card]      24 seeds are about three minutes on eight cores; two decks of 24 fights can be 14 of 100 apart by luck, the mean of three plans 8
// The decks: the first one, two of each of two cards of the plan, and for The Boats a Roll Call. ALL=1 drills every copy. LIGHTS=9, FROM=0, WHO=THREE. L: which fights, by turns.
import { fileURLToPath } from 'node:url'
import * as R from '../rules.mjs'
import { play, queue } from './count.mjs'
const { LIGHTS = 9, FROM = 0, WHO = 'THREE', ALL, L = 'three,behind' } = process.env, [, , a, b, c, d, e] = process.argv, T = R.ROAD.drilled, fights = L.split(',')
const DECKS = Object.fromEntries(Object.entries({ great: ['breath', 'breath', 'double', 'double'], boats: ['bombers', 'bombers', 'barge', 'barge', 'lamp'], back: ['trap', 'trap', 'grudge', 'grudge'] }).map(([plan, more]) => [plan, [...R.DECKS.first, ...more]]))
const deckOf = (plan, card) => { const deck = DECKS[plan]; return card === 'none' ? deck : ALL ? deck.map((x) => (x === card ? T[card] : x)) : deck.with(deck.lastIndexOf(card), T[card]) }
if (a === 'job') {
  const out = []; for (let i = +d; i <= +e; i++) out.push(play(R.start(+FROM + i, fights[i % fights.length], 'hard', { deck: deckOf(b, c), parts: [], lights: +LIGHTS, of: 12 }), WHO).won ? 1 : 0)
  console.log(JSON.stringify(out)); process.exit()
}
const cards = b ? b.split(',') : Object.keys(T), got = {}, jobs = [], plans = Object.keys(DECKS)
for (const card of ['none', ...cards]) for (const plan of plans) if (card === 'none' || DECKS[plan].includes(card)) for (let i = 1; i <= +a; i += 4) jobs.push([plan, card, i, Math.min(+a, i + 3)])
await queue(fileURLToPath(import.meta.url), jobs, (out, [plan, card]) => ((got[card] ??= {})[plan] ??= []).push(...out))
const pc = (l) => Math.round(100 * l.reduce((n, x) => n + x, 0) / l.length), base = Object.fromEntries(plans.map((p) => [p, pc(got.none[p])]))
console.log(`Won of 100, ${a} fights each, ${LIGHTS} lights`); console.log('drilled'.padEnd(10), ...plans.map((p) => p.padEnd(12)), 'gives in the mean'); console.log('none'.padEnd(10), ...plans.map((p) => `${base[p]}`.padEnd(12)))
for (const card of cards) { const gives = plans.filter((p) => got[card]?.[p]).map((p) => pc(got[card][p]) - base[p]); if (gives.length) console.log(card.padEnd(10), ...plans.map((p) => (got[card][p] ? `${pc(got[card][p])}  ${pc(got[card][p]) - base[p] >= 0 ? '+' : ''}${pc(got[card][p]) - base[p]}` : '').padEnd(12)), Math.round(gives.reduce((x, y) => x + y) / gives.length)) }
