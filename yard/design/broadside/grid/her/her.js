// her.js: her, as the table asks for a ship: begin, make, pose, play, arm, struck, drop, frame. README.md says what each is.
// A motion only says how far it has come; heel, smoke, light, lamps and wake follow what she does with a weight of their own, and go on when the table drops the motion.
import * as T from 'three'
import { U, cellOf, districtOf } from './skin.js'
import { body, FOOT, half, STEM } from './body.js'
import { ice, ICE } from './around.js'
import { Fx, RUN, Track } from './fx.js'
import { without } from '../board/without.js'
import { weather } from './weather.js'
import { after, fails } from '../pieces/hurt.js'
import { calm, late } from './weight.js'
export { dawn, eyes, folk, near } from './dawn.js'
/** the ice of the fights, for the first look */
export const ground = () => below
import { sound } from '../pieces/pieces.js'
/** where the ice is that she breaks: it lies at her foot. ../board/sea.js */
export const SEA = FOOT / 20 - 0.5
const all = new Set(), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), slowly = (q) => { q = clamp(q); return q * q * q * (q * (6 * q - 15) + 10) }
const LOOKS = { shut: [0, 0], open: [1, 0], loaded: [1, 0.5], ready: [1, 1] }, ROLL = 1.95, LEAD = 0.75, LIGHTS = 12, waits = []
/** how long the table waits before it tells what her side does */
export const lead = LEAD - 0.05
/** The seconds of a side of which only some rows fire: a row or two are a short breath, all of them are the hush, the row and the quiet after it. The whole of her side at once is as the table has it */
const breath = (n) => { const k = clamp((n - 1) / 4); return { k, first: 0.3 + 0.55 * k, all: n * (0.2 + 0.1 * k) } }
export const pace = (n, some) => { if (!some) return null; const { k, first, all } = breath(n); return { first, span: all, rest: 0.55 + 0.75 * k, len: -1 } }
const wait = (s, p) => new Promise((go) => waits.push({ t: clock + s, go, p }))
let space, below, fx, track, air, phone = false, clock = 0
const put = (p, o = {}) => { const a = p.at0; p.position.set(o.x ?? a.x, 0, o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); p.visible = !a.sunk }

export function begin(s, o = {}) { space = s; phone = !!o.phone; U.uFine.value = phone || without('windows') ? 0 : 1; space.dir.set(-0.86, 0.27, -0.40).normalize(); track = new Track(); space.scene.add(below = ice({ small: phone }), fx = new Fx(phone)); air = weather({ phone }); if (air.steam) space.scene.add(air.steam); space.covered = true; space.sun.shadow.autoUpdate = false }
/** her body, with so many groups of guns to a side */
function build(p, groups) { if (p.body) { p.body.traverse((o) => o.geometry?.dispose()); p.body.removeFromParent() } const b = p.body = body({ small: phone, guns: groups }); p.groups = groups; b.scale.setScalar(1 / 20); p.sway.add(b); p.guns = b.guns.map((g) => ({ ...g, open: 0, glow: 0, flash: 0, leak: 0, want: LOOKS.shut, at: -1e9 })) }
export function make(kind, { square = 50, guns = 5 } = {}) {
  const p = new T.Group(), sway = new T.Group(); p.add(sway); sway.name = 'her'; p.sway = sway; build(p, guns)
  Object.assign(p, { kind: 'her', side: 'you', square, u: square / 50, act: null, queue: Promise.resolve(), at0: { x: 0, z: 0, turn: 0, hurt: 0, sunk: false }, heel: 0, heelV: 0, shove: 0, shoveV: 0, dark: [], blows: [], out: new Float32Array(LIGHTS), old: null, seen: clock, swing: 0, drive: 0 })
  p.air = air; p.scale.setScalar(p.u); all.add(p); put(p); return p
}
export function pose(p, o = {}) { Object.assign(p.at0, o); if ('hurt' in o) wounds(p); put(p); return p }
export function cast(on) { U.uCast.value = on ? 1 : 0 }
/** Her own lights: every lamp and window of hers. */
let awake = 1; export function lamps(on) { awake = on ? 1 : 0 }
export function drop(p) { all.delete(p); p.act = null; p.removeFromParent() }
/** what her guns are: { starboard: ['shut' | 'open' | 'loaded' | 'ready', ...], port, bow, stern }, each from the bow. A list of four to six for a side gives her that many groups of three there; a shorter one is spread over what she has. A toy with six sides says 'port bow' and 'port stern', which are one row of hers */
export function arm(p, said) { const both = (s) => said[s] ?? [...(said[`${s} bow`] ?? []), ...(said[`${s} stern`] ?? [])], sides = { bow: said.bow, port: both('port'), starboard: both('starboard'), stern: said.stern }, n = Math.max(sides.port?.length ?? 0, sides.starboard?.length ?? 0); if (n > 3 && n < 7 && n !== p.groups) build(p, n); for (const side in sides) { const l = sides[side], own = p.guns.filter((g) => g.side === side); if (l?.length) own.forEach((g, i) => { g.want = LOOKS[l[Math.floor(i / own.length * l.length)]] ?? LOOKS.shut }) } }

