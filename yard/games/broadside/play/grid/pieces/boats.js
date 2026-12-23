// boats.js: whoever sails against her, and her own tug: how they lie, go, shoot, and end. What they look like is hulls.js.
// It answers as ../her does (begin, make, pose, play, drop, frame). A shot and what is left of a ship live by themselves: the ship may turn away, or be gone, while they are still on their way.
import * as T from 'three'
import { Light } from './light.js'
import { sound } from './sound.js'
import { Plumes, STANDS } from './plume.js'
import { BLOT, BOATS, body, chips, clamp, COLD, CRACK, FLOE, ice, LANE, LEAD, lerp, PLOUGH, POOL, rnd, SHADE, SIZE, SLUSH, smooth, sunAt, WAKE, WARM } from './hulls.js'
import { calm } from '../her/weight.js'
import * as blows from './blows.js'
import * as boom from './boom.js'
import * as plates from './plates.js'
import * as ridges from './ridges.js'
import * as hurt from './hurt.js'
import { hullOf, NAMES } from './models.js'

/** what the rules of the toys call them -> which ship that is */
export const OF = { toll: 'toll', tollBoat: 'toll', pilot: 'chaser', chaser: 'chaser', breaker: 'freighter', freighter: 'freighter', laden: 'freighter', icebreaker: 'icebreaker', fireboat: 'fireboat', torpedoer: 'torpedoboat', torpedoBoat: 'torpedoboat', minelayer: 'minelayer', powder: 'powderboat', inspect: 'inspector', water: 'waterboat', mine: 'mine', torpedo: 'torpedo', barge: 'tug', tug: 'tug', tugs: 'tug', ferry: 'ferry', depot: 'depot', bombers: 'bombers', hulk: 'hulk' }
for (const k of [...Object.keys(NAMES.you), ...Object.keys(NAMES.them)]) OF[k] = k // whoever has a name of its own is called by it: models.js
export const has = (kind) => kind in BOATS || !!hullOf(kind)
/** the seconds a shot is on its way to her, and how long the next one waits when another shoots after it */
export const FLY = 0.55, NEXT = 0.34

const S = 50, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), quick = (q) => { q = clamp(q); return 1 - (1 - q) ** 3 }, bump = (t) => (t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI)), tint = new Map(), rgb = (c) => { if (!tint.has(c)) tint.set(c, new T.Color(c)); const q = tint.get(c); return [q.r, q.g, q.b] }
let all = new Set(); let light, sea, bits, plumes, space, size = 1, shine = 1, clock = 0, shots = [], left = [], halves = [], broken = [], her = null, look = V()

/** On a phone a cell is less than half as wide, so there they are drawn larger than they are, and in more light */
export function begin(s, { phone = false } = {}) { space = s; size = SIZE * (phone ? 1.4 : 1); shine = phone ? 1.6 : 1; light = new Light({ glows: 500, streaks: 700, marks: 1, bits: 1 }); sea = ice(); bits = chips(400); plumes = new Plumes({ steps: phone ? 10 : 22 }); space.scene.add(sea, bits, light, plumes); blows.begin(space, { phone, calm }); boom.begin(space, { phone, calm }); ridges.begin(space, { calm }); hurt.begin(space, { phone, calm }) }
export function make(kind, { side = 'them', square = S, seed = all.size } = {}) {
  const p = new T.Group(), own = hullOf(kind, side) ?? kind, it = BOATS[own]; p.sway = new T.Group(); p.add(p.sway); p.hull = body(own); p.sway.add(p.hull)
  if (kind === 'torpedoboat') { p.slug = body('slug'); p.slug.position.y = 0.7; p.sway.add(p.slug) }
  if (kind === 'powderboat') { p.slug = p.mortar = body('thrower'); p.slug.position.set(2.6, 1.6, 0); p.sway.add(p.slug) }
  if (it.turns) { p.slug = p.turret = body(it.turns.of); p.slug.position.set(...it.turns.at); p.sway.add(p.slug) }
  Object.assign(p, { kind, own, it, side, load: 1, boat: true, square, k: it.big ? 1 : Math.min(size * (square > S * 2 ? 1.2 : 1) /* what fills four cells is a little larger */, 50 / it.long) /* and nobody is longer than a cell */, seed: rnd(seed + 1, kind.length) * 50, queue: Promise.resolve(), run: 0, going: 0, warm: 0, dark: it.dead ? 1 : 0, bare: true }); p.rotation.order = 'YXZ'; p.sway.rotation.order = 'YXZ'; p.scale.setScalar(p.k)
  p.at0 = { x: 0, y: 0, z: 0, turn: 0, hurt: 0, lean: 0, sunk: false }; all.add(p); if (it.dead) p.hull.dress({ uSnow: 1, uDark: 1 }); return put(p)
}
export function pose(p, o = {}) { if (o.sunk === false) p.over = p.burst = p.under = p.force = false; Object.assign(p.at0, o); return put(p) }
/** What is to be seen of it besides its place: { load: 0 when it carries nothing } */
export const mood = (p, o) => Object.assign(p, o)
export function drop(p) { all.delete(p); p.act = null; p.removeFromParent(); p.traverse((m) => m.isMesh && m.material.dispose()) }
function put(p, o = {}) {
  const a = p.at0, t = clock + p.seed, free = p.it.still ? 0 : 1; p.position.set(o.x ?? a.x, (a.y ?? 0) + (o.y ?? 0), o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); p.visible = !a.sunk && !o.hide
  p.sway.rotation.set((o.roll ?? 0) + free * 0.05 * Math.sin(t * 1.3), 0, (o.pitch ?? 0) + free * 0.02 * Math.sin(t * 0.9)); if (p.it.dead) { p.sway.rotation.set(0.62 * Math.sign(rnd(p.seed) - 0.5), 0, 0.1 * (rnd(p.seed, 2) - 0.5)); p.rotation.y += rnd(p.seed, 4) * 5 }
  p.going = o.run ?? 0; p.dark = o.dark ?? (p.it.dead ? 1 : 0); p.warm = o.warm ?? 0; p.gone = o.gone ?? 0; p.scale.setScalar(p.k * (o.grow ?? 1)); return p
}
const at = (p, x, y, z) => { p.updateMatrixWorld(true); return p.sway.localToWorld(V(x, y, z)) }
/** how wide she is there, from her middle: a round stern, a straight side, a bow that runs out */
const flank = (x) => (x > 174 || x < -178 ? -1 : 58 * Math.sqrt(clamp((x + 178) / 20)) * Math.max(0, 1 - clamp((x - 69) / 105) ** 2.1) ** 0.9)
const local = (p, x, z) => { const c = Math.cos(p.rotation.y), n = Math.sin(p.rotation.y), a = x - p.position.x, b = z - p.position.z; return [a * c - b * n, a * n + b * c] }

