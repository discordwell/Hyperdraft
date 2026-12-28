// An arm at a side of a great ship: a boom as long as two bays, three spaces out from the hull, the two bays from the bow on. It works as the ship goes and as it swings, and never while it lies still.
// The captain who has two of them has a rule of his own for what they do (ends/rake.mjs). Whoever sets out in his ship has one, and hers is weaker (starters.mjs): it strikes what it comes over, and does not crush it.
import { B, D, W, breaks, cell, cellsOf, fid, her, hitHer, loses, reach, say, sunk, swings } from './core.mjs'
import { facing, hurt } from './ships.mjs'
import { them } from './duel.mjs'

/** hits: to every small thing of theirs that the arm comes over, once a turn; takes: hull of the other great ship, past any armor, once a turn. breaks: so much at that side in one turn, armor counted in, and the arm is gone for the fight; a bow that goes into that side does it too.
 *  far, brings, more: for an order the arm is swung out once, as she lies when she has gone, over everything within so many spaces of its shoulder on that side. Each of theirs takes so much, and so much more for every other thing it comes over: foes, torpedoes, mines and blocks of rubble; torpedoes, mines and rubble are gone. The other great ship takes it as a hit on that side.
 *  So what one does all fight long is let them come together there, and that is the great turn this ship can have and hers cannot. (The lead, 28 December 2026: "something the player orders and that goes round".) (Without it the arm struck in one turn of eight, 257 turns of act 1, and asked nobody anything: 28 December 2026.) */
export const ARM = { hits: 3, takes: 1, breaks: 8, far: 5, brings: 2, more: 1 }
const ALONG = [-1, 0, 1, 2, 3], OUT = [2, 3, 4], SIDES = ['port', 'starboard']
/** The cells under the arms that this ship still has: arms is [port, starboard]. */
export const under = (h, arms = h.bound.arms) => arms.flatMap((on, i) => (on ? ALONG.flatMap((t) => OUT.map((o) => cell(h, t, i ? o : -o))) : []))
/** The cells an arm passes over in one space or one swing, as numbers. by: how it has just swung, 0 for a space ahead. */
export function passes(h, by) {
  const [dx, dy] = D[h.face], was = by ? { ...h, face: (h.face - by + 4) % 4 } : { ...h, x: h.x - dx, y: h.y - dy }, a = under(was), b = under(h), hull = new Set(B.nums(her(h))), all = by ? [] : [...a, ...b]
  if (by) a.forEach(([x, y], i) => { const [p, q] = [x - h.x, y - h.y], [u, v] = [b[i][0] - h.x, b[i][1] - h.y]; for (let k = 0; k <= 12; k++) { const c = Math.cos(k * Math.PI / 24), n = Math.sin(k * Math.PI / 24); all.push([Math.round(h.x + p * c + u * n), Math.round(h.y + q * c + v * n)]) } })
  return new Set(all.filter(([x, y]) => x >= 0 && x < W && y >= 0).map(([x, y]) => y * W + x).filter((n) => !hull.has(n)))
}
/** An arm is gone: with one left the ship turns only to the side where none is, with none it is level again. */
export const lamed = (bound, i) => { const arms = bound.arms.map((on, j) => (j === i ? 0 : on)), { by, ...rest } = bound; return arms.some(Boolean) ? { ...rest, arms, by: [i ? 1 : -1] } : { ...rest, arms } }

