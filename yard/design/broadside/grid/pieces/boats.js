// boats.js: whoever sails against her, and her own tug: how they lie, go, shoot, and end. What they look like is hulls.js.
// It answers as ../her does (begin, make, pose, play, drop, frame). A shot and what is left of a ship live by themselves: the ship may turn away, or be gone, while they are still on their way.
import * as T from 'three'
import { Light } from './light.js'
import { sound } from './sound.js'
import { BOATS, body, chips, clamp, COLD, FLOE, ice, LEAD, lerp, PLOUGH, POOL, rnd, SHADE, SIZE, smooth, sunAt, WAKE, WARM } from './hulls.js'

/** what the rules of the two toys call them -> which ship that is */
export const OF = { toll: 'toll', tollBoat: 'toll', pilot: 'chaser', chaser: 'chaser', breaker: 'freighter', freighter: 'freighter', icebreaker: 'icebreaker', fireboat: 'fireboat', torpedoer: 'torpedoboat', torpedoBoat: 'torpedoboat', minelayer: 'minelayer', mine: 'mine', torpedo: 'torpedo', barge: 'tug', tugs: 'tug', hulk: 'hulk' }
export const has = (kind) => kind in BOATS
/** the seconds a shot is on its way to her, and how long the next one waits when another shoots after it */
export const FLY = 0.55, NEXT = 0.34

const S = 50, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), quick = (q) => { q = clamp(q); return 1 - (1 - q) ** 3 }, bump = (t) => (t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI)), tint = new Map(), rgb = (c) => { if (!tint.has(c)) tint.set(c, new T.Color(c)); const q = tint.get(c); return [q.r, q.g, q.b] }
const all = new Set(); let light, sea, bits, sun, size = 1, clock = 0, shots = [], left = [], her = null

/** On a phone a cell is less than half as wide, so there they are drawn larger than they are */
export function begin(space, { phone = false } = {}) { sun = space.sun; size = SIZE * (phone ? 1.4 : 1); light = new Light({ glows: 500, streaks: 700, marks: 1, bits: 1 }); sea = ice(); bits = chips(400); space.scene.add(sea, bits, light) }
export function make(kind, { side = 'them', seed = all.size } = {}) {
  const p = new T.Group(), it = BOATS[kind]; p.sway = new T.Group(); p.add(p.sway); p.hull = body(kind); p.sway.add(p.hull)
  if (kind === 'torpedoboat') { p.slug = body('slug'); p.slug.position.y = 1.6; p.sway.add(p.slug) }
  Object.assign(p, { kind, it, side, boat: true, square: S, seed: rnd(seed + 1, kind.length) * 50, queue: Promise.resolve(), run: 0, going: 0, warm: 0, dark: it.dead ? 1 : 0, bare: true }); p.rotation.order = 'YXZ'; p.sway.rotation.order = 'YXZ'; p.scale.setScalar(size)
  p.at0 = { x: 0, y: 0, z: 0, turn: 0, hurt: 0, lean: 0, sunk: false }; all.add(p); if (it.dead) p.hull.dress({ uSnow: 1, uDark: 1 }); return put(p)
}
export function pose(p, o = {}) { Object.assign(p.at0, o); return put(p) }
export function drop(p) { all.delete(p); p.act = null; p.removeFromParent(); p.traverse((m) => m.isMesh && m.material.dispose()) }
function put(p, o = {}) {
  const a = p.at0, t = clock + p.seed, free = p.it.still ? 0 : 1; p.position.set(o.x ?? a.x, (a.y ?? 0) + (o.y ?? 0), o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); p.visible = !a.sunk && !o.hide
  p.sway.rotation.set((o.roll ?? 0) + free * 0.05 * Math.sin(t * 1.3), 0, (o.pitch ?? 0) + free * 0.02 * Math.sin(t * 0.9)); if (p.it.dead) { p.sway.rotation.set(0.62 * Math.sign(rnd(p.seed) - 0.5), 0, 0.1 * (rnd(p.seed, 2) - 0.5)); p.rotation.y += rnd(p.seed, 4) * 5 }
  p.going = o.run ?? 0; p.dark = o.dark ?? (p.it.dead ? 1 : 0); p.warm = o.warm ?? 0; p.gone = o.gone ?? 0; return p
}
const at = (p, x, y, z) => { p.updateMatrixWorld(true); return p.sway.localToWorld(V(x, y, z)) }
const local = (p, x, z) => { const c = Math.cos(p.rotation.y), n = Math.sin(p.rotation.y), a = x - p.position.x, b = z - p.position.z; return [a * c - b * n, a * n + b * c] }

