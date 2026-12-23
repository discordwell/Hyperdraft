// The rules of a match as match.mjs asks for them: game.mjs, and what is only there with a captain on the other side. In every state the one in the chair is `me`: the captain's is turned(state).
// All that knows how the other side is kept in the state stands here.
import * as C from '../shadow/core.mjs'
import { G } from './game.mjs'

const { D, ROWS } = C, IN = (x, y) => x >= 0 && y >= 0 && x < C.W && y < C.H
export const him = (s) => s.him
/** The ships that are out, mine or the other's; torpedoes likewise, mines apart. */
export const ships = (s, mine) => s.ships.filter((p) => !p.his === !!mine)
export const torps = (s, mine) => s.torps.filter((p) => !!p.mine === !!mine && p.kind === 'torpedo')
/** Where a great ship lies after this turn: the same thing, further on. */
export const next = (a) => { const by = a.helm?.in === 1 ? a.helm.by : 0, go = by ? 0 : a.dash || a.speed, [dx, dy] = D[a.face]; return { ...a, x: a.x + dx * go, y: a.y + dy * go, face: (a.face + by + 4) % 4, dash: 0, helm: a.helm && a.helm.in > 1 ? { ...a.helm, in: a.helm.in - 1 } : null } }
/** The armor that something flying one way meets, by that way against her face: from behind, on a side, on the bow, on a side. */
export const armor = [0, 2, 4, 2]
/** The places beside a great ship: its bays, its bow, its stern. */
export const WHERE = [0, 1, 2, 3, 4, 5, 'bow', 'stern']
const placesOf = (h, where) => (where === 'bow' || where === 'stern' ? [-1, 0, 1].map((o) => C.cell(h, where === 'bow' ? 4 : -4, o)) : ROWS[where % 3].map((t) => C.cell(h, t, where < 3 ? -2 : 2)))
/** Can ship p get beside his bay `where`: { there: it is there already } or null. to: what ways() gave for it. */
export function besideHim(s, where, to, p) { const l = placesOf(s.him, where).filter(([x, y]) => IN(x, y)); return l.some(([x, y]) => x === p.x && y === p.y) ? { there: true } : l.some(([x, y]) => to.has(y * C.W + x)) ? { there: false } : null }
const SIDES = [{ side: 'stern', armor: 0, where: ['stern'] }, { side: 'port', armor: 2, where: [0, 1, 2] }, { side: 'starboard', armor: 2, where: [3, 4, 5] }, { side: 'bow', armor: 4, where: ['bow'] }]
export const M = { ...G, him, ships, torps, next, armor, D, WHERE, besideHim, ahead: next,
  sides: () => SIDES,
  /** The key with which p comes to side q of his, '' when it is there, null when it cannot: beside an empty bay before a full one, for there it is the hull that is hit. */
  reaches: (s, p, q) => { const to = (p.to ??= G.ways(s, p)), l = q.where.map((w) => ({ w, at: besideHim(s, w, to, p) })).filter((e) => e.at); if (!l.length) return null; const e = l.find((e) => e.at.there) ?? l.find((e) => typeof e.w === 'number' && !s.him.bays[e.w]) ?? l[0]; return e.at.there ? '' : `him:${e.w}` },
  on: (a, x, y) => { const [t, o] = M.rel(a, x, y); return Math.abs(t) <= 3 && Math.abs(o) <= 1 },
  rel: (a, x, y) => { const [dx, dy] = D[a.face], p = x - a.x, q = y - a.y; return [p * dx + q * dy, q * dx - p * dy] },
  brings: (a, b) => (a.bays[b]?.what === 'gun' ? C.CARDS[a.bays[b].card].brings : 0),
}
