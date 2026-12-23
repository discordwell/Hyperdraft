// blows.js: a shot that is told turns before it falls: a Monitor's (../board/README.md: `falls`). It loads where everybody can see it: between its two rails stands one light, a turn later two, and in the last turn three, and they run forward;
// then one bolt goes the whole length of its line, and a thin line hangs where it went. Which cells it takes the board says; here is only whose shot it is and how near.
import * as T from 'three'
import { clamp, lerp, smooth } from './hulls.js'
import { INK } from './palette.js'
import { sound } from './sound.js'

/** seconds from the word until it leaves, and how long it is on its way */
export const LEAD = 0.45, REST = 0.75
const LAST = 2.4, HIGH = 9, RAIL = [-2, 8, 18, 28] // how long the line hangs there; how high it goes; where between the rails its lights stand, and the last one at the mouth
let all = new Map(), clock = 0, still = false, k = 1

export function begin(space, { phone = false, calm = false } = {}) { still = calm; k = phone ? 1.4 : 1; all = new Map() }
/** list: [{ id, by, kind, in: turns, 1 is this one, at: [x, z], pts: [[x, z]] the middles of its cells, from: [x, z] whoever sends it, or null }]. What is not in it any more has not been shot */
export function coming(list) {
  const told = new Set(list.map((q) => q.id)); for (const e of all.values()) if (e.hit === undefined && !told.has(e.id)) all.delete(e.id)
  for (const q of list) { const near = clamp(3 - q.in, 0, 2), old = all.get(q.id); if (old?.hit !== undefined || !q.from || !q.pts.length) continue
    const end = q.pts.reduce((a, p) => (Math.hypot(p[0] - q.from[0], p[1] - q.from[1]) > Math.hypot(a[0] - q.from[0], a[1] - q.from[1]) ? p : a)), long = Math.hypot(end[0] - q.from[0], end[1] - q.from[1]) || 1
    if (old && near > old.near) sound('deep'); all.set(q.id, { id: q.id, by: q.by, near, from: q.from, long: long + 25, way: [(end[0] - q.from[0]) / long, (end[1] - q.from[1]) / long] }) }
}
/** whoever would have shot it is gone */
export const cut = (by) => { for (const e of all.values()) if (e.by === by && e.hit === undefined) all.delete(e.id) }
/** It is shot. Gives the seconds until it leaves, how long it is on its way, and where it meets her: nowhere in particular, it goes from cell to cell (`over`) */
export function strike(id) { const e = all.get(id); if (!e) return null; e.hit = clock; sound('snap'); return { lead: LEAD, rest: REST, met: null } }
/** how far on its way it is over a place, 0 to 1 */
export const over = (id, x, z) => { const e = all.get(id); return e ? clamp(Math.hypot(x - e.from[0], z - e.from[1]) / e.long) : 0 }
export const has = (id) => all.has(id) && all.get(id).hit === undefined
export const clear = () => all.clear()
/** somebody wanted to see the end */
export const done = () => { for (const e of all.values()) if (e.hit !== undefined) all.delete(e.id) }
export const busy = () => [...all.values()].some((e) => e.hit !== undefined && clock - e.hit < LEAD + REST)

export function frame(seconds, { light }) {
  clock = seconds
  for (const e of all.values()) {
    const at = (d, y = HIGH) => new T.Vector3(e.from[0] + e.way[0] * d, y, e.from[1] + e.way[1] * d), t = e.hit === undefined ? -1 : clock - e.hit; if (t > LEAD + LAST) { all.delete(e.id); continue }
    if (t < LEAD) { const n = e.near + 1; for (let i = 0; i < n; i++) { const run = still ? 1 : 0.75 + 0.25 * Math.sin(clock * 5 - i * 1.3); light.glow(at(RAIL[i] * k), 15.9 * k * run, INK.foeShot, 1); light.glow(at(RAIL[i] * k, HIGH + 1), 8 * k * run, INK.fire, 1) } if (t >= 0) light.glow(at(RAIL[3] * k), lerp(16, 46, smooth(0, LEAD, t)) * k, INK.fire, 1); continue }
    const p = still ? 1 : (t - LEAD) / REST, head = Math.min(e.long, e.long * p), tail = Math.max(0, head - 150), left = 1 - smooth(REST, LAST, t - LEAD)
    light.streak(at(RAIL[3] * k), at(head), 2.4 * k * left, INK.foeShot, left, 0.6); if (p < 1.12) { light.streak(at(tail), at(head), 12 * k, INK.foeShot, 1, 0.05); light.streak(at(lerp(tail, head, 0.45)), at(head, HIGH + 1), 6 * k, INK.fire, 1, 0.1); light.glow(at(head, HIGH + 1), 22 * k, INK.fire, 1) }
  }
}
