// The rules of a match as match.mjs asks for them: game.mjs, and what is only there with a captain on the other side. In every state the one in the chair is `me`: the captain's is turned(state).
// All that knows how the other side is kept in the state stands here.
import * as C from '../shadow/core.mjs'
import { reaches as canReach } from '../shadow/ships.mjs'
import { G } from './game.mjs'

const { D } = C
export const him = (s) => s.him
/** The ships that are out, mine or the other's; torpedoes likewise, mines apart. */
export const ships = (s, mine) => s.ships.filter((p) => !p.his === !!mine)
export const torps = (s, mine) => s.torps.filter((p) => !!p.mine === !!mine && p.kind === 'torpedo')
/** Where a great ship lies after this turn, and after one more straight on. */
export const next = (a) => { const to = C.course(a); return { ...a, x: to.x, y: to.y, face: to.face, helm: a.helm && a.helm.in > 1 ? { ...a.helm, in: a.helm.in - 1 } : null } }
/** The armor that something flying one way meets, by that way against her face: from behind, on a side, on the bow, on a side. */
export const armor = [0, 2, 4, 2]
export const M = { ...G, him, ships, torps, next, armor, D,
  ahead: next,
  on: (a, x, y) => { const [t, o] = M.rel(a, x, y); return Math.abs(t) <= 3 && Math.abs(o) <= 1 },
  rel: (a, x, y) => { const [dx, dy] = D[a.face], p = x - a.x, q = y - a.y; return [p * dx + q * dy, q * dx - p * dy] },
  brings: (a, b) => (a.bays[b]?.what === 'gun' ? C.CARDS[a.bays[b].card].brings : 0),
}
