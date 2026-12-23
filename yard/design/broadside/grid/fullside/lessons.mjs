// The five positions of the design's refresher and the eight pictures of "Where to be", as states of our own rules. The words are ../names/fullside.json.
import { newFight, plans } from './core.mjs'
import { LESSONS, WHERE } from './words.mjs'

/** foes: [kind, f, l, timer, where it goes]; port and starboard: the guns from the bow, 1 to 5, as { 2: 'shell' }; all of them are ready. 'worn' is a Shutter that has taken a hit. */
export function board(foes, { port = {}, starboard = {}, hand = [], orders = 3, late = [{ t: 99, kind: 'toll', f: 0, l: 4 }] } = {}) { // somebody is always still to come: the last one alone would turn away
  const s = newFight(1, foes.map(([kind, f, l]) => [0, kind, f, l]), { deck: [] })
  s.pieces.forEach((p, i) => { const [, f, l, wait] = foes[i]; Object.assign(p, { f, l, home: l < 0 ? -1 : 1, wait: wait ?? p.wait }); if (p.kind === 'fireboat') p.row = f })
  for (const [S, guns] of [['L', port], ['R', starboard]]) for (const [n, card] of Object.entries(guns)) s.guns[S][n - 1] = { card: card === 'worn' ? 'shutter' : card, ready: 1, waited: 0, holds: card === 'shutter' ? 2 : 1 }
  s.hand = hand.map((id, i) => ({ uid: `1.${i}`, id })); s.orders = orders; s.late = late; s.over = null
  plans(s); s.pieces.forEach((p, i) => { if (foes[i][4]) p.to = foes[i][4] })
  return s
}
const all = (card, ...guns) => Object.fromEntries(guns.map((g) => [g, card])), five = all('shell', 1, 2, 3, 4, 5)
const card = (k) => k.startsWith('card:'), into = (...guns) => (k) => guns.includes(k.split(':')[2]), sideOf = (k) => (k.split(':')[2][0] === 'L' ? 'fire:port' : 'fire:starboard')

export const lessons = [
  { state: board([['toll', 1, -4, 0]], { hand: ['shell'], orders: 1 }), open: card, right: into('L1'), then: () => ['end'] },
  { state: board([['toll', 1, 4, 1, [-1, 4]]], { hand: ['shell'], orders: 1 }), open: card, right: into('R3'), then: (k) => ['end', sideOf(k)] },
  { state: board([['torpedoer', 0, -6, 2, [0, -6]]], { port: all('shell', 2, 3), hand: ['shell'], orders: 1 }), open: (k) => k === 'fire:port' || (card(k) && k.includes(':L')), right: card, then: (k) => (card(k) ? ['end', 'fire:port'] : []) },
  { state: board([['pilot', -5, 1, 2]], { starboard: all('shell', 2, 3, 4), orders: 1 }), open: (k) => k.startsWith('wheel:'), right: (k) => k === 'wheel:1', then: () => ['end', 'end', 'fire:starboard'] },
  { state: board([['fireboat', 0, -4, 0]], { port: all('shell', 1, 2, 3), hand: ['shutter'], orders: 1 }), open: (k) => card(k) && k.includes(':L'), right: into('L3'), then: () => ['end'] },
].map((l, i) => ({ ...LESSONS[i], ...l }))

const scenes = [
  [{ state: board([['toll', 1, -4, 1]], { port: five }), keys: ['fire:port'] }],
  [{ state: board([['fireboat', 0, -4, 1], ['toll', 2, -4, 2]], { port: all('shell', 1, 2, 3) }), keys: ['fire:port', 'end', 'end'] }],
  [{ state: board([['pilot', -5, 1, 3]], { starboard: all('shell', 1, 2, 3) }), keys: ['wheel:1', 'end', 'end', 'fire:starboard'] }],
  [{ state: board([['fireboat', 0, -4, 3]], { port: all('shell', 1, 2, 3) }), keys: ['fire:port'] }, { state: board([['fireboat', 0, -4, 3]], { port: all('shell', 1, 2, 3, 4) }), keys: ['fire:port'] }],
  [{ state: board([['toll', 2, -4, 2]], { port: all('shell', 1, 2, 3, 5), hand: ['shell'] }), keys: ['end', 'card:2.0:L3', 'end', 'fire:port'] }],
  [{ state: board([['fireboat', 0, -4, 1], ['pilot', -5, 1, 3]], { port: all('shutter', 3, 4), starboard: all('shell', 1, 2), hand: ['shell', 'shell', 'shell'] }), keys: ['card:1.0:R2', 'card:1.1:R3', 'wheel:1', 'end', 'end', 'fire:starboard'] }],
  [{ state: board([['breaker', 0, 6, 9]]), keys: ['wheel:1', 'end', 'end', 'end'] }],
  [{ state: board([['toll', 2, -4, 0], ['fireboat', 0, -4, 2]], { port: { 1: 'worn', ...all('shell', 2, 3, 4, 5) } }), keys: ['end', 'fire:port'] }],
]
export const where = WHERE.map((p, i) => ({ ...p, scenes: scenes[i] }))