/** The ship in this chair has made one space or one swing, and has an arm of the weaker kind (`bound.hits`). */
export function reaps(s, by) {
  if (!s.bound?.hits || !s.bound.arms.some(Boolean)) return
  const on = passes(s, by), had = s.took.reaped ?? [], met = [], is = ([x, y]) => on.has(y * W + x), { hits, over } = s.bound
  s.bound = { ...s.bound, over: { turn: s.turn, cells: [...new Set([...(over?.turn === s.turn ? over.cells : []), ...on])] } }
  for (const f of s.foes.slice()) { const c = !had.includes(fid(f)) && cellsOf(f).find(is); if (c) { met.push(fid(f)); reach(s, f, hits, 'reap', c) } }
  them(s, () => {
    for (const p of s.ships.slice()) if (p.card !== 'claw' && !had.includes(`s${p.id}`) && is([p.x, p.y])) { met.push(`s${p.id}`); hurt(s, p, hits, 'reap') }
    const c = !had.includes('him') && B.cells(her(s)).find(is); if (c) { met.push('him'); say({ t: 'hit', by: 'reap', to: 'me', bay: -1, dmg: loses(s, ARM.takes), n: ARM.takes, stopped: 0, cell: c, his: 1 }) }
  })
  s.took = { ...s.took, reaped: [...had, ...met] }; breaks(s, (n) => on.has(n))
}
/** The spaces round the arms of this ship that an order lets them sweep. */
export function around(h, arms = h.bound.arms) { const out = []; arms.forEach((on, i) => { if (on) for (let t = 1 - ARM.far; t <= 1 + ARM.far; t++) for (let o = 2; o <= ARM.far; o++) if (Math.hypot(t - 1, o) <= ARM.far + 0.4) out.push(cell(h, t, i ? o : -o)) }); return out }
export const canSweep = (s) => !!s.bound?.hits && s.bound.arms.some(Boolean) && s.bound.out !== s.turn && !s.over && s.orders > 0
/** The arm is told to sweep this turn. */
export function swingsOut(s) { if (!canSweep(s)) return false; s.bound = { ...s.bound, out: s.turn }; s.orders--; say({ t: 'order', is: 'given', what: 'arm', in: 1 }); return true }
/** She has gone where she goes, and it sweeps. */
export function sweepsOut(s) {
  if (s.bound?.out !== s.turn || !s.bound.arms.some(Boolean)) return
  const on = new Set(around(s).map(([x, y]) => y * W + x)), is = ([x, y]) => on.has(y * W + x), ices = blocks(s.rubble.filter((n) => on.has(n))), torps = s.torps.filter((q) => !q.mine && is([q.x, q.y])), foes = s.foes.flatMap((f) => { const c = cellsOf(f).find(is); return c ? [[f, c]] : [] }), ships = (s.him?.ships ?? []).filter((p) => p.card !== 'claw' && is([p.x, p.y])), all = ices + torps.length + foes.length + ships.length
  const him = s.him ? B.cells(her(s.him)).find(is) : null, n = ARM.brings + ARM.more * Math.max(0, all - (him ? 0 : 1)); say({ t: 'arm', id: 'me', n, over: all, hits: foes.length + ships.length + (him ? 1 : 0) })
  for (const q of torps) sunk(s, q); for (const [f, c] of foes) reach(s, f, n, 'reap', c); if (ices) breaks(s, (c) => on.has(c))
  if (s.him) them(s, () => { for (const p of ships) if (s.ships.includes(p)) hurt(s, p, n, 'reap'); if (him) hitHer(s, ...him, facing(him[0] - s.him.x, him[1] - s.him.y), n, 'reap') })
}
/** So many blocks of rubble lie there: what touches is one. */
function blocks(list) { const left = new Set(list); let n = 0; for (const c of list) if (left.delete(c)) { n++; const out = [c]; while (out.length) { const q = out.pop(); for (const d of [1, -1, W, -W]) if (left.delete(q + d)) out.push(q + d) } } return n }
/** So much has reached that side of the ship in this chair this turn. */
export function snaps(s, side, n) {
  const i = SIDES.indexOf(side); if (!s.bound?.hits || !s.bound.arms[i] || n < ARM.breaks) return
  s.bound = lamed(s.bound, i); say({ t: 'snap', id: 'me', side }); if (s.helm && !swings(s, s.helm.by)) s.helm = null
}