// ---------------------------------------------------------------- the motions: each gives { len, f(t), end }
const DO = {
  move(p, { to = [p.at0.x, p.at0.z] } = {}) {
    const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, d = Math.hypot(dx, dz), h = d > 1 ? wrap(Math.atan2(dz, dx) - a.turn) : 0, T1 = 0.4 + 0.22 * d / S; sound('dart', p)
    return { len: T1, end: { x: to[0], z: to[1], turn: wrap(a.turn + h) }, f: (t) => { const q = t / T1, e = quick(q); put(p, { x: a.x + dx * e, z: a.z + dz * e, turn: a.turn + h * smooth(0, 0.35, q), run: 1 - smooth(0.5, 1, q), roll: -h * 0.5 * bump(q / 0.5), pitch: 0.10 * bump(q / 0.35) }) } }
  },
  turn(p, { turn = p.at0.turn } = {}) { const a = p.at0.turn, d = wrap(turn - a), T1 = 0.35 + 0.2 * Math.abs(d); sound('tick', p); return { len: T1, end: { turn: wrap(turn) }, f: (t) => { const q = t / T1; put(p, { turn: a + d * quick(q), roll: 0.4 * Math.sign(d) * bump(q), run: 0.5 * bump(q) }) } } },
  /** at: where it ends; on: every place it lands on; deep: on the ice and not on her deck */
  fire(p, { at: end, on = [end], deep = false, last = on } = {}) {
    if (p.mortar) return lob(p, on, deep); if (p.kind === 'inspector') return across(p, end)
    if (p.kind === 'waterboat') { const l = her ? last.filter(([x, z]) => Math.abs(local(her, x, z)[1]) < 76) : last; if (l.length) { on = l; deep = false } } // the two guns that it shuts
    const a = { ...p.at0 }, k = GUN[p.kind] ?? GUN.toll, dx = end[0] - a.x, dz = end[1] - a.z, d = Math.hypot(dx, dz) || 1, near = p.kind === 'freighter' && d < S * 2.4; sound(near ? 'tap' : 'snap', p, near ? FLY : 0)
    if (near) { const go = d - p.it.long * p.k * 0.5 - 12; return { len: 1.3, end: {}, f: (t) => { const q = t < FLY ? (t / FLY) ** 2 : 1 - 0.55 * quick((t - FLY) / 0.75); put(p, { x: a.x + dx / d * go * q, z: a.z + dz / d * go * q, turn: Math.atan2(dz, dx), run: t < FLY ? 1 : 0, roll: t > FLY ? 0.25 * Math.exp((FLY - t) * 5) * Math.sin(t * 30) : 0 }) } } }
    on.forEach((q, i) => { for (let j = 0; j < k.n; j++) shots.push({ t0: clock + (i * 0.05 + j * 0.06) * (on.length > 3 ? 0.6 : 1), a: at(p, k.from[0], k.from[1], (k.from[2] ?? 0) * (j % 2 ? -1 : 1)), b: V(q[0] + (rnd(i, j) - 0.5) * 9, deep ? 1 : 18, q[1] + (rnd(i, j + 5) - 0.5) * 9), k, light: p.it.light, last: j === k.n - 1 }) })
    return { len: 0.7, end: {}, f: (t) => put(p, { x: a.x - dx / d * 3 * bump(t / 0.5), z: a.z - dz / d * 3 * bump(t / 0.5), roll: 0.12 * bump(t / 0.6), flash: 1 - t }) }
  },
  /** it runs into her side, and that is what it is for */
  strike(p, { at: end } = {}) { const a = { ...p.at0 }, T1 = 0.4; sound('torpedo', p); return { len: 1.3, end: { sunk: true }, f: (t) => { const q = clamp(t / T1); put(p, { x: lerp(a.x, end[0], q * q), z: lerp(a.z, end[1], q * q), turn: Math.hypot(end[0] - a.x, end[1] - a.z) > 4 ? Math.atan2(end[1] - a.z, end[0] - a.x) : a.turn, run: 1, hide: q >= 1 }); if (q >= 1 && !p.burst) { p.burst = true; prick(V(end[0], 14, end[1]), p.it.light, 1.5) } } } },
  /** her shot fell on it and was too small */
  hit(p, { from = [p.at0.x + S, p.at0.z] } = {}) { const a = p.at0, d = Math.atan2(a.z - from[1], a.x - from[0]); sound('crack', p); return { len: 0.9, end: {}, f: (t) => { const k = Math.exp(-t * 5); put(p, { x: a.x + Math.cos(d) * 6 * k * smooth(0, 0.05, t), z: a.z + Math.sin(d) * 6 * k * smooth(0, 0.05, t), roll: 0.5 * k * Math.sin(t * 16), warm: 1.2 * Math.exp(-t * 7), dark: t < 0.4 && Math.sin(t * 55) > 0 ? 1 : 0 }) } } },
  /** in and under way: a newcomer, or a torpedo out of its boat */
  launch(p, { from, to } = {}) { if (p.it.still) return { len: 0.4, end: {}, f: (t) => put(p, { grow: Math.min(1, 0.2 + 2.6 * t) }) }; const T1 = 0.6, h = Math.atan2(to[1] - from[1], to[0] - from[0]); sound(TORPEDO.test(p.own) ? 'torpedo' : 'dart', p); return { len: T1, end: { x: to[0], z: to[1] }, f: (t) => { const e = quick(t / T1); put(p, { x: lerp(from[0], to[0], e), z: lerp(from[1], to[1], e), turn: lerp(h, h + wrap(p.at0.turn - h), smooth(0.3, 1, e)), run: 1 - e }) } } },
  /** Her side takes it: it is there, then her light is on it, then it is not there. from: where the light comes from; warm: it is hers; much: 0 one gun of hers, 1 a whole side */
  taken(p, { from = [p.at0.x, p.at0.z + S], warm = true, much = 0 } = {}) {
    const a = { ...p.at0 }, dx = a.x - from[0], dz = a.z - from[1], d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, c = Math.cos(a.turn), n = Math.sin(a.turn), tone = warm ? [1.0, 0.70, 0.34] : [0.55, 0.80, 1.0]; sound('break', p, 0.25)
    p.hull.dress({ uFrom: [ux * c + uz * n, uz * c - ux * n], uTo: V(-ux, 0.8, -uz).normalize().toArray() })
    return { len: 0.78, end: { sunk: true }, f: (t) => { const lit = smooth(0, 0.07, t) * (1 - smooth(0.5, 0.78, t)), e = quick(t / 0.7); put(p, { x: a.x + ux * 7 * e, z: a.z + uz * 7 * e, roll: 0.10 * lit, dark: t > 0.05 ? 1 : 0, gone: smooth(0.26, 0.70, t) }); p.lit = { k: lit, tone, a: Math.atan2(uz, ux) }; if (t > 0.30 && !p.over) { p.over = true; remain(p, a.x + ux * 4, a.z + uz * 4, ux, uz, warm, much) } } }
  },
  /** She goes over it. It sees her and tries; she does not. Nothing flashes, nothing of hers moves, and it is over before she has gone her own length */
  under(p) {
    const a = { ...p.at0 }, still = p.it.still; let h = null
    return { len: 5, end: { sunk: true }, f: (t) => {
      const [, w] = her ? local(her, a.x, a.z) : [0, 1], s = Math.sign(w) || (p.seed > 25 ? 1 : -1); h ??= her ? clamp(wrap(-her.rotation.y + s * Math.PI / 2 - a.turn), -1.1, 1.1) : 0
      const e = still ? 0 : smooth(0, 1.1, t), turn = a.turn + h * e, o = { x: a.x + Math.cos(turn) * 8 * e * e, z: a.z + Math.sin(turn) * 8 * e * e, turn, run: still ? 0 : 1, roll: -h * 0.35 * bump(t / 0.8) }; put(p, o); if (!her) return
      const [u, v] = local(her, o.x, o.z), lies = turn + her.rotation.y, c = Math.abs(Math.cos(lies)), n = Math.abs(Math.sin(lies)), b = flank(u - (p.it.long * c + p.it.wide * n) * p.k * 0.4), r = (p.it.long * n + p.it.wide * c) * p.k * 0.42, near = b >= 0 && Math.abs(v) < b + r; if (!near && !p.force) return
      p.act.over = true; if (p.it.still || p.it.swarm || TORPEDO.test(p.own)) return prick(at(p, 0, 4, 0), p.it.light, 1.3); sound('tap', p)
      const two = u > 60 && Math.abs(v) < 40 // her stem cuts it, and a piece goes down each side of her; her flank only rolls it over
      broken.push({ x: o.x, z: o.z, t0: clock, size: ((p.it.dead ? 90 : 125) + p.it.long * p.k * 1.6) * (shine > 1 ? 0.5 : 1), seed: p.seed, boats: p.it.dead ? [] : (two ? [1, -1] : [Math.sign(v) || 1]).flatMap((q) => [0, 1].map((i) => ({ s: q, u: u - 14 - 22 * i, out: 26 + 9 * rnd(i, p.seed), late: 0.5 + 0.35 * i }))) })
      for (const q of two ? [1, -1] : [Math.sign(v) || 1]) halve(p, o, q, two)
    } }
  },
  /** it has met what it was sent to, on the way */
  spent(p) { return { len: 0.05, end: { sunk: true }, f: () => { if (p.burst) return; p.burst = true; prick(at(p, 2, 14, 0), p.it.light, 1.4) } } },
}
const TORPEDO = /torpedo(Ours)?$/i // what runs and is spent
/** how each of them shoots: how many, from where, how high it goes, how thick, `water` for a jet */
const GUN = { toll: { n: 1, from: [7, 3], high: 14, w: 2.2 }, chaser: { n: 2, from: [6, 1.8, 0.7], high: 4, w: 1.4 }, freighter: { n: 3, from: [2, 8, 3], high: 34, w: 1.9 }, icebreaker: { n: 3, from: [10, 5, 3], high: 8, w: 1.7 }, fireboat: { n: 2, from: [1.2, 1.8, 1.1], high: 26, w: 2.4, water: true }, torpedoboat: { n: 1, from: [8, 2], high: 0, w: 2 }, waterboat: { n: 6, from: [13.6, 4.2, 0], high: 40, w: 3.2, water: true, soft: 0.42 }, ferry: { n: 4, from: [14, 4, 5], high: 22, w: 2 },
  gunboat: { n: 2, from: [1.6, 2.4, 0.7], high: 10, w: 2.4 }, monitor: { n: 1, from: [14.6, 2.7, 0], high: 26, w: 4.4 }, breaker: { n: 2, from: [14, 3, 2], high: 4, w: 2.4 }, flight: { n: 5, from: [3, 4, 4], high: 0, w: 1.1 }, carrier: { n: 2, from: [0, 4, 3], high: 10, w: 1.6 },
  fighters: { n: 5, from: [4, 5, 5], high: 0, w: 1.1 }, leadFlight: { n: 5, from: [4, 5, 5], high: 0, w: 1.3 }, guardFlight: { n: 6, from: [0, 5, 8], high: 0, w: 1.1 }, drones: { n: 4, from: [6, 4, 3], high: 0, w: 1 }, bombers: { n: 3, from: [4, 4, 6], high: 8, w: 3.4 }, corvette: { n: 2, from: [4, 2.8, 2.2], high: 5, w: 1.8 }, frigate: { n: 4, from: [13, 3.5, 0.95], high: 9, w: 2.4 }, destroyer: { n: 2, from: [6, 3, 1.3], high: 5, w: 1.8 } }
