// blows.js: what each card and each driver does to a ship, as one motion that can be told from every other: a glove on a
// scissor arm, a flare thrown, a clamp dropped, a whole ship swung. Like effects.js each is a plain function of its own time:
// BLOWS.glove(c, t): t < 0 it winds up (from -WIND), at 0 it lets go, at FLIGHT it lands, and after that it goes home.
// c: { fx, props, me, to, from, d, n, dist, ang, a, b, hue }: me strikes, to is struck; a and b are the sides of them that face each other,
// d the way from a to b and n across it. A body is moved through its `off`, which the scene lays on top of where the rules have it.
import * as T from 'three'
import { Geo, clamp, smooth, lerp, rng, many, round, flash, ring } from './kit.js'
import { FLIGHT } from './effects.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI
export const WIND = 0.3

// ---------------------------------------------------------------- the things that fly, each as large as it must be to be known from above
const ball = (g, x, y, z, r, k = 1) => g.at(x, y, z, 0, () => g.lathe([[0, -r * k], [0.6 * r, -0.8 * r * k], [r, 0], [0.6 * r, 0.8 * r * k], [0, r * k]], 14))
const along = (g, f) => g.at(0, 0, 0, [0, 0, -PI / 2], f) // what is turned about +Y looks along +X
const THINGS = {
  glove: (g) => { g.ink('#ff2f4c', { r: 0.28 }); along(g, () => g.lathe([[0.5, -0.5], [0.95, -0.1], [1.12, 0.45], [1.0, 1.0], [0.6, 1.35], [0, 1.45]], 18)); ball(g, 0.35, 0.45, 0.95, 0.46); g.ink('#fffdf4', { r: 0.5 }); along(g, () => g.lathe([[0.62, -1.05], [0.72, -0.8], [0.66, -0.45], [0, -0.45]], 16)); along(g, () => g.lathe([[0, -1.05], [0.62, -1.05]], 16)) },
  flare: (g) => { g.ink('#ff2f4c', { r: 0.4 }).lathe([[0, -0.85], [0.2, -0.85], [0.2, 0.55], [0, 0.55]], 10); g.ink('#fff3c0', { g: 6, d: 0 }).lathe([[0.2, 0.55], [0.26, 0.75], [0, 1.0]], 10) },
  boot: (g) => { g.ink('#ffd21f', { r: 0.35 }).lathe([[0, 0], [1.05, 0], [1.05, 0.34], [0.8, 0.46], [0, 0.46]], 18); for (const s of [0, 2.094, 4.189]) g.at(0, 0, 0, s, () => { g.box(1.35, -0.55, 0, 0.5, 1.0, 0.62); g.box(0.9, 0, 0, 1.0, 0.3, 0.5) }); g.ink('#2b1a4a', { r: 0.4 }).lathe([[0.42, 0.46], [0.42, 0.6], [0, 0.6]], 12) },
  sign: (g) => { g.ink('#fffdf4', { r: 0.4 }).lathe([[0, -0.12], [1.7, -0.12], [1.7, 0.12], [0, 0.12]], 28); g.ink('#e0143c', { r: 0.35 }).lathe([[0, 0.12], [1.5, 0.12], [1.5, 0.17], [0, 0.17]], 28); g.ink('#fffdf4', { r: 0.4 }).box(0, 0.17, 0, 2.1, 0.06, 0.55); g.ink('#e0143c', { r: 0.35 }).lathe([[0, -0.17], [1.5, -0.17], [1.5, -0.12], [0, -0.12]], 28); g.ink('#fffdf4', { r: 0.4 }).box(0, -0.23, 0, 2.1, 0.06, 0.55) },
  cork: (g) => { g.ink('#e6b98a', { r: 0.8 }); along(g, () => g.lathe([[0, -0.6], [0.62, -0.6], [0.42, 0.6], [0, 0.6]], 12)) },
  can: (g) => { g.ink('#ff2f4c', { r: 0.3 }).prism(round(-0.75, 0.75, -0.48, 0.48, 0.2, 3), -0.8, 0.6, { bev: 0.14, bb: 0.08 }); g.ink('#ffe03c', { r: 0.4 }).prism(round(-0.78, 0.78, -0.51, 0.51, 0.2, 3), -0.35, 0.1, { bev: 0 }); g.ink('#2b1a4a', { r: 0.4 }).bar([0.5, 0.55, 0], [1.05, 1.15, 0], 0.13, 8); g.box(-0.15, 0.75, 0, 0.8, 0.16, 0.2) },
  news: (g) => { along(g, () => { g.ink('#fffdf4', { r: 0.9 }).lathe([[0, -1.0], [0.36, -1.0], [0.36, 1.0], [0, 1.0]], 12); g.ink('#ff4fa0', { r: 0.6 }).lathe([[0.36, -0.12], [0.42, -0.12], [0.42, 0.12], [0.36, 0.12]], 12); g.ink('#8f86b8', { r: 0.9 }); for (const y of [-0.75, -0.45, 0.4, 0.7]) g.lathe([[0.37, y], [0.37, y + 0.1]], 12) }) },
  bump: (g) => { for (let i = 0; i < 7; i++) g.ink(i % 2 ? '#2b1a4a' : '#ffd21f', { r: 0.6 }).at(0, 0, (i - 3) * 0.72, 0, () => g.prism([[-0.8, -0.36], [0.8, -0.36], [0.8, 0.36], [-0.8, 0.36]], 0, 0.7, { taper: 0, topOut: [[-0.35, -0.36], [0.35, -0.36], [0.35, 0.36], [-0.35, 0.36]], bev: 0 })) },
  stop: (g) => { const o = (r) => ring(r, 8).map(([x, z]) => { const c = Math.cos(PI / 8), s = Math.sin(PI / 8); return [x * c - z * s, x * s + z * c] }); along(g, () => { g.ink('#fffdf4', { r: 0.4 }).prism(o(1.45), -0.1, 0.1, { bev: 0, both: true }); g.ink('#e0143c', { r: 0.35 }).prism(o(1.25), 0.1, 0.16, { bev: 0 }); g.ink('#fffdf4').box(0, 0.16, 0, 0.42, 0.05, 1.6) }) },
  tyre: (g) => { g.ink('#3a2a5c', { r: 0.8 }); g.at(0, 0, 0, [PI / 2, 0, 0], () => { g.lathe([[0.5, -0.3], [0.95, -0.34], [1.1, -0.15], [1.1, 0.15], [0.95, 0.34], [0.5, 0.3]], 20); g.ink('#fffdf4', { r: 0.4 }).lathe([[0, -0.2], [0.52, -0.3], [0.52, 0.3], [0, 0.2]], 16) }) },
  hook: (g) => { g.ink('#ffd21f', { r: 0.3 }); const p = Array.from({ length: 9 }, (_, i) => { const a = -PI / 2 + i / 8 * 4.2; return [0.7 + Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7] }); p.unshift([-0.6, 0, -0.7]); for (let i = 1; i < p.length; i++) g.bar(p[i - 1], p[i], 0.2, 8) },
}