// ---------------------------------------------------------------- the motions: each gives { len, f(t), end }
const DO = {
  move(p, { to = [p.at0.x, p.at0.z] } = {}) {
    const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, d = Math.hypot(dx, dz), h = d > 1 ? wrap(Math.atan2(dz, dx) - a.turn) : 0, T1 = 0.4 + 0.22 * d / S; sound('dart', p)
    return { len: T1, end: { x: to[0], z: to[1], turn: wrap(a.turn + h) }, f: (t) => { const q = t / T1, e = quick(q); put(p, { x: a.x + dx * e, z: a.z + dz * e, turn: a.turn + h * smooth(0, 0.35, q), run: 1 - smooth(0.5, 1, q), roll: -h * 0.5 * bump(q / 0.5), pitch: 0.10 * bump(q / 0.35) }) } }
  },
  turn(p, { turn = p.at0.turn } = {}) { const a = p.at0.turn, d = wrap(turn - a), T1 = 0.35 + 0.2 * Math.abs(d); sound('tick', p); return { len: T1, end: { turn: wrap(turn) }, f: (t) => { const q = t / T1; put(p, { turn: a + d * quick(q), roll: 0.4 * Math.sign(d) * bump(q), run: 0.5 * bump(q) }) } } },
  /** at: where it ends; on: every place of hers it lands on */
  fire(p, { at: end, on = [end] } = {}) {
    const a = { ...p.at0 }, k = GUN[p.kind] ?? GUN.toll, dx = end[0] - a.x, dz = end[1] - a.z, d = Math.hypot(dx, dz) || 1, near = p.kind === 'freighter' && d < S * 2.4; sound(near ? 'tap' : 'snap', p, near ? FLY : 0)
    if (near) { const go = d - p.it.long * size * 0.5 - 12; return { len: 1.3, end: {}, f: (t) => { const q = t < FLY ? (t / FLY) ** 2 : 1 - 0.55 * quick((t - FLY) / 0.75); put(p, { x: a.x + dx / d * go * q, z: a.z + dz / d * go * q, turn: Math.atan2(dz, dx), run: t < FLY ? 1 : 0, roll: t > FLY ? 0.25 * Math.exp((FLY - t) * 5) * Math.sin(t * 30) : 0 }) } } }
    on.forEach((q, i) => { for (let j = 0; j < k.n; j++) shots.push({ t0: clock + (i * 0.05 + j * 0.06) * (on.length > 3 ? 0.6 : 1), a: at(p, k.from[0], k.from[1], (k.from[2] ?? 0) * (j % 2 ? -1 : 1)), b: V(q[0] + (rnd(i, j) - 0.5) * 12, 16, q[1] + (rnd(i, j + 5) - 0.5) * 12), k, light: p.it.light, last: j === k.n - 1 }) })
    return { len: 0.7, end: {}, f: (t) => put(p, { x: a.x - dx / d * 3 * bump(t / 0.5), z: a.z - dz / d * 3 * bump(t / 0.5), roll: 0.12 * bump(t / 0.6), flash: 1 - t }) }
  },
  /** it runs into her side, and that is what it is for */
  strike(p, { at: end } = {}) { const a = { ...p.at0 }, T1 = 0.4; sound('torpedo', p); return { len: 1.3, end: { sunk: true }, f: (t) => { const q = clamp(t / T1); put(p, { x: lerp(a.x, end[0], q * q), z: lerp(a.z, end[1], q * q), turn: Math.hypot(end[0] - a.x, end[1] - a.z) > 4 ? Math.atan2(end[1] - a.z, end[0] - a.x) : a.turn, run: 1, hide: q >= 1 }); if (q >= 1 && !p.burst) { p.burst = true; prick(V(end[0], 14, end[1]), p.it.light, 1.5) } } } },
  /** her shot fell on it and was too small */
  hit(p, { from = [p.at0.x + S, p.at0.z] } = {}) { const a = p.at0, d = Math.atan2(a.z - from[1], a.x - from[0]); sound('crack', p); return { len: 0.9, end: {}, f: (t) => { const k = Math.exp(-t * 5); put(p, { x: a.x + Math.cos(d) * 6 * k * smooth(0, 0.05, t), z: a.z + Math.sin(d) * 6 * k * smooth(0, 0.05, t), roll: 0.5 * k * Math.sin(t * 16), warm: 1.2 * Math.exp(-t * 7), dark: t < 0.4 && Math.sin(t * 55) > 0 ? 1 : 0 }) } } },
  /** Her shot was big enough: it burns out from one end and falls apart. */
  sink(p) { const l = p.it.light; sound('break', p); prick(V(p.position.x, 12, p.position.z), l, 2.6); strew(p, 16, 95); return { len: 1.0, end: { sunk: true }, f: (t) => put(p, { gone: smooth(0.05, 0.95, t), warm: 1.6 * Math.exp(-t * 4), roll: 0.7 * smooth(0, 1, t), dark: 1 }) } },
  /** She came over it. at: where she comes from, so that it goes down away from her */
  smash(p, { at: from = [p.at0.x + S, p.at0.z] } = {}) {
    const a = { ...p.at0 }, d = Math.atan2(a.z - from[1], a.x - from[0]), way = Math.sin(d - a.turn) < 0 ? -1 : 1, T1 = 0.55; sound('break', p); sound('crack', p, 0.12); prick(V(a.x, 10, a.z), p.it.light, 1.4); strew(p, 34, 170, d)
    return { len: T1, end: { sunk: true }, f: (t) => { const q = clamp(t / T1); put(p, { x: a.x + Math.cos(d) * 16 * quick(q), z: a.z + Math.sin(d) * 16 * quick(q), y: -10 * q * q, roll: way * 1.5 * quick(q), dark: 1, gone: smooth(0.35, 1, q) }) } }
  },
  /** in and under way: a newcomer, or a torpedo out of its boat */
  launch(p, { from, to } = {}) { const T1 = 0.6, h = Math.atan2(to[1] - from[1], to[0] - from[0]); sound(p.kind === 'torpedo' ? 'torpedo' : 'dart', p); return { len: T1, end: { x: to[0], z: to[1] }, f: (t) => { const e = quick(t / T1); put(p, { x: lerp(from[0], to[0], e), z: lerp(from[1], to[1], e), turn: lerp(h, h + wrap(p.at0.turn - h), smooth(0.3, 1, e)), run: 1 - e }) } } },
}
/** how each of them shoots: how many, from where, how high it goes, how thick, `water` for a jet */
const GUN = { toll: { n: 1, from: [7, 3], high: 14, w: 1.5 }, chaser: { n: 2, from: [6, 2, 5.7], high: 4, w: 1 }, freighter: { n: 3, from: [2, 8, 3], high: 34, w: 1.9 }, icebreaker: { n: 3, from: [10, 5, 3], high: 8, w: 1.7 }, fireboat: { n: 2, from: [5, 5, 2.3], high: 26, w: 2.4, water: true }, torpedoboat: { n: 1, from: [8, 2], high: 0, w: 1.6 } }
export function play(p, motion, o = {}) { if (!DO[motion]) return Promise.resolve(); return p.queue = p.queue.then(() => new Promise((done) => { p.act = { ...DO[motion](p, o), t0: null, done } })) }
function step(p) { const a = p.act; if (!a) return put(p); a.t0 ??= clock; const t = clock - a.t0; if (t < a.len && !a.over) return a.f(t); p.act = null; Object.assign(p.at0, a.end); put(p); a.done() }

