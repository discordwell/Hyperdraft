// build.js: the tools the two great ships are built with (slabs.js: hers, his.js: his), and what both have by rule: three bays a side, each a hollow that is open to the sky and to one side.
// One unit is twenty metres, bow to +x, starboard +z, the ring at -20.
import * as T from 'three'
import { INK } from '../pieces/palette.js'
import { Shape } from '../pieces/shape.js'
import { area, inset } from '../../kit/kit.js'

/** what a corner is made of, for steel.js: plate, a dark hollow, bare metal, a work lamp, a gun, its bore, the floor of a bay, the throat of an engine, an edge that is always bright */
export const KIND = { plate: 0, hollow: 1, bare: 2, lamp: 3, gun: 4, bore: 5, floor: 6, throat: 7, rim: 8 }
/** Everything built within f is painted anew: `own` colors at once, whatever g.paint says of them, and `over` the colors that come out of it. So a ship of his side is seen in hers (starters.js). */
let tint = null
export const tinted = (colors, f) => { const was = tint; tint = colors; try { return f() } finally { tint = was } }
export const inTint = () => !!tint
/** the next thing is painted so. g.paint: { color: another }, when all of it is painted over */
export const hue = (g, c, kind = KIND.plate, wear = 0) => { const p = tint?.own[c] ?? g.paint?.[c] ?? c; g.K = { c: new T.Color(tint?.over[p] ?? p), r: kind / 8, m: wear, g: 0, d: 0, t: 0 }; return g }
export const mirror = (o) => [...o, ...o.slice().reverse().map(([x, z]) => [x, -z])]
export const rect = (a, b, z0, z1) => [[a, Math.min(z0, z1)], [b, Math.min(z0, z1)], [b, Math.max(z0, z1)], [a, Math.max(z0, z1)]]
/** a slab with its corners cut off */
export const cut = (a, b, w, c = 4) => [[a + c, -w], [b - c, -w], [b, -w + c], [b, w - c], [b - c, w], [a + c, w], [a, w - c], [a, -w + c]]
/** one large plate on a slope. o: its outline from above, y(x, z): how high the slope is there; up: how far it stands over that, thick: how thick it is. Between it and the next is a seam that nothing lights, and its edge is one thin face */
export function plate(g, o, y, c, { up = 0, thick = 3, seam = 1, edge = 1, kind = KIND.plate } = {}) {
  hue(g, c, kind); const a = inset(area(o) < 0 ? o.slice().reverse() : o, seam), b = inset(a, edge), at = (q, d) => [q[0], y(q[0], q[1]) + up - d, q[1]], N = new T.Vector3(), n = a.length
  for (let i = 0; i < n; i++) { const p = at(b[i], 0), q = at(b[(i + 1) % n], 0); N.x += (p[1] - q[1]) * (p[2] + q[2]); N.y += (p[2] - q[2]) * (p[0] + q[0]); N.z += (p[0] - q[0]) * (p[1] + q[1]) } N.normalize(); if (N.y < 0) N.negate(); const flat = N.toArray()
  for (const t of T.ShapeUtils.triangulateShape(b.map((q) => new T.Vector2(...q)), [])) g.tri(...t.map((i) => at(b[i], 0)), flat)
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, h = [a[j][1] - a[i][1], 0, a[i][0] - a[j][0]], l = Math.hypot(h[0], h[2]) || 1; h[0] /= l; h[2] /= l; g.face([at(a[i], edge), at(a[j], edge), at(b[j], 0), at(b[i], 0)], [h[0], 1, h[2]]); g.face([at(a[i], thick), at(a[j], thick), at(a[j], edge), at(a[i], edge)], h) }
}
/** armour laid on in steps: n slabs one on the other, each a little further in */
export const steps = (g, o, y0, y1, c, n = 3, by = 1.5) => { for (let i = 0; i < n; i++) hue(g, c).prism(o(i * by), y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n, { bev: 0.45 }) }
/** a gun, muzzle to +z at 0: a breech, a barrel in hoops, a heavy ring at its mouth */
export function barrel(g, x, y, r, L, { gun = INK.herDark, hoop = INK.herToo, plain = false } = {}) {
  if (plain) return g.at(x, y, 0, [Math.PI / 2, 0, 0], () => { hue(g, gun, KIND.gun).lathe([[0, -L], [r * 1.3, -L], [r * 1.3, -L * 0.45], [r, -L * 0.44], [r * 0.92, -r * 2.6], [r * 1.25, -r * 2.5], [r * 1.25, 0], [r * 0.74, 0]], 12); hue(g, INK.space, KIND.bore).lathe([[r * 0.74, -r * 0.1], [0, -r * 0.1]], 12) }) // one long tube and a ring at its mouth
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
/** what a torpedo or a mine lies on: two bars that are pushed out over the floor of the bay, their outer end at 0 */
export const rail = (g, c, dark) => { for (const e of [-1, 1]) hue(g, c).box(e * 5.2, 0, -17, 2.2, 1.8, 34, { bev: 0.3 }); for (const z of [-30, -20, -10]) hue(g, dark).box(0, 0, z, 9, 1.1, 2.4, { bev: 0.2 }) }
/** one shape; edge: how much wider than they are written the edges of its slabs are, for they are drawn as lines of light */
export function bake(f, near = 13, edge = 2.2) { const g = new Shape(), slab = g.prism; g.prism = function (o, y0, y1, q = {}) { return slab.call(this, o, y0, y1, { edge: {}, ...q, bev: (q.bev ?? 0.5) * edge }) }; f(g); let low = 1e9; for (let i = 1; i < g.p.length; i += 3) low = Math.min(low, g.p[i]); g.p = g.p.map((v, i) => (i % 3 === 1 ? v - low : v) / near); const b = g.bake({ maxEdge: 0, ao: false }); b.scale(near, near, near); b.translate(0, low, 0); b.computeBoundingSphere(); return b }
/** several of them as one shape */
export function joined(list) {
  const all = list.map((q) => (q.index ? q.toNonIndexed() : q)), g = new T.BufferGeometry()
  for (const [k, a] of Object.entries(all[0].attributes)) { const out = new a.array.constructor(all.reduce((n, q) => n + q.attributes[k].array.length, 0)); let i = 0; for (const q of all) { out.set(q.attributes[k].array, i); i += q.attributes[k].array.length } g.setAttribute(k, new T.BufferAttribute(out, a.itemSize, a.normalized)) }
  return g
}
