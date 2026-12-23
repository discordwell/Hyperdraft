// boats.js: the small ships of both sides: how they lie, go, shoot, and end. What they look like is hulls.js and fleet.js.
// It answers as ../her/ship.js does (begin, make, pose, play, drop, frame). A shot and what is left of a ship live by themselves: the ship may turn away, or be gone, while they are still on their way.
// Nothing here floats: a ship lies still until something pushes it, and what breaks off goes on in the direction it was given, turning, and does not come back.
import * as T from 'three'
import { Light } from './light.js'
import { sound } from './sound.js'
import { BOATS, boatOf, body, CELL, chips, clamp, lerp, rnd, SIZE, smooth, sunAt } from './hulls.js'
import { there } from '../her/ship.js'
import { calm } from '../her/weight.js'
import * as blows from './blows.js'
import * as ridges from './ridges.js'
import * as hurt from './hurt.js'
import { hullOf, NAMES } from './models.js'
import { INK } from './palette.js'

/** what the rules call them: whoever has a name in models.js */
export const OF = Object.fromEntries([...Object.keys(NAMES.you), ...Object.keys(NAMES.them)].map((k) => [k, k]))
export const has = (kind) => !!hullOf(kind)
/** the seconds a shot is on its way to her, and how long the next one waits when another shoots after it */
export const FLY = 0.55, NEXT = 0.34

const S = 50, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), quick = (q) => { q = clamp(q); return 1 - (1 - q) ** 3 }, bump = (t) => (t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI)), tint = new Map(), rgb = (c) => { if (!tint.has(c)) tint.set(c, new T.Color(c)); const q = tint.get(c); return [q.r, q.g, q.b] }
const all = new Set(); let light, bits, space, size = 1, clock = 0, shots = [], left = [], halves = [], pricks = [], greats = [], look = V()

/** On a phone a cell is less than half as wide, so there they are drawn larger still, as far as a cell goes */
export function begin(s, { phone = false } = {}) { space = s; size = SIZE * (phone ? 1.25 : 1); light = new Light({ glows: 500, streaks: 700, marks: 1, bits: 1 }); bits = chips(400); space.scene.add(bits, light); blows.begin(space, { phone, calm }); ridges.begin(space, { calm }); hurt.begin(space, { phone, calm }) }
export function make(kind, { side = 'them', square = S, seed = all.size } = {}) {
  const p = new T.Group(), own = hullOf(kind, side), it = boatOf(own, side); p.sway = new T.Group(); p.add(p.sway); p.hull = body(own, it, true); p.sway.add(p.hull)
  if (it.turns) { p.turret = body(it.turns.of, it); p.turret.position.set(...it.turns.at); p.sway.add(p.turret) }
  Object.assign(p, { kind, own, it, side, load: 1, boat: true, square, k: it.big ? 1 : Math.min(size, CELL / Math.max(it.long, it.wide)), seed: rnd(seed + 1, kind.length) * 50, queue: Promise.resolve(), run: 0, going: 0, warm: 0, dark: 0, bare: true }); p.rotation.order = 'YXZ'; p.sway.rotation.order = 'YXZ'
  p.at0 = { x: 0, y: 0, z: 0, turn: 0, hurt: 0, lean: 0, sunk: false }; all.add(p); return put(p)
}
export function pose(p, o = {}) { if (o.sunk === false) p.over = p.burst = p.under = p.force = false; Object.assign(p.at0, o); return put(p) }
/** What is to be seen of it besides its place: { load: 0 when it carries nothing } */
export const mood = (p, o) => Object.assign(p, o)
export function drop(p) { all.delete(p); p.act = null; p.removeFromParent(); p.traverse((m) => m.isMesh && m.material.dispose()) }
function put(p, o = {}) {
  const a = p.at0; p.position.set(o.x ?? a.x, (a.y ?? 0) + (o.y ?? 0), o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); p.visible = !a.sunk && !o.hide; p.sway.rotation.set(o.roll ?? 0, 0, o.pitch ?? 0)
  p.going = o.run ?? 0; p.dark = o.dark ?? 0; p.warm = o.warm ?? 0; p.gone = o.gone ?? 0; p.scale.setScalar(p.k * (o.grow ?? 1)); return p
}
const at = (p, x, y, z) => { p.updateMatrixWorld(true); return p.sway.localToWorld(V(x, y, z)) }
const local = (p, x, z) => { const c = Math.cos(p.rotation.y), n = Math.sin(p.rotation.y), a = x - p.position.x, b = z - p.position.z; return [a * c - b * n, a * n + b * c] }
/** the great ship that is nearest to a place, and how wide it is there from its middle */
const nearest = (x, z) => greats.reduce((a, p) => (!a || Math.hypot(p.position.x - x, p.position.z - z) < Math.hypot(a.position.x - x, a.position.z - z) ? p : a), null), wide = (g, u) => g.build.side(u)
const isTorpedo = (p) => /torpedo(Ours)?$/i.test(p.own)

