// her.js: the organ, as the table asks for a ship: begin, make, pose, play, arm, struck, drop, frame, and pace and hear of her own. ../her/README.md says what each is.
import * as T from 'three'
import { Light } from '../pieces/light.js'
import { build, DECK, DISTRICTS, foot } from './body.js'
import { clamp, ice, ICE, lerp, LIGHTS, rng, SHOTS, smooth, SUN, U } from './look.js'
import { gallery } from './morning.js'
import { curtains, splinters } from './stops.js'
import { tune, voice } from './voice.js'
import { weather } from './weather.js'
import { after, fails, FIRST, STEP } from '../pieces/hurt.js'
import { lane, RING } from '../her/ring.js'
import { calm, late } from '../her/weight.js'
import { without } from '../board/without.js'
export { folk } from './morning.js'
export { hear } from './voice.js'

/** how high the ice lies on which she leaves her mark: ../board/sea.js */
export const SEA = ICE + 0.5
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), WARM = '#ffb45e', HOT = '#ffc98a', S = 50
const slowly = (q) => { q = clamp(q); return q * q * q * (q * (6 * q - 15) + 10) }, bump = (t) => (t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI))
const UP = V(0, 1, 0)
let phone = false, floor, space, light, air, clock = 0, she = null

/** a low sun, a blue hour, and a floor of ice under the cells */
export function begin(s, o = {}) {
  phone = !!o.phone; U.uFine.value = phone || without('windows') ? 0 : 1
  space = s; s.covered = true /* the ice lies under all of the picture */; s.dir.copy(SUN); s.sun.color.set('#ffd9b0'); s.sun.intensity = 3.6; s.scene.children.find((c) => c.isHemisphereLight).color.set('#7d8fc4')
  s.sun.shadow.autoUpdate = false; light = new Light({ glows: 900, streaks: 600, marks: 60, bits: 1 }); air = weather({ phone }); s.scene.add(floor = ice(), ...[curtains(), splinters()].map((m) => Object.assign(m, { name: 'spout' })), light); if (air.steam) s.scene.add(air.steam); globalThis.setTimeout(tune, 900)
}
/** The seconds of a side of n guns. A few guns are a short breath; all of them are the hush, the chord and the quiet after it. */
export const pace = (n, some) => ({ first: some ? lerp(0.4, 0.8, clamp((n - 1) / 4)) : 0.8, span: Math.min(2.6, some ? 0.12 + 0.22 * n : 0.4 + 0.22 * n), rest: 0.5 + 0.16 * Math.min(n, 5), len: -1 })