// ---------------------------------------------------------------- what is left of them
/** Plates that fly out, slide, and lie on the ice for a while; and the ice there is broken. way: the side they mostly fly to. */
const strew = (p, n, far, way = null) => left.push({ t0: clock, x: p.position.x, z: p.position.z, n, far, way, seed: p.seed, tone: p.it.light.lamp, big: size * (p.it.long ?? 30) / 30 })
const M4 = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), LAST = 7
function strewn(e) {
  const t = clock - e.t0; if (t > LAST) return false; const fade = 1 - smooth(LAST - 2, LAST, t)
  for (let i = 0; i < e.n && bits.count < 400; i++) {
    const r = (k) => rnd(i * 1.7 + e.seed, k), a = e.way === null ? r(1) * 6.283 : e.way + (r(1) - 0.5) * 4.4, d = e.far * (0.15 + 0.85 * r(2)) * quick(t / (0.7 + 0.8 * r(3))), up = Math.max(0, 40 * r(4) * bump(t / (0.4 + 0.5 * r(5)))), spin = 9 * (r(6) - 0.5) * quick(t / 1.3), k = (2.2 + 5.5 * r(7) ** 2) * e.big * fade
    bits.setMatrixAt(bits.count, M4.compose(V(e.x + Math.cos(a) * d, 1.5 + up, e.z + Math.sin(a) * d), Q.setFromEuler(E.set(up > 0 ? spin : 0.15 * (r(8) - 0.5), a + spin, up > 0 ? spin * 0.6 : 0)), V(k, k, k * (0.5 + 0.5 * r(9))))); bits.setColorAt(bits.count++, tint.get('plate') ?? tint.set('plate', new T.Color('#8fa3bd')).get('plate'))
  }
  mark(e.x, e.z, 34 * e.big, 30 * e.big, e.seed, FLOE, 0, e.seed, e.tone, 0.9 * fade); return true
}