// ---------------------------------------------------------------- the motions: each gives { len, f(t), end }
const DO = {
  move(p, { to = [p.at0.x, p.at0.z] } = {}) {
    const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, d = Math.hypot(dx, dz), h = d > 1 ? wrap(Math.atan2(dz, dx) - a.turn) : 0, T1 = 0.4 + 0.22 * d / S; sound('dart', p)
    return { len: T1, end: { x: to[0], z: to[1], turn: wrap(a.turn + h) }, f: (t) => { const q = t / T1, e = quick(q); put(p, { x: a.x + dx * e, z: a.z + dz * e, turn: a.turn + h * smooth(0, 0.35, q), run: 1 - smooth(0.5, 1, q), roll: -h * 0.5 * bump(q / 0.5) }) } }
  },
  turn(p, { turn = p.at0.turn } = {}) { const a = p.at0.turn, d = wrap(turn - a), T1 = 0.35 + 0.2 * Math.abs(d); sound('tick', p); return { len: T1, end: { turn: wrap(turn) }, f: (t) => { const q = t / T1; put(p, { turn: a + d * quick(q), roll: 0.4 * Math.sign(d) * bump(q), run: 0.3 * bump(q) }) } } },
  /** at: where it ends; on: every place it lands on; deep: on a small ship and not on a great one */
  fire(p, { at: end, on = [end], deep = false } = {}) {
    const a = { ...p.at0 }, k = GUN[p.kind] ?? GUN.gunboat, dx = end[0] - a.x, dz = end[1] - a.z, d = Math.hypot(dx, dz) || 1, way = Math.atan2(dz, dx) - a.turn, from = p.turret ? (j) => { const c = Math.cos(way), n = Math.sin(way), z = j % 2 ? -1.1 : 1.1; return [p.it.turns.at[0] + c * 11 - n * z, 2.2, n * 11 + c * z] } : (j) => [k.from[0], k.from[1], (k.from[2] ?? 0) * (j % 2 ? -1 : 1)]; sound('snap', p); if (p.turret) p.aim = Math.atan2(dz, dx)
    on.forEach((q, i) => { for (let j = 0; j < k.n; j++) shots.push({ t0: clock + (i * 0.05 + j * 0.06) * (on.length > 3 ? 0.6 : 1), a: at(p, ...from(j)), b: V(q[0] + (rnd(i, j) - 0.5) * 9, deep ? 1 : 18, q[1] + (rnd(i, j + 5) - 0.5) * 9), k, light: p.it.light }) })
    return { len: 0.7, end: {}, f: (t) => put(p, { x: a.x - dx / d * 3 * bump(t / 0.5), z: a.z - dz / d * 3 * bump(t / 0.5), roll: 0.08 * bump(t / 0.6) }) }
  },
  /** It lies against a bay and holds on to it: three lines go over, and at each of them it burns through the wall. at: whom it boards; of a great ship it is the bay beside which it lies */
  board(p, { at: whom } = {}) { const a = { ...p.at0 }, big = greats.find((g) => Math.hypot(g.at0.x - whom[0], g.at0.z - whom[1]) < 1), [u, v] = big ? local(big, a.x, a.z) : [], w0 = big?.localToWorld(V(u, 0, Math.sign(v) * 34)), end = big ? [w0.x, w0.z] : whom, dx = end[0] - a.x, dz = end[1] - a.z, d = Math.hypot(dx, dz) || 1; sound(big?.kind === 'her' ? 'board' : 'crack', p); return { len: 1.1, end: {}, f: (t) => { const e = quick(t / 0.3) * (1 - smooth(0.8, 1.1, t)), k = 0.3 * e; put(p, { x: a.x + dx * k, z: a.z + dz * k, turn: a.turn + wrap(Math.atan2(dz, dx) - a.turn) * e, run: e })
    for (let i = -1; i <= 1; i++) { const go = smooth(0.12 + 0.06 * i, 0.32 + 0.06 * i, t) * (1 - smooth(0.85, 1, t)); if (go < 0.02) continue; const from = at(p, p.it.long * 0.4, 1, i * 5), to = V(end[0] - dx / d * 6 - dz / d * 13 * i, 16, end[1] - dz / d * 6 + dx / d * 13 * i), w = from.clone().lerp(to, go); light.streak(from, w, 2.2 * size, p.it.light.drive, 1, 0.6); if (go > 0.9) light.glow(to, (9 + 4 * Math.sin(clock * 43 + i * 2)) * size, INK.fire, 1) } } } },
  /** it runs into a great ship, and that is what it is for */
  strike(p, { at: end } = {}) { const a = { ...p.at0 }, T1 = 0.4; sound('torpedo', p); return { len: 1.3, end: { sunk: true }, f: (t) => { const q = clamp(t / T1); put(p, { x: lerp(a.x, end[0], q * q), z: lerp(a.z, end[1], q * q), turn: Math.hypot(end[0] - a.x, end[1] - a.z) > 4 ? Math.atan2(end[1] - a.z, end[0] - a.x) : a.turn, run: 1, hide: q >= 1 }); if (q >= 1 && !p.burst) { p.burst = true; prick(V(end[0], 14, end[1]), p.it.light, 1.5) } } } },
  /** a shot fell on it and was too small */
  hit(p, { from = [p.at0.x + S, p.at0.z] } = {}) { const a = p.at0, d = Math.atan2(a.z - from[1], a.x - from[0]); sound('crack', p); return { len: 0.9, end: {}, f: (t) => { const k = Math.exp(-t * 5); put(p, { x: a.x + Math.cos(d) * 6 * k * smooth(0, 0.05, t), z: a.z + Math.sin(d) * 6 * k * smooth(0, 0.05, t), roll: 0.5 * k * Math.sin(t * 16), warm: 1.2 * Math.exp(-t * 7), dark: t < 0.4 && Math.sin(t * 55) > 0 ? 1 : 0 }) } } },
  /** in and under way: a newcomer, or a torpedo out of its tube */
  launch(p, { from, to } = {}) { if (p.it.still) return { len: 0.4, end: {}, f: (t) => put(p, { grow: Math.min(1, 0.2 + 2.6 * t) }) }; const T1 = 0.6, h = Math.atan2(to[1] - from[1], to[0] - from[0]); sound(isTorpedo(p) ? 'torpedo' : 'dart', p); return { len: T1, end: { x: to[0], z: to[1] }, f: (t) => { const e = quick(t / T1); put(p, { x: lerp(from[0], to[0], e), z: lerp(from[1], to[1], e), turn: lerp(h, h + wrap(p.at0.turn - h), smooth(0.3, 1, e)), run: 1 - e }) } } },
  /** A great ship's side takes it: it is there, then the light is on it, then it is not there. from: where the light comes from; warm: the light is of guns; much: 0 one gun, 1 a whole side */
  taken(p, { from = [p.at0.x, p.at0.z + S], warm = true, much = 0 } = {}) {
    const a = { ...p.at0 }, dx = a.x - from[0], dz = a.z - from[1], d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, c = Math.cos(a.turn), n = Math.sin(a.turn), tone = [1.0, 0.94, 0.80]; sound('break', p, 0.25)
    p.hull.dress({ uFrom: [ux * c + uz * n, uz * c - ux * n], uTo: V(-ux, 0.8, -uz).normalize().toArray() })
    return { len: 0.78, end: { sunk: true }, f: (t) => { const lit = smooth(0, 0.07, t) * (1 - smooth(0.5, 0.78, t)), e = quick(t / 0.7); put(p, { x: a.x + ux * 7 * e, z: a.z + uz * 7 * e, roll: 0.10 * lit, dark: t > 0.05 ? 1 : 0, gone: smooth(0.26, 0.70, t) }); p.lit = { k: lit, tone }; if (t > 0.30 && !p.over) { p.over = true; remain(p, a.x + ux * 4, a.z + uz * 4, ux, uz, much) } } }
  },
  /** A great ship goes over it. It sees that and tries to get away; the great ship notices nothing. At the bow it breaks in two, and a half goes down each side; a flank only rolls it away */
  under(p) {
    const a = { ...p.at0 }, { still } = p.it; let h = null
    return { len: 5, end: { sunk: true }, f: (t) => {
      const she = nearest(a.x, a.z), [, w] = she ? local(she, a.x, a.z) : [0, 1], s = Math.sign(w) || (p.seed > 25 ? 1 : -1); h ??= she ? clamp(wrap(-she.rotation.y + s * Math.PI / 2 - a.turn), -1.1, 1.1) : 0
      const e = still ? 0 : smooth(0, 1.1, t), turn = a.turn + h * e, o = { x: a.x + Math.cos(turn) * 8 * e * e, z: a.z + Math.sin(turn) * 8 * e * e, turn, run: still ? 0 : 1, roll: -h * 0.35 * bump(t / 0.8) }; put(p, o); if (!she) return
      const [u, v] = local(she, o.x, o.z), lies = turn + she.rotation.y, c = Math.abs(Math.cos(lies)), n = Math.abs(Math.sin(lies)), b = wide(she, u - (p.it.long * c + p.it.wide * n) * p.k * 0.4), r = (p.it.long * n + p.it.wide * c) * p.k * 0.42, near = b >= 0 && Math.abs(v) < b + r; if (!near && !p.force) return
      p.act.over = true; prick(at(p, 0, 4, 0), p.it.light, 1.3); sound(she.kind === 'her' ? 'crush' : 'crack', p, 0, clamp(p.it.long * p.k / 90)); if (still || p.it.swarm || isTorpedo(p)) return
      const two = u > 60 && Math.abs(v) < 40; for (const q of two ? [1, -1] : [Math.sign(v) || 1]) halve(p, o, she, q, two)
    } }
  },
  /** it has met what it was sent to, on the way */
  spent(p) { return { len: 0.05, end: { sunk: true }, f: () => { if (p.burst) return; p.burst = true; prick(at(p, 2, 6, 0), p.it.light, 1.4) } } },
}
/** how each of them shoots: how many, from where, how high it goes, how thick */
const GUN = {
  torpedoBoat: { n: 2, from: [10, 1, 5.2], high: 0, w: 2 }, gunboat: { n: 2, high: 0, w: 2.4 }, chaser: { n: 2, from: [6, 1.8, 0.7], high: 0, w: 1.4 }, monitor: { n: 1, from: [14.6, 1.4, 0], high: 0, w: 5 }, breaker: { n: 2, from: [13, 3, 2], high: 0, w: 2.4 }, flight: { n: 5, from: [3, 4, 4], high: 0, w: 1.1 }, carrier: { n: 2, from: [0, 4, 3], high: 0, w: 1.6 }, screen: { n: 2, from: [6, 3, 5], high: 0, w: 1.6 }, minelayer: { n: 1, from: [12, 1, 0], high: 0, w: 1.6 }, boarder: { n: 2, from: [12, 1, 2], high: 0, w: 1.6 },
  fighters: { n: 4, from: [4, 5, 5], high: 0, w: 1.3 }, leadFlight: { n: 4, from: [4, 5, 5], high: 0, w: 1.5 }, guardFlight: { n: 5, from: [0, 5, 8], high: 0, w: 1.3 }, drones: { n: 4, from: [6, 4, 3], high: 0, w: 1.2 }, bombers: { n: 3, from: [4, 4, 6], high: 0, w: 3.4 }, corvette: { n: 2, from: [6, 1.6, 6.6], high: 0, w: 1.8 }, frigate: { n: 4, from: [14.4, 3.1, 3.2], high: 0, w: 2.6 }, destroyer: { n: 2, from: [6, 1, 5.8], high: 0, w: 1.8 },
}
export function play(p, motion, o = {}) { if (!DO[motion]) return Promise.resolve(); return p.queue = p.queue.then(() => new Promise((done) => { p.act = { ...DO[motion](p, o), t0: null, done } })) }
function step(p) { const a = p.act; if (!a) return put(p); a.t0 ??= clock; const t = clock - a.t0; if (t < a.len && !a.over) return a.f(t); p.act = null; Object.assign(p.at0, a.end); put(p); a.done() }