// ---------------------------------------------------------------- the parts of her sides, each with a card or without
// A side is a list from the bow: 0 nothing there, a half when what lies there is not ready yet, 1 ready. Her guns stand over the cells they fire along.
const FROM = { port: [-1, 0], starboard: [1, 0], 'port bow': [-1, 75], 'port stern': [-1, -75], 'starboard bow': [1, 75], 'starboard stern': [1, -75] }, AIR = { shut: 0, open: 0, loaded: 0.5, ready: 1 }
function layout(p, load) {
  const old = p.parts, had = (k) => old?.find((q) => q.key === k); p.parts = []
  for (const [side, list] of Object.entries(load)) list.forEach((want, i) => { const key = `${side} ${i}`, n = list.length, f = FROM[side], c = (n - 1) / 2 - i, end = f ? 0 : side === 'bow' ? 1 : -1, x = f ? f[1] + c * S : end * 175, z = f ? f[0] * S : -c * S * end; p.parts.push({ key, side, i, n, s: f ? f[0] : 0, end, x, z, want, air: had(key)?.air ?? want, shot: had(key)?.shot ?? -99 }) })
  const near = (g) => { let best = null, d = 1e9; for (const q of p.parts) { const e = g.end || q.end ? (g.end === q.end ? Math.abs(g.u * 75 - q.z) : 1e9) : q.s === g.s ? Math.abs(q.x - g.x) : 1e9; if (e < d) { d = e; best = q } } return d < 1e8 ? best : null }
  p.of = new Map(); for (const g of [...p.body.pipes, ...p.body.reeds]) p.of.set(g, near(g)); for (const g of [...p.body.guns, ...p.body.horns, ...p.body.greats]) { const q = near(g); p.of.set(g, q && (g.end || Math.abs(q.x - g.x0) <= 25.1) ? q : null) } // the pipes past the last gun are that gun's too; the trumpets are only where a row begins
  /* a notch between two parts, so that they can be counted: not between seven, for then they are one side and nobody counts */
  const notch = (g) => { const q = p.of.get(g); if (!q || q.n > 6) return 0; const c = g.end ? g.u * 75 : g.x, m = g.end ? q.z : q.x, d = Math.abs(c - m); return p.parts.some((o) => o !== q && o.end === q.end && o.s === q.s && Math.sign((g.end ? o.z : o.x) - m) === Math.sign(c - m)) && Math.abs(d - 25) < (g.gap ?? (g.end ? 2.6 : g.main ? g.R * 1.03 : g.R)) ? 0.62 : 0 }
  p.laid = (p.laid ?? 0) + 1; p.body.stand(p.down = (g) => (g.end && !p.of.get(g) ? 1 : Math.max(notch(g), ...p.bolted.map((b) => (Math.abs(g.x - b.x) < 25 && Math.abs(g.z - b.z) < 25 ? 0.93 : 0)))))
}
function fill(p, load, quiet) {
  const shape = Object.entries(load).map(([k, l]) => `${k}${l.length}`).join() + p.bolted.map((b) => `${b.x},${b.z}`).join()
  if (shape !== p.shape) { p.shape = shape; layout(p, load) }
  for (const q of p.parts) { const w = load[q.side][q.i]; if (p.told && w > 0.9 && q.want < 0.1) p.fired = p.fired.map((e) => (e?.q === q ? null : e)) /* a shot taken back: the ice is whole again */; if (w > q.want + 0.01 && !quiet) voice.breath(part7(q), w, q.s); q.want = w }
}
export function arm(p, sides, { quiet = false } = {}) { p.told = true; fill(p, Object.fromEntries(Object.entries(sides).map(([k, l]) => [k, l.map((w) => AIR[w.split(' ')[0]] ?? 0)])), quiet); for (const q of p.parts) q.iced = sides[q.side]?.[q.i]?.endsWith(' iced') ? 1 : 0 }
/** which seventh of the chord a part of a side is */
const part7 = (q) => (q.end ? (q.end > 0 ? q.i % 2 : 6 - q.i % 2) : Math.round(clamp((150 - q.x) / 300) * 6))

// ---------------------------------------------------------------- she herself
export function make(kind, { side = 'you', square = S } = {}) {
  const p = new T.Group(), b = build({ fine: !phone && !without('town') }); p.sway = new T.Group(); p.sway.name = 'her'; p.add(p.sway); p.sway.add(b.all); p.rotation.order = 'YXZ'
  Object.assign(p, { kind, side, square, u: square / S, body: b, foot, queue: Promise.resolve(), bolted: [], blows: [], fired: [], heel: 0, heelV: 0, back: 0, backV: 0, spin: 0, lit: new Float32Array(LIGHTS).fill(1), shown: new Float32Array(LIGHTS).fill(1), woke: -99, deep: 0, dark: [], house: [1, 1], slot: 0, at0: { x: 0, z: 0, turn: 0, hurt: 0, sunk: false, lights: LIGHTS } })
  p.air = air; p.scale.setScalar(p.u); fill(p, { port: Array(7).fill(1), starboard: Array(7).fill(1) }); she = p; return p
}
export function pose(p, o = {}) { Object.assign(p.at0, o); if (o.hurt != null) burn(p, whole(o.hurt)); return put(p) }
export function drop(p) { if (she === p) she = null; p.removeFromParent() }
function put(p, o = {}) { const a = p.at0; p.position.set(o.x ?? a.x, 0, o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); p.sway.position.set(0, 0, calm ? 0 : o.kick ?? 0); p.sway.rotation.set(o.roll ?? 0, 0, 0); p.run = o.run ?? 0; p.dims = o.dims; p.hush = o.hush ?? 0; p.fill = o.fill; return p }
const world = (p, x, z) => { const c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn); return [p.at0.x + (x * c - z * n) * p.u, p.at0.z + (x * n + z * c) * p.u] }
const own = (p, [X, Z]) => { const c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn), x = X - p.at0.x, z = Z - p.at0.z; return [(x * c + z * n) / p.u, (-x * n + z * c) / p.u] }