export function play(p, motion, o = {}) { if (!DO[motion]) return Promise.resolve(); return p.queue = p.queue.then(() => new Promise((done) => { p.act = { ...DO[motion](p, o), t0: null, done } })) }
function step(p) { const a = p.act; if (!a) return put(p); a.t0 ??= clock; const t = clock - a.t0; if (t < a.len && !a.over) return a.f(t); p.act = null; Object.assign(p.at0, a.end); put(p); a.done() }

// ---------------------------------------------------------------- what is left
/** plates that drift off from her, and the lamps of two lifeboats: they are picked up when it is over */
function remain(p, x, z, ux, uz, warm, much = 0) {
  const big = p.it.long, n = Math.round(4 + big / 2.4), people = !p.it.still && !p.it.swarm && !TORPEDO.test(p.own)
  left.push({ x, z, t0: clock, warm, much, high: people && !calm ? (34 + big * 1.35) * p.k * (0.55 + 0.75 * much) * (shine > 1 ? 0.7 : 1) : 0, floe: big * 0.62 * p.k, seed: p.seed, plates: Array.from({ length: n }, (_, i) => { const a = Math.atan2(uz, ux) + (rnd(i, p.seed) - 0.5) * 3.4, v = 8 + 26 * rnd(i, p.seed + 3) ** 1.6; return { x: (rnd(i, 1) - 0.5) * big * 0.5, z: (rnd(i, 2) - 0.5) * big * 0.5, vx: Math.cos(a) * v, vz: Math.sin(a) * v, s: (2 + 3.2 * rnd(i, 5) ** 2) * p.k, r: rnd(i, 6) * 6 } }), boats: people ? [0, 1].map((i) => ({ vx: ux * (12 + 7 * i) - uz * (i ? 9 : -9), vz: uz * (12 + 7 * i) + ux * (i ? 9 : -9) })) : [] })
}
const KEEP = 11, chip = new T.Object3D(), ink = new T.Color(), plate = (x, y, z, r, s, tilt, c) => { if (bits.count >= 400) return; chip.position.set(x, y, z); chip.rotation.set(tilt, r, tilt * 0.7); chip.scale.setScalar(s); chip.updateMatrix(); bits.setMatrixAt(bits.count, chip.matrix); bits.setColorAt(bits.count++, c) }
function drift(e) {
  const t = clock - e.t0; if (t > KEEP) return false; if (!e.hole) for (const p of all) if (!p.act && p.visible && !p.over && Math.hypot(p.position.x - e.x, p.position.z - e.z) < 24) return false // taken back: it stands there again
  const go = calm ? 4 : t, f = (1 - Math.exp(-go * 1.6)) / 1.6 + go * 0.2, k = (1 - smooth(KEEP - 3, KEEP, t)) * (calm ? smooth(0, 0.6, t) : 1), heat = e.warm ? Math.exp(-t * 2.2) : Math.exp(-t * 6); const down = e.low ? -e.low / (look.y - e.low) : 0 /* beside her the ice lies lower than the marks do: it is drawn where the eye sees it */; mark(lerp(e.x, look.x, down), lerp(e.z, look.z, down), e.floe * (0.7 + 0.5 * quick(t)), e.floe * (0.6 + 0.45 * quick(t)), e.seed, FLOE, 0, e.seed, '#a9c4e6', (e.hole ? 1.05 : 0.7) * k * smooth(0, 0.3, t))
  if (e.high && t < STANDS(e.much)) plumes.stand([e.x, e.low ?? 0, e.z], e.high, t + 0.06, e.much, e.seed, e.warm)
  if (e.high && e.much > 0.5) mark(e.x, e.z, e.high * 0.85, e.high * 0.85, e.seed, CRACK, t / KEEP, e.seed, '#a9c4e6', 0.9)
  const up = 0.8 + 1.0 * e.much, lift = 7 + 30 * e.much; for (const q of e.plates) plate(e.x + q.x + q.vx * f, 0.6 + (e.low ?? 0) + lift * Math.sin(Math.min(1, go / up) * Math.PI) * (q.s / 4), e.z + q.z + q.vz * f, q.r + go * 0.35, q.s * k, 0.25 * Math.sin(go + q.r) + 5 * Math.exp(-go * 2.5), ink.setRGB(0.42 + 3.2 * heat, 0.50 + 1.9 * heat, 0.62 + 0.7 * heat))
  for (const [i, q] of e.boats.entries()) { const w = V(e.x + q.vx * (f + 0.25), 2, e.z + q.vz * (f + 0.25)), on = smooth(0.5, 0.9, t) * k * (0.85 + 0.15 * Math.sin(t * 3 + i * 2)); mark(w.x, w.z, 8 * size, 7 * size, 0, POOL, 0, 0, COLD.ice, 0.45 * on); light.glow(w, 2.4 * size, COLD.lamp, on) }
  return true
}
/** One part of a ship under her bow: it lies outside her skin wherever she is by now, rolls over and is under the ice. s: which side of her; cut: it is a half */
function halve(p, o, s, cut) {
  const g = body(p.own); g.dress({ uCut: cut ? s : 0, uDark: p.it.dead ? 1 : 0, uSnow: p.it.dead ? 1 : 0 }); g.rotation.order = 'YXZ'; g.scale.setScalar(p.k); space.scene.add(g); const c = Math.cos(o.turn), n = Math.sin(o.turn), m = cut ? s * p.it.long * p.k * 0.2 : 0
  const lamp = (p.it.lamps.find(([x]) => !cut || Math.sign(x) === s) ?? p.it.lamps[0])
  halves.push({ g, s, cut, k: p.k, it: p.it, seed: p.seed + s, x: o.x, z: o.z, turn: o.turn, mid: [c * m, n * m], t0: clock, lamp, chips: Array.from({ length: shine > 1 ? 5 : 16 }, (_, i) => ({ u: (rnd(i, s) - 0.5) * (22 + i * 3), v: rnd(i, s + 2) * (9 + i), s: 1.4 + 2 * rnd(i, 4) * (i < 5 ? 1 : 0.7), r: rnd(i, 7) * 6 })) })
}
const SINK = 1.5, HEAL = 9
/** She has noticed nothing; the sea has. Where it lay the ice breaks in a star and a long swell goes out, and the lamps of the lifeboats are left behind her: they are picked up when it is over */
function closing(e) {
  const t = clock - e.t0; if (t > HEAL) return false; for (const p of all) if (!p.act && p.visible && !p.over && !p.it.still && Math.hypot(p.position.x - e.x, p.position.z - e.z) < 3) return false // taken back: it stands there again
  mark(e.x, e.z, e.size, e.size, e.seed, CRACK, t / HEAL, e.seed, '#a9c4e6', 1)
  if (her) for (const b of e.boats) { b.at ??= (() => { const w = her.localToWorld(V(b.u, 0, b.s * (Math.max(0, flank(clamp(b.u, -177, 173))) + b.out))); return [w.x, w.z] })(); const a = -her.rotation.y + b.s * Math.PI / 2, far = 10 * (1 - Math.exp(-t * 0.5)), on = smooth(b.late, b.late + 0.5, t) * (1 - smooth(HEAL - 2, HEAL, t)) * (0.85 + 0.15 * Math.sin(t * 3 + b.u)); b.a ??= a; const w = V(b.at[0] + Math.cos(b.a) * far, 2, b.at[1] + Math.sin(b.a) * far); mark(w.x, w.z, 9 * size, 8 * size, 0, POOL, 0, 0, COLD.ice, 0.55 * on); light.glow(w, 2.4 * size, COLD.lamp, on) }
  return true
}
function roll(e) {
  const t = clock - e.t0; if (!her || t > 6) { e.g.removeFromParent(); return false }
  let [u, v] = local(her, e.x, e.z); const b = Math.max(0, flank(clamp(u, -177, 173))), far = local(her, look.x, look.z)[1] * e.s < 0 ? 36 * smooth(0, 0.6, t) : 0 /* behind her pipes nobody would see it */, out = Math.max(Math.abs(v), b + e.it.wide * e.k * 0.55 + 2 + far), q = clamp(t / SINK), w = her.localToWorld(V(u, 0, e.s * out)); v = e.s * out
  // where it has been pushed to it stays: she only ever pushes outwards
  e.x = w.x; e.z = w.z; const side = -her.rotation.y + e.s * Math.PI / 2, a = side - e.turn
  e.g.visible = q < 1; e.g.position.set(w.x + (e.cut ? -e.mid[0] * 0.3 : 0), -13 * q * q * e.k, w.z + (e.cut ? -e.mid[1] * 0.3 : 0)); e.g.rotation.set(Math.sin(a) * 1.5 * smooth(0, 0.8, t) * -1, -(e.turn + e.s * 0.5 * quick(t / 1.2)), Math.cos(a) * -0.5 * smooth(0, 0.8, t)); const on = e.it.dead ? 0 : t < 0.55 ? (Math.sin(t * 61) + Math.sin(t * 97) > -0.3 ? 1 : 0.1) : 0; e.g.dress({ uDark: 1 - on })
  mark(w.x, w.z, 17 * e.k, 13 * e.k, e.turn, FLOE, 0, e.seed, '#a9c4e6', 0.75 * smooth(0, 0.35, t) * (1 - smooth(4, 6, t))); if (e.lamp && on && q < 1) light.glow(e.g.localToWorld(V(...e.lamp.slice(0, 3))), e.lamp[3] * 1.9 * e.k, e.it.light.lamp, on * (1 - t))
  for (const c of e.chips) plate(w.x + c.u, 0.5, w.z + (c.v + 5 * quick(t / 2)) * Math.sin(side), c.r + t * 0.3, c.s * smooth(0.2, 0.6, t) * (1 - smooth(4.5, 6, t)), 0.2 * Math.sin(t * 1.3 + c.r), ink.setRGB(0.42, 0.50, 0.62))
  return true
}