// ---------------------------------------------------------------- what is left
const KEEP = 9, chip = new T.Object3D(), ink = new T.Color(), plate = (x, y, z, r, s, tilt, c) => { if (bits.count >= 400 || s < 0.02) return; chip.position.set(x, y, z); chip.rotation.set(tilt, r, tilt * 0.7); chip.scale.setScalar(s); chip.updateMatrix(); bits.setMatrixAt(bits.count, chip.matrix); bits.setColorAt(bits.count++, c) }
/** pieces of it: each goes on the way it was thrown, away from what did it, and never slower. hot: they glow at first */
const pieces = (p, n, x, z, ux, uz, fast) => { const big = p.it.long * p.k, tone = rgb(p.it.ours ? INK.hersToo : INK.foe); return { x, z, y: 2, t0: clock, light: p.it.light, size: big, tone, bits: Array.from({ length: n }, (_, i) => { const a = Math.atan2(uz, ux) + (rnd(i, p.seed) - 0.5) * 4.2, v = fast * (0.25 + 0.75 * rnd(i, p.seed + 3) ** 1.5), up = (rnd(i, p.seed + 7) - 0.5) * v * 0.9; return { x: (rnd(i, 1) - 0.5) * big * 0.5, z: (rnd(i, 2) - 0.5) * big * 0.4, vx: Math.cos(a) * v, vy: up, vz: Math.sin(a) * v, s: (1.6 + 4 * rnd(i, 5) ** 3) * p.k, r: rnd(i, 6) * 6, w: (rnd(i, 8) - 0.5) * 5 } }) } }
const remain = (p, x, z, ux, uz, much = 0) => left.push(Object.assign(pieces(p, Math.round(10 + p.it.long / 2), x, z, ux, uz, 22 + 14 * much), { flash: p.it.still || isTorpedo(p) ? 0.6 : 1 + much * 0.5 }))
function drift(e) {
  const t = clock - e.t0; if (t > KEEP) return false; if (e.flash) for (const p of all) if (!p.act && p.visible && !p.over && Math.hypot(p.position.x - e.x, p.position.z - e.z) < 24) return false // taken back: it stands there again
  const go = calm ? 2 : t + 0.35 * (1 - Math.exp(-t * 5)), k = 1 - smooth(KEEP - 4, KEEP, t), [r, g, b] = e.tone
  for (const q of e.bits) plate(e.x + q.x + q.vx * go, e.y + q.vy * go, e.z + q.z + q.vz * go, q.r + q.w * go, q.s * k, q.w * 0.7 * go, t < 0.18 ? ink.set(INK.fire) : ink.setRGB(r, g, b))
  if (e.flash && t < 0.9) { const w = V(e.x, 5, e.z), f = e.flash, u = t / 0.9; light.glow(w, e.size * (0.7 + 0.9 * quick(u)) * f, INK.fire, 1.5 * (1 - u) ** 3); light.glow(w, e.size * 1.7 * f, INK.fire, 0.9 * (1 - u) ** 2, { core: 0 }); for (let i = 0; i < 14; i++) { const a = rnd(i, e.t0) * 6.28, d = V(Math.cos(a), 0.5 * (rnd(i, 4) - 0.5), Math.sin(a)), s = e.size * (0.5 + 1.3 * rnd(i, 3)) * f; light.streak(w.clone().addScaledVector(d, s * quick(u) * 0.7), w.clone().addScaledVector(d, s * quick(u)), 1.3 * size / SIZE, INK.fire, (1 - u) ** 1.5, 0.2) } }
  return true
}
/** What lies about where a great ship comes round is swept along: at the side of her bow and of her stern that goes ahead, chips are pushed out and drift on. */
function sweep(g, dt) {
  const a = g.rotation.y, v = dt > 0 && g.swept !== undefined ? wrap(a - g.swept) / dt : 0; g.swept = a; if (calm || Math.abs(v) < 0.12 || Math.abs(v) > 4) return; g.dust = (g.dust ?? 0) + dt * 34 * Math.min(1, Math.abs(v)); const tone = rgb(INK.rock)
  while (g.dust > 1) { g.dust--; const i = g.chips = (g.chips ?? 0) + 1, end = i % 2 ? 1 : -1, u = end * (70 + 112 * rnd(i, 3) ** 0.6), side = -Math.sign(v) * end, w = g.localToWorld(V(u, 0, side * (Math.max(8, wide(g, u)) + 4))), out = V(0, 0, side).applyAxisAngle(V(0, 1, 0), a), fast = Math.abs(v * u) * (0.55 + 0.5 * rnd(i, 5))
    left.push({ x: w.x, z: w.z, y: 4 - 22 * rnd(i, 7), t0: clock - 0.2, size: 1, tone, light: null, bits: [{ x: 0, z: 0, vx: out.x * fast, vy: (rnd(i, 9) - 0.5) * 9, vz: out.z * fast, s: 1.8 + 5 * rnd(i, 11) ** 3, r: rnd(i, 13) * 6, w: (rnd(i, 15) - 0.5) * 6 }] }) }
}
/** One part of a ship at the side of a great one: it lies outside its skin wherever that is by now, turns over and drifts off. s: which side of it; cut: it is a half */
function halve(p, o, she, s, cut) {
  const g = body(p.own, p.it); g.dress({ uCut: cut ? s : 0 }); g.rotation.order = 'YXZ'; g.scale.setScalar(p.k); space.scene.add(g); const c = Math.cos(o.turn), n = Math.sin(o.turn), m = cut ? s * p.it.long * p.k * 0.2 : 0
  halves.push({ g, s, cut, she, k: p.k, it: p.it, seed: p.seed + s, x: o.x, z: o.z, turn: o.turn, mid: [c * m, n * m], t0: clock }); left.push(pieces(p, 12, o.x, o.z, -Math.sin(-she.rotation.y) * s, Math.cos(-she.rotation.y) * s, 16))
}
function roll(e) {
  const t = clock - e.t0, { she } = e; if (!she.parent || t > 7) { e.g.removeFromParent(); return false }
  const [u, v0] = local(she, e.x, e.z), b = Math.max(0, wide(she, clamp(u, -177, 173))), out = Math.max(Math.abs(v0), b + e.it.wide * e.k * 0.55 + 2), rub = out > Math.abs(v0) + 0.01, w = she.localToWorld(V(u, 0, e.s * out)), away = -she.rotation.y + e.s * Math.PI / 2, dt = Math.min(0.1, t - (e.was ?? 0)); e.was = t
  // where it has been pushed to it goes on by itself: a great ship only ever pushes outwards
  e.x = w.x + Math.cos(away) * 7 * dt; e.z = w.z + Math.sin(away) * 7 * dt; e.g.position.set(e.x - (e.cut ? e.mid[0] * 0.3 : 0), -2.2 * t, e.z - (e.cut ? e.mid[1] * 0.3 : 0)); e.g.rotation.set(e.s * 0.55 * t, -(e.turn + e.s * 0.5 * quick(t / 1.2) + e.s * 0.12 * t), 0.2 * t)
  e.g.scale.setScalar(e.k * (1 - smooth(4.5, 7, t))); e.g.dress({ uDark: t < 0.6 && Math.sin(t * 61) + Math.sin(t * 97) > -0.3 ? 0 : 1 }); if (rub) for (let i = 0; i < 5; i++) { const a = away + (rnd(i, clock * 7) - 0.5) * 2.4, r = 6 + 16 * rnd(i, clock * 3), y = 4 * rnd(i, clock), p0 = V(w.x - Math.cos(away) * e.it.wide * e.k * 0.5, y, w.z - Math.sin(away) * e.it.wide * e.k * 0.5); light.streak(p0, p0.clone().add(V(Math.cos(a) * r, 5, Math.sin(a) * r)), 0.9, INK.fire, 0.8, 0.3) }
  return true
}

