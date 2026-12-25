// ridges.js: rubble: blocks of ice that lie together on a cell of the board, as large as a bay is wide. It stands exactly where the rules say so, and nothing that looks like it stands anywhere else.
// It stops a shot. A great ship goes through it: then every block bursts where her bow meets it, and what is left flies out to both sides of her, turns, and is gone. There is room for a small ship between the blocks.
// Rubble that moves (act 2) shows it while it lies there: every block rolls the way it goes, slowly, and behind each rock hangs a tail of small stones and dust that it leaves.
// A flight that has run dry is a block of it too: its engines go out one after another, and its craft drift together into one dark heap that is still theirs (the lead, 2026-12-23).
// Where a piece is now follows from the seconds since it was hit; nothing is remembered from picture to picture.
import * as T from 'three'
import { boatOf, clamp, dead, lerp, rnd, scaleOf, smooth, SUN, torn } from './hulls.js'
import { hullOf } from './models.js'
import { FLAT, INK, vec } from './palette.js'
import { rock } from './rock.js'
import { sound } from './sound.js'

const MOST = 900, MOST_CRAFT = 60, LONG = 184, HALF = 60 // how many pieces of each shape at once; a great ship: what comes in there is broken
const GONE = 5 // seconds until the last of it is gone
/** the blocks of one cell: how far from its middle, which way, how large, how high it hangs */
const BLOCKS = [[13, 0.3, 17, 3], [14, 2.5, 15, 1], [15, 4.4, 13, 5], [23, 1.5, 5, 9], [24, 3.6, 4, -4], [22, 5.6, 4.5, 8]], PARTS = 5

/** the craft of a flight as they lie in their heap: how far from its middle, which way, how high it hangs */
const LIE = [[5, 0.4, 6], [12, 2.0, 1], [12, 4.0, 3], [13, 5.6, 0], [11, 3.0, 10]], OUT = 0.24, TOGETHER = 2.4 // the seconds from one engine that goes out to the next; until they have come together
/** and what they have torn off each other when they met: how far, which way, how large, how high */
const TORN = [[4, 1.2, 17, -2], [15, 0.2, 13, -3], [17, 1.5, 11, -1], [14, 2.9, 15, -4], [18, 4.8, 12, -2], [22, 3.7, 7, 2], [23, 5.9, 6, 3], [21, 2.2, 5, 6]], MEET = 1.25
const DEEP = { value: 0 }
/** All of it lies so far below the board: out of the way of an eye that is low over it (../board/entrance.js) */
export const sinks = (deep) => { DEEP.value = deep }
const stuff = () => new T.ShaderMaterial({ toneMapped: false, uniforms: { uSun: SUN, uDeep: DEEP }, vertexShader: 'attribute float aT; varying vec3 vN; varying float vT; uniform float uDeep; void main(){ vT = aT; vN = mat3(instanceMatrix)*normal; vec4 p = instanceMatrix*vec4(position, 1.0); p.y -= uDeep; gl_Position = projectionMatrix*viewMatrix*p; }',
  fragmentShader: `varying vec3 vN; varying float vT; uniform vec3 uSun; ${FLAT} void main(){ float l = dot(normalize(vN), uSun); vec3 c = mix(${vec(INK.ice)}, ${vec(INK.rock)}, step(0.84, vT)); gl_FragColor = vec4(l > 0.74 ? mix(c, ${vec(INK.herEdge)}, 0.62) : l > 0.22 ? c*0.84 : c*0.42, 1.0); }` })