/** the things that fly this frame: begin(), put() as many as there are, end() */
export class Props extends T.Group {
  constructor() { super(); this.m = {}; this.M = new T.Matrix4(); this.Q = new T.Quaternion(); this.E = new T.Euler() }
  begin() { for (const k in this.m) this.m[k].count = 0 }
  put(name, p, [x, y, z] = [0, 0, 0], s = 1) {
    let m = this.m[name]; if (!m) { const g = new Geo(); THINGS[name](g); m = this.m[name] = many(g.bake({ ao: false }), 12); m.count = 0; this.add(m) }
    if (m.count >= 12) return; const q = typeof s === 'number' ? V(s, s, s) : s; m.setMatrixAt(m.count++, this.M.compose(p, this.Q.setFromEuler(this.E.set(x, y, z, 'YXZ')), q))
  }
  end() { for (const k in this.m) { const m = this.m[k]; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true } }
}

// ---------------------------------------------------------------- how a thing is thrown, how a body moves
const arc = (a, b, k, h) => a.clone().lerp(b, k).add(V(0, h * 4 * k * (1 - k), 0))
const beam = (fx, p, q, w, color) => { const d = q.clone().sub(p); fx.shard(p.clone().add(q).multiplyScalar(0.5), [0, -Math.atan2(d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z))], V(d.length(), w, w), color) }
/** a body goes `x` along the blow: away from it to wind up, into it when it strikes */
const go = (r, d, x) => { r.off.x += d.x * x; r.off.z += d.z * x }
/** -1 wound up, 1 as it lets go, and back: what a body does that throws or honks */
const throwing = (t, w = 0.5) => t < 0 ? -w * smooth(-WIND, -0.05, t) : t < 0.08 ? lerp(-w, 1, t / 0.08) : Math.exp(-(t - 0.08) * 4.5)
/** 0 at rest, 1 where it lands; there it stays a moment */
const reach = (t, stay = 0.14, home = 0.45) => t < 0 ? -0.05 * smooth(-WIND, -0.05, t) : t < FLIGHT ? (t / FLIGHT) ** 2.2 : t < FLIGHT + stay ? 1 : 1 - smooth(FLIGHT + stay, FLIGHT + stay + home, t)
/** what flies up where it lands */
function dust(fx, p, t, { size = 1, n = 10, color = '#f4e8ff', hot = 0 } = {}) {
  if (t < 0 || t > 1.2) return; const r = rng(n * 7 + 3)
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + r() * 0.4, g = (1 - Math.exp(-t * 4)) * (1.4 + r()) * size, k = clamp(t / (0.7 + r() * 0.5)); if (k < 1) fx.puff(V(p.x + Math.cos(a) * g, Math.max(0.3, p.y * 0.5) + t * 0.6, p.z + Math.sin(a) * g), (0.4 + 0.5 * Math.sqrt(t)) * size, color, { alpha: 0.85 * (1 - k * k), age: k, hot: Math.max(0, hot - t * 3), seed: i * 0.2 }) }
}
const pop = (fx, p, t, size = 1.6, color = '#fff0b8') => { if (t < 0 || t > 0.28) return; fx.flare(p, size * (1 + t * 5), color, { k: 1 - t / 0.28, turn: 0.5, points: 9 }); flash(p, color, 4 * (1 - t / 0.28), 3) }