// ---------------------------------------------------------------- one picture
let pricks = []; const prick = (w, l, k = 1) => pricks.push({ w, l, k, t0: clock })
export function frame(camera, seconds, she = null, feel = null, also = null) {
  const dt = clamp(seconds - clock, 0, 0.1); clock = seconds; her = she; look = camera.position; sunAt(plumes.material.uniforms.uSun.value.copy(space.sun.position).sub(space.sun.target.position).normalize()); light.begin(); sea.k = plumes.k = 0; bits.count = 0
  for (const p of all) { step(p); if (p.parent) { rock(p, feel?.(p.position.x, p.position.z)); lie(p, dt) } }
  shots = shots.filter(fly); charges = charges.filter((e) => (e.men ? crossing : thrown)(e)); left = left.filter(drift); halves = halves.filter(roll); broken = broken.filter(closing); for (let i = pricks.length; i--;) if (!pricked(pricks[i])) pricks.splice(i, 1)
  blows.frame(seconds, { light, mark, plumes, flank, she: her }); boom.frame(seconds, { light }); ridges.frame(seconds, { she: her }); hurt.frame(seconds, { light, mark, she: her }); also?.({ light, mark, plumes, plate }); light.end(seconds); sea.end(seconds); plumes.end(seconds); bits.instanceMatrix.needsUpdate = bits.instanceColor.needsUpdate = true; bits.visible = bits.count > 0
}
const mark = (x, z, l, w, a, kind, more, seed, c, k) => { if (k > 0.004) sea.put([x, z, l, w], [a, kind, more, seed], [...rgb(c), k]) }
/** whether her pipes can stand before it: it lies on the far side of her, and near */
const hidden = ({ x, z }) => { const [u, v] = local(her, x, z), far = Math.sign(local(her, look.x, look.z)[1]); return Math.abs(u) < 230 && v * far < 0 && Math.abs(v) < 230 }
/** What she has set going comes under it: it heels away from it and comes back, and the light of a side of hers is on it. */
function rock(p, q) { p.glare = q?.lit ?? 0; if (!q) return; const c = Math.cos(p.rotation.y), n = Math.sin(p.rotation.y), along = q.dx * c - q.dz * n, over = q.dx * n + q.dz * c, k = p.it.dead ? 0.5 : p.it.still ? 1.5 : 1; p.sway.rotation.x += over * k; p.sway.rotation.z -= along * 0.45 * k; p.position.y += 5 * k * Math.hypot(q.dx, q.dz) }
/** its lamps and its drives, and what it does to the ice */
function lie(p, dt) {
  const { it } = p, l = it.light; p.run += (p.going - p.run) * (1 - Math.exp(-dt * (p.going > p.run ? 14 : 3))); if (p.hull.fly) p.hull.fly(clock + p.seed, p.run, p.load); const L0 = p.act ? p.lit : null, warm = L0 ? L0.tone.map((q) => q * L0.k * 2.4) : p.warm || p.glare ? [1, 0.7, 0.34].map((q) => q * (p.warm + 1.5 * p.glare)) : [0, 0, 0]; for (const g of p.slug ? [p.hull, p.slug] : [p.hull]) g.dress({ uDark: p.dark, uGone: p.gone, uWarm: warm }); if (!p.visible) return
  if (p.hull.through) p.hull.through.visible = !!her && !p.under && hidden(p.position)
  const a = -p.rotation.y, c = Math.cos(a), n = Math.sin(a), { x, z } = p.position, on = 1 - p.dark, { k } = p, back = (d) => [x + c * d * k, z + n * d * k]
  if (L0) { mark(x, z, 46 * k, 36 * k, L0.a, POOL, 0, 0, L0.tone[0] > 0.9 ? WARM.ice : COLD.ice, 1.3 * L0.k); const r = 40 * k; mark(x + Math.cos(L0.a) * r, z + Math.sin(L0.a) * r, r, it.wide * 0.42 * k, L0.a + Math.PI, SHADE, 0, 0, l.ice, 0.9 * L0.k * (1 - p.gone)) }
  if (it.swarm) { for (const [X, Y, Z, h] of p.hull.where) { const w = at(p, X, Y, Z), g = w.y * 0.9; mark(w.x - g * 0.5, w.z + g * 0.35, 3.6 * k, 2.6 * k, a + h, BLOT, 0, 0, '#000000', 0.6 * (1 - p.gone)); light.glow(at(p, X - 2.6 * Math.cos(h), Y, Z - 2.6 * Math.sin(h)), (1.6 + 1.4 * p.run) * k, l.drive, (0.35 + 0.5 * p.run) * on * (1 - p.gone), { core: 0.3 }) } return } // they fly: a small shadow under each, a small flame behind it
  if (p.turret) { const to = her && !p.dark ? Math.atan2(her.position.z - z, her.position.x - x) : a + Math.PI / 2; p.aim ??= to; if (!p.act) p.aim += wrap(to - p.aim) * (1 - Math.exp(-dt * 1.6)); p.turret.rotation.y = a - p.aim }
  if (it.dead) return mark(x, z, it.long * 0.80 * k, it.wide * 1.7 * k, a, FLOE, 0, p.seed, '#8fa9cc', 0.62)
  if (l === WARM) mark(x, z, (it.long * 0.60 + 7 * shine) * k, (it.wide * 0.5 + 8.5 * shine) * k, a, POOL, 0, 0, l.ice, 0.55 * shine * on)
  if (p.mortar) { const to = her && !p.dark ? Math.atan2(her.position.z - z, her.position.x - x) : a; p.aim ??= to; if (!p.act) p.aim += wrap(to - p.aim) * (1 - Math.exp(-dt * 1.6)); p.mortar.rotation.y = a - p.aim } // it looks at her for as long as it is there
  if (it.holes) for (let i = 0; i < 6; i++) { const r = it.wide * (1.12 - 0.12 * i) * k, [u, w] = back(-it.long * 0.5 - 3.5 - i * (9.2 - 0.5 * i)), o = (rnd(i, p.seed) - 0.5) * 3 * k; mark(u - n * o, w + c * o, r, r, a, FLOE, 0, p.seed + i * 3, '#a9c4e6', 1 - 0.13 * i) } // it does not come along a crack: it has blown itself a road, hole by hole
  else if (it.breaks) { const L = it.wake[0] * (0.75 + 0.5 * p.run), [u, w] = back(-it.long * 0.32 - L / 2); mark(u, w, L / 2 * k, it.wake[1] * k, a, LEAD, 0, p.seed, l.lamp, 0.95); const [e, f] = back(it.long * 0.30); mark(e, f, 13 * k, 15 * k, a, PLOUGH, 0.5 + p.run, p.seed, l.lamp, 0.85 + 0.3 * p.run) }
  else if (it.wake) { const L = it.wake[0] * (0.75 + 0.65 * p.run), [u, w] = back(-it.long * 0.44 - L / 2); mark(u, w, L / 2 * k, it.wake[1] * 2.2 * k, a, LANE, 0, p.seed, l.lamp, 1); if (p.run > 0.02) mark(u, w, L / 2 * k, it.wake[1] * 3.6 * k, a, WAKE, 2, p.seed, l.ice, 0.42 * p.run) } // a crack; only while it moves the water stands up behind it
  mark(x, z, (it.long * 0.5 + 2.6) * k, (it.wide * 0.5 + 3.4) * k, a, SLUSH, 0, p.seed, l.ice, 0.95 * (1 - p.gone))
  for (const [i, [X, Z, r]] of it.jets.entries()) { light.glow(at(p, X, 0.2, Z), r * (2.4 + 2.2 * p.run) * k, l.drive, (0.12 + 0.78 * p.run) * on * (0.9 + 0.1 * Math.sin(clock * 9 + i * 2 + p.seed)), { core: 0.2 }) } // its screws turn the water over, and that is all one sees of them
  for (const [X, Y, Z, r, blink] of it.lamps) light.glow(at(p, X, Y, Z), r * 1.9 * k, l.lamp, on * (blink ? 0.35 + 0.65 * Math.max(0, Math.sin(clock * blink + p.seed)) : 1), { halo: 0.55 })
  if (it.chain) for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const u = it.long * 0.5 + (i + 0.2) * it.chain / 9, f = 1 - i / 9; light.streak(at(p, d * u, -0.5, 0), at(p, d * (u + it.chain / 15), -0.5, 0), 1.1 * k, l.drive, 0.75 * f * on, 1) }
  if (it.water) jet(p, on)
  if (p.kind === 'tug' && her && !p.act) line(p)
}
/** the water of a fire boat: three arcs side by side, all to the one side, and the spray where they come down (to both sides they were the arms of a squid) */
function jet(p, on) { const s = p.seed > 25 ? 1 : -1; for (let j = 0; j < 3; j++) { let old; const far = 9 + 0.8 * Math.sin(clock * 0.7 + j * 1.7 + p.seed), x = -1.4 + j * 2.6; for (let i = 0; i <= 6; i++) { const q = i / 6, w = at(p, x + 1.2 * q, 1.7 + 13 * q * (1 - q) - 1.4 * q, s * (1.1 + far * q)); if (old) light.streak(w, old, lerp(0.22, 1.5, q * q) * size, '#cfeefa', on * (0.5 - 0.36 * q), 1.2); old = w } }
  const w = at(p, 2.4, 0.4, s * 10); mark(w.x, w.z, 6.5 * p.k, 3.6 * p.k, -p.rotation.y, FLOE, 0, p.seed, '#a9d4e6', 0.35 * on); for (let i = 0; i < 3; i++) light.glow(at(p, -0.4 + i * 2.6, 0.8, s * (9.6 + 0.5 * Math.sin(clock * 1.1 + i * 2))), 4 * size, '#bfe4f0', 0.20 * on, { core: 0 }) }