// ---------------------------------------------------------------- her twelve districts
const RANK = DISTRICTS.map((l) => DISTRICTS.filter((q) => q.x > l.x + 1).length)
/** how many still burn when so much of her hull is lost: the last one is out when all of it is */
const whole = (hurt) => clamp(Math.ceil(LIGHTS * (1 - hurt) - 1e-6), 0, LIGHTS)
/** n of them burn. The last to go out come back first; without word of where she was struck they go from the bow */
function burn(p, n) { p.at0.lights = n; while (p.dark.length > LIGHTS - n) p.dark.pop(); for (const i of [5, 11, 0, 6, 4, 10, 1, 7, 3, 9, 2, 8]) if (p.dark.length < LIGHTS - n && !p.dark.includes(i)) p.dark.push(i) }
/** the district nearest to a place on her that still has its light */
const nearest = (p, x, z) => DISTRICTS.map((l, i) => [Math.hypot(l.x - x, l.z - z), i]).filter(([, i]) => !p.dark.includes(i)).sort((a, b) => a[0] - b[0])[0]?.[1]
/** Something lands on her. It is told beside whatever she is doing, for she may be going or turning. over: it is what she runs over, and she does not notice: only the light goes out. held: a gun or a Tug has taken it.
 *  Gives where it was, and which lights it puts out one after another, for ../pieces/hurt.js. */
export function struck(p, at, { harm = true, part = 1 / LIGHTS, over = false, held = false } = {}) {
  const [x, z] = own(p, at), gone = []; if (harm) p.at0.hurt += part
  for (let n = p.at0.lights - whole(p.at0.hurt); n > 0; n--) { const k = nearest(p, x, z); if (k == null) break; p.dark.push(k); gone.push(k); p.at0.lights-- }
  const n = gone.length, side = Math.sign(z); if (n) voice.out(side, n, FIRST, STEP); else voice[held ? 'held' : 'knock'](side); if (!over) p.heelV -= side * 0.013 * (n || 0.5) // all of her gives way to it, slowly
  p.blows.push({ gone, x, z, t0: clock, k: over ? 0 : harm ? Math.sqrt(n || 0.5) : 0.4, held }); return { x, z, y: DECK + 4, out: gone.map((i) => DISTRICTS[i]) }
}

/** somebody wanted to see the end: whatever has struck her is over */
export const stands = (p) => { p.blows = [] }