export const BLOWS = {
  /** it leans away, and throws itself into the honk; the horns are effects.js */
  honk(c, t) { go(c.me, c.d, throwing(t) * 0.8) },

  /** Merge: a boxing glove on a scissor arm */
  glove({ fx, props, me, to, a, d, n, dist, ang }, t) {
    if (t > 1.1) return; const k = reach(t), L = Math.max(0.5, 0.9 + (dist - 0.6) * k), tip = a.clone().addScaledVector(d, L), m = Math.max(2, Math.round(dist / 1.3)), w = lerp(0.95, 0.5, clamp(k)), hit = t - FLIGHT
    for (let i = 0; i < m; i++) { const p = a.clone().addScaledVector(d, (L - 0.7) * i / m), q = a.clone().addScaledVector(d, (L - 0.7) * (i + 1) / m); for (const s of [-1, 1]) beam(fx, p.clone().addScaledVector(n, s * w), q.clone().addScaledVector(n, -s * w), 0.2, s > 0 ? '#fffdf4' : '#c9c2e6') }
    const flat = hit > 0 && hit < 0.16 ? 1 - 0.45 * Math.sin(hit / 0.16 * PI) : 1; props.put('glove', tip, [0, -ang, t < 0 ? Math.sin(t * 60) * 0.05 : 0], V(1.35 * flat, 1.35 / Math.sqrt(flat), 1.35 / Math.sqrt(flat)))
    go(me, d, t < 0 ? -0.6 * smooth(-WIND, 0, t) : lerp(-0.6, 0.7, clamp(t / FLIGHT)) * (hit > 0 ? Math.exp(-hit * 4) : 1)); pop(fx, tip.clone().addScaledVector(d, 1.4), hit, 2.2); dust(fx, tip.clone().addScaledVector(d, 1.2), hit, { size: 1.1 }); if (to && hit > 0) to.off.roll += 0.16 * Math.exp(-hit * 4) * Math.cos(hit * 9)
  },

  /** Cut Them Off: the whole ship swings over, side against side */
  check({ fx, me, to, d, dist, b, s }, t) {
    const k = reach(t, 0.2, 0.6), hit = t - FLIGHT; go(me, d, t < 0 ? -0.8 * smooth(-WIND, -0.05, t) : k * Math.min(dist + 0.5, 7)); me.off.yaw += s * 0.30 * Math.sin(clamp((t + 0.1) / 0.9) * PI); me.off.roll += s * 0.2 * (hit > 0 ? Math.exp(-hit * 3) * Math.cos(hit * 8) : -clamp(t / FLIGHT) * 0.7)
    pop(fx, b, hit, 2.8); dust(fx, b, hit, { size: 1.5, n: 16 }); if (hit > 0 && hit < 0.35) for (let i = 0; i < 14; i++) { const r = rng(i * 31 + Math.floor(t * 30)), v = V((r() - 0.5) * 7, 2 + r() * 4, (r() - 0.5) * 7), z = r() * 0.3, q = (z) => b.clone().addScaledVector(v, z).add(V(0, -6 * z * z, 0)); fx.streak(q(Math.max(0, z - 0.08)), q(z), 0.07, i % 2 ? '#ffe07a' : '#ffffff', 1 - z * 2) } if (to && hit > 0) to.off.roll -= s * 0.22 * Math.exp(-hit * 3.5) * Math.cos(hit * 8)
  },

  /** Wide Load: she whips her stern round into it */
  sling({ fx, me, d, b, s, dist }, t) {
    const k = reach(t, 0.05, 0.7), hit = t - FLIGHT, f = V(Math.cos(me.h * PI / 180), 0, Math.sin(me.h * PI / 180)); me.off.yaw -= s * 1.15 * (t < 0 ? 8 * k : k); go(me, d, Math.max(0, k) * Math.min(dist, 3)); pop(fx, b, hit, 2.4); dust(fx, b, hit, { size: 1.2 })
    for (let i = 0; i < 9; i++) { const z = t - i * 0.05; if (z > 0 && z < 0.8) fx.puff(V(me.wx, 0.4 + z, me.wz).addScaledVector(f, -3.2).addScaledVector(d, (i / 9) * 3 - 0.5), 0.5 + z * 0.9, '#fff4f2', { alpha: 0.8 * (1 - z / 0.8), age: z / 0.8, seed: i * 0.3 }) }
  },

  /** Wrong Way: a no entry sign, thrown flat */
  sign({ fx, props, me, a, b, n, d, s }, t) {
    go(me, d, throwing(t) * 0.7); me.off.yaw += s * 0.25 * throwing(t); if (t < -0.12 || t > 1.0) return; const k = clamp(t / FLIGHT), p = a.clone().lerp(b, k).addScaledVector(n, Math.sin(k * PI) * 2.4), hit = t - FLIGHT; p.y = 1.9; if (hit > 0) p.addScaledVector(d, -hit * 5).add(V(0, 5 * hit - 6 * hit * hit, 0))
    props.put('sign', p, [hit > 0 ? hit * 6 : 0.12, t * 22, 0], 1.15); for (let i = 1; i < 4; i++) { const q = clamp(k - i * 0.09); if (hit < 0 && q > 0) fx.sound(a.clone().lerp(b, q).addScaledVector(n, Math.sin(q * PI) * 2.4).setY(1.8), 1.2, t * 22, 2.2, { w: 0.14, k: 0.5 - i * 0.12, color: '#ffffff' }) } pop(fx, b, hit, 1.8)
  },

  /** Tow Rope: a hook on a line; the line that then holds is the scene's */
  hook({ fx, props, me, a, b, d, ang }, t) { go(me, d, throwing(t) * 0.6); if (t < 0 || t > FLIGHT + 0.5) return; const k = clamp(t / FLIGHT), p = arc(a, b, k, 1.6); beam(fx, a, p, 0.16, '#fffdf4'); props.put('hook', p, [0, -ang, 0], 1.2); pop(fx, b, t - FLIGHT, 1.3) },

  /** Shush: corks, one into each horn */
  plug({ fx, props, me, to, a, b, d, n, ang }, t) {
    go(me, d, throwing(t) * 0.5); for (let i = 0; i < 3; i++) { const z = t - i * 0.05, k = clamp(z / (FLIGHT - 0.1)); if (z < 0 || t > 1.7) continue; const q = b.clone().addScaledVector(n, (i - 1) * 1.5), p = arc(a, q, k, 0.8); if (k === 1 && to) p.add(V(to.off.x, to.off.y, to.off.z)); const g = t > 1.4 ? 1 - (t - 1.4) / 0.3 : 1; props.put('cork', p, [0, -ang, k < 1 ? z * 16 : 0], 0.95 * g); const l = z - FLIGHT + 0.1; if (l > 0 && l < 0.5) fx.puff(q.clone().add(V(0, 0.5 + l * 1.6, 0)), 0.35 + l * 0.8, '#ffffff', { alpha: 0.9 * (1 - l * 2), age: l * 2, seed: i }) }
  },

  /** Boot: a wheel clamp out of the sky; once it is down the scene keeps it there */
  boot({ fx, props, me, to, a, d }, t) {
    go(me, d, throwing(t) * 0.7); if (!to) return; const top = V(to.wx, 2.4, to.wz), k = clamp(t / FLIGHT), hit = t - FLIGHT; if (t > 0 && hit < 0) props.put('boot', arc(a, top, k ** 1.3, 3.4), [t * 9, t * 5, 0], 1.25); if (hit > 0) to.off.y -= 0.35 * Math.exp(-hit * 6) * Math.cos(hit * 14); pop(fx, top, hit, 2.2, '#ffe03c'); dust(fx, V(top.x, 0.5, top.z), hit, { size: 1.5, n: 14 })
  },

  /** Road Flare: a burning stick, tumbling over */
  flare({ fx, props, me, a, b, d }, t) {
    go(me, d, throwing(t) * 0.5); me.off.roll += 0.06 * throwing(t); const k = clamp(t / FLIGHT), hit = t - FLIGHT; if (t > -0.1 && hit < 0.05) { const p = arc(a, b, k, 2.6), e = [0, t * 5, -t * 15], tip = V(0, 0.95, 0).applyEuler(new T.Euler(e[0], e[1], e[2], 'YXZ')).multiplyScalar(1.3).add(p); props.put('flare', p, e, 1.3); fx.flare(tip, 1.5 + 0.3 * Math.sin(t * 70), '#ff6a8a', { k: 1, turn: t * 9, points: 6 }); flash(tip, '#ff8aa0', 2.4, 3); for (let i = 1; i < 6; i++) { const q = k - i * 0.05; if (q > 0) fx.puff(arc(a, b, q, 2.6), 0.22 + i * 0.05, '#ffd0dc', { alpha: 0.7 - i * 0.1, age: i / 7, hot: 0.8 - i * 0.15, seed: i }) } }
    pop(fx, b, hit, 2.0, '#ff9a5a'); dust(fx, b, hit, { size: 0.9, hot: 1.6, color: '#ffe6d0' })
  },

  /** Leaf Blower: a long breath, and the fire it finds stands up */
  gust({ fx, me, to, a, b, d, n }, t) {
    go(me, d, t < 0 ? -0.7 * smooth(-WIND, 0, t) : -0.7 * Math.exp(-t * 3)); if (t < 0 || t > 1.1) return; const r = rng(5)
    for (let i = 0; i < 26; i++) { const z = (t * 2.4 - i * 0.05), w = (r() - 0.5) * 2, h = r(); if (z < 0 || z > 1) continue; const p = a.clone().lerp(b, z).addScaledVector(n, w * (0.3 + z * 1.6)).add(V(0, h * z, 0)); if (i % 2) fx.puff(p, 0.25 + z * 0.5, '#ffffff', { alpha: 0.75 * (1 - z * 0.7), age: z * 0.7, seed: i * 0.3 }); else fx.streak(p.clone().addScaledVector(d, -1.3), p, 0.09, '#dff3ff', 1 - z * 0.6) }
    const l = t - FLIGHT; if (to && l > 0 && l < 0.6) for (let i = 0; i < 6; i++) fx.flare(b.clone().addScaledVector(n, (i - 2.5) * 0.8).add(V(0, 1 + Math.sin(l * 5 + i) * 0.4 + (1 - l) * 2, 0)), (2.2 - l * 2.4), i % 2 ? '#ffb13c' : '#ff6a5a', { k: 1 - l / 0.6, turn: i + l * 6, points: 5 })
  },

  /** Gas Can: it goes over in an arc, and up in one */
  can({ fx, props, me, a, b, d }, t) {
    go(me, d, throwing(t) * 0.7); const k = clamp(t / FLIGHT), hit = t - FLIGHT; if (t > -0.1 && hit < 0) props.put('can', arc(a, b, k, 3), [0, t * 4, -t * 13], 1.35); if (hit < 0) return
    for (let i = 0; i < 5; i++) { const r = rng(i * 9 + 2), z = hit - i * 0.04, p = b.clone().add(V((r() - 0.5) * 3, r() * 2 + z * 2.5, (r() - 0.5) * 3)); if (z > 0 && z < 0.42) { fx.flare(p, 2.2 + z * 6, i % 2 ? '#ffb13c' : '#ff5a4a', { k: 1 - z / 0.42, turn: i, points: 8 }); flash(p, '#ffb070', 5 * (1 - z / 0.42), 4) } } dust(fx, b, hit, { size: 1.9, n: 18, hot: 2, color: '#ffe0c8' })
  },

  /** Donuts: once round on the spot, in her own smoke */
  donut({ fx, me, s }, t) {
    const k = smooth(-0.16, 0.62, t); me.off.yaw += s * k * 6.28318; me.off.roll -= s * 0.14 * Math.sin(k * PI); if (t < -0.1 || t > 1.3) return
    for (let i = 0; i < 22; i++) { const z = t + 0.12 - i * 0.034; if (z < 0 || z > 0.8) continue; const a = me.h * PI / 180 + PI + s * (i / 22) * 6.28; fx.puff(V(me.wx + Math.cos(a) * 3.6, 0.4 + z * 0.8, me.wz + Math.sin(a) * 3.6), 0.6 + z * 0.9, '#fff4f2', { alpha: 0.85 * (1 - z / 0.8), age: z / 0.8, seed: i * 0.21 }) }
    for (let j = 0; j < 3; j++) { const z = t - j * 0.12; if (z > 0 && z < 0.8) fx.sound(V(me.wx, 1.2, me.wz), 3 + z * 12, s * k * 6.28, 3.3, { w: 0.4 * (1 - z), k: 1 - z / 0.8, color: j % 2 ? '#ffffff' : '#ffdf6a' }) }
  },

  /** Speed Bump: the road comes up under it, and it comes down hard */
  bump({ fx, props, me, to, d }, t) {
    go(me, d, throwing(t) * 0.4); if (!to || t < -0.05 || t > 1.3) return; const j = clamp(t / FLIGHT), hit = t - FLIGHT, up = smooth(-0.05, 0.06, t) * (1 - smooth(0.95, 1.25, t)); props.put('bump', V(to.wx, -0.75 + up * 0.8, to.wz), [0, -to.h * PI / 180, 0], 1.25)
    to.off.y += 3.4 * 4 * j * (1 - j); to.off.pitch += 0.42 * Math.sin(j * PI * 2) * (1 - j * 0.5); if (hit > 0) { to.off.y -= 0.4 * Math.exp(-hit * 7) * Math.cos(hit * 16); dust(fx, V(to.wx, 0.4, to.wz), hit, { size: 1.8, n: 18 }) } pop(fx, V(to.wx, 0.8, to.wz), hit, 2.4)
  },

  /** Taste of Your Own: its own horn, in its own colour, sent back */
  mirror({ fx, me, a, b, d, ang, dist, hue }, t) {
    go(me, d, throwing(t) * 1.1); if (t < 0) { fx.flare(a.clone().add(V(0, 0.6, 0)), 1.2 + 2 * smooth(-WIND, 0, t), hue, { k: smooth(-WIND, 0, t), turn: t * 5, points: 5 }); return } for (let j = 0; j < 6; j++) { const z = t - j * 0.06; if (z > 0 && z < 0.7) fx.sound(a.clone().addScaledVector(d, -1.5), 1.5 + dist * 1.5 * (1 - Math.exp(-z * 4)), ang, 0.62, { w: 0.55 * (1 - z), k: 1 - z / 0.7, color: j % 2 ? '#ffffff' : hue }) } const k = t / FLIGHT; if (k < 1) for (let i = 0; i < 4; i++) fx.streak(a.clone().lerp(b, clamp(k - 0.25)), a.clone().lerp(b, k), 0.4 - i * 0.06, hue, 1); pop(fx, b, t - FLIGHT, 2.4, hue)
  },

  /** Pass It On: the honk jumps off the one it hit and on to the next */
  pass({ fx, from, b }, t) { if (!from || t < 0) return; const a = V(from.wx, 1.8, from.wz), k = clamp(t / FLIGHT), p = arc(a, b, k, 1.8); if (t < FLIGHT) { fx.flare(p, 2.1, '#ffdf6a', { k: 1, turn: t * 14, points: 8 }); flash(p, '#ffe7a0', 3, 3); for (let i = 1; i < 5; i++) fx.sound(arc(a, b, clamp(k - i * 0.07), 1.8), 0.9, 0, 3.3, { w: 0.16, k: 0.7 - i * 0.15, color: '#ffffff' }) } pop(fx, b, t - FLIGHT, 2.2) },

  /** Write-Off: what is left of the wreck bounces on: its wheel */
  tyre({ fx, props, from, b }, t) { if (!from || t < 0 || t > 1.4) return; const a = V(from.wx, 1.2, from.wz), k = clamp(t / FLIGHT), hit = t - FLIGHT, p = a.clone().lerp(b, k), ang = Math.atan2(b.z - a.z, b.x - a.x); p.y = 1.1 + Math.abs(Math.sin(k * PI * 2)) * 2.2 * (1 - k * 0.3); if (hit > 0) { p.x -= Math.cos(ang) * hit * 4; p.z -= Math.sin(ang) * hit * 4; p.y = Math.max(0.5, 1.1 + 4 * hit - 6 * hit * hit) } props.put('tyre', p, [hit > 0 ? Math.min(1.5, hit * 2) : 0, -ang, -t * 14], 1.15); pop(fx, b, hit, 2) },

  /** Double Park: she jumps, and everybody near feels it */
  stomp({ fx, me }, t) {
    const j = clamp(t / FLIGHT), hit = t - FLIGHT; me.off.y += t < 0 ? -0.35 * smooth(-WIND, 0, t) : hit < 0 ? 4.2 * 4 * j * (1 - j) : -0.5 * Math.exp(-hit * 6) * Math.cos(hit * 13); me.off.pitch += hit < 0 ? 0.16 * Math.sin(j * PI * 2) : 0; if (hit < 0) return
    const p = V(me.wx, 0.4, me.wz); pop(fx, p, hit, 3.4); dust(fx, p, hit, { size: 3.2, n: 30 }); for (let i = 0; i < 4; i++) { const z = hit - i * 0.09; if (z > 0 && z < 0.8) fx.sound(p, 2 + 12 * (1 - Math.exp(-z * 3)), 0, 3.3, { w: 0.5 * (1 - z), k: 1 - z / 0.8, color: i % 2 ? '#ffffff' : '#8dffd0' }) }
  },

  // -------------------------------------------------------------- the drivers' own
  /** Paper Boy: this morning's paper, three of them */
  news({ fx, props, me, a, b, d, n }, t) { go(me, d, throwing(t) * 0.7); me.off.roll += 0.05 * throwing(t); for (let i = 0; i < 3; i++) { const z = t - i * 0.06, k = clamp(z / (FLIGHT - 0.12)), q = b.clone().addScaledVector(n, (i - 1) * 1.6), l = z - FLIGHT + 0.12; if (z < 0 || l > 0.7) continue; const p = arc(a, q, k, 2.2); if (l > 0) p.addScaledVector(d, -l * 3).add(V(0, 3 * l - 6 * l * l, 0)); props.put('news', p, [0, z * 12 + i, z * 9], 1.15); pop(fx, q, l, 1.2, '#ffffff') } },
  /** School Bus: the arm with the stop sign swings out, and through whoever is there */
  arm({ fx, props, me, a, d, n, dist, ang }, t) { if (t < -WIND || t > 1.3) return; const k = t < 0 ? 0.1 * smooth(-WIND, 0, t) : t < FLIGHT ? lerp(0.1, 1, (t / FLIGHT) ** 1.8) : 1 - smooth(0.7, 1.3, t), L = Math.max(2.5, dist + 0.6), w = (1 - k) * 1.5, u = d.clone().multiplyScalar(Math.cos(w)).addScaledVector(n, Math.sin(w)), p = a.clone().addScaledVector(u, L * (0.45 + 0.55 * k)); beam(fx, a, p, 0.28, '#ffd21f'); props.put('stop', p.clone().add(V(0, 0.7, 0)), [0, -ang + w - PI / 2, 0], 1.2); go(me, d, throwing(t) * 0.5); pop(fx, p, t - FLIGHT, 2) },
  /** Everybody who honks ahead goes up on the back wheels first */
  rear({ me, d }, t) { me.off.pitch += t < 0 ? 0.24 * smooth(-WIND, -0.02, t) : 0.24 * Math.exp(-t * 9) * Math.cos(t * 12); go(me, d, throwing(t) * 1.0) },
  /** Camper: it stands up, and sits down on you */
  sit({ fx, me }, t) { const j = clamp(t / FLIGHT), hit = t - FLIGHT; me.off.y += t < 0 ? -0.2 * smooth(-WIND, 0, t) : hit < 0 ? 1.8 * 4 * j * (1 - j) : -0.3 * Math.exp(-hit * 6) * Math.cos(hit * 13); if (hit > 0) dust(fx, V(me.wx, 0.4, me.wz), hit, { size: 2, n: 18 }) },
}

/** What each is heard as: when it is let go, and when it lands. The names are those of client/sound/mouth.ts. */
export const HEARD = {
  glove: [null, 'crash'], check: [null, 'crash'], sling: ['spin', 'crash'], sign: ['spin', 'clang'], hook: [null, null], plug: [null, 'drop'], boot: [null, 'clang'], flare: ['burn', null], gust: ['burn', null], can: ['burn', 'crash'],
  donut: ['spin', null], bump: [null, 'crash'], mirror: [null, null], pass: [null, null], tyre: [null, 'drop'], stomp: [null, 'crash'], news: [null, 'drop'], arm: [null, 'clang'],
}
/** How the drivers strike, by kind; a driver that is not here honks and leans into it. */
export const DRIVERS_BLOW = { paper: 'news', trailer: 'arm', courier: 'rear', bus: 'rear', camper: 'sit' }