// ---------------------------------------------------------------- one picture
const pricks = [], prick = (w, l, k = 1) => pricks.push({ w, l, k, t0: clock })
export function frame(camera, seconds, she = null) {
  const dt = clamp(seconds - clock, 0, 0.1); clock = seconds; her = she; sunAt(V().copy(sun.position).sub(sun.target.position).normalize()); light.begin(); sea.k = 0; bits.count = 0
  for (const p of all) { step(p); if (p.parent) lie(p, dt) }
  shots = shots.filter(fly); left = left.filter(strewn); for (let i = pricks.length; i--;) if (!pricked(pricks[i])) pricks.splice(i, 1)
  light.end(seconds); sea.end(seconds); bits.instanceMatrix.needsUpdate = bits.instanceColor.needsUpdate = true; bits.visible = bits.count > 0
}
const mark = (x, z, l, w, a, kind, more, seed, c, k) => { if (k > 0.004) sea.put([x, z, l, w], [a, kind, more, seed], [...rgb(c), k]) }
/** its lamps and its drives, and what it does to the ice */
function lie(p, dt) {
  const { it } = p, l = it.light; p.run += (p.going - p.run) * (1 - Math.exp(-dt * (p.going > p.run ? 14 : 3))); p.hull.dress({ uDark: p.dark, uGone: p.gone }); if (p.slug) p.slug.dress({ uDark: p.dark }); if (!p.visible) return
  const a = -p.rotation.y, c = Math.cos(a), n = Math.sin(a), { x, z } = p.position, on = 1 - p.dark, k = size, back = (d) => [x + c * d * k, z + n * d * k]
  if (it.dead) return mark(x, z, it.long * 0.80 * k, it.wide * 1.7 * k, a, FLOE, 0, p.seed, '#8fa9cc', 0.62)
  mark(x, z, (it.long * 0.8 + 17) * k, (it.wide * 0.5 + 19) * k, a, POOL, 0, 0, l.ice, on)
  if (it.breaks) { const L = it.wake[0] * (0.75 + 0.5 * p.run), [u, w] = back(-it.long * 0.32 - L / 2); mark(u, w, L / 2 * k, it.wake[1] * k, a, LEAD, 0, p.seed, l.lamp, 0.95); const [e, f] = back(it.long * 0.30); mark(e, f, 13 * k, 15 * k, a, PLOUGH, 0.5 + p.run, p.seed, l.lamp, 0.85 + 0.3 * p.run) }
  else if (it.wake) { const L = it.wake[0] * (0.75 + 0.65 * p.run), [u, w] = back(-it.long * 0.36 - L / 2); mark(u, w, L / 2 * k, it.wake[1] * k, a, WAKE, 0.6 + 1.4 * p.run, p.seed, l.lamp, 1.15 + 0.35 * p.run) }
  for (const [i, [X, Z, r]] of it.jets.entries()) { const m = at(p, X, 0.4, Z), fl = 0.9 + 0.1 * Math.sin(clock * 41 + i * 2 + p.seed), L = r * (4.5 + 9 * p.run) * fl; light.streak(at(p, X - L, 0.4, Z), m, r * 1.15 * k, l.drive, on, 0.1); light.glow(m, r * (3.2 + 1.6 * p.run) * k, l.drive, 0.95 * on, { core: 0.6 }) }
  for (const [X, Y, Z, r, blink] of it.lamps) light.glow(at(p, X, Y, Z), r * 1.9 * k, l.lamp, on * (blink ? 0.35 + 0.65 * Math.max(0, Math.sin(clock * blink + p.seed)) : 1), { halo: 0.55 })
  if (it.water) for (const s of [-1, 1]) jet(p, s, on)
  if (p.kind === 'tug' && her && !p.act) line(p)
}
/** the two arcs of water of a fire boat */
function jet(p, s, on) { let old; const sway = 0.12 * Math.sin(clock * 0.8 + s + p.seed); for (let i = 0; i <= 9; i++) { const q = i / 9, w = at(p, 5 + 15 * q, 4.4 + 26 * q * (1 - q), s * (2.3 + 13 * q ** 1.5 * (1 + sway))); if (old) light.streak(w, old, lerp(0.8, 2.5, q) * size, '#d8f6ff', on * (0.75 - 0.5 * q), 1.25); old = w } light.glow(old, 7 * size, '#bfefff', 0.5 * on * (0.8 + 0.2 * Math.sin(clock * 9 + s)), { core: 0 }) }
/** her tug has a line on her, bow and stern */
function line(p) { const [x, z] = local(her, p.position.x, p.position.z), s = Math.sign(z) || 1; if (Math.abs(z) < 62 || Math.abs(x) > 170) return; for (const d of [-26, 26]) { const a = at(p, Math.sign(d) * 4, 3, 0), b = her.localToWorld(V(clamp(x + d, -160, 120), 14, s * 57)), m = a.clone().lerp(b, 0.5).add(V(0, -5, 0)); light.streak(a, m, 0.7, WARM.lamp, 0.55); light.streak(m, b, 0.7, WARM.lamp, 0.55) } }