let told = '', shapes = [], cells = new Map(), doomed = new Set(), clock = 0, still = false, last = -99, stale = true, drifts = { on: false, until: -99, from: '' }, way = null, whose = new Map(), craft = new Map(), scene = null // way: which way all of it goes, [x, z] of length 1; whose: the cells where a flight lies, { kind, mine }; craft: the shapes those are drawn with
const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), Q1 = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), AX = new T.Vector3()
const HELD = 'held', name = ([x, z]) => `${Math.round(x)},${Math.round(z)}`
export function begin(space, { calm = false } = {}) {
  scene = space.scene; craft = new Map(); still = calm; clear(); const m = stuff()
  shapes = [5, 12, 31].map((s) => { const o = new T.InstancedMesh(rock(s, { long: 1.15, high: 1, wide: 0.95 }), m, MOST); o.tone = new T.InstancedBufferAttribute(new Float32Array(MOST), 1); o.geometry.setAttribute('aT', o.tone); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.count = 0; o.frustumCulled = false; return o }); space.scene.add(...shapes)
}
/** the flight that lies on this cell */
function flight([x, z], { kind, mine }) {
  const side = mine ? 'you' : 'them', own = hullOf(kind, side), it = own && boatOf(own, side); if (!it?.swarm) return null; const r = (n) => rnd(x * 0.0137 + n * 1.7, z * 0.0211 + n * 0.31), turn = r(1) * 6.28, w = it.swarm
  const tone = [0, 1].map((i) => { const k = `plate ${side} ${i}`; if (!craft.has(k)) { const g = torn(it, i, MOST_CRAFT); craft.set(k, g); scene.add(g) } return k })
  const plates = TORN.map(([far, a, size, y], i) => ({ k: tone[i % 2], x: x + Math.cos(a + turn) * far, z: z + Math.sin(a + turn) * far, y, s: size * (0.85 + 0.3 * r(i + 100)), r: 6, t: 0, seed: r(i + 90), q: new T.Quaternion().setFromEuler(E.set((r(i + 110) - 0.5) * 1.1, r(i + 120) * 6.28, (r(i + 130) - 0.5) * 1.1)), hit: null }))
  return { at: [x, z], hit: null, it, list: [...w.at.map((_, i) => { const [far, a, y] = LIE[i % LIE.length], of = i || !w.lead ? w.of : w.lead, k = `${of} ${side}`; if (!craft.has(k)) { const g = dead(of, it, MOST_CRAFT); craft.set(k, g); scene.add(g) } return { k, x: x + Math.cos(a + turn) * far, z: z + Math.sin(a + turn) * far, y, s: scaleOf(it), r: 12, t: 0, seed: r(i + 50), q: new T.Quaternion().setFromEuler(E.set((r(i + 60) - 0.5) * 1.1, r(i + 70) * 6.28, (r(i + 80) - 0.5) * 0.8)), hit: null } }), ...plates] }
}
/** A flight runs dry on this cell. from: where each of its craft is, [x, y, z, heading] */
export function dry(pt, is, from) { const c = flight(pt, is); if (!c) return; cells.set(name(pt), c); stale = true; if (still) return; c.born = clock; c.list.forEach((s, i) => { s.from = from[i] ?? pt }); last = Math.max(last, clock + TOGETHER - GONE) }
/** The blocks as they will lie on these cells when the turn is over, for their pale bodies (pale.js): [{ geo, M }]. One that moves there is the same block, a cell further on */
export const will = (pts) => pts.flatMap((p) => { const c = way && cells.get(name([p[0] - way[0] * 50, p[1] - way[1] * 50])), q = c && c.hit === null && !c.it ? c : blocks(p), [dx, dz] = [p[0] - q.at[0], p[1] - q.at[1]]; return q.list.map((s) => ({ geo: shapes[s.k].geometry, M: new T.Matrix4().compose(P.set(s.x + dx, s.y, s.z + dz), s.q, S.setScalar(s.s)) })) })
/** Which cells of it are flights: [{ at, kind, mine }]. Told before `stand`. */
export const flights = (list) => { whose = new Map(list.map((w) => [name(w.at), w])) }
const heap = (p) => { const w = whose.get(name(p)); return (w && flight(p, w)) || blocks(p) }
function blocks([x, z]) { const r = (n) => rnd(x * 0.0137 + n * 1.7, z * 0.0211 + n * 0.31), turn = r(1) * 6.28; return { at: [x, z], hit: null, list: BLOCKS.map(([far, a, size, y], i) => ({ x: x + Math.cos(a + turn) * far, z: z + Math.sin(a + turn) * far, y: y + 5 * (r(i + 10) - 0.5), s: size * (0.88 + 0.24 * r(i + 20)), k: Math.floor(r(i + 30) * 3), t: r(i + 40), seed: r(i + 50), q: new T.Quaternion().setFromEuler(E.set(r(i + 60) * 6, r(i + 70) * 6, r(i + 80) * 6)), hit: null })) } }
/** pts: the middles of the cells on which it stands; left: those on which it still stands when this turn is over. What is not named any more, and has not been broken, breaks now. goes: which way it moves at the end of every turn */
export function stand(pts, left, goes) {
  if (goes && !still) way = goes
  if (drifts.from && drifts.from === pts.map(name).join()) return // it has moved on since, and the page still tells where it lay when the turn ended
  drifts.from = ''; told = pts.map(name).join()
  const all = new Set(pts.map(name)), stay = new Set((left ?? pts).map(name)); doomed = new Set([...all].filter((k) => !stay.has(k)))
  const load = cells.get(HELD); for (const [k, c] of cells) if (c !== load && !all.has(k) && !(stay.has(k) && c.hit === null) /* it has come to lie there in this turn */) { if (drifts.on && c.hit === null) { cells.delete(k); stale = true } else if (c.hit === null) shatter(c, null) } else if (c.hit !== null && clock - c.hit > 0.2 && !doomed.has(k)) { cells.delete(k); stale = true } // it stands after all: an order was taken back
  let sets = !!load; for (const p of pts) if (!cells.has(name(p))) { if (sets) { sets = false; continue } /* that is where the one in the arms of a Hauler lies, or comes to lie */ cells.set(name(p), heap(p)); stale = true }
}
/** one block bursts; dx, dz: which way it is thrown */
const burst = (s, t0, dx, dz, far) => { s.hit = { t0, dx, dz, far }; last = Math.max(last, t0); stale = true }
/** a cell of it is broken from `from`, or by nobody in particular: [x, z] */
function shatter(c, from, late = 0) {
  if (still) { cells.delete(name(c.at)); stale = true; return } c.hit = clock + late
  for (const s of c.list) if (!s.hit) { const [fx, fz] = from ?? c.at, d = Math.hypot(s.x - fx, s.z - fz) || 1; burst(s, clock + late + 0.12 * s.seed, (s.x - fx) / d, (s.z - fz) / d, 30 + 40 * s.seed) } sound('chain')
}
/** A Hauler has the block that lies here (hauler.js): it is no block of the board until it is set down, and the place it is to come to is no new one. What is given back moves it, and sets it down. null: none lies there */
export function held(pt) {
  const was = name(pt), c = cells.get(was); if (!c || c.hit !== null) return null; cells.delete(was); cells.set(HELD, c); c.held = true; stale = true
  return { put(x, z) { const dx = x - c.at[0], dz = z - c.at[1]; if (!dx && !dz) return; c.at = [x, z]; for (const s of c.list) { s.x += dx; s.z += dz } stale = true }, done() { if (cells.get(HELD) !== c) return; cells.delete(HELD); c.held = false; cells.set(name(c.at), c); stale = true } }
}
/** Nobody has it any more: whoever sets the board says where it lies. */
export const free = () => { if (cells.delete(HELD)) stale = true }
/** The block that lies one space on from here, this way: its middle, or null */
export const next = ([x, z], [ux, uz]) => { for (const c of cells.values()) if (c.hit === null && Math.hypot(c.at[0] - x - ux * 50, c.at[1] - z - uz * 50) < 12) return c.at; return null }
/** A torpedo ends in this one: it goes to pieces the way the torpedo went, and the way is open to see. (The lead, 2026-12-23.) */
export function bored(pt, [ux, uz]) {
  const c = cells.get(name(pt)); if (!c || c.hit !== null) return; if (still) { cells.delete(name(pt)); stale = true; return } c.hit = clock
  for (const s of c.list) { const side = (s.x - pt[0]) * -uz + (s.z - pt[1]) * ux, o = side / 24 + (s.seed - 0.5) * 0.5, d = Math.hypot(1, o); burst(s, clock + 0.05 * s.seed, (ux - uz * o) / d, (uz + ux * o) / d, 80 + 90 * s.seed) } sound('chain')
}
/** Her whole side goes over these cells. from: where she lies */
export function shot(pts, from) { for (const p of pts) { const c = cells.get(name(p)); if (c && c.hit === null && doomed.has(name(p))) shatter(c, from, Math.hypot(p[0] - from[0], p[1] - from[1]) / 1100) } }
/** All of it moves by dx, dz in so many seconds. What does not come through this turn and has not been broken yet breaks where it comes to: at the side of a great ship. */
export function slide(dx, dz, seconds) {
  const old = [...cells.entries()]; cells = new Map(); drifts = { on: true, until: clock + (still ? 0 : seconds), from: told }
  for (const [k, c] of old) if (c.hit !== null) cells.set(k, c)
  for (const [k, c] of old) if (c.hit === null) { if (doomed.has(k)) { cells.set(k, c); shatter(c, null, seconds * 0.4); continue } c.at = [c.at[0] + dx, c.at[1] + dz]; for (const s of c.list) { s.x += dx; s.z += dz } c.slide = [dx, dz, clock, seconds]; c.far = (c.far ?? 0) + Math.hypot(dx, dz); cells.set(name(c.at), c) }
  doomed = new Set(); stale = true
}
/** New ice comes to lie on these cells, pushed from where he is: the farther it has to go the faster. */
export function comes(pts, [x, z], seconds) {
  for (const p of pts) { if (cells.get(name(p))?.hit === null) continue; const c = heap(p); c.slide = [(p[0] - x) * 0.6, (p[1] - z) * 0.6, clock, seconds]; cells.set(name(p), c) }
  drifts.until = Math.max(drifts.until, clock + (still ? 0 : seconds)); stale = true
}
export const clear = () => { cells = new Map(); guests = []; doomed = new Set(); whose = new Map(); stale = true; drifts = { on: false, until: -99, from: '' }; told = ''; way = null }
/** All of it as it stands now, down to the blocks that have burst already, and all of it so again: a turn is shown before it is ended, and goes back (../board/scene.js, backs). While the ships glide back over it, for so many seconds, nothing breaks. */
export const keeps = () => ({ cells: [...cells].map(([k, c]) => [k, { ...c, list: c.list.map((s) => ({ ...s })) }]), doomed: [...doomed], told, way, drifts: { ...drifts } })
export const restores = (q, seconds) => { cells = new Map(q.cells); doomed = new Set(q.doomed); ({ told, way } = q); drifts = { ...q.drifts }; stale = true; spared = clock + seconds }
let spared = -99
export const done = () => { for (const [k, c] of cells) if (c.hit !== null) cells.delete(k); last = -99; stale = true }
export const busy = () => stale || clock - last < GONE || clock < drifts.until