// ---- her lights go out
/** the middle of each district, in metres */
const MIDDLE = Array.from({ length: LIGHTS }, (_, d) => (d < 6 ? [2300 - (d % 3) * 2300, d < 3 ? -1000 : 1000] : [d === 6 ? 2400 : 7000 + 1000 - d * 1000, 0]))
const lies = (d) => ({ x: MIDDLE[d][0] / 20, y: 30, z: MIDDLE[d][1] / 20 })
/** as many districts are dark as her hull says: the ones that were struck, then what lies nearest to where she was struck last */
function wounds(p) {
  const n = Math.min(LIGHTS, Math.ceil(p.at0.hurt * LIGHTS - 1e-6)), [x, z] = p.wound ?? [0, 1000], far = (d) => Math.hypot(MIDDLE[d][0] - x, MIDDLE[d][1] - z); while (p.dark.length > n) p.dark.pop()
  const lit = MIDDLE.map((_, d) => d).filter((d) => !p.dark.includes(d)).sort((a, b) => far(a) - far(b)); while (p.dark.length < n) p.dark.push(lit.shift())
}
/** A shot lands on her there, in the world, and takes a part of her hull: its district goes dark, and then as many beside it as that part is worth, one after another. over: it is what she runs over, and she does not notice. held: a gun or a Tug has taken it.
 *  Gives where it was, and which lights it puts out, for ../pieces/hurt.js. What is true at last is told by pose */
export function struck(p, at, { harm = true, part = 1 / LIGHTS, over = false, held = false } = {}) {
  p.updateWorldMatrix(true, false); const w = p.sway.worldToLocal(V(at[0], 0, at[1])), x = clamp(w.x * 20, -STEM + 200, STEM - 160), edge = half(x) - 90, z = clamp(w.z * 20, -edge, edge), had = p.dark.length, side = Math.sign(z)
  if (harm) { p.wound = [x, z]; const d = districtOf(x, z); p.at0.hurt = Math.min(1, p.at0.hurt + part); if (!p.dark.includes(d)) p.dark.push(d); wounds(p) }
  const gone = p.dark.slice(had), n = gone.length, lights = (o, wait, k, far) => { const q = p.sway.localToWorld(V(o.x, o.y, o.z)); fx.light(clock + wait, [q.x, q.y + 8, q.z], '#ff9a50', k, far, 0.9) }, here = { x: x / 20, y: 24, z: z / 20 }
  if (!over) { p.heelV -= side * 0.008 * (n || 0.5); p.shoveV -= side * 1.3 * n; lights(here, 0, 3 + Math.sqrt(n), 34 + 8 * n) } gone.forEach((d, j) => lights(lies(d), after(j), 3.2, 34)); p.blows.push({ gone, t0: clock }); return { ...here, out: gone.map(lies) }
}
/** somebody wanted to see the end: whatever has struck her is over */
export const stands = (p) => { p.blows = [] }

