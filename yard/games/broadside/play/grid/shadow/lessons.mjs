// The positions she is learned in, as states of our own rules. The five of the toy went with its cards; new ones are laid with `board` when there are lessons for ships that go out.
import { W, newFight, settle } from './core.mjs'

/** foes: [kind, x, y, face, { held, aims, count, to: [x, y, face] }]. bays: { 0: 'gun' }, 0 to 2 port from the bow, 3 to 5 starboard. She lies along the board with her middle at `at`. */
export function board(foes, { at = [6, 6], face = 0, bays = {}, hand = [], deck = [], orders = 3, steam = 0, helm = null, torps = [], wake = [], late = [] } = {}) {
  const s = newFight(1, foes.map(([kind, x, y, f]) => [0, kind, x, y, f]), { deck: [] }), [ox, oy] = [s.ox, s.oy]
  Object.assign(s, { many: 0, x: at[0] - ox, y: at[1] - oy, face, orders, steam, helm, late, wake: wake.map(([x, y]) => (y - oy) * W + x - ox), hand: hand.map((id, i) => ({ uid: `1.${i}`, id })), deck })
  for (const [b, card] of Object.entries(bays)) s.bays[b] = { card, what: 'gun', hull: 1 }
  s.torps = torps.map(([x, y, f]) => ({ id: s.next++, kind: 'torpedo', x: x - ox, y: y - oy, face: f, n: 3, run: 3 }))
  s.foes.forEach((f, i) => { const [, x, y, way, more = {}] = foes[i]; Object.assign(f, { x: x - ox, y: y - oy, face: way, aims: more.aims ?? 0, held: more.held ?? 0, count: more.count ?? 0 }) })
  settle(s); s.foes.forEach((f, i) => { const to = foes[i][4]?.to; if (to) f.to = { ...f.to, x: to[0] - ox, y: to[1] - oy, face: to[2] } })
  return s
}
export const lessons = [], where = []
