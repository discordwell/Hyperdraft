// The five positions of the refresher and the eight moving pictures of "Where to be", as states of our own rules. The words are ../names/sixsides.json.
import N from '../names/sixsides.json' with { type: 'json' }
import { KINDS, start } from './rules.mjs'

/** on: ready cards on each side, counted to port from the bow. foes: [kind, q, r, heading, turns until it fires]; she lies at [0, 0] and heads along +q. hand: so many Charges. */
export function board({ on = [], foes = [], hand = 1, left = 1, guard = -1, ...more } = {}) {
  const cards = (n) => Array(n).fill('charge')
  return { ...start(1, 'first'), turn: 2, helm: 0, wheel: 0, left, hull: 12, side: Array.from({ length: 6 }, (_, i) => cards(on[i] ?? 0).map((id) => ({ id, fresh: false }))), fires: 0, guard, fighter: 0,
    foes: foes.map(([kind, q, r, h = 0, wait = 1], i) => ({ id: `f${i + 1}`, kind, q, r, h, wait: KINDS[kind].still ? 99 : wait, aim: wait <= 0 && KINDS[kind].hit > 0 })), torps: [], due: [{ kind: 'freighter', turn: 99, way: 0, off: 0, far: 7 }] /* somebody is always still to come, or the last ones would run out of the lesson */, next: 50, hand: cards(hand), draw: [], spent: [], ...more }
}
const to = (what) => (k) => k.startsWith(`${what}:`), is = (key) => (k) => k === key, lay = (i, n = 1) => `lay:charge#${n}:${i}`, swing = (w) => `wheel:charge#1:${w}`
const hulks = { on: [0, 1, 1, 0, 3, 3], foes: [['icebreaker', -6, 5, 0, 6], ['hulk', 8, 0], ['hulk', 7, -4]] }

export const lessons = [
  { state: board(hulks), open: (k) => to('wheel')(k) || k === 'end', right: is(swing(1)), wrong: (k) => N.lessons[0][k === 'end' ? 'late' : 'wrong'], also: [N.lessons[0].wait, 'end'], then: (k) => (k === 'end' ? [swing(1), 'end', 'end'] : k === swing(1) ? ['end', 'end', 'fire:4', 'fire:5', 'end'] : ['end', 'end', 'end']) },
  { state: board({ on: [0, 2, 2, 0, 2, 2], foes: [['freighter', 9, -6, 3, 2]] }), open: to('lay'), right: is(lay(1)), then: () => ['end', 'fire:1', 'end'] },
  { state: board({ on: [0, 0, 1], foes: [['tollBoat', 0, -4, 5, 0]] }), open: to('lay'), right: is(lay(2)), then: () => ['fire:2', 'end'] },
  { state: board({ on: [0, 3, 3], foes: [['icebreaker', 0, -3, 5, 0]], hand: 0 }), open: (k) => k === 'fire:1' || k === 'fire:2', right: is('fire:1'), then: () => ['end'] },
  { state: board({ foes: [['freighter', 8, 0, 3, 0], ['icebreaker', -1, 4, 1, 0]], hand: 0, guard: 2 }), open: to('guard'), right: is('guard:0'), then: () => ['end'] },
].map((l, i) => ({ ...N.lessons[i], ...l }))

const round = [5, 4, 3, 2, 1, 0].flatMap((i) => [`fire:${i}`, `hold:${i}`])
const scenes = [
  [{ state: board({ on: [1, 1, 1, 1, 1, 1], foes: [['tollBoat', 5, -4, 4, 1]] }), keys: [...round, 'fire:1', 'end'] }],
  [{ state: board({ on: [0, 0, 1], foes: [['tollBoat', 0, -4, 5, 0]] }), keys: [lay(2), 'fire:2', 'end'] }],
  [{ state: board(hulks), keys: ['see:1', 'see:2', 'see:3', swing(1), 'end', 'end', 'fire:4', 'fire:5', 'end'] }],
  [{ state: board({ on: [0, 3, 3], foes: [['icebreaker', 0, -3, 5, 0]] }), keys: ['fire:1', 'end'] }],
  [{ state: board({ on: [0, 2], foes: [['freighter', 7, -6, 4, 4]] }), keys: ['fire:1', 'end'] }, { state: board({ on: [0, 3], foes: [['freighter', 7, -6, 4, 4]] }), keys: ['fire:1', 'end'] }],
  [{ state: board({ on: [0, 1, 0, 0, 2, 0], hand: 2, left: 2, foes: [['tollBoat', 5, -4, 4, 1], ['icebreaker', -6, 5, 0, 6]] }), keys: ['fire:1', lay(4), swing(1), 'end', 'end', 'fire:4', 'end'] }],
  [{ state: board({ on: [0, 1, 1, 0, 1, 1], foes: [['tollBoat', 0, -4, 5, 0], ['tollBoat', -1, 4, 1, 0]] }), keys: ['fire:1', 'fire:2', 'fire:4', 'fire:5', 'end', 'end'] }],
  [{ state: board({ on: [0, 0, 0, 0, 0, 2], foes: [['tollBoat', 0, -4, 5, 0], ['freighter', 2, 6, 1, 3]] }), keys: [lay(5), 'end', 'fire:5', 'end'] }],
]
export const where = N.where.paragraphs.map(({ title, text }, i) => ({ title, text, scenes: scenes[i] }))