// ---- her motions
const nothing = () => ({ len: 0.05, end: {}, f() {} })
const M = {
  /** She is a dam. The water that falls from her side stops, light leaks round the lids, she leans towards it; then gate after gate opens from the bow and what was behind them runs out over the cells.
   *  side: 'right' | 'left'; cells: how far. lines: [[from, to], ...] in the world when it does not go straight out. rows: [{ x: ahead of her middle in cells, cells }] when only some of her side fires, power: how hard */
  fire(p, { side = 'right', cells = 3, lines, rows, power = 1 } = {}) {
    p.updateWorldMatrix(true, true); const s = side === 'right' ? 1 : -1, own = p.guns.filter((g) => g.side === (s > 0 ? 'starboard' : 'port')), c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn), turned = (x, z) => [x * c - z * n, x * n + z * c], world = (g) => p.body.localToWorld(V(g.x, g.y, g.z)); let list, first = LEAD, all = ROLL
    let much = 1; if (rows) { ({ k: much, first, all } = breath(rows.length)); const left = new Set(own); list = rows.flatMap((row, i) => { const near = [...left].sort((a, b) => Math.abs(a.x - row.x * 1000) - Math.abs(b.x - row.x * 1000)).slice(0, 3).sort((a, b) => b.x - a.x); return near.map((g, j) => { left.delete(g); return { g, t: (i + j * 0.22) / rows.length, u: turned(0, s), l: row.cells * 50, w: 10, power: 0.7 + 0.15 * power } }) }) }
    else if (lines?.length) { const left = new Set(p.guns); list = lines.flatMap(([a, b], i) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], near = [...left].map((g) => { const w = world(g), k = p.at0.turn + g.a; return { g, w, k: Math.hypot(w.x - a[0], w.z - a[1]) - 40 * (Math.cos(k) * u[0] + Math.sin(k) * u[1]) } }).sort((x, y) => x.k - y.k).slice(0, 2); return near.map(({ g, w }, j) => { left.delete(g); const e = [b[0] + u[0] * 20 - w.x, b[1] + u[1] * 20 - w.z], l = Math.hypot(...e); return { g, t: (i + 0.5 * j) / lines.length, u: [e[0] / l, e[1] / l], l, w: 17, power: 1 } }) }) }
    else list = own.map((g, i) => { const l = cells * 50, x = g.x / 20 * 0.30, d = Math.hypot(x, l); return { g, t: i / own.length, u: turned(x / d, s * l / d), l: d, w: 19, power: 1 } })
    p.roll = { list: list.map((q) => ({ ...q, t: first + q.t * all })).sort((a, b) => a.t - b.t), t0: clock, s, out: turned(0, s), first, end: first + all }; U.uSluice.value.set(s, clock, clock + first + all + 0.9); if (much > 0.3) p.quiet = { from: clock, to: clock + first + all + 0.9, k: much }; for (const q of p.roll.list) q.g.at = clock + q.t
    void wait(first, p).then(() => sound(rows && rows.length < 5 ? 'gun' : 'side', p)); return { len: rows ? first + all + 1.2 : 4.6, strike: first, end: {}, f() {} }
  },
  move(p, { to } = {}) { const a = { ...p.at0 }; if (!to) return nothing(); sound('deep', p); return { len: 4, end: { x: to[0], z: to[1] }, f(t) { const s = slowly(t / 4); p.at0.x = a.x + (to[0] - a.x) * s; p.at0.z = a.z + (to[1] - a.z) * s; p.goes = smooth(0, 0.5, t) * (1 - smooth(2.6, 3.8, t)) } } },
  turn(p, { turn = 0 } = {}) { const a = p.at0.turn, d = wrap(turn - a); sound('deep', p); return { len: 4, end: { turn: wrap(turn) }, f(t) { p.at0.turn = a + d * slowly(t / 4); p.leans = Math.sign(d) * (smooth(0, 0.35, t) * (1 - smooth(1.9, 2.4, t)) - 0.7 * smooth(2.4, 2.8, t) * (1 - smooth(3.6, 4, t))) } } },
  hit(p, { from } = {}) { struck(p, from ?? [p.at0.x, p.at0.z], { harm: false }); return nothing() },
}
export function play(p, motion, o = {}) { const go = () => new Promise((done) => { p.act = { ...(M[motion] ?? nothing)(p, o), t0: null, done, told: false, tell: o.strike } }); return p.queue = p.queue.then(go) }
function step(p) { const a = p.act; p.goes = p.leans = 0; if (!a) return; a.t0 ??= clock; const t = clock - a.t0; if (!a.told && t >= (a.strike ?? 1e9)) { a.told = true; a.tell?.() } if (t < a.len) return a.f(t); a.f(a.len); p.act = null; Object.assign(p.at0, a.end); a.done?.() }

