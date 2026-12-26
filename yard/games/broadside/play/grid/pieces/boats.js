// boats.js: the small ships of both sides: how they lie, go, shoot, and end. What they look like is hulls.js and fleet.js.
// It answers as ../her/ship.js does (begin, make, pose, play, drop, frame). A shot and what is left of a ship live by themselves: the ship may turn away, or be gone, while they are still on their way.
// Nothing here floats: a ship lies still until something pushes it, and what breaks off goes on in the direction it was given, turning, and does not come back.
import * as T from 'three'
import { Light } from './light.js'
import { sound } from './sound.js'
import { bars, BOATS, boatOf, body, chips, clamp, grown, lerp, parted, PIXEL, rnd, scaleOf, SIZE, smooth, sunAt } from './hulls.js'
import { sparks } from '../her/seam.js'
import { there } from '../her/ship.js'
import { calm } from '../her/weight.js'
import * as blows from './blows.js'
import * as ridges from './ridges.js'
import * as hurt from './hurt.js'
import * as claw from './claw.js'
import { rob } from './thief.js'
import { made as armed } from './hauler.js'
import { hullOf, NAMES } from './models.js'
import { INK } from './palette.js'

/** what the rules call them: whoever has a name in models.js */
export const OF = Object.fromEntries([...Object.keys(NAMES.you), ...Object.keys(NAMES.them)].map((k) => [k, k]))
export const has = (kind) => !!hullOf(kind)
/** the seconds a shot is on its way to her, and how long the next one waits when another shoots after it */
export const FLY = 0.55, NEXT = 0.34
/** how long one takes to look at what it stands beside, and how long its shot is on the way there */
export const AIM = 0.16, NEAR = 0.15, PASS = 0.46
/** one of theirs that is about to shoot at her draws back for so long. (The Mac's list, 2026-12-23: "The Gunship draws back 200 ms") */
export const DRAWS = 0.2

const S = 50, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), quick = (q) => { q = clamp(q); return 1 - (1 - q) ** 3 }, bump = (t) => (t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI)), tint = new Map(), rgb = (c) => { if (!tint.has(c)) tint.set(c, new T.Color(c)); const q = tint.get(c); return [q.r, q.g, q.b] }
const all = new Set(); let light, bits, marks, space, size = 1, clock = 0, shots = [], left = [], halves = [], pricks = [], greats = [], look = V()

