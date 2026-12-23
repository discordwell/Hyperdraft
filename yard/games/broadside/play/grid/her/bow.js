// bow.js: the plates on a bow. A great ship begins a match with four of them (two where there is a ram), and every turn in which they stop something costs one, for good (the owner, 2026-12-23: "successive damage to the front should strip armor").
// Each is one slab over the front edge, with the bright line of the bow on it; under it is the bare frame, black, with its ribs. Where they lie on a ship is one line along the front of its bow, `bow` of a build; how high, they find out from the hull itself.
import * as T from 'three'
import { INK } from '../pieces/palette.js'
import { bake, hue, joined, KIND, plate } from './build.js'
import { half, placed, shapes as leaves, tube } from './tube.js'

/** port behind, port in front, starboard in front, starboard behind; and which go first when nobody saw where the blow fell */
export const SLABS = 4, ORDER = [2, 1, 3, 0]
const V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), long = (l) => l.slice(1).reduce((d, q, i) => d + Math.hypot(q[0] - l[i][0], q[1] - l[i][1]), 0)
/** a line in n parts of one length */
function parts(l, n) {
  const all = long(l), out = [[l[0]]]; let gone = 0
  for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (out.length < n && gone + d > all * out.length / n + 1e-6) { const k = (all * out.length / n - gone) / d, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; out.at(-1).push(q); out.push([q]) } out.at(-1).push(b); gone += d }
  return out
}
/** what of the line lies further than z from the middle: there the tube is */
const beside = (l, z) => { const i = l.findIndex((q) => q[1] >= z); if (i < 1) return l; const [a, b] = [l[i - 1], l[i]], k = (z - a[1]) / (b[1] - a[1]); return [[a[0] + (b[0] - a[0]) * k, z], ...l.slice(i)] }
/** the line without its last bit at either end, so that nothing under a slab looks out beside it */
const short = (l, d) => { const to = (a, b) => { const k = Math.min(0.4, d / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] }; return [to(l[0], l[1]), ...l.slice(1, -1), to(l.at(-1), l.at(-2))] }
/** the line d further out. At the middle of the ship it stays there: both halves meet */
const off = (l, d) => l.map(([x, z], i) => {
  const n = [i && [l[i - 1], l[i]], l[i + 1] && [l[i], l[i + 1]]].filter(Boolean).map(([a, b]) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / w, (a[0] - b[0]) / w] }), m = n.reduce((a, b) => [a[0] + b[0], a[1] + b[1]]), w = Math.hypot(...m) || 1, k = clamp(1 / (w / n.length), 1, 1.6); if (Math.abs(z) < 0.01) return [x + d * clamp(1 / Math.max(0.2, n[0][0]), 1, 2.2), z]
  const to = z + m[1] / w * d * k; return [x + m[0] / w * d * k, z > 0 ? Math.max(0.7, to) : Math.min(-0.7, to)] })