/** Her tug leans on her at u along her, on the side v is on: in the water, its bow to her. Where her pipes would hide it, it lies further out on its lines. */
export function beside(p, she, { x: u, z: v }) {
  she.updateWorldMatrix(true, false); const s = Math.sign(v) || 1, far = look.lengthSq() > 0 && local(she, look.x, look.z)[1] * s < 0, w = she.localToWorld(V(u, 0, s * (Math.max(0, flank(u)) + (far ? 58 : 24))))
  return pose(p, { x: w.x, z: w.z, turn: s * Math.PI / 2 * -1 - she.rotation.y })
}
/** her tug has a line on her, bow and stern */
function line(p) {
  const [x, z] = local(her, p.position.x, p.position.z), s = Math.sign(z) || 1; if (Math.abs(x) > 170 || Math.abs(z) < flank(x) + 8) return
  for (const d of [-26, 26]) { const u = clamp(x + d, -160, 150), a = at(p, Math.sign(d) * 4, 3, 0), b = her.localToWorld(V(u, 14, s * flank(u))), m = a.clone().lerp(b, 0.5).add(V(0, -5, 0)); light.streak(a, m, 0.7, WARM.lamp, 0.55); light.streak(m, b, 0.7, WARM.lamp, 0.55) }
}

/** The Powder Boat throws one charge, high over whoever lies between, and it goes off between the two guns it is meant for: a drum that turns over on its way, with its shadow running under it on the ice. What it does to the ice it does beside her, for her side is no ice */
let charges = []
function lob(p, on, deep) {
  const b = V(on.reduce((n, q) => n + q[0], 0) / on.length, deep ? 1 : 24, on.reduce((n, q) => n + q[1], 0) / on.length), a0 = { ...p.at0 }, way = Math.atan2(b.z - a0.z, b.x - a0.x), a = at(p, 2.6, 4.4, 0), g = body('charge'); sound('lob', p); p.aim = way; g.scale.setScalar(p.k * 2.2); space.scene.add(g)
  charges.push({ g, a, b, on, deep, t0: clock, way, light: p.it.light, k: p.k, seed: p.seed, high: 46 + 0.16 * Math.hypot(b.x - a.x, b.z - a.z) })
  const kick = way - a0.turn; return { len: 1.1, end: {}, f: (t) => { const k = Math.exp(-t * 4) * smooth(0, 0.05, t), sw = Math.cos(t * 9); put(p, { x: a0.x - Math.cos(way) * 4 * bump(t / 0.7), z: a0.z - Math.sin(way) * 4 * bump(t / 0.7), pitch: 0.16 * k * sw * Math.cos(kick), roll: -0.30 * k * sw * Math.sin(kick), y: -2.2 * k }) } } // it is pressed down into its own hole
}
function thrown(e) {
  const t = clock - e.t0, q = t / FLY, way = (q) => e.a.clone().lerp(e.b, q).add(V(0, e.high * 4 * q * (1 - q), 0))
  if (t < 0.5) { light.glow(e.a, 15 * e.k * (1 - t / 0.5), e.light.lamp, (1 - t / 0.5) ** 2); mark(e.a.x, e.a.z, 26 * e.k * quick(t / 0.4), 26 * e.k * quick(t / 0.4), 0, POOL, 0, 0, COLD.ice, 0.6 * (1 - t / 0.5)) }
  if (q < 1) { const w = way(q); e.g.position.copy(w); e.g.rotation.set(0, -e.way, -t * 13); mark(w.x, w.z, 8 * e.k, 6 * e.k, e.way, BLOT, 0, 0, '#000000', 0.9); for (let i = 0; i < 7; i++) { const u = q - i * 0.05, v = u - 0.05; if (v <= 0) break; light.streak(way(v), way(u), (2.2 + i * 0.7) * size, '#dfeaf4', 0.5 * (1 - i / 7), 1.4) } if (Math.sin(t * 60) > -0.2) light.glow(w, 10 * size, e.light.lamp, 1); return true }
  e.g.removeFromParent(); let [x, z] = [e.b.x, e.b.z]; if (!e.deep) for (const w of e.on) prick(V(w[0], 20, w[1]), e.light, 1.5)
  if (!e.deep && her) { const u = clamp(local(her, x, z)[0], -170, 168), s = Math.sign(local(her, e.a.x, e.a.z)[1]) || 1, w = her.localToWorld(V(u, 0, s * (Math.max(0, flank(u)) + 36))); x = w.x; z = w.z } hole(x, z, e.k, e.seed + e.t0, !e.deep && her ? plates.bursts(x, z, 26 * e.k) : 0); return false
}
/** They come aboard: four launches put off from the Inspection Boat, cross to her quay one behind the other, lie there, and lamps go up her side by the stairs. at: where on her */
function across(p, end) {
  const a0 = { ...p.at0 }, [u, v] = her ? local(her, a0.x, a0.z) : [0, 1], s = Math.sign(v) || 1, x = her ? clamp(local(her, ...end)[0], -140, 128) : 0, to = (i) => (her ? her.localToWorld(V(x + (i - 1.5) * 13, -17, s * (flank(x + (i - 1.5) * 13) + 27))) : V(end[0] + (i - 1.5) * 9, 0, end[1])), g = new T.Group(), side = her && Math.sign(Math.sin(p.rotation.y) * (her.position.x - a0.x) + Math.cos(p.rotation.y) * (her.position.z - a0.z)) || 1; space.scene.add(g); sound('dart', p)
  charges.push({ men: Array.from({ length: 4 }, (_, i) => { const m = body('launch'); m.dress({ uFloor: -40 }) /* the ice lies lower beside her than where the marks are */; m.scale.setScalar(p.k * 1.15); g.add(m); return { m, a: at(p, 5 - 4 * i, 0, side * 4.7), b: to(i) } }), g, t0: clock, u: x, s, turn: her ? -her.rotation.y + (u < x ? 0 : Math.PI) : 0, light: p.it.light, k: p.k })
  return { len: 0.7, end: {}, f: (t) => put(p, { roll: 0.05 * bump(t / 0.6) }) }
}
function crossing(e) {
  const t = clock - e.t0, stay = 3.2; for (const [i, { m, a, b }] of e.men.entries()) {
    const q = clamp((t - 0.07 * i) / (FLY + 0.15)), way = (q) => { const f = q * q * (3 - 2 * q), w = a.clone().lerp(b, f); w.y = lerp(a.y, b.y, clamp((f - 0.7) / 0.3)); return w }, w = way(q), h = Math.atan2(b.z - a.z, b.x - a.x), f = smooth(0.8, 1, q); m.position.copy(w); m.rotation.y = -(h + wrap(e.turn - h) * f); m.scale.setScalar(e.k * 1.15 * (1 - smooth(stay - 0.5, stay, t)))
    if (q > 0 && q < 1) { for (let j = 0; j < 6; j++) { const u = q - j * 0.045; if (u <= 0.045) break; light.streak(way(u - 0.045), way(u), (1.6 + 0.7 * j) * size, '#e6f1ff', 0.6 * (1 - j / 6), 1.2) } mark(w.x, w.z, 10 * e.k, 6 * e.k, h, POOL, 0, 0, e.light.ice, 0.8) } light.glow(V(w.x, w.y + 3, w.z), 2.6 * e.k * (1 - smooth(stay - 0.5, stay, t)), e.light.lamp, 1)
  }
  if (her && t > FLY && t < stay) for (let i = 0; i < 14; i++) { const g = (t - FLY - 0.1) * 0.75 - i * 0.085; if (g <= 0 || g >= 1) continue; const x = e.u + ((i % 4) - 1.5) * 13 + 5 * Math.sin(g * 9 + i), y = lerp(-14, 21, g); light.glow(her.localToWorld(V(x, y, e.s * (flank(x) + lerp(24, 1, Math.min(1, g * 2.2))))), 3.4 * e.k, '#ffffff', 1.2 * bump(g) ** 0.4) } // with a lamp each
  if (t < stay) return true; e.g.removeFromParent(); return false
}
/** What a charge leaves: a round hole with a white rim, the plates it threw about, and a column that stands over it for a moment. The ice has it again soon */
const hole = (x, z, k, seed, low) => left.push({ x, z, low, t0: clock, warm: 0, much: 0.12, hole: true, high: calm ? 0 : 58 * k * (shine > 1 ? 0.7 : 1), floe: 23 * k, seed: rnd(seed) * 50, boats: [], plates: Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.28 + rnd(i, seed), v = 13 + 22 * rnd(i, seed + 3); return { x: Math.cos(a) * 8, z: Math.sin(a) * 8, vx: Math.cos(a) * v, vz: Math.sin(a) * v, s: (1.5 + 2.6 * rnd(i, 5) ** 2) * k, r: rnd(i, 6) * 6 } }) })