export { scaleOf }
/** size: how large what they shoot and what is left of them is drawn, on a phone larger too */
export function begin(s, { phone = false } = {}) { space = s; grown(phone); size = SIZE * (phone ? 1.25 : 1); light = new Light({ glows: 500, streaks: 700, marks: 40, bits: 1 }); light.marks.renderOrder = -9.5 /* under the pale bodies (pale.js), or whoever lies pale beside it is red too */; bits = chips(600); marks = bars(160); const keeps = body('corvette', boatOf('corvette'), true); keeps.visible = false; space.scene.add(bits, marks, light, keeps) /* nobody sees that one: with the last ship of a kind its shaders would go, and be built anew in the middle of a turn */; blows.begin(space, { phone, calm }); ridges.begin(space, { calm }); hurt.begin(space, { phone, calm }); claw.begin(space, { phone, still: calm, prick, plate, thrown: (g, ...a) => left.push(pieces({ it: { long: 20, ours: g.side === 'you', light }, k: 1.5, seed: clock }, ...a)) }) }
export function make(kind, { side = 'them', square = S, seed = all.size } = {}) {
  const p = new T.Group(), own = hullOf(kind, side), it = boatOf(own, side); p.sway = new T.Group(); p.add(p.sway); p.hull = body(own === 'hauler' ? 'haulerHull' : own, it, true); p.sway.add(p.hull)
  if (it.turns) { p.turret = body(it.turns.of, it); p.turret.position.set(...it.turns.at); p.sway.add(p.turret) }
  if (own === 'boardingBoat' || own === 'boarder') { p.arms = body(it.ours || it.his ? 'clamps' : 'foeClamps', it); p.arms.visible = false; p.sway.add(p.arms) }
  Object.assign(p, { kind, own, it, side, load: 1, boat: true, square, k: scaleOf(it), seed: rnd(seed + 1, kind.length) * 50, queue: Promise.resolve(), run: 0, going: 0, warm: 0, dark: 0, bare: true }); p.rotation.order = 'YXZ'; p.sway.rotation.order = 'YXZ'
  p.at0 = { x: 0, y: 0, z: 0, turn: 0, hurt: 0, lean: 0, sunk: false }; if (own === 'claw') claw.made(p); if (own === 'hauler') armed(p, (name) => body(name, it)); all.add(p); return put(p)
}
export function pose(p, o = {}) { if (o.sunk === false) p.out = null, p.waits = p.slow = false, p.over = p.burst = p.under = p.force = false, p.claw && claw.rests(p); Object.assign(p.at0, o); return put(p) }
/** It is called to the next thing before it is there: it ends where it was going, and falls in from where it is. (Before 2026-12-23 it began again where the last thing had begun: his torpedo came, was back at its start, and came once more.) */
export function leave(p) { const a = p.act; if (!a || a.pass) return; const { x, z } = p.position, turn = -p.rotation.y; Object.assign(p.at0, a.end); p.out = [x - p.at0.x, z - p.at0.z, wrap(turn - p.at0.turn)] }
/** What is to be seen of it besides its place: { load: 0 when it carries nothing } */
export const mood = (p, o) => Object.assign(p, o)
/** It runs dry on this place and lies there from now on: it is no ship any more but a block of rubble that was one (ridges.js) */
export function dries(p, pt) { sound('dries', p); if (p.it.swarm && p.parent) { p.hull.fly(clock + p.seed, p.run, p.load, p.low ?? 0); ridges.dry(pt, { kind: p.kind, mine: p.side === 'you' }, p.hull.where.map(([X, Y, Z, h]) => { const w = at(p, X, Y, Z); return [w.x, w.y, w.z, h - p.rotation.y] })) } drop(p) }
/** It has taken hold of something: a spark there, and one hears it */
export const grabs = (p, x, z) => { prick(V(x, 12, z), p.it.light, 1.6); sound('bites', p) }
/** What of theirs stands in the scene for all of them: whoever shows one while the rest is put away needs it. */
export const stays = () => [light]
export function drop(p) { all.delete(p); p.act = null; p.removeFromParent(); p.traverse((m) => m.isMesh && m.material.dispose()) }
function put(p, o = {}) {
  const a = p.at0, [ox, oz, ot] = p.out ?? [0, 0, 0]; p.position.set((o.x ?? a.x) + ox, (a.y ?? 0) + (o.y ?? 0), (o.z ?? a.z) + oz); p.rotation.y = -((o.turn ?? a.turn) + ot); p.visible = !a.sunk && !o.hide; p.sway.rotation.set(o.roll ?? 0, 0, o.pitch ?? 0); p.sway.position.set(0, 0, 0)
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
    const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, d = Math.hypot(dx, dz), h = d > 1 ? wrap(Math.atan2(dz, dx) - a.turn) : 0, T1 = 0.4 + 0.22 * d / S; sound(isTorpedo(p) ? 'torpedo' : 'dart', p)
    return { len: T1, end: { x: to[0], z: to[1], turn: wrap(a.turn + h) }, f: (t) => { const q = t / T1, e = quick(q); put(p, { x: a.x + dx * e, z: a.z + dz * e, turn: a.turn + h * smooth(0, 0.35, q), run: 1 - smooth(0.5, 1, q), roll: -h * 0.5 * bump(q / 0.5) }) } }
  },
  turn(p, { turn = p.at0.turn } = {}) { const a = p.at0.turn, d = wrap(turn - a), T1 = 0.35 + 0.2 * Math.abs(d); sound('tick', p); return { len: T1, end: { turn: wrap(turn) }, f: (t) => { const q = t / T1; put(p, { turn: a + d * quick(q), roll: 0.4 * Math.sign(d) * bump(q), run: 0.3 * bump(q) }) } } },
  /** at: where it ends; on: every place it lands on; deep: on a small ship and not on a great one; near: it stands beside what it shoots at, so it looks at it first, and the shot is there AIM and NEAR later */
  fire(p, { at: end, on = [end], deep = false, near = false, again = false } = {}) {
    const winds = !near && p.side === 'them' && !calm ? DRAWS : 0; if (again) p.out = null; const a = { ...p.at0 }, on1 = (t) => (again ? 1 : smooth(0, AIM, t)), // again: it looks there already
      k = GUN[p.kind] ?? GUN.gunboat, dx = end[0] - a.x, dz = end[1] - a.z, d = Math.hypot(dx, dz) || 1, way = Math.atan2(dz, dx) - a.turn, turns = near && !p.turret && !p.it.swarm ? wrap(way) : 0, from = p.turret ? (j) => { const c = Math.cos(way), n = Math.sin(way), z = j % 2 ? -1.1 : 1.1; return [p.it.turns.at[0] + c * 11 - n * z, 2.2, n * 11 + c * z] } : (j) => [k.from[0], k.from[1], (k.from[2] ?? 0) * (j % 2 ? -1 : 1)]; sound(k.says ?? 'snap', p, winds); if (p.it.charged) p.spent = true; if (p.turret) p.aim = Math.atan2(dz, dx)
    const c = Math.cos(turns), n = Math.sin(turns), aimed = ([x, y, z]) => [x * c - z * n, y, x * n + z * c]
    on.forEach((q, i) => { for (let j = 0; j < k.n; j++) shots.push({ fly: near ? NEAR : FLY, p, t0: clock + winds + (near && !again ? AIM : 0) + (i * 0.05 + j * 0.06) * (on.length > 3 ? 0.6 : 1), a: at(p, ...aimed(from(j))), b: V(q[0] + (rnd(i, j) - 0.5) * 9, deep ? 1 : 18, q[1] + (rnd(i, j + 5) - 0.5) * 9), k, light: p.it.light }) })
    const kick = (t) => (k.kick ?? 1) * (winds ? (t < winds ? 3.2 * quick(t / winds) : lerp(3.2, -1.6, quick((t - winds) / 0.09)) * (1 - smooth(0.12, 0.5, t - winds))) : bump((near && !again ? t - AIM : t) / 0.5))
    return { len: near ? 0.95 : 0.7 + winds, end: {}, f: (t) => put(p, { turn: a.turn + turns * on1(t) * (1 - smooth(0.55, 0.95, t)), x: a.x - dx / d * 3 * kick(t), z: a.z - dz / d * 3 * kick(t), roll: 0.08 * Math.max(0, kick(t)) }) }
  },
  /** The mass takes a torpedo that comes by: it has stayed a little short of its place (`comes`), and now the last of its way and the quarter it turns are one curve, the engine full on, and what it leaves behind it shows it for as long as three breaths */
  comes(p, { to } = {}) { const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, d = Math.hypot(dx, dz) || 1, r = Math.min(BENDS, d), T1 = 0.24 + 0.1 * d / S; p.last = LAST * 3.4; return { pass: true, len: T1, end: { x: to[0], z: to[1] }, f: (t) => { const q = clamp(t / T1), e = q * (1.6 - 0.6 * q) * (1 - r / d), left = 1 - e; p.at0.x = to[0]; p.at0.z = to[1]; p.out = [-dx * left, -dz * left, 0]; p.waits = true; put(p, { run: 1 }) } } },
  bend(p, { turn = p.at0.turn } = {}) {
    const a = p.at0, by = wrap(turn - a.turn), h = a.turn, c = Math.cos(h), n = Math.sin(h), s = Math.sign(by) || 1, [ox, oz] = p.out ?? [0, 0], r = Math.max(8, -(ox * c + oz * n)), side = 21, T1 = 0.7; p.last = LAST * 3.4; sound('dart', p)
    return { pass: true, len: T1, end: { turn: wrap(turn) }, f: (t) => { const q = clamp(t / T1), u = Math.PI / 2 * q, x = -r + r * Math.sin(u), z = s * side * (1 - Math.cos(u)), head = Math.atan2(side * Math.sin(u) * s, r * Math.cos(u) + 1e-6); if (q >= 1) { p.out = [x * c - z * n, x * n + z * c, 0]; p.slow = true; return put(p, { turn: a.turn + by }) } p.out = [x * c - z * n, x * n + z * c, 0]; put(p, { turn: a.turn + head * Math.abs(by) / (Math.PI / 2), run: 1, roll: s * 0.45 * bump(q) }) } }
  },
  /** A flight takes a torpedo out: it turns onto it, all of it shoots while it closes, at PASS the thing breaks, and they are through where it was and round again to their place. A second. (The lead, 2026-12-23.) */
  pass(p, { at: end } = {}) {
    const a = p.at0, dx = end[0] - a.x, dz = end[1] - a.z, d = Math.max(S * 0.8, Math.hypot(dx, dz)), way = Math.hypot(dx, dz) > 1 ? Math.atan2(dz, dx) : a.turn, c = Math.cos(way), n = Math.sin(way), k = GUN[p.kind] ?? GUN.flight, L = calm ? d * 0.25 : d * 1.2, W = L * 0.24, T0 = 0.16, T1 = 1, side = wrap(a.turn - way) > 0 ? 1 : -1; let shot = 0; sound('sweep', p)
    return { pass: true, len: T1, end: {}, f: (t) => {
      const u = clamp((t - T0) / (T1 - T0)), s = Math.PI * (u < 0.5 ? 0.5 * (2 * u) ** 2 : 1 - 0.5 * (2 - 2 * u) ** 1.5), x = L * Math.sin(s), z = W * Math.sin(2 * s) * side, h = Math.atan2(2 * W * Math.cos(2 * s) * side, L * Math.cos(s)), turn = wrap(way + h - a.turn), on = smooth(0, T0, t) * (1 - smooth(0.78, T1, t))
      p.out = t >= T1 ? null : [x * c - z * n, x * n + z * c, turn * on]; put(p, { run: 0.9 * bump(t / T1), roll: -0.5 * side * bump(u) })
      for (; shot < 4 && t > 0.12 + shot * 0.07; shot++) (p.hull.where ?? [[0, 0, 0]]).forEach(([X, Y, Z], i) => shots.push({ fly: 0.09, tap: 0.4, t0: clock + i * 0.012, a: at(p, X + 4, Y, Z), b: V(end[0] + (rnd(i, shot) - 0.5) * 16, 3, end[1] + (rnd(i, shot + 5) - 0.5) * 16), k, light: p.it.light }))
    } }
  },
  /** A flight hits whom it stands beside: one after the other they go in, shoot while they close, and bank round to their places, over a small ship, and off the side of a great one. twice: half of them now, and the other half 0.4 s behind (scene.js, `twice`). Each keeps its place in the flight, so what moves is only the craft (hulls.js, runs). (The lead, 2026-12-24: they hung in the air and fired.) */
  strafe(p, { at: end, deep = false, twice = false } = {}) {
    const w = p.it.swarm, k = GUN[p.kind] ?? GUN.flight, T = 0.92, [tx, tz] = local(p, ...end).map((v) => v / p.k), n = w.at.length; sound('sweep', p); sound('snap', p, 0.12); if (twice) sound('snap', p, 0.52)
    const all = w.at.map(([x, z], i) => { const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz) || 1, L = d * (calm ? 0.2 : deep ? 1.2 : 0.62); return { late: twice ? 0.4 * (i % 2) + 0.05 * (i >> 1) : 0.045 * i, way: Math.atan2(dz, dx), L, W: L * (0.2 + 0.14 * rnd(i, p.seed)), side: (i + Math.floor(p.seed)) % 2 ? 1 : -1, up: 4 + 7 * rnd(i, p.seed + 2), shot: 0 } })
    return { runs: true, len: T + Math.max(...all.map((e) => e.late)) + 0.05, end: {}, f: (t) => {
      p.hull.runs = all.map(({ late, way, L, W, side, up }) => { const u = clamp((t - late) / T), s = Math.PI * (u < 0.5 ? 0.5 * (2 * u) ** 2 : 1 - 0.5 * (2 - 2 * u) ** 1.5), x = L * Math.sin(s), z = W * Math.sin(2 * s) * side, c = Math.cos(way), q = Math.sin(way), h = wrap(way + Math.atan2(2 * W * Math.cos(2 * s) * side, L * Math.cos(s))); return [x * c - z * q, up * Math.sin(s), x * q + z * c, h * smooth(0, 0.14, t - late) * (1 - smooth(0.8, 1, u)), -1.1 * side * bump(u), bump(u * 0.9 + 0.1)] })
      put(p, { run: 0.6 * bump(t / T) })
      all.forEach((e, i) => { const at0 = p.hull.where[i]; for (; e.shot < 3 && t - e.late > 0.1 + e.shot * 0.075; e.shot++) if (i >= (p.hull.lost ?? 0)) shots.push({ fly: 0.09, tap: 0.4, t0: clock, a: at(p, at0[0] + 4 * Math.cos(at0[3]), at0[1], at0[2] + 4 * Math.sin(at0[3])), b: V(end[0] + (rnd(i, e.shot) - 0.5) * 14, deep ? 3 : 18, end[1] + (rnd(i, e.shot + 5) - 0.5) * 14), k, light: p.it.light }) })
    } }
  },
  /** A torpedo runs into the block that ends its way: no slower at the end, and what it has begun goes on in the block (ridges.js, bored). done(): it is there */
  bores(p, { to, done } = {}) { const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, d = Math.hypot(dx, dz), T1 = 0.16 + 0.085 * d / S; let over = false; sound('torpedo', p); return { len: T1 + 0.4, end: { x: to[0], z: to[1], sunk: true }, f: (t) => { const q = clamp(t / T1), e = q * (0.6 + 0.4 * q); put(p, { x: a.x + dx * e, z: a.z + dz * e, run: 1, hide: q >= 1 }); if (q < 1 || over) return; over = p.burst = true; prick(V(to[0], 8, to[1]), p.it.light, 3); left.push(Object.assign(pieces(p, 9, to[0], to[1], dx / (d || 1), dz / (d || 1), 90, { long: 1, size: 0.6 }), { flash: 0.4, keep: 1.4 })); done?.() } } },
  /** It lies against a bay and holds on to it: three lines go over, and at each of them it burns through the wall. at: whom it boards; of a great ship it is the bay beside which it lies */
  board(p, { at: whom } = {}) { const a = { ...p.at0 }, big = there().find((g) => Math.hypot(g.at0.x - whom[0], g.at0.z - whom[1]) < 1), [u, v] = big ? local(big, a.x, a.z) : [], w0 = big?.localToWorld(V(u, 0, Math.sign(v) * 34)), end = big ? [w0.x, w0.z] : whom, dx = end[0] - a.x, dz = end[1] - a.z, d = Math.hypot(dx, dz) || 1; sound(big?.kind === 'her' ? 'board' : 'crack', p); if (big && p.arms) return { holds: true, len: 1, end: {}, f: (t) => { const k = p.burns = bump(t); put(p, { run: 0.8 * k, roll: 0.05 * k * Math.sin(t * 46) }) } } // its arms have the frame already (grips): it pushes, and burns at the lid
    return { len: 1.1, end: {}, f: (t) => { const e = quick(t / 0.3) * (1 - smooth(0.8, 1.1, t)), k = 0.3 * e; put(p, { x: a.x + dx * k, z: a.z + dz * k, turn: a.turn + wrap(Math.atan2(dz, dx) - a.turn) * e, run: e })
    for (let i = -1; i <= 1; i++) { const go = smooth(0.12 + 0.06 * i, 0.32 + 0.06 * i, t) * (1 - smooth(0.85, 1, t)); if (go < 0.02) continue; const from = at(p, p.it.long * 0.4, 1, i * 5), to = V(end[0] - dx / d * 6 - dz / d * 13 * i, 16, end[1] - dz / d * 6 + dx / d * 13 * i), w = from.clone().lerp(to, go); light.streak(from, w, 2.2 * size, p.it.light.drive, 1, 0.6); if (go > 0.9) light.glow(to, (9 + 4 * Math.sin(clock * 43 + i * 2)) * size, INK.fire, 1) } } } },
  rob: (p, o) => rob(p, o, { put, sound, grips: ([x, z]) => grabs(p, x, z) }),
  /** it runs into a great ship, and that is what it is for */
  strike(p, { at: end } = {}) { const a = { ...p.at0 }, T1 = 0.36, h = Math.hypot(end[0] - a.x, end[1] - a.z) > 4 ? wrap(Math.atan2(end[1] - a.z, end[0] - a.x) - a.turn) : 0; sound('torpedo', p, 0, 1); return { len: 1.3, end: { x: end[0], z: end[1], sunk: true }, f: (t) => { const q = clamp(t / T1), e = q * (0.45 + 0.55 * q); /* it does not stop before it strikes */ put(p, { x: lerp(a.x, end[0], e), z: lerp(a.z, end[1], e), turn: a.turn + h * smooth(0, 0.6, q), run: 1, hide: q >= 1 }); if (q >= 1 && !p.burst) { p.burst = true; prick(V(end[0], 14, end[1]), p.it.light, 1.5) } } } },
  /** it was hit and stays: it is pushed away from whoever did it, and its lights fail for a moment */
  hit(p, { from = [p.at0.x + S, p.at0.z] } = {}) { const a = p.at0, d = Math.atan2(a.z - from[1], a.x - from[0]); sound('crack', p); return { len: 0.9, end: {}, f: (t) => { const k = Math.exp(-t * 5); put(p, { x: a.x + Math.cos(d) * 9 * k * smooth(0, 0.05, t), z: a.z + Math.sin(d) * 9 * k * smooth(0, 0.05, t), roll: 0.5 * k * Math.sin(t * 16), dark: t < 0.4 && Math.sin(t * 55) > 0 ? 1 : 0 }) } } },
  /** in and under way: a newcomer, or whoever leaves a bay. out: which way the bay looks; it comes out of it straight, as large as it lay there, and then goes beside to its place */
  launch(p, { from, to, out } = {}) { if (p.it.still) return { len: 0.4, end: {}, f: (t) => put(p, { grow: Math.min(1, 0.2 + 2.6 * t) }) }; const T1 = out === undefined ? 0.6 : 0.75, dx = to[0] - from[0], dz = to[1] - from[1], h = out ?? Math.atan2(dz, dx), c = Math.cos(h), n = Math.sin(h), on = dx * c + dz * n, by = dz * c - dx * n, small = out === undefined ? 1 : isTorpedo(p) ? 0.92 : 0.78; sound(isTorpedo(p) ? 'torpedo' : 'dart', p); return { len: T1, end: { x: to[0], z: to[1] }, f: (t) => { const q = t / T1, e = quick(q / 0.65), u = on * e, v = by * smooth(out === undefined ? 0 : 0.4, 1, q); put(p, { x: from[0] + u * c - v * n, z: from[1] + u * n + v * c, turn: h + wrap(p.at0.turn - h) * smooth(0.3, 1, e) + clamp(by / S, -1, 1) * 0.3 * bump((q - 0.35) / 0.65), run: 1 - e, grow: lerp(small, 1, e) }) } } },
  /** It is lost, and one sees whose it was. The blow, then its marks go out one by one, then: hers breaks across in two dead halves that drift apart; his is torn along its own seams in one hard flash, and what it was built of flies apart, and splinters of it knock on her plates; of a flight one after the other is gone; a Decoy only falls in.
   *  from: where the blow comes from; much: 0 one gun, 1 a whole side; last: with it the match is won, and she hears it for longer */
  taken(p, { from = [p.at0.x, p.at0.z + S], much = 0, last = false } = {}) {
    const a = { ...p.at0 }, dx = a.x - from[0], dz = a.z - from[1], d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, w = p.it.swarm, small = p.it.still || isTorpedo(p), hollow = p.own === 'decoy', T1 = small ? 0.04 : w ? 0.02 : 0.06 + outs(p) * (p.shown ?? 0), n = w ? w.at.length : 1; if (!small && !w) met(p, ux, uz); shoved(p, ux, uz, 13 + 12 * much); p.lives = 0; if (p.side !== 'you' && !small && !hollow) { const t0 = clock + T1 + (w ? 0.07 * (n - 1) : 0); fell = Math.max(fell, t0); raps(p, a.x, a.z, t0, last) } sound(isTorpedo(p) ? 'stopped' : 'break', p, T1)
    return { len: T1 + (hollow ? 0.9 : w ? 0.07 * n + 0.2 : 0.3), end: { sunk: true }, f: (t) => { const e = quick(t / 0.5), x = a.x + ux * 7 * e, z = a.z + uz * 7 * e, k = clamp((t - T1) / 0.7), over = t >= T1; if (over && !p.over) { p.over = true; if (!w) ends(p, x, z, ux, uz, much, small, hollow) }
      if (w) for (p.hull.lost ??= 0; p.hull.lost < Math.min(n, Math.ceil((t - T1) / 0.07)); p.hull.lost++) one(p, p.hull.lost, ux, uz)
      put(p, { x, z, hide: over && !w && !hollow, roll: w ? 0 : 0.14 * Math.sin(t * 40) * (1 - k), dark: hollow || w ? 0 : t > 0.05 && Math.sin(t * 74) > -0.2 ? 1 : 0 }); if (hollow && over) p.scale.set(p.k * (1 - 0.25 * k), p.k * (1 - 0.8 * k), p.k * (1 - 0.94 * quick(k))) } }
  },
  /** Time is up, and whoever of his is left leaves: he comes round away from her, all he has goes to his engines, and he is off the picture. No two of them go at the same moment or on the same curve. (24 December 2026: they went one space and were not there any more, and with that a won fight ended.) */
  leaves(p) {
    const a = { ...p.at0 }, she = nearest(a.x, a.z), r = (n) => rnd(p.seed, n), [u, v] = she ? local(she, a.x, a.z) : [0, 0], away = she ? Math.atan2(Math.sign(v) || 1, clamp(u / 260, -0.9, 0.9)) - she.rotation.y : a.turn /* out from that side of her, and never over her */, h = wrap(away - a.turn) * (0.86 + 0.2 * r(3)), T0 = 0.05 + 0.3 * r(5), T1 = 1.7, fast = 950 + 250 * r(7), turned = (q) => a.turn + h * smooth(0, 0.42, q), way = (q) => 50 * q + fast * q ** 3 / 3; let went = false
    fell = Math.max(fell, clock + T0 + T1 - 1.3) // the picture holds until he is gone, as it does for one who breaks (since)
    return { len: T0 + T1, end: { sunk: true }, f: (t) => {
      const q = clamp((t - T0) / T1); if (q > 0 && !went) { went = true; sound('dart', p) } let x = a.x, z = a.z; for (let i = 0; i < 16; i++) { const d = way(q * (i + 1) / 16) - way(q * i / 16), c = turned(q * (i + 0.5) / 16); x += Math.cos(c) * d * T1; z += Math.sin(c) * d * T1 }
      put(p, { x, z, turn: turned(q), run: smooth(0, T0, t), roll: -0.5 * h * bump(q / 0.55), grow: 1 - 0.7 * smooth(0.75, 1, q), hide: q >= 1 }); if (q <= 0.02 || q >= 1) return
      const c = Math.cos(turned(q)), n = Math.sin(turned(q)), l = Math.min(way(q) * T1, 20 + 210 * q); light.streak(V(x - c * l, 2, z - n * l), V(x - c * 8, 2, z - n * 8), (1.6 + 1.6 * q) * size, p.it.light.drive, 0.75 * (1 - smooth(0.85, 1, q)), 0)
    } }
  },
  /** It is hers now: its plates turn from where the pod sits, its engines catch, and it goes round her and away behind her */
  home(p, { by = [p.at0.x + S, p.at0.z] } = {}) {
    const a = { ...p.at0 }, [bx, bz] = local(p, ...by), on = [clamp(bx / p.k, -p.it.long / 2, p.it.long / 2), clamp(bz / p.k, -p.it.wide / 2, p.it.wide / 2)], most = p.it.long / 2 + Math.hypot(...on) + 3, T0 = 0.12, T1 = 0.62, T2 = 0.85, she = greats.find((g) => g.kind === 'her')
    const [u, v] = she ? local(she, a.x, a.z) : [0, 0], s = Math.sign(v) || 1, way = [[u, v]], out = (x, z) => way.push([x, s * z]); if (she) { if (Math.abs(v) < 100 && u > -170) out(Math.min(u - 40, 210), 118); if (u > -60) out(-120, 112); out(Math.min(u - 60, -300), 78); out(Math.min(u - 260, -640), 40) } else out(-500, 0)
    const path = new T.CatmullRomCurve3(way.map(([x, z]) => (she ? she.localToWorld(V(x, 0, z)) : V(a.x + x, 0, a.z + z)).setY(0)), false, 'centripetal'), long = path.getLength(), T3 = clamp(long / 240, 1.8, 3.4); sound('prize', p); p.lives = p.shown = 0
    return { len: T2 + T3, end: { sunk: true }, f: (t) => {
      hers(p, most * smooth(T0, T1, t) + (t > T1 ? 1e3 : 0), on); const q = clamp((t - T2) / T3), e = q * q * (1.6 - 0.6 * q), c = path.getPointAt(e), d = path.getTangentAt(Math.min(1, e + 0.02)), h = wrap(Math.atan2(d.z, d.x) - a.turn), k = t < 0.55 ? 0 : t < T2 ? (Math.sin(t * 57) > -0.2 ? 0.45 : 0.05) : 1
      put(p, { x: c.x, z: c.z, turn: a.turn + h * smooth(0, 0.3, q), roll: -h * 0.3 * bump(q / 0.35), run: k, dark: t < 0.2 && Math.sin(t * 60) > 0 ? 1 : 0, grow: 1 - smooth(0.86, 1, q) }) } }
  },
  /** A great ship goes over it. It sees that and tries to get away; the great ship notices nothing. At the bow it breaks in two, and a half goes down each side; a flank only rolls it away */
  under(p) {
    const a = { ...p.at0 }, { still } = p.it; let h = null
    return { len: 5, end: { sunk: true }, f: (t) => {
      const she = nearest(a.x, a.z), [, w] = she ? local(she, a.x, a.z) : [0, 1], s = Math.sign(w) || (p.seed > 25 ? 1 : -1); h ??= she ? clamp(wrap(-she.rotation.y + s * Math.PI / 2 - a.turn), -1.1, 1.1) : 0
      const e = still ? 0 : smooth(0, 1.1, t), turn = a.turn + h * e, o = { x: a.x + Math.cos(turn) * 8 * e * e, z: a.z + Math.sin(turn) * 8 * e * e, turn, run: still ? 0 : 1, roll: -h * 0.35 * bump(t / 0.8) }; put(p, o); if (!she) return
      const [u, v] = local(she, o.x, o.z), lies = turn + she.rotation.y, c = Math.abs(Math.cos(lies)), n = Math.abs(Math.sin(lies)), b = wide(she, u - (p.it.long * c + p.it.wide * n) * p.k * 0.4), r = (p.it.long * n + p.it.wide * c) * p.k * 0.42, near = b >= 0 && Math.abs(v) < b + r; if (!near && !p.force) return
      p.act.over = true; if (p.side !== 'you') fell = clock; prick(at(p, 0, 4, 0), p.it.light, 1.3); sound(she.kind === 'her' ? 'crush' : 'crack', p, 0, clamp(p.it.long * p.k / 90)); if (still || p.it.swarm || isTorpedo(p)) return
      const two = u > 60 && Math.abs(v) < 40; for (const q of two ? [1, -1] : [Math.sign(v) || 1]) halve(p, o, she, q, two)
    } }
  },
  /** it has met what it was sent to, on the way */
  spent(p) { return { len: 0.05, end: { sunk: true }, f: () => { if (p.burst) return; p.burst = true; prick(at(p, 2, 6, 0), p.it.light, 1.4) } } },
}
/** the seconds from one mark that goes out to the next: they are all out soon after the last blow */
const OUT = 0.085, outs = (p) => Math.min(OUT, 0.18 / Math.max(1, p.shown ?? 1))
/** How many hits it takes and how many are left, as the rules have it: at rest its marks say that, and what was torn out of it stays torn out until it is mended */
export function counts(p, { hull = 1, hullMax = 1, fuel = null, rests = false, eager = false, load = 1 } = {}) { p.fuel = fuel; p.eager = eager; p.spent = !!p.it.charged && !load; if (rests === 'told' && !p.rests) p.hears = clock + away(p) / 900; p.rests = rests; p.lives = p.shown = hull; p.whole = hullMax; if (hull >= hullMax) p.bite = null; else p.bite ??= bite(p, Math.cos(p.seed), Math.sin(p.seed)); if (p.hull.lost) p.hull.lost = 0 }
/** Wait for It goes out from her, and one after the other they hear it: how far off she lies */
const away = (p) => { const g = greats.find((g) => g.side !== p.side && !g.end); return g ? Math.min(700, Math.hypot(g.position.x - p.position.x, g.position.z - p.position.z)) : 0 }
const bite = (p, x, z) => { const { long, wide } = p.it, d = Math.hypot(x * wide, z * long) || 1; return [x * wide / d * long * 0.42, z * long / d * wide * 0.42, Math.min(long, wide) * 0.2] }
/** where the blow from there meets it: a hard point of light, and a few plates that go on past it */
const met = (p, ux, uz) => { const r = Math.min(p.it.long, p.it.wide) * p.k * 0.4; prick(V(p.at0.x - ux * r, 7, p.at0.z - uz * r), p.it.light, 1.1) }
/** So much was shot out of it, from there, and it stays: n of its marks go out */
export function struck(p, from, n) {
  const dx = p.at0.x - from[0], dz = p.at0.z - from[1], d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, c = Math.cos(p.at0.turn), s = Math.sin(p.at0.turn); p.lives = Math.max(1, (p.lives ?? 1) - n); met(p, ux, uz); shoved(p, ux, uz, 6 + 2.5 * n); if (!p.it.swarm) p.bite = bite(p, -(ux * c + uz * s), -(uz * c - ux * s)); left.push(pieces(p, 5, p.at0.x - ux * 12, p.at0.z - uz * 12, ux, uz, 26))
}
/** The end of one ship */
function ends(p, x, z, ux, uz, much, small, hollow) {
  if (hollow) return void left.push(pieces(p, 9, x, z, ux, uz, 12, { thin: 1 })); if (isTorpedo(p)) return void snaps(p, x, z, ux, uz); if (small) return void left.push(Object.assign(pieces(p, 10, x, z, ux, uz, 26), { flash: 0.6 }))
  const c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn); if (!p.it.ours) {
    left.push(Object.assign(pieces(p, 14, x, z, ux, uz, 60 + 24 * much, { long: 1 }), { flash: 1.15 + much * 0.35, hard: true, rays: [Math.atan2(uz, ux), n0++] })); const all = parted(p.own, p.it); if (p.claw) for (const { g } of all) g.skins.forEach(claw.above)
    for (const [i, { g, at: m }] of all.entries()) { const X = (m.x * c - m.z * n) * p.k, Z = (m.x * n + m.z * c) * p.k, d = Math.hypot(X, Z) || 1, v = 15 + 13 * rnd(p.seed, i) + 10 * much; g.rotation.order = 'YXZ'; g.scale.setScalar(p.k); space.scene.add(g); halves.push({ g, s: i % 2 ? 1 : -1, k: p.k, it: p.it, seed: p.seed, x: x + X, z: z + Z, y: p.at0.y + m.y * p.k, turn: p.at0.turn, v: [X / d * v + ux * (8 + 12 * much), Z / d * v + uz * (8 + 12 * much)], w: (rnd(p.seed, i + 9) - 0.5) * 1.7, t0: clock, dim: 0.55 }) } return
  }
  left.push(Object.assign(pieces(p, 14, x, z, ux, uz, 20 + 14 * much), { crack: p.at0.turn }))
  for (const s of [1, -1]) { const g = body(p.own, p.it); if (p.claw) g.skins.forEach(claw.above); g.dress({ uCut: s, uBite: p.bite ?? [0, 0, 0] }); g.rotation.order = 'YXZ'; g.scale.setScalar(p.k); space.scene.add(g); halves.push({ g, s, k: p.k, it: p.it, seed: p.seed, x, y: p.at0.y, z, turn: p.at0.turn, v: [ux * (9 + 9 * much) + c * s * 8, uz * (9 + 9 * much) + n * s * 8], w: s * (0.28 + 0.3 * rnd(p.seed, 4)) * (ux * n - uz * c > 0 ? 1 : -1), t0: clock }) }
}
/** A torpedo that is taken out breaks behind its head: a hard line of light, the head tumbles on, the engine still pushes and turns the rest of it round until it dies. A second, and there is nothing that could be taken for one that is still coming */
function snaps(p, x, z, ux, uz) {
  const c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn), way = ux * n - uz * c > 0 ? 1 : -1; left.push(Object.assign(pieces(p, 11, x, z, ux, uz, 60, { long: 1, size: 0.55 }), { crack: p.at0.turn, flash: 0.32, keep: 1.7 }))
  for (const s of [1, -1]) { const g = body(p.own, p.it); g.dress({ uCut: s }); g.rotation.order = 'YXZ'; g.scale.setScalar(p.k); space.scene.add(g); halves.push({ g, s, k: p.k, it: p.it, seed: p.seed, x, z, turn: p.at0.turn, v: [ux * 16 + c * (s > 0 ? 62 : -14), uz * 16 + n * (s > 0 ? 62 : -14)], w: way * (s > 0 ? 1.5 : -3.4), t0: clock, keep: 0.95, jets: s < 0 ? p.it.jets : [] }) }
}
/** Some of it comes across to her, flies as straight as all that flies here, and knocks on her plates: one after the other, each with a hard point of light, and goes off again. (The Mac's list, 2026-12-23: "splinters rap on her plates".) */
let fell = -9, n0 = 0
function raps(p, x, z, t0, last) {
  const she = greats.find((g) => g.side === 'you'); if (calm || !she || Math.hypot(she.position.x - x, she.position.z - z) > 620) return; const n = last ? 9 : 4, [first, over] = last ? [0.34, 1.24] : [0.22, 0.58]
  for (let i = 0; i < n; i++) { const r = (j) => rnd(i * 7 + j, p.seed + 21), t = lerp(first, over, (i + 0.5 * r(1)) / n), one = { she, x: x + (r(2) - 0.5) * 16, z: z + (r(3) - 0.5) * 16, t0, t, u: (r(4) - 0.5) * 2, high: 0.35 + 0.6 * r(5), s: (2.6 + 3.2 * r(6)) * size / SIZE, w: (r(7) - 0.5) * 16, i }; left.push({ rap: one, t0, tone: rgb(r(8) > 0.4 ? INK.foe : INK.foeToo) }); sound('raps', she, t0 - clock + t, one.s / 6) }
}
function rapped(e) {
  const { she, x, z, t: T1, u, high, s, w, i } = e.rap, t = clock - e.t0; if (t < 0) return true; if (t > T1 + 0.9 || !she.parent) return false
  const [a, b] = local(she, x, z), side = Math.sign(b) || 1, on = Math.abs(a) < 184, X = clamp(a + u * 125, -165, 172), end = !on && Math.abs(b) < 60, w1 = she.localToWorld(V(end ? Math.sign(a) * 184 : X, 4 + 16 * high, end ? clamp(b + u * 30, -34, 34) : side * wide(she, X))), away = end ? -she.rotation.y + (a < 0 ? Math.PI : 0) : -she.rotation.y + side * Math.PI / 2, q = clamp(t / T1), v = t - T1, [r, g, l] = e.tone
  const at1 = v < 0 ? V(lerp(x, w1.x, q), lerp(3, w1.y, q), lerp(z, w1.z, q)) : V(w1.x + Math.cos(away + u) * 62 * v, w1.y + 16 * v, w1.z + Math.sin(away + u) * 62 * v), k = v < 0 ? 1 : 1 - smooth(0.4, 0.9, v)
  plate(at1.x, at1.y, at1.z, -Math.atan2(w1.z - z, w1.x - x) + w * Math.max(0, v), s * k, w * 0.3 * t, t < 0.16 ? ink.set(INK.fire) : ink.setRGB(r, g, l), [2.4, 0.7, 0.8])
  if (v >= 0 && v < 0.2) { const f = 1 - v / 0.2; light.glow(w1, 12 * size * (0.35 + 0.65 * f), INK.fire, 1); for (let j = 0; j < 3; j++) { const h = away + (rnd(j, i) - 0.5) * 2, d = V(Math.cos(h), 0.4, Math.sin(h)); light.streak(w1.clone().addScaledVector(d, 40 * v / 0.2 * 0.4), w1.clone().addScaledVector(d, 40 * v / 0.2), 1.6 * size, INK.fire, f, 0.2) } }
  return true
}
/** So many seconds since the last of his broke, below 0: until it does */
export const since = () => clock - fell
/** Where what is left of the last ones lies now, in the world; nothing, when somebody wanted to see the end at once */
export const lies = () => (since() < 4 ? [...halves.filter((e) => e.dim && clock - e.t0 < 6).map((e) => e.g.position.clone()), ...left.filter((e) => e.near && clock - e.t0 < 6).map((e) => V(e.x, e.y, e.z))] : []), rushed = () => { fell = -9 }
/** One of a flight goes out: a point of light where it was, and splinters */
function one(p, i, ux, uz) { const [X, Y, Z] = p.hull.where[i] ?? [0, 0, 0], q = at(p, X, Y, Z); prick(q, p.it.light, 0.9); left.push(Object.assign(pieces(p, 5, q.x, q.z, ux, uz, 34, { long: p.it.ours ? 0 : 1 }), { near: true })) }
/** how each of them shoots: how many, from where, how high it goes, how thick */
const GUN = {
  torpedoBoat: { n: 2, from: [10, 1, 5.2], high: 0, w: 2 }, gunboat: { n: 2, high: 0, w: 2.4 }, chaser: { n: 2, from: [6, 1.8, 0.7], high: 0, w: 1.4 }, monitor: { n: 1, from: [14.6, 1.4, 0], high: 0, w: 5 }, breaker: { n: 2, from: [13, 3, 2], high: 0, w: 2.4 }, flight: { n: 5, from: [3, 4, 4], high: 0, w: 1.1 }, carrier: { n: 2, from: [0, 4, 3], high: 0, w: 1.6 }, screen: { n: 2, from: [6, 3, 5], high: 0, w: 1.6 }, minelayer: { n: 1, from: [12, 1, 0], high: 0, w: 1.6 }, boarder: { n: 2, from: [12, 1, 2], high: 0, w: 1.6 },
  fighters: { n: 4, from: [4, 5, 5], high: 0, w: 1.3 }, leadFlight: { n: 4, from: [4, 5, 5], high: 0, w: 1.5 }, guardFlight: { n: 5, from: [0, 5, 8], high: 0, w: 1.3 }, drones: { n: 4, from: [6, 4, 3], high: 0, w: 1.2 }, bombers: { n: 3, from: [4, 4, 6], high: 0, w: 3.4 }, corvette: { n: 2, from: [6, 1.6, 6.6], high: 0, w: 1.8 }, frigate: { n: 4, from: [14.4, 3.1, 3.2], high: 0, w: 2.6 }, ...Object.fromEntries([['cannon', 2, [15, 1.4, 2.3]], ['cannonLong', 2, [18, 1.4, 0]], ['cannonClose', 4, [11.5, 1.4, 1.7]]].map(([id, n, from]) => [id, { n, from, high: 0, w: 5.5, kick: 5, says: 'gun' }])), // nothing holds it: its own shot throws it back
  destroyer: { n: 2, from: [6, 1, 5.8], high: 0, w: 1.8 },
}
/** HERS. A ship of his that was taken is hers from then on: her pale paint, her light in its engines. r: how far the paint has come from [x, z] on it, all of it when nobody says; for whoever shows one again after the fight it is the same call (the lead, 2026-12-23, of a stranger: "My pod took a Gunship, I cheered, and it stayed red") */
export function hers(p, r = 1e3, [x, z] = [0, 0]) {
  p.hull.dress({ uHers: [x, z, r] }); if (p.turret) p.turret.dress({ uHers: [x - p.it.turns.at[0], z - p.it.turns.at[2], r] }); p.arms?.dress({ uHers: [x, z, r] })
  if (r > 0 && p.side !== 'you') { p.side = 'you'; p.it = { ...p.it, light: boatOf('corvette').light, ours: true } } return p
}
const prizes = new Set()
/** They took it: one sees it become hers, and it goes home by itself, past her and out behind her. It is no piece of the board any more. by: where the pod sits */
export function prize(p, by) { prizes.add(p); leave(p); p.act = null; p.queue = Promise.resolve(); return play(p, 'home', { by }).then(() => { if (prizes.delete(p)) drop(p) }) }
/** another board: nothing of what broke on the last one drifts into it. (The wreck of one lesson lay in the next, and was taken for an enemy, 2026-12-24.) */
export const clears = () => { for (const p of prizes) drop(p); prizes.clear(); for (const e of halves) e.g.removeFromParent(); halves = []; left = []; shots = []; pricks = [] }
/** a claw comes, goes and breaks in ways of its own (claw.js) */
const HOOK = { launch: claw.launch, spent: claw.spent, taken: (p, o) => claw.taken(p, o, DO.taken), under: (p, o) => claw.taken(p, { from: [p.at0.x + S, p.at0.z], ...o }, DO.taken) }
/** Whoever flies at what it hits: flights with engines, and not those that go round (strafe) */
export const strafes = (p) => !!p.it.swarm && !p.it.swarm.ring && !p.it.swarm.load && p.it.swarm.burns[1] > 0
export function play(p, motion, o = {}) { const how = (p.claw && HOOK[motion]) || DO[motion]; if (!how) return Promise.resolve(); p.waits = p.slow = false; return p.queue = p.queue.then(() => new Promise((done) => { p.act = { ...how(p, o), t0: null, done } })) }
/** Whoever is held by a claw would go now: it pulls at the cable */
export const strains = claw.strains
function step(p, dt) { const a = p.act; if (p.hull.runs && !a?.runs) p.hull.runs = p.hull.runs.some((r) => Math.abs(r[0]) + Math.abs(r[2]) > 0.3 || Math.abs(r[3]) > 0.03) ? p.hull.runs.map((r) => r.map((v) => v * Math.exp(-dt * 7))) : null; /* called away in the middle of it: each falls in from where it is */ if (p.out && !a?.pass && !p.waits) p.out = Math.hypot(p.out[0], p.out[1]) < 0.3 && Math.abs(p.out[2]) < 0.02 ? null : p.out.map((v) => v * Math.exp(-dt * (p.slow ? 1.1 : 7))); /* called away out of a pass: it falls in from where it is */ if (!a) return put(p); a.t0 ??= clock; const t = clock - a.t0; if (t < a.len && !a.over) return a.f(t); p.act = null; Object.assign(p.at0, a.end); put(p); a.done() }

