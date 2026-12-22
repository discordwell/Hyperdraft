// her.js: her, as the table asks for a ship: begin, make, pose, play, arm, struck, drop, frame. README.md says what each is.
// A motion only says how far it has come; heel, smoke, light, lamps and wake follow what she does with a weight of their own, and go on when the table drops the motion.
import * as T from 'three'
import { U, cellOf, districtOf } from './skin.js'
import { body, half, STEM } from './body.js'
import { ice, ICE } from './around.js'
import { Fx, Track } from './fx.js'
import { sound } from '../pieces/pieces.js'
const all = new Set(), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), slowly = (q) => { q = clamp(q); return q * q * q * (q * (6 * q - 15) + 10) }
const LOOKS = { shut: [0, 0], open: [1, 0], loaded: [1, 0.5], ready: [1, 1] }, ROLL = 2.0, LIGHTS = 12
let space, below, fx, track, phone = false, clock = 0
const put = (p, o = {}) => { const a = p.at0; p.position.set(o.x ?? a.x, 0, o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); p.visible = !a.sunk }

export function begin(s, o = {}) { space = s; phone = !!o.phone; space.dir.set(-0.86, 0.27, -0.40).normalize(); track = new Track(); space.scene.add(below = ice(), fx = new Fx(phone)) }
export function make(kind, { square = 50, guns = 5 } = {}) {
  const p = new T.Group(), sway = new T.Group(), b = body({ small: phone, guns }); b.scale.setScalar(1 / 20); sway.add(b); p.add(sway)
  Object.assign(p, { kind: 'her', side: 'you', sway, body: b, guns: b.guns.map((g) => ({ ...g, open: 0, glow: 0, flash: 0, want: LOOKS.shut, at: -1e9 })), square, u: square / 50, act: null, queue: Promise.resolve(), at0: { x: 0, z: 0, turn: 0, hurt: 0, sunk: false }, heel: 0, heelV: 0, shove: 0, shoveV: 0, dark: [], out: new Float32Array(LIGHTS), old: null, seen: clock, swing: 0, drive: 0 })
  p.scale.setScalar(p.u); all.add(p); put(p); return p
}
export function pose(p, o = {}) { Object.assign(p.at0, o); if ('hurt' in o) wounds(p); put(p); return p }
export function drop(p) { all.delete(p); p.act = null; p.removeFromParent() }
/** what her guns are: { starboard: ['shut' | 'open' | 'loaded' | 'ready', ...], port, bow, stern }, each from the bow. A list shorter than her guns goes for groups of them */
export function arm(p, sides) { for (const side in sides) { const l = sides[side], own = p.guns.filter((g) => g.side === side); if (l?.length) own.forEach((g, i) => { g.want = LOOKS[l[Math.floor(i / own.length * l.length)]] ?? LOOKS.shut }) } }

// ---- her lights go out
/** as many districts are dark as her hull says; the ones that were struck first, the others from wherever it was struck last */
function wounds(p) {
  const n = Math.min(LIGHTS, Math.ceil(p.at0.hurt * LIGHTS - 1e-6)); while (p.dark.length > n) p.dark.pop()
  const near = [[0, 6, 7, 1, 8], [1, 8, 0, 2, 9], [2, 11, 10, 1, 9], [3, 6, 7, 4, 8], [4, 8, 3, 5, 9], [5, 11, 10, 4, 9]]; while (p.dark.length < n) { const l = p.dark.at(-1) ?? 0, c = [...(near[l] ?? []), 5, 0, 3, 2, 4, 1, 6, 11, 10, 7, 9, 8].find((d) => !p.dark.includes(d)); if (c === undefined) break; p.dark.push(c) }
}
/** a shot lands on her there, in the world: its district goes dark at once. Her hull is told by pose */
export function struck(p, at, { harm = true } = {}) {
  p.updateWorldMatrix(true, false); const w = p.sway.worldToLocal(V(at[0], 0, at[1])), x = clamp(w.x * 20, -STEM + 200, STEM - 160), edge = half(x) - 90, z = clamp(w.z * 20, -edge, edge), q = p.sway.localToWorld(V(x / 20, 20, z / 20)); fx.wound(clock, [q.x, q.y, q.z], harm ? 1 : 0.6); p.heelV += (z > 0 ? -1 : 1) * 0.006
  if (harm) { const d = districtOf(x, z); if (!p.dark.includes(d) && p.dark.length < LIGHTS) p.dark.push(d) }
}