/** how high the hull is at a place: the highest face over it */
function top(geo) {
  const p = geo.attributes.position, ix = geo.index, list = []; for (let i = 0; i < (ix ? ix.count : p.count); i += 3) { const [a, b, c] = [0, 1, 2].map((k) => { const j = ix ? ix.getX(i + k) : i + k; return [p.getX(j), p.getY(j), p.getZ(j)] }); if (Math.max(a[0], b[0], c[0]) < 100) continue; const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) > 1e-6) list.push([a, b, c, d]) }
  return (x, z) => { let y = -99; for (const [a, b, c, d] of list) { const l = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d; if (l < 0) continue; const m = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d; if (m < 0 || l + m > 1) continue; y = Math.max(y, l * a[1] + m * b[1] + (1 - l - m) * c[1]) } return y }
}
/** one flat face over most of what lies there: y(x, z), and how far it has to stand over that */
function face(high, line, wide) {
  let l = []; for (let i = 0; i <= 8; i++) for (const d of [-1.5, -wide * 0.35, -wide * 0.7, -wide]) { const o = off(line, d), n = i / 8 * (o.length - 1), k = Math.min(o.length - 2, Math.floor(n)), x = o[k][0] + (o[k + 1][0] - o[k][0]) * (n - k), z = o[k][1] + (o[k + 1][1] - o[k][1]) * (n - k), y = high(x, z); if (y > -10) l.push([x, y, z]) }
  if (l.length < 4) return { y: () => 4, up: 0 }
  const fit = (q) => { const n = q.length, [mx, my, mz] = [0, 1, 2].map((k) => q.reduce((s, v) => s + v[k], 0) / n); let a = 1e-3, b = 0, c = 1e-3, e = 0, f = 0; for (const [x, y, z] of q) { a += (x - mx) ** 2; b += (x - mx) * (z - mz); c += (z - mz) ** 2; e += (x - mx) * (y - my); f += (z - mz) * (y - my) } const d = a * c - b * b + 1e-3, p = clamp((e * c - f * b) / d, -0.5, 0.3), r = clamp((f * a - e * b) / d, -0.5, 0.5); return (x, z) => my + p * (x - mx) + r * (z - mz) }
  let y = fit(l); const rest = l.map((v) => v[1] - y(v[0], v[2])), far = [...rest].sort((a, b) => a - b)[Math.floor(rest.length * 0.75)]; l = l.filter((v, i) => rest[i] <= far + 0.5); y = fit(l)
  return { y, up: Math.max(0, ...l.map((v) => v[1] - y(v[0], v[2]))) }
}
/** hull: its shape; bow: { line: along its front from the middle to the shoulder on starboard, or `all` from port to starboard, wide: how far back they reach }. ink: { slab, edge, wall, dark, rib, tube }. Gives the hull with the tube in it (tube.js), the shapes for `shapes()`, and of each slab its middle, its two ends and which way is out */
export function plated(hull, { line, all, wide = 22 }, ink) {
  const high = top(hull), mouth = placed(high, ink.tube.wide), two = line && parts(beside(line, half(mouth.wide) - 5), 2), flip = (l) => l.map(([x, z]) => [x, -z]).reverse(), lines = all ? parts(all, SLABS) : [flip(two[1]), flip(two[0]), two[0], two[1]], at = []
  const shapes = { hull: joined([hull, bake((g) => tube(g, mouth, ink.tube), 8, 1)]), ...leaves(mouth, ink.tube) }
  const band = (l, a, b) => [...off(l, a), ...off(l, b).reverse()], bares = [[], []]
  lines.forEach((l, i) => {
    const { y, up } = face(high, l, wide), low = Math.min(...off(l, 0).map(([x, z]) => y(x, z)))
    shapes[`slab${i}`] = bake((g) => {
      hue(g, ink.wall).prism(band(l, 3.6, -9), -12, low + up + 1.4, { bev: 0.4 }); plate(g, band(l, 0.4, -wide - 1.2), y, ink.wall, { up: up + 1.2, thick: up + 9, seam: 0.4, edge: 0.3 }) /* it is a block and not a lid: from behind one sees its back, down to the hull */; plate(g, band(l, 1.6, -wide), y, ink.slab, { up: up + 5, thick: clamp(up + 4, 5, 12), seam: 1.5, edge: 1.4 }); plate(g, band(l, 5, -2.2), y, ink.edge, { up: up + 5.4, thick: 4, seam: 0.9, edge: 0.3, kind: KIND.rim })
    }, 8, 1)
    const s = short(l, 0.9); bares[i % 3 ? 0 : 1].push((g) => {
      hue(g, ink.dark, KIND.bare).prism(band(s, 2.2, -4), -11, low + up - 0.6, { bev: 0 }); plate(g, band(s, 1.8, -wide + 0.5), y, ink.dark, { up: up + 0.6, thick: 3, seam: 0, edge: 0.2, kind: KIND.bare })
      const n = Math.max(2, Math.round(long(l) / 11)); for (const q of parts(l, n * 2).filter((_, k) => k % 2 === 0)) { const [a, b] = [q[0], q.at(-1)], d = 2.3 / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), r = [a, [a[0] + (b[0] - a[0]) * d, a[1] + (b[1] - a[1]) * d]]; plate(g, band(r, 2, -wide + 1), y, ink.rib, { up: up + 2.6, thick: 3, seam: 0, edge: 0.4 }) }
      plate(g, band(l, -wide * 0.5, -wide * 0.5 - 2.4), y, ink.rib, { up: up + 2.2, thick: 2, seam: 0, edge: 0.3 })
    })
    const [a, b] = [l[0], l.at(-1)], h = ([x, z]) => V(x, y(x, z) + up, z), m = off(l, -wide * 0.4), mid = m.reduce((s, q) => [s[0] + q[0] / m.length, s[1] + q[1] / m.length], [0, 0]), w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    at.push({ mid: h(mid), ends: [h(off(l, -wide * 0.5)[0]), h(off(l, -wide * 0.5).at(-1))], out: V((b[1] - a[1]) / w, 0, (a[0] - b[0]) / w) })
  })
  bares.forEach((l, k) => { shapes[`bare${k}`] = bake((g) => l.forEach((f) => f(g)), 8, 1) }); return { ...shapes, at, mouth }
}

