// anchor.js: what stands at her bow, for both ships: a crane that leans out over her stem, and in it her anchor, as large as one of her districts. It says from the board which end goes first.
// In units, in her own frame: bow along +x. Each shape is told face by face to add(a, b, c, d, n, part): four corners, the way it looks, and 'steel' or 'iron'. How the anchor swings is `Hang`: late, slow, and long after she lies still.
const sub = (a, b) => a.map((v, i) => v - b[i]), plus = (a, d, k) => a.map((v, i) => v + d[i] * k), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }

/** the head of the crane, from which the chain goes down: the anchor swings about it */
export const HEAD = [185, 87, 0]
/** a beam from a to b, w across her and h the other way, k times as thick at its end */
function beam(add, a, b, w, h, part, k = 1) {
  const d = unit(sub(b, a)), s = Math.abs(d[2]) > 0.95 ? [1, 0, 0] : unit(cross(cross(d, [0, 0, 1]), d)), u = unit(cross(s, d)), at = (p, i, j, q) => plus(plus(p, s, i * w / 2 * q), u, j * h / 2 * q), R = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  R.forEach(([i, j], n) => { const [e, f] = R[(n + 1) % 4], m = unit(plus(s.map((v) => v * (i + e)), u, j + f)); add(at(a, i, j, 1), at(a, e, f, 1), at(b, e, f, k), at(b, i, j, k), m, part) }); for (const [p, q, m] of [[a, 1, -1], [b, k, 1]]) add(...R.map(([i, j]) => at(p, i, j, q)), d.map((v) => v * m), part)
}
/** two legs that meet over the water, the mast behind them that holds them back, and what ties it to the deck. deck: how high that lies */
export function crane(add, deck = 18) {
  const [X, Y] = HEAD, foot = (s) => [126, deck - 2, s * 15], top = (s) => [X - 1, Y + 1, s * 4.5], mast = (s) => [122, deck + 50, s * 5], on = (s, q) => foot(s).map((v, i) => v + (top(s)[i] - v) * q)
  for (const s of [-1, 1]) { beam(add, foot(s), top(s), 4.6, 5.2, 'steel', 0.72); beam(add, [114, deck - 2, s * 13], mast(s), 3.2, 3.2, 'steel', 0.8); beam(add, mast(s), top(s), 1.1, 1.1, 'steel'); beam(add, mast(s), [97, deck - 1, s * 10], 1.3, 1.3, 'steel'); beam(add, on(s, 0.05), on(-s, 0.42), 1.5, 1.5, 'steel') }
  for (const q of [0.42, 0.74]) beam(add, on(-1, q), on(1, q), 2.6, 3.4, 'steel'); beam(add, mast(-1.4), mast(1.4), 3, 3, 'steel'); beam(add, [X, Y, -8.5], [X, Y, 8.5], 6.5, 6.5, 'steel'); for (const s of [-1, 1]) beam(add, [118, deck + 3, s * 13], [134, deck + 3, s * 15], 9, 8, 'steel')
}
/** the anchor itself: a chain of four links, the ring, the stock, the shank, two arms and their flukes. All of it lies in the plane that is seen from her side */
export function anchor(add) {
  const [X, Y] = HEAD, bar = (a, b, w, h, k) => beam(add, a, b, w, h, 'iron', k), n = 4, l = 5.2
  for (let i = 0; i < n; i++) { const y = Y - 2.5 - i * (l - 1.0), f = i % 2 ? [0, 1.7] : [1.7, 0]; for (const s of [-1, 1]) bar([X + s * f[0], y, s * f[1]], [X + s * f[0], y - l, s * f[1]], 1.5, 1.5); for (const e of [0, l]) bar([X - f[0] * 1.4, y - e, -f[1] * 1.4], [X + f[0] * 1.4, y - e, f[1] * 1.4], 1.5, 1.5) }
  const top = Y - 2.5 - n * (l - 1.0), y0 = top - 5, R = 24, C = top - 27 // the middle of the ring, the reach of the arms, and the height they turn about
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = (i + 1.15) / 10 * Math.PI * 2; bar([X + Math.cos(a) * 4.6, y0 + Math.sin(a) * 4.6, 0], [X + Math.cos(b) * 4.6, y0 + Math.sin(b) * 4.6, 0], 2, 2) }
  bar([X, y0 - 4, 0], [X, C - R + 2, 0], 5.4, 5.4, 1.35); bar([X - 14, y0 - 9, 0], [X + 14, y0 - 9, 0], 3.6, 3.6); for (const s of [-1, 1]) bar([X + s * 13, y0 - 9, 0], [X + s * 16.5, y0 - 9, 0], 5.6, 5.6)
  const at = (a, r = R) => [X + Math.sin(a) * r, C - Math.cos(a) * r, 0], N = 7, far = 1.12
  for (const s of [-1, 1]) {
    for (let i = 0; i < N; i++) bar(at(s * far * i / N), at(s * far * (i + 1.08) / N), 6.4 - i * 0.35, 7.4 - i * 0.45, 0.95)
    const p = at(s * far), out = [Math.sin(s * far), -Math.cos(far), 0], up = [s * Math.cos(far), Math.sin(far), 0], q = (t, r, z) => { const v = plus(plus(p, up, t), out, r); return [v[0], v[1], z] }, plan = [[10, 1.5], [-2, 5], [-9, -9.5]] // the fluke: its point goes on where the arm ends, and its broad side looks back at the shank
    const mid = plan.reduce((a, [t, r]) => [a[0] + t / 3, a[1] + r / 3], [0, 0]); for (const z of [-1, 1]) { const [a, b, c] = plan.map(([t, r]) => q(t, r, z * 5.5)); add(a, b, c, c, [0, 0, z], 'iron') } plan.forEach((a, i) => { const b = plan[(i + 1) % 3], m = plus(up.map((v) => v * ((a[0] + b[0]) / 2 - mid[0])), out, (a[1] + b[1]) / 2 - mid[1]); add(q(...a, -5.5), q(...b, -5.5), q(...b, 5.5), q(...a, 5.5), unit(m), 'iron') })
  }
  bar(at(0, R - 5), at(0, R + 6), 7, 9, 0.35) // the crown
}

/** How it hangs: to the side, about its own chain, and along her. Angles in her own frame. rate: how fast she comes round, run: how fast she goes, 0 to 1 */
export class Hang {
  constructor() { this.still() }
  still() { this.side = this.round = this.along = this.vs = this.vr = this.va = 0; this.was = null }
  step(rate, run, dt) {
    if (dt <= 0) return; const a = this.was ? (rate - this.was[0]) / dt : 0, b = this.was ? (run - this.was[1]) / dt : 0, n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n; this.was = [rate, run]
    for (let i = 0; i < n; i++) { this.vs += (-1.7 * this.side - 0.42 * this.vs + 0.95 * a) * h; this.side += this.vs * h; this.vr += (-1.1 * this.round - 0.50 * this.vr + 0.9 * a) * h; this.round += this.vr * h; this.va += (-1.7 * this.along - 0.42 * this.va - 0.34 * b) * h; this.along += this.va * h }
  }
  /** puts the anchor there: m, a mesh or a group whose points lie in her own frame, s units to one of its own */
  put(m, s = 1) { const [x, y, z] = HEAD, lim = (v, k) => k * Math.tanh(v / k); m.rotation.set(lim(this.side, 0.42), lim(this.round, 0.7), lim(this.along, 0.25), 'YXZ'); m.position.set(-x * s, -y * s, -z * s).applyEuler(m.rotation); m.position.x += x * s; m.position.y += y * s; m.position.z += z * s }
}