// ---------------------------------------------------------------- the motions: each gives { len, f(t), end }
const DO = {
  /** All the stops. lines: [[from, to, side]] in the world, a gun's own cell and the last one it takes, for the guns that fire, from the bow. Without them every ready part of `side` fires `cells` far, straight out. */
  fire(p, { side = 'starboard', cells = 3, lines, first = 0.8, span = 2.05 } = {}) {
    side = { right: 'starboard', left: 'port' }[side] ?? side; const of = (name) => p.parts.filter((q) => q.side === name || (q.s && q.side.startsWith(`${name} `))), full = (l) => { const r = l.filter((q) => q.air > 0.8); return r.length ? r : l }, spoke = new Set()
    lines ??= full(of(side)).map((q) => (q.end ? [world(p, q.x - q.end * 25, q.z), world(p, q.x + q.end * (cells * S - 25), q.z), q.side] : [world(p, q.x, q.s * S), world(p, q.x, q.s * S * (1 + cells)), q.side]))
    const n = lines.length, all = clamp(n / 5); if (!p.fired.some((e) => e && clock - e.t0 < 14)) p.slot = 0
    const list = lines.map(([from, to, name = side], i) => {
      const [x, z] = own(p, from), over = of(name).some((q) => q.s && Math.abs(z) > 30 && Math.sign(z) !== q.s), mine = full(over ? p.parts.filter((q) => q.s === Math.sign(z)) : of(name)), q = mine.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).find((q) => !spoke.has(q) && Math.abs(q.x - x) < 26) ?? mine[0] ?? null // a gun of her other side may fire with these
      const s = q ? q.s : Math.sign(z) || 1, end = q?.end ?? 0, guns = p.body.greats.filter((g) => (end ? g.end === end && Math.abs(g.u * 43 - z) < 22 : g.s === s && Math.abs(g.x0 - x) <= 25.1)), again = !q || spoke.has(q); spoke.add(q)
      if (Math.hypot(to[0] - from[0], to[1] - from[1]) < 1) to = world(p, x + end * 30, z + s * 30)
      return { q, s, end, guns, again, x, l: [...from, ...to], k: (p.slot + i) % SHOTS, t: first + (i + 1) / n * span - 0.16 }
    }); p.slot = (p.slot + n) % SHOTS; voice.hush(first)
    const last = list.at(-1)?.t ?? 0, len = first + span + 2.41, has = (s) => list.some((e) => e.s === s), dims = [1, -1].map((s) => lerp(0.7, has(s) ? 0.05 : 0.22, all)), way = Math.sign(list.reduce((a, e) => a + e.s, 0)) * all
    /* She draws breath: what is ready goes down in all her pipes at once, and then they fill one after the other from her bow, and for a moment all of them stand there full */
    const turn = new Map(list.filter((e) => e.q && !e.again).map((e, i, l) => [e.q, i / Math.max(1, l.length)])), each = 1 / Math.max(1, turn.size), up = first * 0.92, fill = all < 0.3 ? undefined : (q, x, t) => { const i = turn.get(q); if (i == null) return 1; const at = 0.24 + (up - 0.24) * (i + each * x) * 0.80; return Math.max(1 - 0.9 * smooth(0, 0.20, t), smooth(at, at + (up - 0.24) * 0.20, t)) }
    return { len, f(t) {
      list.forEach((e, i) => { if (e.gone || t < e.t) return; e.gone = true; e.t0 = clock - (t - e.t); p.backV -= e.s * 0.050 * all / Math.max(5, n) * 5; const q = e.q; if (!e.again) { q.air = 0; q.want = 0; q.shot = e.t0; q.back = clock + 5 } U.uGun.value[e.k].set(e.end ? e.end * 161 : e.x, e.end ? 0 : e.s * 62); U.uLine.value[e.k].set(...e.l); p.fired[e.k] = e; voice.gun(q ? part7(q) : 3, e.s, last - e.t, i === n - 1, e.again) })
      const push = smooth(first, first + span, t) * (1 - smooth(first + span * 0.9, len, t)), quiet = t < last + 1.15; put(p, { fill: fill && t < first ? (q, x) => fill(q, x, t) : undefined, dims: quiet ? dims : undefined, hush: quiet ? all : 0, kick: -way * 7 * push }) } }
  },
  /** slow to begin, the whole length of her. Her anchor comes last (sway) */
  turn(p, { turn = p.at0.turn + Math.PI / 2 } = {}) { const a = p.at0.turn, d = wrap(turn - a), T1 = 3.4; voice.groan(T1); return { len: T1, end: { turn: wrap(turn) }, f: (t) => { const q = t / T1, e = slowly(q); put(p, { turn: a + d * e, run: 0.4 * bump(q) }) } } },
  move(p, { to = world(p, S, 0) } = {}) { const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, T1 = 1.3 + 0.8 * Math.hypot(dx, dz) / p.square; voice.groan(T1, 0.45); return { len: T1, end: { x: to[0], z: to[1] }, f: (t) => { const q = t / T1, e = slowly(q); put(p, { x: a.x + dx * e, z: a.z + dz * e, run: bump(q) }) } } },
}
export function play(p, motion, o = {}) {
  if (motion === 'hit') return Promise.resolve(struck(p, o.at ?? o.from ?? [p.at0.x, p.at0.z], { harm: false })); if (!DO[motion]) return Promise.resolve()
  return p.queue = p.queue.then(() => new Promise((done) => { p.act = { ...DO[motion](p, o), t0: null, done } }))
}

