import { clamp } from './math.js'
// Folds are drawn, not left to the light: long slanting ones on a slumped man, short ones at elbow and knee later.
// mark: [u, v, u, v, how wide]; C and L: how far it is round the cloth and along it
export const folds = (marks, how, C, L, z = 1) => {
  const m = marks.map(([a, b, c, d, w]) => [a * C, b * L, (c - a) * C, (d - b) * L, w * how]).filter((q) => q[4] > 0.3); if (!m.length) return null
  return (u, v) => { u *= C; v *= L; for (const [a, b, x, y, w] of m) { const s = clamp(((u - a) * x + (v - b) * y) / (x * x + y * y)), d = Math.hypot(u - a - x * s, v - b - y * s), h = w * (1 - s) ** 0.6; if (d < h) return { tone: d < h * 0.55 || z < 1.4 ? 1 : 2 } } return null }
}
export const SLEEVE = [[[0.6, 0.1, 0.78, 0.36, 1.1], [0.92, 0.5, 0.6, 0.4, 1.7], [0.52, 0.6, 0.84, 0.5, 1.5], [0.9, 0.74, 0.6, 0.62, 1.7], [0.56, 0.84, 0.86, 0.74, 1.4], [0.86, 0.94, 0.62, 0.88, 1.2]], [[0.44, 0.16, 0.26, 0.4, 1.0], [0.14, 0.5, 0.42, 0.42, 1.4], [0.5, 0.66, 0.2, 0.56, 1.4], [0.14, 0.8, 0.44, 0.7, 1.3]]]
export const LEG = [[[0.44, 0.04, 0.62, 0.3, 1.7], [0.72, 0.16, 0.6, 0.36, 1.2], [0.42, 0.46, 0.76, 0.34, 1.9], [0.48, 0.62, 0.82, 0.48, 2.2], [0.78, 0.78, 0.44, 0.66, 2.0], [0.4, 0.92, 0.8, 0.8, 2.0], [0.8, 1.0, 0.44, 0.93, 1.6]], [[0.56, 0.04, 0.4, 0.3, 1.7], [0.6, 0.46, 0.3, 0.34, 1.9], [0.56, 0.62, 0.24, 0.48, 2.2], [0.28, 0.78, 0.6, 0.66, 2.0], [0.62, 0.92, 0.26, 0.8, 2.0]]]
export const COATSLEEVE = SLEEVE.map((l) => l.filter((_, i) => i < 3))
