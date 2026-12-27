// Small vector and matrix helpers. A matrix is [X, Y, Z], three axes as vectors.
export const V = (x = 0, y = 0, z = 0) => [x, y, z]
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const len = (a) => Math.hypot(a[0], a[1], a[2])
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const mix = (a, b, t) => a + (b - a) * t
export const mixV = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t) }
export const step = (a, b, x) => smooth((x - a) / (b - a))
const R = Math.PI / 180
export const apply = (m, v) => [
  m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2],
  m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2],
  m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2]]
export const times = (a, b) => [apply(a, b[0]), apply(a, b[1]), apply(a, b[2])]
// forward: + tips the top towards the front (z). turn: + turns the front towards x. tilt: + tips the top towards -x.
export const forward = (d) => { const c = Math.cos(d * R), s = Math.sin(d * R); return [[1, 0, 0], [0, c, s], [0, -s, c]] }
export const turn = (d) => { const c = Math.cos(d * R), s = Math.sin(d * R); return [[c, 0, -s], [0, 1, 0], [s, 0, c]] }
export const tilt = (d) => { const c = Math.cos(d * R), s = Math.sin(d * R); return [[c, s, 0], [-s, c, 0], [0, 0, 1]] }
export const mixM = (a, b, t) => {
  const y = norm(mixV(a[1], b[1], t)), z0 = mixV(a[2], b[2], t), x = norm(cross(y, z0))
  return [x, y, cross(x, y)]
}
// A curve through [place, value] pairs, soft between them.
export const curve = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]
    const h = x1 - x0, t = (x - x0) / h
    const m = (j) => {
      if (j <= 0 || j >= pts.length - 1) return 0
      const a = (pts[j][1] - pts[j - 1][1]) / (pts[j][0] - pts[j - 1][0]), b = (pts[j + 1][1] - pts[j][1]) / (pts[j + 1][0] - pts[j][0])
      return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
    }
    const m0 = m(i - 1), m1 = m(i), t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m1
  }
  return pts[pts.length - 1][1]
}
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const hash = (a, b = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