// ---- her motions
const nothing = () => ({ len: 0.05, end: {}, f() {} })
const M = {
  /** a full side, gun after gun from the bow. side: 'right' | 'left'; cells: how many it clears; lines: [[from, to], ...] in the world when they do not lie straight out */
  fire(p, { side = 'right', cells = 3, lines } = {}) {
    p.updateWorldMatrix(true, true); const world = (g, o = 0) => p.body.localToWorld(V(g.x + Math.cos(g.a) * o, g.y, g.z + Math.sin(g.a) * o)); let list
    if (lines?.length) { const left = new Set(p.guns); list = lines.flatMap(([a, b], i) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], near = [...left].map((g) => { const w = world(g); return { g, k: Math.hypot(w.x - a[0], w.z - a[1]) - 40 * (Math.cos(p.at0.turn + g.a) * u[0] + Math.sin(p.at0.turn + g.a) * u[1]) } }).sort((x, y) => x.k - y.k).slice(0, 2); return near.map(({ g }, j) => { left.delete(g); return { g, t: (i + 0.5 * j + 0.3) / lines.length, u, a, n: Math.max(1, Math.round(d / 50)) } }) }) }
    else { const s = side === 'right' ? 'starboard' : 'port', own = p.guns.filter((g) => g.side === s), u = [-Math.sin(p.at0.turn) * (s === 'port' ? -1 : 1), Math.cos(p.at0.turn) * (s === 'port' ? -1 : 1)]; list = own.map((g, i) => ({ g, t: (i + 0.5) / own.length, u, a: null, n: cells })) }
    p.roll = { list: list.map((q) => ({ ...q, t: 0.10 + q.t * ROLL })).sort((a, b) => a.t - b.t), t0: clock }; sound('side', p); return { len: 4.6, strike: 0.9, end: {}, f() {} }
  },
  move(p, { to } = {}) { const a = { ...p.at0 }; if (!to) return nothing(); sound('deep', p); return { len: 4, end: { x: to[0], z: to[1] }, f(t) { const s = slowly(t / 4); p.at0.x = a.x + (to[0] - a.x) * s; p.at0.z = a.z + (to[1] - a.z) * s; p.goes = smooth(0, 0.5, t) * (1 - smooth(2.6, 3.8, t)) } } },
  turn(p, { turn = 0 } = {}) { const a = p.at0.turn, d = wrap(turn - a); sound('deep', p); return { len: 4, end: { turn: wrap(turn) }, f(t) { p.at0.turn = a + d * slowly(t / 4); p.leans = Math.sign(d) * (smooth(0, 0.35, t) * (1 - smooth(1.9, 2.4, t)) - 0.7 * smooth(2.4, 2.8, t) * (1 - smooth(3.6, 4, t))) } } },
  hit(p, { from } = {}) { struck(p, from ?? [p.at0.x, p.at0.z], { harm: false }); return nothing() },
}
export function play(p, motion, o = {}) { const go = () => new Promise((done) => { p.act = { ...(M[motion] ?? nothing)(p, o), t0: null, done, told: false, tell: o.strike } }); return p.queue = p.queue.then(go) }
function step(p) { const a = p.act; p.goes = p.leans = 0; if (!a) return; a.t0 ??= clock; const t = clock - a.t0; if (!a.told && t >= (a.strike ?? 1e9)) { a.told = true; a.tell?.() } if (t < a.len) return a.f(t); a.f(a.len); p.act = null; Object.assign(p.at0, a.end); a.done?.() }