// ---------------------------------------------------------------- one picture
const prick = (w, l, k = 1) => pricks.push({ w, l, k, t0: clock })
const SUNNY = V()
export function frame(camera, seconds) {
  greats = there(); const dt = clamp(seconds - clock, 0, 0.1), she = greats[0] ?? null; clock = seconds; look = camera.position; sunAt(SUNNY.copy(space.sun.position).sub(space.sun.target.position).normalize()); light.begin(); bits.count = 0
  for (const p of all) { step(p); if (p.parent) lie(p, dt) } for (const g of greats) sweep(g, dt)
  shots = shots.filter(fly); left = left.filter(drift); halves = halves.filter(roll); pricks = pricks.filter(pricked)
  blows.frame(seconds, { light }); ridges.frame(seconds, { ships: greats }); hurt.frame(seconds, { light, she }); light.end(seconds); bits.instanceMatrix.needsUpdate = bits.instanceColor.needsUpdate = true; bits.visible = bits.count > 0
}
/** whether a great ship can stand before it: it lies on the far side of it, and near */
const hidden = ({ x, z }) => greats.some((g) => { const [u, v] = local(g, x, z), far = Math.sign(local(g, look.x, look.z)[1]); return Math.abs(u) < 230 && v * far < 0 && Math.abs(v) < 130 })
/** one flame out of a bell: at rest it only glimmers */
const burn = (p, X, Y, Z, r, run, h = 0) => { const { k } = p, l = p.it.light, on = (1 - p.dark) * (1 - p.gone), a = at(p, X, Y, Z), long = r * (0.8 + 9 * run) * (0.92 + 0.08 * Math.sin(clock * 37 + Z * 3 + p.seed)), b = at(p, X - Math.cos(h) * long, Y, Z - Math.sin(h) * long); light.glow(a, r * (1.5 + 0.9 * run) * k, l.drive, (0.35 + 0.6 * run) * on, { core: 0.25 }); if (run > 0.03) { light.streak(b, a, r * 1.3 * k, l.drive, run * on, 0.25); light.streak(a.clone().lerp(b, 0.5), a, r * 0.6 * k, l.lamp, run * on, 0.3) } }
/** Where it has been a moment ago: one thin pale line behind each of its engines, or behind each of a flight. It is made only while it goes, and is gone a breath later */
const LAST = 1.1
function trail(p) {
  const { it, k } = p, w = it.swarm, from = p.dark || p.gone ? [] : w ? (p.hull.where ?? []).map(([X, Y, Z]) => [X, Y, Z]) : it.jets.map(([X, Z]) => [X, 0.3, Z]), way = p.way ??= [], q = way.at(-1)
  if (p.run > 0.12 && !p.act?.still && (!q || Math.hypot(p.position.x - q.x, p.position.z - q.z) > 5)) { if (q && Math.hypot(p.position.x - q.x, p.position.z - q.z) > 120) way.length = 0; way.push({ x: p.position.x, z: p.position.z, t: clock, at: from.map((a) => at(p, ...a)) }) }
  while (way.length && clock - way[0].t > LAST) way.shift()
  for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], f = 1 - (clock - b.t) / LAST; b.at.forEach((e, j) => a.at[j] && light.streak(a.at[j], e, (w ? 0.9 : 1.3) * k * Math.max(0, f), it.light.drive, 1, 0.85)) }
}
/** its engines and lamps, and what light falls on it */
function lie(p, dt) {
  const { it, k } = p, l = it.light, a0 = -p.rotation.y, on = p.far && dt > 0 ? ((p.position.x - p.far.x) * Math.cos(a0) + (p.position.z - p.far.z) * Math.sin(a0)) / dt : 0; (p.far ??= V()).copy(p.position); p.going = Math.max(p.act ? p.going : 0, on > 25 && on < 900 ? clamp(on / 110) : 0) // whoever is carried forward by the table, as a tug when it pushes, burns too
  p.run += (p.going - p.run) * (1 - Math.exp(-dt * (p.going > p.run ? 14 : 3))); p.hull.fly?.(clock + p.seed, p.run, p.load); const L0 = p.act ? p.lit : null, warm = L0 ? L0.tone.map((q) => q * L0.k * 2.4) : [1, 0.7, 0.34].map((q) => q * p.warm)
  for (const g of p.turret ? [p.hull, p.turret] : [p.hull]) g.dress({ uDark: p.dark, uGone: p.gone, uWarm: warm }); if (!p.visible) return
  if (p.hull.through) p.hull.through.visible = !p.under && hidden(p.position)
  if (p.turret) { const she = greats.find((g) => g.side !== p.side), a = -p.rotation.y, to = she && !p.dark ? Math.atan2(she.position.z - p.position.z, she.position.x - p.position.x) : a + Math.PI / 2; p.aim ??= to; if (!p.act) p.aim += wrap(to - p.aim) * (1 - Math.exp(-dt * 1.6)); p.turret.rotation.y = a - p.aim }
  if (it.swarm) { const [back, r] = it.swarm.burns; if (r) for (const [X, Y, Z, h] of p.hull.where) burn(p, X + back * Math.cos(h), Y, Z + back * Math.sin(h), r, p.run, h) }
  for (const [X, Z, r] of it.jets) burn(p, X, 0.3, Z, r, p.run)
  trail(p)
  for (const [X, Y, Z, r, blink] of it.lamps) light.glow(at(p, X, Y, Z), r * 1.9 * k, l.lamp, (1 - p.dark) * (blink ? 0.35 + 0.65 * Math.max(0, Math.sin(clock * blink + p.seed)) : 1), { halo: 0.55 })
}