/** Does she travel over this board, so that her lane grows behind her, or does it go by under her and the lane lie straight astern: ../her/ring.js */
export const travels = (on) => lane.begins(on)
/** which cells are open ice, for a toy in which that is a rule: [[x, z]] in the world, and how wide a cell is */
export const opens = (cells, S, under) => lane.tells(cells, S, under)
/** On the ice there lies no shadow of the sun: for a toy in which her shadow is a rule, and drawn by it. */
export function cast(on) { U.uCast.value = on ? 1 : 0 }
/** Her own lights: the rooms of both sides. They go out and come back as softly as they do when she is hurt. */
let awake = true; export function lamps(on) { awake = on }

/** A ship was there and what stands in its place is to be seen: the curtains round it give way, x and z in the world */
let roomy = 0
export function room(x, z) { U.uRoom.value[roomy = 1 - roomy].set(x, z, clock) }
/** what else of hers stays in the picture then */
export const stays = () => [light]
/** the ice of the fights, for the first look */
export const ground = () => floor
/** The wall (../pieces/wall.js): she is told how it stands with her, and no longer follows the fight. m: { house: how bright her rooms are, guns: how full those to port, age(x): the seconds since the one at x spoke, below 0 for not yet, shots: [{ x, age }] whose light is on her }. null: the fight again */
export function wall(p, m) {
  if (m && !p.wall) { p.put = [...p.children, ...p.sway.children].filter((c) => c !== p.sway && c !== p.body.all && c.visible); for (const c of p.put) c.visible = false /* what the fight has put on her, at the size of the board */ }
  if (!m && p.wall) { for (const c of p.put) c.visible = true; for (const q of p.parts) q.shot = -99 } p.wall = m
}

/** The first look (../pieces/firstlook.js): she is on her board as the fight has her, and is seen from close by. k: 1 there, 0 where the board's eye stands; null: it is over */
export function near(p, k) {
  U.uClose.value = k ?? 0
  if (k === null) { if (p.close === undefined) return; p.close = undefined; p.body.near(false); p.lip.removeFromParent(); for (const c of p.put) c.visible = true; return }
  if (p.close === undefined) { p.body.near(true); p.put = [...p.children, ...p.sway.children].filter((c) => c !== p.sway && c !== p.body.all && c.visible); for (const c of p.put) c.visible = false; p.sway.add(p.lip ??= gallery()); p.lip.come({ since: () => 99 }, clock) } p.close = k
}

/** the second it is for her, and how many points of the picture a unit is at a distance of one: for a picture that is not the board's */
export const now = () => clock, points = (n) => { U.uPx.value = n }
/** For one picture off the board (../pieces/cards.js) she is as it says there, and then as she was. full(part): how full a part of a side is, 0 to 1 (seven to a side, x along her, s 1 starboard); shots: [{ x, s, far, age }] guns that have just spoken (mute: only their light on her and on the ice);
 *  dark: districts that are out; house: how bright her rooms are; close: how near she is seen, as in the first look. Nothing here goes by the clock, so it can be done between two pictures of the fight. Gives back what undoes it */