// ---------------------------------------------------------------- what is left
const KEEP = 9, chip = new T.Object3D(), ink = new T.Color(), plate = (x, y, z, r, s, tilt, c, as = null) => { if (bits.count >= 600 || s < 0.02) return; chip.position.set(x, y, z); chip.rotation.set(tilt, r, tilt * 0.7); if (as) chip.scale.set(s * as[0], s * as[1], s * as[2]); else chip.scale.setScalar(s); chip.updateMatrix(); bits.setMatrixAt(bits.count, chip.matrix); bits.setColorAt(bits.count++, c) }
/** pieces of it: each goes on the way it was thrown, away from what did it, and never slower. long: splinters, that fly as they were torn; thin: sheets */
const pieces = (p, n, x, z, ux, uz, fast, { long = 0, thin = 0, size: of = 1 } = {}) => { const big = p.it.long * p.k, tone = rgb(p.it.ours ? INK.hersToo : INK.foe); return { x, z, y: 2, t0: clock, light: p.it.light, size: big, tone, seed: p.seed, as: long ? [2.6, 0.6, 0.42] : thin ? [2.2, 0.2, 1.8] : null, bits: Array.from({ length: n }, (_, i) => { const a = Math.atan2(uz, ux) + (rnd(i, p.seed) - 0.5) * 4.2, v = fast * (0.25 + 0.75 * rnd(i, p.seed + 3) ** 1.5), up = (rnd(i, p.seed + 7) - 0.5) * v * 0.9; return { x: (rnd(i, 1) - 0.5) * big * 0.5, z: (rnd(i, 2) - 0.5) * big * 0.4, vx: Math.cos(a) * v, vy: up, vz: Math.sin(a) * v, s: (1.6 + 4 * rnd(i, 5) ** 3) * p.k * of, r: long ? -a : rnd(i, 6) * 6, w: (rnd(i, 8) - 0.5) * (long ? 1.2 : 5) } }) } }
/** it was taken back, and stands there again */
const back = (e) => { if (e.seed && !e.near && (e.flash || e.v || e.crack !== undefined)) for (const p of all) if (p.seed === e.seed && !p.act && p.visible && !p.over) return true; return false }
function drift(e) {
  if (e.rap) return rapped(e); const t = clock - e.t0, K = e.keep ?? KEEP; if (t > K) return false; if (back(e)) return false
  const go = calm ? 2 : t + 0.35 * (1 - Math.exp(-t * 5)), k = 1 - smooth(K * 0.55, K, t), [r, g, b] = e.tone
  for (const q of e.bits) plate(e.x + q.x + q.vx * go, e.y + q.vy * go, e.z + q.z + q.vz * go, q.r + q.w * go, q.s * k, q.w * 0.7 * go, t < 0.18 ? ink.set(INK.fire) : ink.setRGB(r, g, b), e.as)
  if (e.crack !== undefined && t < 0.32) { const w = V(e.x, 6, e.z), a = Math.PI / 2 + e.crack, r = e.size * (0.35 + 0.5 * quick(t / 0.2)), d = V(Math.cos(a) * r, 0, Math.sin(a) * r), f = 1 - t / 0.32; light.streak(w.clone().sub(d), w, 7 * f, INK.fire, 1, 0.05); light.streak(w.clone().add(d), w, 7 * f, INK.fire, 1, 0.05) } // hers: one line of light goes across it where it breaks
  if (e.rays && t < 0.26) { const w = V(e.x, 6, e.z), out = quick(t / 0.10), f = 1 - smooth(0.06, 0.26, t); for (let i = 0; i < 5; i++) { const a = e.rays[0] + [0, 0.62, -0.55, 2.5, -2.4][i] + (rnd(i, e.rays[1]) - 0.5) * 0.3, r = e.size * [2.9, 1.9, 2.1, 1.3, 1.4][i], d = V(Math.cos(a), 0, Math.sin(a)); light.streak(w.clone().addScaledVector(d, r * out), w, 15 * f * size / SIZE, e.light.drive, 1, 0.02); light.streak(w.clone().addScaledVector(d, r * 0.8 * out), w, 9 * f * size / SIZE, INK.fire, 1, 0.02) } } // it bursts along the way the blow went, and it is over
  if (e.flash && t < (e.hard ? 0.4 : 0.9)) { const w = V(e.x, 5, e.z), f = e.flash, u = t / (e.hard ? 0.4 : 0.9) /* hard: there at once, and over */; if (e.hard && u < 0.4) light.glow(w, e.size * (1.55 - 1.2 * u) * f, INK.herEdge, 1) /* the first of it is one white star, as large as it gets */; light.glow(w, e.size * (0.7 + 0.9 * quick(u)) * f, INK.fire, 1.5 * (1 - u) ** 3); light.glow(w, e.size * 1.7 * f, INK.fire, 0.9 * (1 - u) ** 2, { core: 0 }); for (let i = 0; i < 14; i++) { const a = rnd(i, e.t0) * 6.28, d = V(Math.cos(a), 0.5 * (rnd(i, 4) - 0.5), Math.sin(a)), s = e.size * (0.5 + 1.3 * rnd(i, 3)) * f; light.streak(w.clone().addScaledVector(d, s * quick(u) * 0.7), w.clone().addScaledVector(d, s * quick(u)), 1.3 * size / SIZE, INK.fire, (1 - u) ** 1.5, 0.2) } }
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
  if (e.v) { // it broke in open space: each half goes on by itself, dead
    const t = clock - e.t0, K = e.keep ?? KEEP; if (t > K || back(e)) { e.g.removeFromParent(); return false } const go = calm ? 1 : t + 0.3 * (1 - Math.exp(-t * 5)); e.x0 ??= e.x; e.z0 ??= e.z; e.g.position.set(e.x0 + e.v[0] * go, (e.y ?? 0) - 1.5 * go, e.z0 + e.v[1] * go); e.g.rotation.set(e.w * (e.keep ? 0.15 : 0.8) * go, -(e.turn + e.w * go), 0.12 * e.s * go); e.g.scale.setScalar(e.k * (1 - smooth(K * 0.66, K, t))); if (e.jets?.length && t < 0.5) for (const [X, Z, r] of e.jets) { e.g.updateMatrixWorld(true); const f = (1 - t / 0.5) * (Math.sin(t * 83) > -0.4 ? 1 : 0.3), a = e.g.localToWorld(V(X, 0.3, Z)), b = e.g.localToWorld(V(X - r * 6 * f, 0.3, Z)); light.streak(b, a, r * 1.3 * e.k, e.it.light.drive, f, 0.2) } e.g.dress({ uDark: t < 0.5 && Math.sin(t * 61) + Math.sin(t * 97) > -0.3 ? 0 : e.dim ?? (e.keep ? 0.5 : 1) }); return true
  }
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
  greats = there(); const dt = clamp(seconds - clock, 0, 0.1), she = greats[0] ?? null; clock = seconds; look = camera.position; sunAt(SUNNY.copy(space.sun.position).sub(space.sun.target.position).normalize()); light.begin(); bits.count = marks.count = 0
  for (const p of all) { step(p, dt); if (p.parent) lie(p, dt) } claw.frame(seconds, dt); for (const g of greats) sweep(g, dt)
  shots = shots.filter(fly); left = left.filter(drift); halves = halves.filter(roll); pricks = pricks.filter(pricked)
  blows.frame(seconds, { light }); ridges.frame(seconds, { ships: greats, light, small: [...all].filter((p) => p.parent && p.visible && !p.over && !isTorpedo(p) && !greats.includes(p)) }); hurt.frame(seconds, { light, she }); for (const p of new Set([...all, ...greats])) sparks(p, seconds, light); light.end(seconds); bits.instanceMatrix.needsUpdate = bits.instanceColor.needsUpdate = true; bits.visible = bits.count > 0; marks.instanceMatrix.needsUpdate = marks.instanceColor.needsUpdate = true; marks.visible = marks.count > 0
}
/** whether a great ship can stand before it: it lies on the far side of it, and near */
const hidden = ({ x, z }) => greats.some((g) => { const [u, v] = local(g, x, z), [a, b] = local(g, look.x, look.z); return (Math.abs(u) < 230 && v * b < 0 && Math.abs(v) < 130) || (Math.abs(v) < 110 && u * a < 0 && Math.abs(u) < 310) /* before the bow of one who flies away from us, or behind the stern of one who comes: a Corvette of hers lay half under his bow, and its −1 stood on him (act 2 by hand, 2026-12-23) */ })
/** one flame out of a bell: at rest it only glimmers */
const burn = (p, X, Y, Z, r, run, h = 0) => { const { k } = p, l = p.it.light, on = (1 - p.dark) * (1 - p.gone) * (1 - 0.8 * (p.tired ?? 0)), a = at(p, X, Y, Z), long = r * (0.8 + 9 * run) * (0.92 + 0.08 * Math.sin(clock * 37 + Z * 3 + p.seed)), b = at(p, X - Math.cos(h) * long, Y, Z - Math.sin(h) * long); if (!p.it.burns) light.glow(a, r * (1.5 + 0.9 * run) * k, l.drive, (0.35 + 0.6 * run) * on, { core: 0.25 }); if (run > 0.03) { light.streak(b, a, r * 1.3 * k, l.drive, run * on, 0.25); light.streak(a.clone().lerp(b, 0.5), a, r * 0.6 * k, l.lamp, run * on, 0.3) } }
/** Where it has been a moment ago: one thin pale line behind each of its engines, or behind each of a flight. It is made only while it goes, and is gone a breath later */
const LAST = 1.1, BENDS = 46
function trail(p) {
  const { it, k } = p, w = it.swarm, from = p.dark || p.gone ? [] : w ? (p.hull.where ?? []).map(([X, Y, Z]) => [X, Y, Z]) : it.jets.map(([X, Z]) => [X, 0.3, Z]), way = p.way ??= [], q = way.at(-1)
  if (p.run > 0.12 && !p.act?.still && (!q || Math.hypot(p.position.x - q.x, p.position.z - q.z) > 5)) { if (q && Math.hypot(p.position.x - q.x, p.position.z - q.z) > 120) way.length = 0; way.push({ x: p.position.x, z: p.position.z, t: clock, at: from.map((a) => at(p, ...a)) }) }
  const last = p.last ?? LAST; if (!way.length) p.last = undefined; while (way.length && clock - way[0].t > last) way.shift()
  for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], f = 1 - (clock - b.t) / last; b.at.forEach((e, j) => a.at[j] && light.streak(a.at[j], e, (w ? 0.9 : p.last ? 3 : 1.3) * k * Math.max(0, f) ** (p.last ? 1.5 : 1), it.light.drive, 1, 0.85)) }
}
/** Its marks: a dark slot for every hit it takes, and a light in each that is left. One that goes out flares once */
const bar = (p, x, y, z, w, h, d, c) => { if (marks.count >= 160) return; marks.setMatrixAt(marks.count, tile.makeScale(w, h, d).setPosition(x, y, z).premultiply(p.sway.matrixWorld)); marks.setColorAt(marks.count++, ink.set(c)) }, tile = new T.Matrix4()
function lights(p, dt) {
  const m = p.it.marks, n = Math.min(m.at.length, p.whole ?? 0); if (n < 2) return; if (p.shown > p.lives) { p.since = (p.since ?? OUT) + dt; if (p.since >= (p.lives ? OUT : 0.03)) { p.since = 0; p.shown--; p.flare = { i: p.shown, t0: clock } } } else p.since = OUT
  if (p.over) return; p.updateMatrixWorld(true); const [w, d] = m.size; m.at.slice(0, n).forEach(([x, z], i) => { const f = p.flare?.i === i ? 1 - (clock - p.flare.t0) / 0.16 : 0; bar(p, x, m.y, z, w + 0.7, 0.3, d + 0.7, INK.space); if (i < p.shown) bar(p, x, m.y + 0.2, z, w, 0.3, d, p.it.ours ? INK.hersMark : INK.foeMark); if (f > 0) light.glow(at(p, x, m.y + 1, z), 5 * p.k, INK.fire, f) })
}
/** While nobody sends it anywhere it holds its place, as one does where there is nothing to hold on to: it strays a little to one side, a short burn there, and it strays back */
const EVERY = 4.6, STRAY = 1.2, PUFF = 0.36
function holds(p, dt) {
  const { it } = p; if (it.swarm || !it.jets.length || isTorpedo(p)) return; const idle = !calm && !p.act && !p.dark && !p.rests && !p.gone && p.run < 0.05, h = p.held = clamp((p.held ?? 0) + (idle ? dt : -dt * 4)), u = (clock + p.seed) / EVERY, n = Math.floor(u), s = n % 2 ? 1 : -1, t = (u - n) * EVERY
  p.sway.position.z = s * (1 - 2 * t / EVERY) * STRAY * h; p.sway.rotation.y = p.sway.position.z * 0.02; if (h < 1 || t > PUFF) return
  const k = Math.sin(Math.PI * t / PUFF); for (const X of [it.long * 0.26, it.long * -0.3]) light.streak(at(p, X, 0.6, s * (it.wide * 0.4 + 9 * k)), at(p, X, 0.6, s * it.wide * 0.36), 1.7 * p.k, it.light.lamp, k, 0.15)
}
/** What strikes it throws it back the way that came, and it leans away; it swings back, if it can. What is still, or heavy as a Fort, gives way less */
const shoved = (p, ux, uz, far) => { if (!calm) p.shove = { ux, uz, far: far * (p.it.still || p.it.big ? 0.3 : 1), t0: clock } }
function gives(p) {
  const { ux, uz, far, t0 } = p.shove, t = clock - t0; if (t > 0.6) return void (p.shove = null); const e = far * smooth(0, 0.05, t) * Math.exp(-Math.max(0, t - 0.05) * 7) * Math.cos(Math.max(0, t - 0.05) * 6), a = -p.rotation.y, c = Math.cos(a), n = Math.sin(a)
  p.sway.position.x += (ux * c + uz * n) * e / p.k; p.sway.position.z += (uz * c - ux * n) * e / p.k; p.sway.rotation.x += (uz * c - ux * n) * e * 0.035; p.sway.rotation.z -= (ux * c + uz * n) * e * 0.02
}
/** It has worked twice, and this turn it rests: its lights are low, and it hangs a little out of its line (the lead, 2026-12-23) */
function hangs(p, dt) {
  const k = p.tired = clamp((p.tired ?? 0) + (p.rests && !p.over ? (clock < (p.hears ?? 0) ? 0 : dt) : -dt * 2) / 0.9), e = smooth(0, 1, k); if (!e) return
  p.sway.rotation.x += 0.34 * e; p.sway.rotation.z -= 0.13 * e; p.sway.rotation.y += 0.16 * e; p.sway.position.y = -3 * e
}
/** Whoever boards lies against the bay it lies beside, for as long as that is shut: its nose at the lid, and two arms round the frame, so that the door cannot run (the lead, 2026-12-23) */
function grips(p, dt) {
  const g = greats.find((g) => g.side !== p.side && !g.end && Math.hypot(g.position.x - p.position.x, g.position.z - p.position.z) < 260), [u, v] = g ? local(g, p.position.x, p.position.z) : [0, 0], t = Math.round(u / S), b = g && Math.abs(v) > 60 && Math.abs(v) < 140 && Math.abs(t) <= 3 ? g.bays[(v < 0 ? 0 : 3) + (t >= 2 ? 0 : t >= -1 ? 1 : 2)] : null, on = b?.shut && !p.over && !p.rests && (!p.act || p.act.holds)
  p.grip = clamp((p.grip ?? 0) + (on ? dt : -dt * 2.5) / 0.75); p.arms.visible = p.grip > 0.02; if (!p.arms.visible) return void (p.grasp = null); if (b) p.grasp = { g, b }; const { g: G, b: B } = p.grasp; if (!G.parent) return
  const lies = smooth(0, 0.5, p.grip), out = smooth(0.35, 0.8, p.grip), shuts = smooth(0.82, 1, p.grip), w = G.localToWorld(V(B.x, 0, B.s * (wide(G, B.x) + p.it.long * p.k * 0.32))), dx = (w.x - p.position.x) / p.k, dz = (w.z - p.position.z) / p.k, c = Math.cos(p.rotation.y), n = Math.sin(p.rotation.y), to = -G.rotation.y - B.s * Math.PI / 2
  p.sway.position.x += (dx * c - dz * n) * lies; p.sway.position.z += (dx * n + dz * c) * lies; p.sway.position.y = (G.build.deck + 3) / p.k * lies; p.sway.rotation.y += -wrap(to + p.rotation.y) * lies
  p.arms.scale.set(0.3 + 0.7 * out, 1, 0.55 + 0.6 * out - 0.15 * shuts); if (shuts > 0.9) B.grasp = clock
  const hot = p.act?.holds ? p.burns * (0.7 + 0.3 * Math.sin(clock * 43)) : shuts > 0 && shuts < 1 ? 1 - shuts : 0; if (hot > 0.1) for (const s of [1, 0, -1]) if (s || p.act?.holds) light.glow(at(p, s ? 23 : 13, 2.4, s * 9.8), 7 * p.k * hot, INK.fire, 1)
}
/** Whether it strikes her, in its own body (hulls.js, HEAT): p.heat 2 with this End turn, 1 not before the turn after, 0 neither (../board/scene.js). It comes and goes in a tenth of a second. */
function heats(p, dt) {
  const k = calm ? 1 : 1 - Math.exp(-dt * 20), to = (now, is) => (Math.abs(is - now) < 0.01 ? is : now + (is - now) * k); p.now = to(p.now ?? 0, +(p.heat === 2)); p.soon = to(p.soon ?? 0, +(p.heat === 1))
  for (const g of [p.hull, p.turret, p.arms, ...(p.talons ?? [])]) for (const m of g?.halos ?? []) m.visible = p.now > 0 || p.soon > 0 || p.side !== 'you' /* a dark line round each of his, so that it is seen before his own hull, which has the same paint */
  if (p.now > 0.02 && p.visible) light.disc(p.position, Math.max(p.it.long, p.it.wide) * p.k * 0.5 + Math.min(60 * PIXEL.value, 46), INK.harm, 0.8 * p.now) // and a red light on the ground round whoever strikes her now
}
/** Everything twice this turn (Wait for It): its engines burn where it stands, and it has not gone yet */
const EAGER = 0.32
/** its engines and lamps, and what light falls on it */
function lie(p, dt) {
  const { it, k } = p, l = it.light, a0 = -p.rotation.y, on = p.far && dt > 0 ? ((p.position.x - p.far.x) * Math.cos(a0) + (p.position.z - p.far.z) * Math.sin(a0)) / dt : 0; (p.far ??= V()).copy(p.position); p.going = Math.max(p.act ? p.going : 0, on > 25 && on < 900 ? clamp(on / 110) : 0) // whoever is carried forward by the table, as a tug when it pushes, burns too
  p.run += (p.going - p.run) * (1 - Math.exp(-dt * (p.going > p.run ? 14 : 3))); holds(p, dt); hangs(p, dt); if (p.shove) gives(p); if (p.arms) grips(p, dt); if (p.claw) claw.lies(p); p.low = lerp(p.low ?? 0, p.fuel === 1 ? 1 : 0, 1 - Math.exp(-dt * 3)); if (p.low < 0.01) p.low = 0; heats(p, dt); p.hull.fly?.(clock + p.seed, p.run, p.load, p.low); const warm = [1, 0.7, 0.34].map((q) => q * p.warm)
  for (const g of [p.hull, p.turret, p.arms, ...(p.talons ?? [])]) if (g) g.dress({ uDark: Math.max(p.dark, 0.62 * (p.tired ?? 0)), uNow: p.now, uSoon: p.soon, uGone: p.gone, uWarm: warm, ...(p.hull === g && !it.swarm && { uBite: p.bite ?? [0, 0, 0] }) }); if (!p.visible) return
  if (it.marks) lights(p, dt)
  if (p.hull.through) p.hull.through.visible = !p.under && hidden(p.position)
  if (p.turret) { const she = greats.find((g) => g.side !== p.side), a = -p.rotation.y, to = she && !p.dark ? Math.atan2(she.position.z - p.position.z, she.position.x - p.position.x) : a + Math.PI / 2; p.aim ??= to; if (!p.act) p.aim += wrap(to - p.aim) * (1 - Math.exp(-dt * 1.6)); p.turret.rotation.y = a - p.aim }
  if (it.swarm) { const [back, r] = it.swarm.burns; if (r) for (const [i, [X, Y, Z, h]] of p.hull.where.entries()) burn(p, X + back * Math.cos(h), Y, Z + back * Math.sin(h), r, p.low ? p.hull.fire[i] : Math.max(p.run, p.eager ? EAGER : 0), h) }
  for (const [X, Z, r] of it.jets) burn(p, X, 0.3, Z, r, Math.max(p.run, (it.burns ?? 0) * (1 - (p.tired ?? 0)) /* a torpedo that waits has its engine out */, p.eager ? EAGER : 0))
  trail(p)
  if (!p.spent) for (const [X, Y, Z, r, blink] of it.lamps) light.glow(at(p, X, Y, Z), r * 1.9 * k, l.lamp, (1 - p.dark) * (1 - 0.7 * (p.tired ?? 0)) * (blink ? 0.35 + 0.65 * Math.max(0, Math.sin(clock * blink + p.seed)) : 1), { halo: 0.55 })
}