/** Whoever leans on a great ship at u along it, on the side v is on */
export const beside = (p, she, { x: u, z: v }) => { const s = Math.sign(v) || 1, w = she.localToWorld(V(u, 0, s * (Math.max(0, wide(she, u)) + 24))); return pose(p, { x: w.x, z: w.z, turn: -s * Math.PI / 2 - she.rotation.y }) }

/** something of a great ship that flies from it to a place on the board */
export const send = (from, to) => { const k = { w: 1.4, high: 0 }; for (let i = 0; i < 3; i++) shots.push({ t0: clock + i * 0.07, a: V(from[0] + i * 6 - 6, 26, from[1]), b: V(to[0] + i * 5 - 5, 3, to[1]), k, light: BOATS.fighters.light }) }
/** a shot on its way: a spark and the thread behind it, small against a great ship */
function fly(e) {
  const t = clock - e.t0, { k } = e; if (t < 0) return true; const way = (q) => e.a.clone().lerp(e.b, q).add(V(0, k.high * 4 * q * (1 - q), 0)), q = t / FLY, w = k.w * size / 1.2
  if (t < 0.16) light.glow(e.a, 17 * size, e.light.lamp, 1 - t / 0.16)
  if (q < 1) { light.streak(way(Math.max(0, q - 0.42)), way(q), w * 2.3, e.light.drive, 1, 0.1); light.streak(way(Math.max(0, q - 0.14)), way(q), w * 1.3, e.light.lamp, 1, 0.2) } // one long point in the color of its side, white at the tip
  else prick(e.b, e.light, 0.7)
  return q < 1
}
/** where it lands: a point, a few sparks, and that is all */
function pricked({ w, l, k, t0 }) { const t = clock - t0, u = t / 0.5; if (u > 1) return false; light.glow(w, 13 * k * (1 - 0.5 * u), INK.fire, (1 - u) ** 2 * 1.4); light.glow(w, 26 * k, l.drive, 0.8 * (1 - u) ** 2, { core: 0 }); for (let i = 0; i < 6; i++) { const a = rnd(i, t0) * 6.28, r = 16 * k * quick(u) * (0.5 + 0.5 * rnd(i, 3)), d = V(Math.cos(a), 0.8, Math.sin(a)); light.streak(w.clone().addScaledVector(d, r * 0.7), w.clone().addScaledVector(d, r), 0.9, l.lamp, (1 - u) * 0.9, 0.3) } return true }
