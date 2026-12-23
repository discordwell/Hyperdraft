// build.js: the tools the two great ships are built with (slabs.js: hers, his.js: his), and what both have by rule: three bays a side, each a hollow that is open to the sky and to one side.
// One unit is twenty metres, bow to +x, starboard +z, the ring at -20.
import * as T from 'three'
import { INK } from '../pieces/palette.js'
import { Shape } from '../pieces/shape.js'

/** what a corner is made of, for steel.js: plate, a dark hollow, bare metal, a work lamp, a gun, its bore, the floor of a bay, the throat of an engine */
export const KIND = { plate: 0, hollow: 1, bare: 2, lamp: 3, gun: 4, bore: 5, floor: 6, throat: 7 }
export const hue = (g, c, kind = KIND.plate, wear = 0) => { g.K = { c: new T.Color(c), r: kind / 8, m: wear, g: 0, d: 0, t: 0 }; return g }
export const mirror = (o) => [...o, ...o.slice().reverse().map(([x, z]) => [x, -z])]
export const rect = (a, b, z0, z1) => [[a, Math.min(z0, z1)], [b, Math.min(z0, z1)], [b, Math.max(z0, z1)], [a, Math.max(z0, z1)]]
/** a slab with its corners cut off */
export const cut = (a, b, w, c = 4) => [[a + c, -w], [b - c, -w], [b, -w + c], [b, w - c], [b - c, w], [a + c, w], [a, w - c], [a, -w + c]]
/** armour laid on in steps: n slabs one on the other, each a little further in */
export const steps = (g, o, y0, y1, c, n = 3, by = 1.5) => { for (let i = 0; i < n; i++) hue(g, c).prism(o(i * by), y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n, { bev: 0.45 }) }
/** a gun, muzzle to +z at 0: a breech, a barrel in hoops, a heavy ring at its mouth */
export function barrel(g, x, y, r, L, { gun = INK.herDark, hoop = INK.herToo } = {}) {
  g.at(x, y, 0, [Math.PI / 2, 0, 0], () => {
    hue(g, gun, KIND.gun).lathe([[0, -L], [r * 1.7, -L], [r * 1.7, -L + r * 5], [r * 1.42, -L + r * 5.4], [r * 1.42, -L * 0.62], [r * 1.42, -L * 0.62], [r * 1.22, -L * 0.61], [r * 1.18, -L * 0.36], [r * 1.18, -L * 0.36], [r * 1.0, -L * 0.35], [r * 0.9, -r * 2.2]], 12) // a barrel in three thicknesses
    for (const k of [0.62, 0.36]) hue(g, hoop, KIND.gun, 0.6).lathe([[r * 1.1, -L * k - r * 0.5], [r * 1.5, -L * k - r * 0.4], [r * 1.5, -L * k + r * 0.3], [r * 0.9, -L * k + r * 0.4]], 12)
    hue(g, hoop, KIND.gun, 1).lathe([[r * 0.88, -r * 2.6], [r * 1.2, -r * 2.0], [r * 1.2, 0], [r * 0.74, 0]], 12); hue(g, INK.space, KIND.bore).lathe([[r * 0.74, -r * 0.1], [0, -r * 0.1]], 12)
  })
}
/** an engine that looks aft, its rim at x: a bell one looks into, thin at the rim, and what feeds it. It is out in the open: this is where a great ship has no armour */
export function bell(g, x, y, z, r, { long = r * 2.2, skin = INK.her, inner = INK.herDark } = {}) {
  hue(g, skin, KIND.bare, 0.5).spun(x, y, z, [[r * 0.94, 0], [r, 0.4], [r, 1.6], [r * 0.93, 1.8], [r * 0.80, long * 0.42], [r * 0.50, long * 0.80], [r * 0.46, long * 0.82], [r * 0.62, long * 0.86], [r * 0.62, long * 1.12], [0, long * 1.14]], 20)
  hue(g, inner, KIND.throat).spun(x, y, z, [[0, long * 0.74], [r * 0.40, long * 0.72], [r * 0.74, long * 0.36], [r * 0.94, 0]], 20)
}
/** one shape; edge: how much wider than they are written the edges of its slabs are, for they are drawn as lines of light */
export function bake(f, near = 13, edge = 2.2) { const g = new Shape(), slab = g.prism; g.prism = function (o, y0, y1, q = {}) { return slab.call(this, o, y0, y1, { ...q, bev: (q.bev ?? 0.5) * edge }) }; f(g); let low = 1e9; for (let i = 1; i < g.p.length; i += 3) low = Math.min(low, g.p[i]); g.p = g.p.map((v, i) => (i % 3 === 1 ? v - low : v) / near); const b = g.bake({ maxEdge: 0, ao: false }); b.scale(near, near, near); b.translate(0, low, 0); b.computeBoundingSphere(); return b }
