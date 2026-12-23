// parts.js: what the ships of the captains are put together from, besides his.js: how a bow is closed, what stands in the gaps between two bays, and what lies about on them. The ships are act1.js, act2.js and act3.js.
import { barrel, hue, KIND, mirror, plate, rect } from './build.js'
import { INK } from '../pieces/palette.js'
import { O } from './his.js'

/** what lies open between two bays: from, to */
export const GAPS = [[-85, -41], [13, 57]], LIP = INK.himEdge
/** both sides of an outline that is written for starboard */
export const both = (g, f) => g.sides((s) => f((l) => l.map(([x, z]) => [x, z * s]), s)), rim = (g, o, y, up = 0) => plate(g, o, y, LIP, { up, thick: 3, seam: 0, edge: 0.3, kind: KIND.rim })
/** a hole with light in it: a floor and lamps round it */
export const nest = (g, a, b, z0, z1, y) => { const lo = Math.min(z0, z1), hi = Math.max(z0, z1); hue(g, INK.himWay, KIND.bare).prism(rect(a, b, lo, hi), y - 1, y, { bev: 0 }); for (const [p, q, r, t] of [[a, a + 1.5, lo, hi], [b - 1.5, b, lo, hi], [a, b, lo, lo + 1.5], [a, b, hi - 1.5, hi]]) hue(g, INK.lamp, KIND.lamp).prism(rect(p, q, r, t), y, y + 0.5, { bev: 0 }) }
/** a small ship that stands there, bow to a (0: ahead) */
export const dart = (g, x, y, z, k, a = 0, c = INK.foe) => g.at(x, y, z, -a, () => hue(g, c).prism(mirror([[-5 * k, 4.2 * k], [-2.4 * k, 1.8 * k], [7 * k, 0.2]]), 0, 1.4, { bev: 0.3 }))

/** a line that is written from the nose to the shoulder, d further out */
const off = (l, d) => l.map(([x, z], i) => { const n = [l[i - 1], l[i + 1]].map((q, k) => (q ? (k ? [q[1] - z, x - q[0]] : [z - q[1], q[0] - x]) : null)).filter(Boolean).map(([a, b]) => [a / (Math.hypot(a, b) || 1), b / (Math.hypot(a, b) || 1)]), m = n.reduce((a, b) => [a[0] + b[0], a[1] + b[1]]), w = Math.hypot(...m) || 1; return [x + m[0] / w * d, i || z > 1 ? z + m[1] / w * d : 0] })
/** A closed bow, or any slab that has two halves: its wall, a plate on each half that slopes down from the middle, and the bright edge. l: from the nose to the shoulder, starboard; h: how high at the middle, k and a: how fast it falls to the side and ahead */
export function beak(g, l, { h = 14, k = 0.14, a = 0, c = O.deck, low = -18, wall = 0, thick = 11, back = l.at(-1)[0], edge = true } = {}) {
  const y = (x, z) => h - k * Math.abs(z) - a * Math.max(0, x - back)
  both(g, (o) => { hue(g, O.side).prism(o([...off(l, -1.2), [back, 0]]), low, wall, { bev: 0.5 }); plate(g, o([...l.map(([x, z]) => [x, Math.max(z, 0.8)]), [back, 0.8]]), y, c, { thick, edge: 1.6 }); if (edge) rim(g, o([...off(l, 3), ...l.slice().reverse()]), (x, z) => y(x, z) - 1.6) })
}
/** a pod that boards: two short arms and a body, and it looks to a */
export const pod = (g, x, y, z, k, a = 0) => g.at(x, y, z, -a, () => { hue(g, INK.himEdge).prism([[-8, -4], [1, -5], [3, -6.4], [9, -4.4], [10, -1.6], [5, -3], [3, 0], [5, 3], [10, 1.6], [9, 4.4], [3, 6.4], [1, 5], [-8, 4]].map(([p, q]) => [p * k, q * k]), 0, 7, { bev: 0.6 }); hue(g, O.slab).prism(rect(-5 * k, 0, -2 * k, 2 * k), 7, 9.6, { bev: 0.4 }) })
/** a mine: a ball with six horns */
export const mine = (g, x, y, z, r) => { hue(g, O.red).ball(x, y, z, r, 12, 6); for (let i = 0; i < 3; i++) { const c = Math.cos(i * Math.PI / 3 + 0.3) * r * 1.5, n = Math.sin(i * Math.PI / 3 + 0.3) * r * 1.5; hue(g, O.red).pipe([[x - c, y, z - n], [x + c, y, z + n]], r * 0.15) } }
/** a round tower, eight-sided, its foot at y */
export const drum = (g, x, y, z, r, h, c) => g.at(x, y, z, Math.PI / 8, () => hue(g, c).lathe([[0, 0], [r, 0], [r, h - 3], [r - 3, h], [0, h]], 8))
/** one gun that looks out over a side; its mouth is at z */
export const gun = (g, x, y, z, r, long, c = O.red) => g.at(x, y, z, z > 0 ? 0 : Math.PI, () => barrel(g, 0, 0, r, long, { gun: c, plain: true }))