const UP = V(0, 1, 0), Q = new T.Quaternion(), R = new T.Quaternion(), M = new T.Matrix4(), A = V(), ONE = V(1, 1, 1)
/** the seconds of it: the blow lands and the slab holds it; it tears at the corner that was hit and swings out on the other; then it goes */
export const HOLDS = 0.16, SWINGS = 0.72
const FLIES = 7.5, WAY = 0.75
/** A slab t seconds after the blow, as long as it hangs on: a matrix in the ship's own frame. to: 1 when it was hit at the second of its ends */
export function hangs({ mid, ends, out }, to, t) {
  const on = ends[1 - to], arm = A.copy(ends[to]).sub(on).setY(0), l = arm.length() || 1, side = Math.sign(arm.z * out.x - arm.x * out.z) || 1, u = clamp((t - HOLDS) / SWINGS, 0, 1), a = WAY * u ** 1.8, dent = t < HOLDS ? Math.sin(Math.PI * t / HOLDS) * 1.6 : 0
  Q.setFromAxisAngle(UP, side * a * 0.8); R.setFromAxisAngle(A.set(-arm.z / l, 0, arm.x / l), a * 0.75); Q.multiply(R); return new T.Matrix4().compose(A.copy(on).addScaledVector(out, -dent), Q, ONE).multiply(M.makeTranslation(-on.x, -on.y, -on.z))
}
/** What has torn off goes on by itself: outward and up, turning over, slowly, for so much steel. from: how it was let go, in the world; gives null when it is gone */
export function goes({ mid, out }, from, seed, t, still) {
  if (t > FLIES) return null; const go = still ? 0.6 : t, c = mid.clone().applyMatrix4(from), w = out.clone().transformDirection(from), r = (n) => { const s = Math.sin(seed * 91.7 + n * 47.3) * 9731; return s - Math.floor(s) }, a = 0.62 * go + 0.34 * (1 - Math.exp(-3 * go)), k = (1 + 0.35 * (1 - Math.exp(-1.4 * go))) * (1 - clamp((t - FLIES + 2.2) / 2.2, 0, 1) ** 2) /* it comes towards the eye */
  Q.setFromAxisAngle(A.set(w.z + r(1) * 0.7 - 0.35, 0.5 * (r(2) > 0.5 ? 1 : -1), -w.x + r(3) * 0.7 - 0.35).normalize(), a); const at = c.clone().addScaledVector(w, 17 * go).add(V(0, 18 * go, 0))
  return new T.Matrix4().compose(at, Q, V(k, k, k)).multiply(M.makeTranslation(-c.x, -c.y, -c.z)).multiply(from)
}
