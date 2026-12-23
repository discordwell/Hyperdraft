// The five positions she is learned in and the moving pictures of "Where to be", as states of our own rules. The words are ../names/shadow.json.
import { CARDS, W, newFight, settle } from './core.mjs'
import { LESSONS, WHERE } from './words.mjs'

/** foes: [kind, x, y, face, { held, aims, count, to: [x, y, face] }]. bays and tugs by number: 0 to 2 port from the bow, 3 to 5 starboard. She lies along the board with her middle at `at`. */
export function board(foes, { at = [6, 6], face = 0, bays = {}, tugs = [], hand = [], deck = [], orders = 1, steam = 0, helm = null, torps = [], wake = [], late = [] } = {}) {
  const s = newFight(1, foes.map(([kind, x, y, f]) => [0, kind, x, y, f]), { deck: [] })
  const [ox, oy] = [s.ox, s.oy]; Object.assign(s, { many: 0, x: at[0] - ox, y: at[1] - oy, face, orders, steam, helm, late, wake: wake.map(([x, y]) => (y - oy) * W + x - ox), hand: hand.map((id, i) => ({ uid: `1.${i}`, id })), deck })
  for (const [b, c] of Object.entries(bays)) { const [card, waited = 0] = [c].flat(); s.bays[b] = { card, takes: card === 'shutter' ? 2 : 1, waited } }
  for (const b of tugs) s.tugs[b] = { id: s.next++, holds: CARDS.tug.holds, card: 'tug' }
  s.torps = torps.map(([x, y, f]) => ({ id: s.next++, kind: 'torpedo', x: x - ox, y: y - oy, face: f }))
  s.foes.forEach((f, i) => { const [, x, y, way, more = {}] = foes[i]; Object.assign(f, { x: x - ox, y: y - oy, face: way, aims: more.aims ?? 0, held: more.held ?? 0, count: more.count ?? 0 }) })
  settle(s); s.foes.forEach((f, i) => { const to = foes[i][4]?.to; if (to) f.to = { ...f.to, x: to[0] - ox, y: to[1] - oy, face: to[2] } })
  return s
}
const side = (c) => ({ 0: c, 1: c, 2: c })
const card = (k) => k.startsWith('card:'), on = (k, b) => card(k) && k.split(':')[2] === String(b), which = (k, i) => k.startsWith(`card:1.${i}:`), wheel = (k) => k.startsWith('wheel:')

export const lessons = [
  { state: board([['freighter', 10, 3, 1, { held: 2, count: 1 }]]), open: wheel, right: (k) => k === 'wheel:-1', then: (k) => (k === 'wheel:-1' ? ['end', 'end'] : ['end', 'end', 'end']) },
  { state: board([['freighter', 6, 2, 1, { aims: 1, to: [7, 2, 1] }], ['toll', 5, 3, 1, { aims: 1, to: [5, 2, 1] }]], { hand: ['shutter', 'charge'] }), open: card, right: (k) => which(k, 0) && on(k, 1), then: () => ['end'] },
  { state: board([['freighter', 8, 2, 1, { to: [8, 2, 1] }]], { bays: { 0: 'charge', 1: 'charge' }, hand: ['charge'], orders: 2 }), open: (k) => k === 'fire' || card(k), right: (k) => on(k, 2), then: (k) => (card(k) ? ['fire', 'end'] : ['end']) },
  { state: board([['toll', 9, 3, 1, { aims: 1, to: [11, 3, 1] }], ['depot', 0, 8, 0, { count: 1 }]], { at: [9, 6], bays: { 1: 'shutter' }, hand: ['fighters'], torps: [[3, 6, 0]] }), open: card, right: (k) => k.includes(':s'), then: () => ['end'] },
  { state: board([['freighter', 6, 9, 3, { aims: 1, to: [7, 9, 3] }]], { hand: ['charge', 'gust'], steam: 1 }), open: card, right: (k) => on(k, 4), then: () => ['end'] },
].map((l, i) => ({ ...LESSONS[i], ...l }))

const scenes = [
  [{ state: board([['depot', 11, 6, 2, { count: 1 }]], { at: [5, 6], bays: side(['breath', 2]), orders: 2 }), keys: ['wheel:1', 'end', 'fire', 'end'] }],
  [{ state: board([['freighter', 7, 3, 1, { count: 1, to: [7, 3, 1] }]], { bays: { 1: 'hook' }, orders: 2 }), keys: ['wheel:-1', 'end', 'end'] }],
  [{ state: board([['chaser', 8, 4, 1, { count: 1, to: [8, 4, 1] }], ['toll', 7, 9, 3, { to: [7, 9, 3] }]], { at: [5, 6], bays: { 0: 'double', 1: 'charge', 4: 'charge' }, orders: 2 }), keys: ['fire', 'end'] }],
  [{ state: board([['freighter', 8, 2, 1, { count: 1, to: [8, 2, 1] }]], { bays: { 0: 'charge', 1: 'charge' } }), keys: ['fire', 'end'] }, { state: board([['freighter', 8, 2, 1, { count: 1, to: [8, 2, 1] }]], { bays: side('charge') }), keys: ['fire', 'end'] }],
  [{ state: board([['freighter', 7, 3, 1, { held: 3 }]], { at: [5, 6], bays: { 1: 'shutter' } }), keys: ['end', 'end'] }, { state: board([['freighter', 7, 3, 1, { held: 3 }]], { at: [5, 6], bays: { 1: 'charge' } }), keys: ['fire', 'end', 'end'] }],
  [{ state: board([['toll', 7, 3, 1, { to: [7, 3, 1] }], ['freighter', 7, 9, 3, { count: 0, to: [7, 9, 3] }]], { at: [5, 6], bays: { 1: 'charge' }, deck: ['charge', 'charge'], orders: 1 }), keys: ['fire', 'end', 'card:2.0:4', 'end'] }],
  [{ state: board([['freighter', 5, 9, 3, { aims: 1, count: 1 }]], { at: [5, 6], bays: { 4: 'shutter', 0: 'charge' }, hand: ['double', 'charge'], orders: 2 }), keys: ['card:1.0:1', 'card:1.1:2', 'end'] }],
  [{ state: board([['freighter', 8, 3, 1, { aims: 1, to: [10, 3, 1] }]], { at: [9, 6], bays: { 1: 'shutter' }, wake: [2, 3, 4].flatMap((y) => [5, 6, 7, 8, 9, 10, 11].map((x) => [x, y])) }), keys: ['end'] }],
]
export const where = WHERE.map((p, i) => ({ ...p, scenes: scenes[i] }))