export function sit(p, { full = () => 1, shots = [], dark = [], house = 1, hush = 0, close = 1, mute = false } = {}) {
  const own1 = ['parts', 'of', 'fired', 'dark', 'blows', 'act', 'bolted', 'shape', 'told', 'laid', 'down', 'woke', 'deep', 'heel', 'back', 'spin', 'hush', 'fill', 'dims', 'close', 'lit', 'shown', 'house', 'late'], was = own1.map((k) => p[k]), u = { hush: U.uHush.value, close: U.uClose.value, fine: U.uFine.value, gun: U.uGun.value.map((v) => v.clone()), line: U.uLine.value.map((v) => v.clone()) }
  const off = p.sway.children.filter((c) => c.ship === p && c.at0), rest = p.children.filter((c) => c !== p.sway && c.visible); for (const c of off) p.sway.remove(c); for (const c of rest) c.visible = false
  Object.assign(p, { parts: [], bolted: [], blows: [], shape: '', told: true, act: null, close: undefined, woke: -99, deep: 0, heel: 0, back: 0, spin: 0, late: null, dark: [...dark], lit: Float32Array.from({ length: LIGHTS }, (_, i) => (dark.includes(i) ? 0 : 1)), shown: new Float32Array(LIGHTS), house: [house, house], fired: [] })
  fill(p, { port: Array(7).fill(1), starboard: Array(7).fill(1) }, true); for (const q of p.parts) { q.air = q.want = full(q); q.shot = -99 }
  shots.forEach(({ x, s = 1, far = 120, age = 0.1 }, k) => { const q = p.parts.find((q) => q.s === s && Math.abs(q.x - x) <= 25), l = [...world(p, x, s * S), ...world(p, x, s * (S + far))]; if (q) { q.shot = clock - age; q.air = 0 } U.uGun.value[k].set(x, s * 62); U.uLine.value[k].set(...l); p.fired[k] = { s, end: 0, x, q, l, t0: clock - age, hung: true, guns: mute ? [] : p.body.guns.filter((g) => g.s === s && Math.abs(g.x0 - x) <= 25.1) } })
  p.act = { t0: clock, len: Infinity, f: () => put(p, { dims: [house, house] }) }; RING.uLaneOf.value.w = 0 /* where she has been in this fight is not what the card tells */; U.uHush.value = hush; U.uClose.value = close; U.uFine.value = 1; p.body.round(true)
  const hung = p.body.hang; p.body.hang = new hung.constructor(); return () => { RING.uLaneOf.value.w = 1; p.body.hang = hung; own1.forEach((k, i) => { p[k] = was[i] }); U.uHush.value = u.hush; U.uClose.value = u.close; U.uFine.value = u.fine; u.gun.forEach((v, i) => U.uGun.value[i].copy(v)); u.line.forEach((v, i) => U.uLine.value[i].copy(v)); for (const c of off) p.sway.add(c); for (const c of rest) c.visible = true; p.body.round(false); p.body.stand(p.down); put(p) }
}