/** Whoever leans on a great ship at u along it, on the side v is on */
export const beside = (p, she, { x: u, z: v }) => { const s = Math.sign(v) || 1, w = she.localToWorld(V(u, 0, s * (Math.max(0, wide(she, u)) + 24))); return pose(p, { x: w.x, z: w.z, turn: -s * Math.PI / 2 - she.rotation.y }) }

/** something of a great ship that flies from it to a place on the board */
export const send = (from, to) => { const k = { w: 1.4, high: 0 }; for (let i = 0; i < 3; i++) shots.push({ t0: clock + i * 0.07, a: V(from[0] + i * 6 - 6, 26, from[1]), b: V(to[0] + i * 5 - 5, 3, to[1]), k, light: BOATS.fighters.light }) }
/** a shot on its way: a spark and the thread behind it, small against a great ship */
function fly(e) {
  const t = clock - e.t0, { k } = e; if (t < 0) return true; const way = (q) => e.a.clone().lerp(e.b, q).add(V(0, k.high * 4 * q * (1 - q), 0)), q = t / (e.fly ?? FLY), w = k.w * size / 1.2; if (e.p?.over && t < 0.02) return false // it was gone before it could
  if (t < 0.12) light.glow(e.a, (e.tap ? 5 : e.fly === NEAR ? 9 : 17) * size, e.light.lamp, 1 - t / 0.12)
  if (q < 1) { light.streak(way(Math.max(0, q - 0.42)), way(q), w * 2.3, e.light.drive, 1, 0.1); light.streak(way(Math.max(0, q - 0.14)), way(q), w * 1.3, e.light.lamp, 1, 0.2) } // one long point in the color of its side, white at the tip
  else prick(e.b, e.light, e.tap ?? 0.7)
  return q < 1
}
/** where it lands: a point, a few sparks, and that is all */
function pricked({ w, l, k, t0 }) { const t = clock - t0, u = t / 0.5; if (u > 1) return false; light.glow(w, 13 * k * (1 - 0.5 * u), INK.fire, (1 - u) ** 2 * 1.4); light.glow(w, 26 * k, l.drive, 0.8 * (1 - u) ** 2, { core: 0 }); for (let i = 0; i < 6; i++) { const a = rnd(i, t0) * 6.28, r = 16 * k * quick(u) * (0.5 + 0.5 * rnd(i, 3)), d = V(Math.cos(a), 0.8, Math.sin(a)); light.streak(w.clone().addScaledVector(d, r * 0.7), w.clone().addScaledVector(d, r), 0.9, l.lamp, (1 - u) * 0.9, 0.3) } return true }