/** What a hull has come to: block by block, so that each goes when the bow is there and not before */
function met(she) {
  const c = Math.cos(she.rotation.y), n = Math.sin(she.rotation.y)
  for (const k of doomed) { const h = cells.get(k); if (!h || Math.hypot(h.at[0] - she.position.x, h.at[1] - she.position.z) > LONG + 70) continue
    for (const s of h.list) { if (s.hit) continue; const x = s.x - she.position.x, z = s.z - she.position.z, a = x * c - z * n, b = x * n + z * c, big = s.r ?? s.s, wide = HALF * Math.min(1, 0.55 + Math.max(0, LONG - a) / 110) + big; if (Math.abs(a) > LONG + big || Math.abs(b) > wide) continue
      const o = Math.sign(b) || 1, on = 0.45 + 0.5 * s.seed; burst(s, clock, n * o + c * on, c * o - n * on, wide + 34 + 50 * s.seed - Math.abs(b)); if (h.hit === null) { h.hit = clock; if (she.kind === 'her') sound('ice', she) } } }
}
const TAIL = 26, ALONG = new T.Quaternion(), FORE = new T.Vector3(1, 0, 0)
/** What a rock that moves leaves behind it: drawn out along its way, thinner and smaller the farther back. Behind a cell that has another behind it there is no room for it. gx, gz: how far it still has to go; fast: 1 in the middle of its move */
function tail(c, gx, gz, fast, put) {
  if (cells.get(name([c.at[0] - way[0] * 50, c.at[1] - way[1] * 50]))?.hit === null) return; ALONG.setFromUnitVectors(FORE, AX.set(way[0], 0, way[1]))
  for (let i = 0; i < TAIL; i++) { const r = (n) => rnd(i * 3 + n, c.list[0].seed * 77), u = (r(0) + clock * 0.035 * (0.6 + r(1))) % 1, back = 14 + (104 + 60 * fast) * u, side = (r(2) - 0.5) * 48 * (1 - 0.6 * u), s = (1.8 + 5.2 * r(3) ** 2) * (1 - u) ** 0.8 * smooth(0, 0.08, u); if (s < 0.2) continue
    P.set(c.at[0] - gx - way[0] * back - way[1] * side, (r(4) - 0.5) * 22 + 3, c.at[1] - gz - way[1] * back + way[0] * side); Q.copy(ALONG); S.set(s * (2.8 + 2.6 * fast), s * 0.6, s * 0.7); put(i % 3, r(5)) }
}
const DEAD = 0.42, H = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), slowly = (q) => { q = clamp(q); return q * q * (3 - 2 * q) }
/** One craft of a flight that runs dry: its engine coughs and is out, one after another; then nothing holds them apart, and they drift together, turning, and lie. */
function drawn(c, s, light, put) {
  const i = c.list.indexOf(s), t = clock - c.born; if (s.from.length === 2) { const e = 1 - Math.exp(-2.6 * Math.max(0, t - MEET)); if (t > MEET + 2) s.from = null; P.set(lerp(c.at[0], s.x, 0.4 + 0.6 * e), s.y, lerp(c.at[1], s.z, 0.4 + 0.6 * e)); Q.copy(s.q).premultiply(H.setFromAxisAngle(UP, (1 - e) * (s.seed - 0.5) * 5)); S.setScalar(s.s * e); return put(s.k, DEAD) }
  const out = 0.18 + OUT * i, [x, y, z, h] = s.from, e = slowly((t - out * 0.6) / (TOGETHER - out * 0.6)); if (e >= 1) { s.from = null; stale = true }
  P.set(x + (s.x - x) * e, y + (s.y - y) * e, z + (s.z - z) * e); Q.copy(H.setFromAxisAngle(UP, -h)).slerp(s.q, e); S.setScalar(s.s); put(s.k, 1 - (1 - DEAD) * smooth(out, out + 0.5, t))
  if (light && t < out + 0.12) { const [back, r] = c.it.swarm.burns, on = t > out ? 1 - (t - out) / 0.12 : Math.sin(clock * 47 + i * 2) + Math.sin(clock * 29 + i) > -0.2 ? 0.6 : 0.1, dx = Math.cos(h), dz = Math.sin(h), at = (d) => new T.Vector3(x + dx * d, y, z + dz * d), long = r * s.s * (t > out ? 9 : 4) * on; light.streak(at(back * s.s - long), at(back * s.s), r * 1.3 * s.s, c.it.light.drive, 1, 0.25) }
}
const ASIDE = 28 // so far from the middle the blocks lie when somebody is among them
/** Somebody small comes into this cell: the blocks move apart, lie lower and close again behind it. A flight that waited there was not to be seen at all: only its arrow came out of the rock. (Act 1 by hand, 2026-12-23.) */
let guests = []; /** And for the pale body of one that comes to lie there with this turn: [{ position }]. It lay under the rock, and its way ended there in nothing. (24 December 2026) */
export const opens = (list) => { guests = list }
function parts(small) { for (const c of cells.values()) { if (c.hit !== null || c.held) continue; let o = 0; for (const p of [...small, ...guests]) o = Math.max(o, 1 - smooth(18, 48, Math.hypot(p.position.x - c.at[0], p.position.z - c.at[1]))); if (Math.abs(o - (c.open ?? 0)) > 0.002) { c.open = o < 0.002 ? 0 : o; stale = true } } }
const aside = (c, s) => { const o = c.open; if (!o) return; const x = s.x - c.at[0], z = s.z - c.at[1], d = Math.hypot(x, z) || 1, k = o * Math.max(0, ASIDE / d - 1); P.x += x * k; P.z += z * k; P.y -= 7 * o; S.multiplyScalar(1 - 0.4 * o) }
/** ships: the great ships that are there; small: everybody else who is no torpedo */
export function frame(seconds, { she, ships = she ? [she] : [], small = [], light = null }) {
  clock = seconds; if (cells.size) parts(small); if (cells.size && doomed.size && !still && clock >= spared) ships.forEach(met); if (!stale && !(way && cells.size) && clock - last > GONE + 0.5 && clock > drifts.until + 0.1) return
  for (const [k, c] of cells) if (c.hit !== null && c.list.every((s) => s.hit && clock - s.hit.t0 > GONE)) cells.delete(k)
  const n = [0, 0, 0], m = new Map([...craft.keys()].map((k) => [k, 0])), put = (k, tone) => { if (m.has(k)) { const i = m.get(k); if (i < MOST_CRAFT) { craft.get(k).put(i, M.compose(P, Q, S), tone); m.set(k, i + 1) } return } const o = shapes[k]; if (n[k] >= MOST) return; o.tone.setX(n[k], tone); o.setMatrixAt(n[k]++, M.compose(P, Q, S)) }
  for (const c of cells.values()) { const [mx, mz, t1, span] = c.slide ?? [0, 0, 0, 1], left = still ? 0 : 1 - smooth(0, 1, (clock - t1) / span); if (way && c.hit === null) tail(c, mx * left, mz * left, left > 0 ? 4 * left * (1 - left) : 0, put); for (const s of c.list) {
    const t = s.hit ? clock - s.hit.t0 : -1; if (t > GONE) continue
    if (t < 0) { P.set(s.x - mx * left, s.y, s.z - mz * left); Q.copy(s.q); if (s.from) { drawn(c, s, light, put); continue } if (s.r) { S.setScalar(s.s); aside(c, s); put(s.k, DEAD); continue } if (way) Q.premultiply(Q1.setFromAxisAngle(AX.set(way[1], 0, -way[0]), clock * (0.10 + 0.10 * s.seed) + ((c.far ?? 0) - left * Math.hypot(mx, mz)) / 34)); S.setScalar(s.s); aside(c, s); put(s.k, s.t); continue }
    const go = 1 - Math.exp(-t * 1.6), some = s.s > 8 ? PARTS : 2, w = (s.r ?? s.s) * 0.45; for (let i = 0; i < some; i++) { // it comes apart at once, and its parts go on for good, each its own way
      const u = rnd(i, s.seed * 91), v = rnd(i + 9, s.seed * 53), a = i / some * 6.28 + u, out = s.hit.far * (0.55 + 0.75 * u) * go + 5 * t; P.set(s.x + Math.cos(a) * w * (1 + 1.6 * go) + s.hit.dx * out, s.y + (v - 0.45) * (w * 2 + 60 * go + 9 * t), s.z + Math.sin(a) * w * (1 + 1.6 * go) + s.hit.dz * out)
      Q.copy(s.q).premultiply(Q1.setFromAxisAngle(AX.set(u - 0.5, v - 0.5, 0.4).normalize(), t * (0.8 + 2.2 * v) + i)); S.setScalar(s.s * (s.r ? 0.6 : 0.42 + 0.26 * v) * (1 - smooth(GONE * 0.45, GONE, t + 0.8 * clamp(u)))); put(s.r ? s.k : (s.k + i) % 3, s.r ? DEAD : s.t) }
  } }
  for (const [k, g] of craft) g.tally(m.get(k)); shapes.forEach((o, i) => { o.count = n[i]; o.visible = n[i] > 0; o.instanceMatrix.needsUpdate = o.tone.needsUpdate = true }); stale = false
}