/** a shot on its way: a spark and the thread behind it, small against her */
function fly(e) {
  const t = clock - e.t0, { k } = e; if (t < 0) return true; const way = (q) => e.a.clone().lerp(e.b, q).add(V(0, k.high * 4 * q * (1 - q), 0)), q = t / FLY
  if (t < 0.14) light.glow(e.a, 9 * size * (1 - t / 0.14), e.light.lamp, 1)
  if (q < 1) { const n = k.water ? 9 : 5, long = k.water ? 0.6 : 0.34; for (let i = 0; i < n; i++) { const u = q - i / n * long, v = q - (i + 1) / n * long; if (u <= 0) break; light.streak(way(Math.max(0, v)), way(u), k.w * size * (k.water ? 1 + i * 0.16 : 1), k.water ? '#d8f6ff' : e.light.drive, (1 - i / n) ** 1.2, 0.7) } light.glow(way(q), k.w * 3.4 * size, e.light.lamp, 1) }
  else if (!e.done) { e.done = true; prick(e.b, e.light, 0.7) }
  return q < 1
}
/** where it lands on her: a point, a few sparks, and that is all */
function pricked({ w, l, k, t0 }) { const t = clock - t0, u = t / 0.5; if (u > 1) return false; light.glow(w, 13 * k * (1 - 0.5 * u), '#ffffff', (1 - u) ** 2 * 1.4); light.glow(w, 26 * k, l.drive, 0.8 * (1 - u) ** 2, { core: 0 }); for (let i = 0; i < 6; i++) { const a = rnd(i, t0) * 6.28, r = 16 * k * quick(u) * (0.5 + 0.5 * rnd(i, 3)), d = V(Math.cos(a), 0.8, Math.sin(a)); light.streak(w.clone().addScaledVector(d, r * 0.7), w.clone().addScaledVector(d, r), 0.9, l.lamp, (1 - u) * 0.9, 0.3) } return true }