/** something of hers that flies from her to a place on the board */
export const send = (from, to) => { const k = { w: 1.4, high: 12 }; for (let i = 0; i < 3; i++) shots.push({ t0: clock + i * 0.07, a: V(from[0] + i * 6 - 6, 26, from[1]), b: V(to[0] + i * 5 - 5, 3, to[1]), k, light: WARM }) }
/** a shot on its way: a spark and the thread behind it, small against her */
function fly(e) {
  const t = clock - e.t0, { k } = e; if (t < 0) return true; const way = (q) => e.a.clone().lerp(e.b, q).add(V(0, k.high * 4 * q * (1 - q), 0)), q = t / FLY
  if (t < 0.14) light.glow(e.a, 9 * size * (1 - t / 0.14), e.light.lamp, 1)
  if (q < 1) { const n = k.soft ? 14 : k.water ? 9 : 5, long = k.soft ? 0.95 : k.water ? 0.6 : 0.34; for (let i = 0; i < n; i++) { const u = q - i / n * long, v = q - (i + 1) / n * long; if (u <= 0) break; light.streak(way(Math.max(0, v)), way(u), k.w * size * (k.water ? 1 + i * 0.16 : 1), k.soft ? '#a9d2ec' : k.water ? '#d8f6ff' : e.light.drive, (k.soft ?? 1) * (1 - i / n) ** 1.2, 0.7) } light.glow(way(q), k.w * 3.4 * size, e.light.lamp, k.soft ? 0.12 : 1) }
  else if (!e.done) { e.done = true; prick(e.b, e.light, 0.7) }
  return q < 1
}
/** where it lands on her: a point, a few sparks, and that is all */
function pricked({ w, l, k, t0 }) { const t = clock - t0, u = t / 0.5; if (u > 1) return false; light.glow(w, 13 * k * (1 - 0.5 * u), '#ffffff', (1 - u) ** 2 * 1.4); light.glow(w, 26 * k, l.drive, 0.8 * (1 - u) ** 2, { core: 0 }); for (let i = 0; i < 6; i++) { const a = rnd(i, t0) * 6.28, r = 16 * k * quick(u) * (0.5 + 0.5 * rnd(i, 3)), d = V(Math.cos(a), 0.8, Math.sin(a)); light.streak(w.clone().addScaledVector(d, r * 0.7), w.clone().addScaledVector(d, r), 0.9, l.lamp, (1 - u) * 0.9, 0.3) } return true }
/** For a picture that is not of the board (cards.js): while `draw` runs nobody is here but who is made in it. Then the board is as it was */
export function alone(draw) {
  const was = [all, shots, charges, left, halves, broken, pricks, her, look, clock], g = [...all].map((p) => [p, p.visible]); for (const [p] of g) p.visible = false
  all = new Set(); shots = []; charges = []; left = []; halves = []; broken = []; pricks = []; try { return draw() } finally { for (const p of [...all]) drop(p); for (const e of charges) e.g.removeFromParent(); [all, shots, charges, left, halves, broken, pricks, her, look, clock] = was; for (const [p, v] of g) p.visible = v }
}