/** the guns of a roll that are due */
function volley(p) {
  const r = p.roll; if (!r) return; if (!p.act) { p.roll = null; return }
  for (const q of r.list) { const t = clock - r.t0 - q.t; if (t > -0.3 && !q.eye) { q.eye = true; q.g.want0 = q.g.want; q.g.at = r.t0 + q.t } if (t < 0 || q.done) continue; q.done = true
    const { g, u } = q, k = fx.r(), big = 0.45 + 1.25 * k * k + 0.25 * fx.r(), m = p.body.localToWorld(V(g.x, g.y, g.z)), d = [u[0], -0.06, u[1]]; g.flash = 1; fx.gun(clock, [m.x, m.y, m.z], d, big); U.uWave.value = g.x; const out = g.z > 0 ? 1 : -1; if (g.side === 'port' || g.side === 'starboard') { p.heelV -= out * 0.0085; p.shoveV -= out * 0.9 }
    for (let i = 0; i < q.n; i++) { const e = 50 * (i + 0.25 + 0.5 * fx.r()), x = (q.a ? q.a[0] + (fx.r() - 0.5) * 24 : m.x) + u[0] * (q.a ? e : e + 6), z = (q.a ? q.a[1] + (fx.r() - 0.5) * 24 : m.z) + u[1] * (q.a ? e : e + 6), t1 = clock + 0.10 + i * 0.085; fx.sun(t1, x, z, 0.8 + 0.5 * fx.r()); track.stamp(x, z, 15, 0.5, 0.75); if (i === 0 || i === q.n - 1) fx.air.put(3, clock + 0.03 + i * 0.05, [m.x + u[0] * 26, m.y, m.z + u[1] * 26], [u[0] * 420, -14, u[1] * 420], 0.10 + i * 0.09, 16, 1.6, [1, 0.8, 0.5], 3) } }
}
/** everything that follows her with a weight of its own */
function follow(p, dt) {
  const n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n; for (let i = 0; i < n; i++) { p.heelV += (-1.9 * p.heel - 0.95 * p.heelV) * h; p.heel += p.heelV * h; p.shoveV += (-2.4 * p.shove - 1.5 * p.shoveV) * h; p.shove += p.shoveV * h }
  const x = p.position.x, z = p.position.z, a = -p.rotation.y, o = p.old ?? { x, z, a }, c = Math.cos(a), s = Math.sin(a), vx = ((x - o.x) * c + (z - o.z) * s) / Math.max(dt, 1e-3), w = wrap(a - o.a) / Math.max(dt, 1e-3), jump = Math.hypot(x - o.x, z - o.z) > 60 || Math.abs(wrap(a - o.a)) > 0.5, soft = 1 - Math.exp(-dt * 1.4); p.old = { x, z, a }
  if (!jump) { p.swing += (w - p.swing) * soft; p.drive += (vx - p.drive) * soft } else p.swing = p.drive = 0
  p.sway.rotation.x = p.heel + clamp(-p.swing * 0.035, -0.03, 0.03) + 0.0016 * Math.sin(clock * 0.31); p.sway.position.z = p.shove; U.uLag.value.set(clamp(p.swing * 0.5, -0.3, 0.3), clamp(p.drive * 14, -500, 500))
  if (!jump && (Math.abs(vx) > 1 || Math.abs(w) > 0.01)) { const at = (u, v) => [x + u * c - v * s, z + u * s + v * c]; for (let i = -2; i <= 2; i++) track.stamp(...at(-168, i * 26), 30, 0.95, 0.15); for (const k of [-1, 1]) { track.stamp(...at(-150, k * 74), 13, 0.2, 0.8); track.stamp(...at(150, k * 40), 12, 0.2, 0.45) } }
  const L = p.leans ?? 0, push = U.uPush.value, ease = (v, to, k = 5) => v + (to - v) * (1 - Math.exp(-dt * k)); push.set(ease(push.x, Math.max(0, L)), ease(push.y, Math.max(0, -L)), ease(push.z, Math.max(0, -L)), ease(push.w, Math.max(0, L))); U.uDrive.value = ease(U.uDrive.value, 0.10 + 0.9 * (p.goes ?? 0), 2.2)
  const firing = !!p.roll; U.uDim.value = ease(U.uDim.value, firing ? 0.45 : 1, firing ? 9 : 1.4); if (!firing) U.uWave.value -= dt * 5200
  p.guns.forEach((g, i) => { const t = clock - g.at, busy = t < 1.6, [o1, g1] = busy ? [1, t < 0 ? 1 : 0] : g.want; g.open = ease(g.open, o1, busy ? 14 : 2.5); g.glow = ease(g.glow, g1, busy ? (t < 0 ? 14 : 9) : 1.6); g.flash *= Math.exp(-dt * 6.5); U.uGun.value[i].set(g.open, g.glow, g.flash, 0) })
  for (let i = 0; i < LIGHTS; i++) { const to = p.dark.includes(i) ? 1 : 0; p.out[i] = Math.abs(to - p.out[i]) < 0.004 ? to : ease(p.out[i], to, 2.0); const v = p.out[i]; U.uOut.value[i] = to && v < 0.9 ? clamp(v + (Math.sin(clock * 41 + i) > 0.1 ? 0.45 : -0.1)) : v }
}
/** everything as it is at this second, before every picture */
export function frame(camera, seconds) {
  const dt = clamp(seconds - clock, 0, 0.25); clock = seconds; U.uTime.value = seconds; U.uSun.value.copy(space.sun.position).sub(space.sun.target.position).normalize(); below.position.set(camera.position.x, ICE, camera.position.z - 1100); U.uPx.value = camera.projectionMatrix.elements[5] * (globalThis.innerHeight ?? 934) * Math.min(globalThis.devicePixelRatio || 1, phone ? 2 : 1.5) / 2
  for (const p of all) { step(p); put(p); follow(p, dt); volley(p); const a = p.rotation.y; U.uHer.value.set(p.position.x, p.position.z, Math.cos(a), -Math.sin(a)); const c = U.uClear.value; c.fill(0); for (const q of p.sway.children) if (q.part) c[cellOf(q.at0.x * 20, q.at0.z * 20)] = 1 }
  fx.tick(clock); track.tick(clock)
}
