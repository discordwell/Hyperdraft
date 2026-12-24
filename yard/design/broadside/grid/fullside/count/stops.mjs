// What the fights of the road cost two people who won it on Hard, with the cards and parts they had at each stop. Both came through on 2026-12-23, the first with 12 of 12, the second with 4.
//   node fullside/count/stops.mjs <seeds> [stop,stop] [fight,fight]     2 seeds of all are about a minute on eight cores. Stops: 1 to 8, and 10 is the wall. DETAIL=1: fight by fight. WHO=THREE
// The lead, that day: "Do not count by THREE with the first deck any more … From stop 3 on a plain fight should cost such a deck about 2 of 12, a hard one 4, the Chain 5; the first stop may stay mild, and none of it on turn one without a choice."
import { fileURLToPath } from 'node:url'
import * as R from '../rules.mjs'
import { play, queue } from './count.mjs'
const { WHO = 'THREE', DETAIL, FROM = 0 } = process.env, [, , a, b, c, d, e, f] = process.argv, WALL = 10
/** From which stop on they had it: a card, a part, or a card in the place of another. */
export const PEOPLE = [
  { is: 'swings', cards: [[1, 'double'], [2, 'breath'], [3, 'bombers'], [3, 'breath*', 'breath'], [6, 'breath*', 'breath'], [7, 'double'], [WALL, 'breath']], parts: [[4, 'anchor'], [5, 'passage'], [8, 'magazine'], [8, 'battery']] },
  { is: 'one side', cards: [[1, 'double*'], [2, 'fighters'], [3, 'breath*', 'breath'], [4, 'lamp'], [5, 'bombers'], [6, 'shell*', 'shell'], [7, 'double'], [8, 'pays'], [WALL, 'weight'], [WALL, 'breath'], [WALL, null, 'shell']], parts: [[8, 'gallery'], [WALL, 'mast']] },
]
export function has(person, stop) {
  const deck = [...R.DECKS.first]; for (const [from, card, out] of PEOPLE[person].cards) if (from <= stop) { if (out) deck.splice(deck.indexOf(out), 1); if (card) deck.push(card) }
  return { deck, parts: PEOPLE[person].parts.filter(([from]) => from <= stop).map(([, id]) => id) }
}
const { fights, hard, last } = R.ROAD, at = (stop) => (stop === WALL ? last : stop === 1 ? fights.first : [...fights.trades.flat(), ...(stop > 3 ? hard.map((q) => q.id) : [])])
if (a === 'job') {
  const out = []
  for (let i = +e; i <= +f; i++) { const q = play(R.start(+FROM + 500 + i, d, 'hard', { ...has(+b, +c), lights: 12, of: 12, at: +c }), WHO); out.push([q.won ? 12 - q.end.hull : 12, q.turns]) }
  console.log(JSON.stringify(out)); process.exit()
}
if (a) {
  const stops = (b ?? '1,3,6,8,10').split(',').map(Number), only = c?.split(','), got = [], jobs = []
  for (const s of stops) for (const id of at(s)) if (!only || only.includes(id.replace('road.', ''))) for (const p of PEOPLE.keys()) jobs.push([p, s, id, 1, +a])
  await queue(fileURLToPath(import.meta.url), jobs, (out, [p, s, id]) => got.push(...out.map(([lost, turns]) => ({ p, s, id: id.replace('road.', ''), lost, turns }))))
  const mean = (l) => l.reduce((x, y) => x + y, 0) / l.length, of100 = (l, is) => Math.round(100 * l.filter(is).length / l.length)
  const say = (l) => (l.length ? `${mean(l.map((q) => q.lost)).toFixed(1)} (${of100(l, (q) => !q.lost)} nothing${l.some((q) => q.lost >= 12) ? `, ${of100(l, (q) => q.lost >= 12)} lost` : ''})` : '')
  console.log(`stop  fights  ${['both', ...PEOPLE.map((q) => q.is)].map((n) => n.padEnd(26)).join('')}turns`)
  for (const s of stops) for (const [kind, is] of [['plain', (q) => !/^(hard|last)/.test(q.id)], ['hard', (q) => /^hard/.test(q.id)], ['wall', (q) => /^last/.test(q.id)]]) {
    const l = got.filter((q) => q.s === s && is(q)); if (!l.length) continue
    console.log(`${String(s).padEnd(5)} ${kind.padEnd(7)} ${[l, ...PEOPLE.map((_, p) => l.filter((q) => q.p === p))].map((m) => say(m).padEnd(26)).join('')}${mean(l.map((q) => q.turns)).toFixed(1)}`)
    if (DETAIL) for (const id of [...new Set(l.map((q) => q.id))].sort()) console.log(`        ${id.padEnd(14)}${[l, ...PEOPLE.map((_, p) => l.filter((q) => q.p === p))].map((m) => say(m.filter((q) => q.id === id)).padEnd(26)).join('')}`)
  }
}