// ---------------------------------------------------------------- one picture
export function frame(camera, seconds) {
  const dt = clamp(seconds - clock, 0, 0.1), m = camera.matrixWorld.elements, { sun, scene } = space; clock = seconds; U.uT.value = seconds; U.uOn.value = she ? 1 : 0
  U.uSun.value.copy(sun.position).sub(sun.target.position).normalize(); U.uEye.value.set(sun.target.position.x, sun.target.position.z, Math.atan2(m[2], m[0]), sun.shadow.camera.right); [[0.42, 0.45, 0.79], [0.42, 0.50, 0.76]].forEach((v, i) => U.uRim.value[i].set(...v).applyAxisAngle(UP, -U.uEye.value.z).normalize()); light.begin()
  for (const q of scene.children) {
    if (q.isMesh && q.receiveShadow && q.position.y < -10) q.position.set(U.uEye.value.x, q.position.y, U.uEye.value.y) // the ice is there wherever she goes
    // What is small casts no shadow of the sun: on the ice it would be larger and darker than the ship itself. A faint breath under it is enough.
    if (!q.kind || q === she || !q.at0) continue; if (!q.bare) { q.bare = true; q.traverse((c) => { c.castShadow = false }) } if (q.visible && !q.boat && !q.rides?.turn) light.disc(V(q.position.x + 5, 0, q.position.z + 7), S * 0.30, '#000008', 0.8)
  }
  if (she) { live(she, dt); shadows(she) } light.end(seconds)
}
/** her shadows are painted again when she, the light or one of her guns has moved */
function shadows(p) {
  if (p.wall) return // the wall says itself when: ../pieces/wall.js
  const { sun } = space, q = sun.position, t = sun.target.position; space.shades([q.x, q.y, q.z, t.x, t.z, p.position.x * 4, p.position.z * 4, p.rotation.y * 400, p.sway.rotation.x * 140, p.sway.position.z * 4, p.body.hang.side * 60, p.body.hang.round * 40, p.body.hang.along * 60, p.sway.children.length, p.sway.children.some((c) => c.act) ? clock * 1e3 : 0, p.laid, p.close === undefined ? 0 : 1, ...p.parts.map((g) => g.air * 50)], clock, 5)
}
function step(p) { const a = p.act; if (!a) return put(p); a.t0 ??= clock; const t = clock - a.t0; if (t < a.len) return a.f(t); p.act = null; Object.assign(p.at0, a.end); put(p); a.done() }
function live(p, dt) {
  const on = p.sway.children.filter((c) => c.ship === p && c.at0); if (on.length !== p.bolted.length || on.some((c, i) => p.bolted[i].part !== c)) { p.bolted = on.map((part) => ({ part, x: part.at0.x, z: part.at0.z })); const l = {}; for (const q of p.parts) (l[q.side] ??= [])[q.i] = q.want; fill(p, l) }
  step(p); sway(p, late(p, dt), dt); lane.step(p.position.x, p.position.z, -p.rotation.y, dt); const m = p.wall; if (m) { p.dims = [m.house, m.house]; p.house = [m.house, m.house]; p.hush = 0 }
  p.blows = p.blows.filter((b) => { const t = clock - b.t0; if (!calm) { p.sway.rotation.x -= Math.sign(b.z) * 0.009 * b.k * Math.exp(-t * 3) * Math.sin(t * 13); p.sway.position.z -= Math.sign(b.z) * 1.5 * b.k * b.k * smooth(0, 0.25, t) * (1 - smooth(0.4, 3, t)) } return t <= 3 }); p.updateMatrixWorld(true); U.uShip.value.copy(p.matrixWorld); U.uInv.value.copy(p.matrixWorld).invert()
  for (const i of [0, 1]) { const to = awake ? p.dims?.[i] ?? 1 : 0; p.house[i] += (to - p.house[i]) * (1 - Math.exp(-dt * (to < p.house[i] ? 9 : 3))) } U.uHouse.value.set(...p.house); U.uHush.value += (p.hush - U.uHush.value) * (1 - Math.exp(-dt * (p.hush ? 5 : 1.4))); if (p.close) U.uHush.value = 0.92 * p.close /* down there it is night: her own lamps are most of the light */
  for (let i = 0; i < LIGHTS; i++) { const off = p.dark.includes(i), blow = off && p.blows.find((q) => q.gone.includes(i)); p.lit[i] = blow ? fails(clock - blow.t0 - after(blow.gone.indexOf(i)), i) : off ? Math.max(0, p.lit[i] - dt * 2) : Math.min(1, p.lit[i] + dt * 1.5) } if (p.dims) { p.woke = clock; p.deep = p.hush } if (!m) for (let i = 0; i < LIGHTS; i++) p.shown[i] = p.lit[i] * (p.dims ? 1 : lerp(1, smooth(0, 0.6, clock - p.woke - RANK[i] * 0.12), p.deep)); else p.shown.set(p.lit) /* after a side they come back one after the other, from her bow; a gun or two do not put them out: dark is what she has lost */; const few = U.uFew.value = m ? 0 : smooth(6.4, 2.4, p.lit.reduce((a, k) => a + Math.min(1, k), 0)); if (few) for (let i = 0; i < LIGHTS; i++) p.shown[i] *= 1 - few * 0.30 * (0.5 + 0.5 * Math.sin(clock * (2.1 + 0.37 * i) + i * 2)) ** 2 /* the last of them waver */; for (const b of p.blows) if (b.held) DISTRICTS.forEach((l, i) => { p.shown[i] *= 1 + 1.3 * bump((clock - b.t0 - 0.1 - Math.hypot(l.x - b.x, l.z - b.z) / 420) / 0.55) }) /* what is held all of her answers, from there to her ends */; U.uLit.value.set(p.shown); if (m) U.uLives.value.fill(1); else U.uLives.value.set(p.lit)
  for (const q of p.parts) { if (!p.told && q.want < 1 && clock > q.back) { q.want = 1; voice.breath(part7(q), 1, q.s) } q.air += (q.want - q.air) * (1 - Math.exp(-dt * 2.4)); const cold = q.iced ?? 0; q.rime ??= 0; q.rime = Math.abs(cold - q.rime) < 0.01 ? cold : q.rime + (cold - q.rime) * (1 - Math.exp(-dt * 1.8)) }
  p.body.breathe((g) => { const q = p.of.get(g), air1 = q && (p.fill ? Math.min(q.air, p.fill(q, g.end ? 0.5 : clamp((q.x + 25 - g.x) / 50))) : q.air); if (m) return g.end || g.s > 0 ? [0, -1] : [m.guns, m.age(g.x)]; return q ? [air1 * (1 - 0.8 * (p.close ?? 0)), clock - q.shot > 6 ? -1 - (q.rime ?? 0) : clock - q.shot] : g.end ? null : [0, -1] })
  U.uRun.value += (p.run - U.uRun.value) * (1 - Math.exp(-dt * 3)); shine(p); air.tick(p, dt, light, U.uHush.value)
}
/** What is heavy goes on by itself: she leans out of a swing and comes back when it is long over, and her anchor swings when she has stopped. A side of hers is slower still: she lies furthest over when the last gun is long quiet, and takes seven seconds to come up again */
function sway(p, rate, dt) {
  p.spin += (rate - p.spin) * (1 - Math.exp(-dt * 3)); const n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n, to = clamp(-p.spin * 0.14, -0.12, 0.12)
  for (let i = 0; i < n; i++) { p.heelV += (-3.2 * (p.heel - to) - 1.5 * p.heelV) * h; p.heel += p.heelV * h; p.backV += (-0.72 * p.back - 0.92 * p.backV) * h; p.back += p.backV * h }
  if (!calm) { p.sway.rotation.x += p.heel + p.back; p.body.hang.step(rate, p.run, dt) } p.body.hang.put(p.body.iron)
}
/** what is brighter than a surface can be: the mouths of her guns and the shots that leave them */
function shine(p) {
  const at = (x, y, z) => p.sway.localToWorld(V(x, y, z))
  if (p.wall) { const l = p.wall.shots; l.forEach(({ x, age }, k) => { U.uGun.value[k].set(x, -62); U.uShot.value[k] = age }); U.uShots.value = l.length; return }
  let used = 0; for (let k = 0; k < SHOTS; k++) { const e = p.fired[k], age = e ? clock - e.t0 : -1, on = age >= 0 && age < 14; U.uShot.value[k] = on ? age : -1; if (on) used = k + 1; if (!e || age > 0.9) continue
    const a = V(e.l[0], 0, e.l[1]), b = V(e.l[2], 0, e.l[3]), d = b.clone().sub(a).normalize(); e.guns.forEach((g, i) => { const s = age - (i % 5) * 0.028; if (s < 0) return; const r = g.great ? g.L - g.back : g.L * 0.5, m = at(g.x + g.dir[0] * r, g.y + (g.great ? 0.15 * g.L : 0), g.z + g.dir[1] * r), f = Math.max(0, 1 - s / 0.5) ** 2; m.addScaledVector(d, 6); light.streak(m.clone().addScaledVector(d, 8 + 30 * (1 - f)), m, 5, HOT, f * 1.3, 1.7); light.glow(m, 20, WARM, f * 0.8, { core: 0 }); light.glow(m, 8, '#fff0d8', f)
      if (i % 2) return; const q = s / 0.24, off = m.clone().sub(a); off.addScaledVector(d, -off.dot(d)); if (q < 1.5) { const far = b.clone().addScaledVector(d, 20).add(off), from = m.clone().lerp(far, clamp(q - 0.45)), to = m.clone().lerp(far, clamp(q)); light.streak(from, to, 2.2, '#ffe0b0', 1, 0.2) } }) }
  U.uShots.value = used
}
