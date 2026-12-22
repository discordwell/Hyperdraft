// The five positions she is learned in and the moving pictures of "Where to be", as states of our own rules. The words are ../names/shadow.json.
import { newFight, settle } from './core.mjs'
import { LESSONS, WHERE } from './words.mjs'

/** foes: [kind, x, y, face, { held, aims, count, to: [x, y, face] }]. bays and tugs by number: 0 to 2 port from the bow, 3 to 5 starboard. She lies along the board with her middle at `at`. */
export function board(foes, { at = [6, 6], face = 0, bays = {}, tugs = [], hand = [], deck = [], orders = 1, steam = 0, helm = null, torps = [], wake = [], late = [] } = {}) {
  const s = newFight(1, foes.map(([kind, x, y, f]) => [0, kind, x, y, f]), { deck: [] })
  Object.assign(s, { x: at[0], y: at[1], face, orders, steam, helm, late, wake: wake.map(([x, y]) => y * 16 + x), hand: hand.map((id, i) => ({ uid: `1.${i}`, id })), deck })
  for (const [b, c] of Object.entries(bays)) { const [card, waited = 0] = [c].flat(); s.bays[b] = { card, takes: card === 'shutter' ? 2 : 1, waited } }
  for (const b of tugs) s.tugs[b] = { id: s.next++, holds: 2, card: 'tug' }
  s.torps = torps.map(([x, y, f]) => ({ id: s.next++, kind: 'torpedo', x, y, face: f }))
  s.foes.forEach((f, i) => { const [, x, y, way, more = {}] = foes[i]; Object.assign(f, { x, y, face: way, aims: more.aims ?? 0, held: more.held ?? 0, count: more.count ?? 0 }) })
  settle(s); s.foes.forEach((f, i) => { const to = foes[i][4]?.to; if (to) f.to = { ...f.to, x: to[0], y: to[1], face: to[2] } })
  return s
}
const three = (card, q = 0) => ({ [q]: card, [q + 1]: card, [q + 2]: card })
const card = (k) => k.startsWith('card:'), on = (k, b) => card(k) && k.split(':')[2] === String(b), which = (k, i) => k.startsWith(`card:1.${i}:`), wheel = (k) => k.startsWith('wheel:')

export const lessons = [
  { state: board([['freighter', 10, 3, 1, { held: 2, count: 1 }]]), open: wheel, right: (k) => k === 'wheel:-1', then: (k) => (k === 'wheel:-1' ? ['end', 'end'] : ['end', 'end', 'end']) },
  { state: board([['freighter', 6, 2, 1, { aims: 1, to: [7, 2, 1] }]], { hand: ['shutter', 'charge'] }), open: card, right: (k) => which(k, 0) && on(k, 1), then: () => ['end'] },
  { state: board([['freighter', 8, 2, 1, { to: [8, 2, 1] }]], { bays: { 0: 'charge', 1: 'charge' }, hand: ['charge'], orders: 2 }), open: (k) => k === 'fire' || card(k), right: (k) => on(k, 2), then: (k) => (card(k) ? ['fire', 'end'] : ['end']) },
  { state: board([['toll', 6, 3, 1, { aims: 1, to: [8, 3, 1] }], ['depot', 13, 5, 2, { count: 1 }]], { bays: { 1: 'shutter' }, hand: ['fighters'], torps: [[12, 6, 2]] }), open: card, right: (k) => k.includes(':s'), then: () => ['end'] },
  { state: board([['freighter', 6, 9, 3, { aims: 1, to: [7, 9, 3] }]], { hand: ['charge', 'gust'], steam: 1 }), open: card, right: (k) => on(k, 4), then: () => ['end'] },
].map((l, i) => ({ ...LESSONS[i], ...l }))
export const where = []