/** the gates that are due */
function volley(p, dt) {
  const r = p.roll, D = U.uDawn.value; if (!r) { D.w *= Math.exp(-dt * 1.5); return } if (!p.act) { p.roll = null; for (const q of r.list) if (!q.done) q.g.at = -1e9; return }
  const t = clock - r.t0; D.x = r.out[0]; D.y = r.out[1]; if (t < r.first) p.heelV += r.s * 0.020 * dt
  for (const q of r.list) { if (t < q.t || q.done) continue; q.done = true; if (q.g.want !== LOOKS.shut) q.g.want = LOOKS.open; const g = q.g, m = p.body.localToWorld(V(g.x, g.y, g.z)); g.flash = 1; D.z = g.x; D.w = Math.min(1.5, D.w + 0.42); fx.gate(clock, [m.x, m.y, m.z], q.u, q.l, q.w, q.power); air.gate([m.x, m.y, m.z], q.u, r.s); p.heelV -= r.s * 0.0105 * q.power; p.shoveV -= r.s * 1.2 * q.power; for (let d = 12; d < q.l; d += 14) track.later(clock - Math.log(1 - Math.min(0.985, d / q.l * 0.97)) / RUN + 0.15, m.x + q.u[0] * d, m.z + q.u[1] * d, 13, 0.85, 0.16) }
  D.w *= Math.exp(-dt * 1.5); if (t > r.end + 0.5) { for (const { i, k } of FALLS_AT(p, r.s)) fx.steam(clock + 0.3, i, k); p.roll = null }
}
const FALLS_AT = (p, s) => p.body.falls.filter((f) => f.s === s).map((f) => { const m = p.body.localToWorld(V(f.x, f.y, f.z)), c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn); return { i: [m.x, m.y, m.z], k: [-s * n, s * c] } })
/** while all of a side fires her districts burn low, and they come back one after the other, from her bow */
const RANK = MIDDLE.map(([x]) => MIDDLE.filter(([u]) => u > x).length)
const hushed = (p, i) => { const q = p.quiet; if (!q || p.dawn) return 0; if (!p.act && !p.roll && clock < q.to - 1) p.quiet = null /* taken back, or its end was asked for */; return 0.80 * q.k * smooth(0, 0.35, clock - q.from) * (1 - smooth(0, 0.6, clock - q.to - RANK[i] * 0.10)) }
/** everything that follows her with a weight of its own */
function follow(p, dt) {
  const n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n; for (let i = 0; i < n; i++) { p.heelV += (-1.9 * p.heel - 0.95 * p.heelV) * h; p.heel += p.heelV * h; p.shoveV += (-2.4 * p.shove - 1.5 * p.shoveV) * h; p.shove += p.shoveV * h }
  const x = p.position.x, z = p.position.z, a = -p.rotation.y, o = p.old ?? { x, z, a }, c = Math.cos(a), s = Math.sin(a), vx = ((x - o.x) * c + (z - o.z) * s) / Math.max(dt, 1e-3), w = wrap(a - o.a) / Math.max(dt, 1e-3), jump = Math.hypot(x - o.x, z - o.z) > 60 || Math.abs(wrap(a - o.a)) > 0.5, soft = 1 - Math.exp(-dt * 1.4); p.old = { x, z, a }
  if (!jump) { p.swing += (w - p.swing) * soft; p.drive += (vx - p.drive) * soft } else p.swing = p.drive = 0
  p.sway.rotation.x = calm ? 0 : p.heel + clamp(-p.swing * 0.14, -0.10, 0.10) + 0.0016 * Math.sin(clock * 0.31); p.sway.position.z = calm ? 0 : p.shove; if (!calm) p.body.hang.step(jump ? 0 : w, p.goes ?? 0, dt); p.body.hang.put(p.body.iron, 20); U.uLag.value.set(clamp(p.swing * 0.5, -0.3, 0.3), clamp(p.drive * 14, -500, 500))
  if (!jump && (Math.abs(vx) > 1 || Math.abs(w) > 0.01)) { const at = (u, v) => [x + u * c - v * s, z + u * s + v * c]; for (let i = -2; i <= 2; i++) track.stamp(...at(-168, i * 26), 30, 0.95, 0.15); for (const k of [-1, 1]) { track.stamp(...at(-152, k * 62), 22, 0.9, 0); track.stamp(...at(-152, k * 62), 38, 0, 0.8); track.stamp(...at(152, k * 34), 16, 0.7, 0); track.stamp(...at(152, k * 34), 28, 0, 0.6) } }
  const L = p.leans ?? 0, push = U.uPush.value, ease = (v, to, k = 5) => v + (to - v) * (1 - Math.exp(-dt * k)); push.set(ease(push.x, Math.max(0, L)), ease(push.y, Math.max(0, -L)), ease(push.z, Math.max(0, -L)), ease(push.w, Math.max(0, L))); U.uDrive.value = ease(U.uDrive.value, p.goes ?? 0, 2.2)
  p.guns.forEach((g, i) => { const t = clock - g.at, busy = t < 2.4, [o1, g1] = p.dawn ? g.say : !busy ? g.want : t < 0 ? [0, 0] : [1, t < 0.55 ? 1 : 0]; // what has fired is dark at once: a gun that glowed on looked like a loaded one
     g.open = ease(g.open, o1, busy ? 20 : 2.2); g.glow = ease(g.glow, g1, p.dawn ? 7 : busy ? (t < 0.55 ? 24 : 9) : 1.2); g.flash *= Math.exp(-dt * 5); g.leak = ease(g.leak ?? 0, p.dawn ? g.say[2] : t < 0 && t > -4 ? smooth(-0.9, -0.05, t) : 0, 12); U.uGun.value[i].set(g.open, g.glow, g.flash, g.leak) })
  p.blows = p.blows.filter((b) => clock - b.t0 < 3); for (let i = 0; i < LIGHTS; i++) { const to = p.dark.includes(i) ? 1 : 0, b = to && p.blows.find((q) => q.gone.includes(i)); p.out[i] = b ? 1 - fails(clock - b.t0 - after(b.gone.indexOf(i)), i) : Math.abs(to - p.out[i]) < 0.004 ? to : ease(p.out[i], to, 2.0); U.uOut.value[i] = Math.max(p.out[i], hushed(p, i)) }
  const few = U.uFew.value = p.dawn ? 0 : smooth(6.4, 2.4, p.out.reduce((a, v) => a + 1 - Math.max(0, v), 0)); if (few) for (let i = 0; i < LIGHTS; i++) U.uOut.value[i] += (1 - U.uOut.value[i]) * few * 0.30 * (0.5 + 0.5 * Math.sin(clock * (2.1 + 0.37 * i) + i * 2)) ** 2 // the last of them waver
  p.last = few ? MIDDLE.flatMap((_, i) => (p.out[i] < 0.5 ? [{ ...lies(i), k: few * (1 - U.uOut.value[i]) }] : [])) : null
}
/** her shadows on herself are painted again when she or the light has moved, and twice a second for whatever small thing stirs on her */
function shadows() {
  for (const p of all) if (p.dawn) return // the first lamp says itself when: ../pieces/dawn.js
  const { sun } = space, q = sun.position, l = [q.x, q.y, q.z, sun.target.position.x, sun.target.position.z]; for (const p of all) l.push(p.position.x * 4, p.position.z * 4, p.rotation.y * 400, p.sway.rotation.x * 200, p.body.hang.side * 60, p.body.hang.round * 40, p.body.hang.along * 60, p.sway.children.length, p.dawn ? 1 : 0)
  space.shades(l, clock, 0.5)
}
/** everything as it is at this second, before every picture */
export function frame(camera, seconds) {
  const dt = clamp(seconds - clock, 0, 0.25); clock = seconds; U.uTime.value = seconds; U.uLamps.value += (awake * (phone && U.uNight.value <= 0 ? 1.5 : 1) - U.uLamps.value) * (1 - Math.exp(-dt * 6)); U.uSun.value.copy(space.sun.position).sub(space.sun.target.position).normalize(); below.position.set(camera.position.x, ICE, camera.position.z - 1100); U.uPx.value = camera.projectionMatrix.elements[5] * (globalThis.innerHeight ?? 934) * Math.min(globalThis.devicePixelRatio || 1, phone ? 2 : 1.5) / 2
  for (const p of all) { step(p); put(p); late(p, dt); follow(p, dt); volley(p, dt); p.hush = (p.hush ?? 0) + ((p.roll ? 1 : 0) - (p.hush ?? 0)) * (1 - Math.exp(-dt * (p.roll ? 2.5 : 0.5))); air.tick(p, dt, p.hush); const a = p.rotation.y; U.uHer.value.set(p.position.x, p.position.z, Math.cos(a), -Math.sin(a)); const c = U.uClear.value; c.fill(0); for (const q of p.sway.children) if (q.part && !p.dawn) c[cellOf(q.at0.x * 20, q.at0.z * 20)] = 1 }
  for (const w of [...waits]) if (clock >= w.t) { waits.splice(waits.indexOf(w), 1); if (w.p.act) w.go() }
  let lit = LIGHTS; for (const v of U.uOut.value) lit -= v; U.uAlive.value = lit / LIGHTS
  fx.tick(clock); track.tick(clock)
  shadows()
}
