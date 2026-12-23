// ridges.js: rubble: blocks of ice that lie together on a cell of the board, as large as a bay is wide. It stands exactly where the rules say so, and nothing that looks like it stands anywhere else (../her/sky.js has the rocks far below).
// It stops a shot. A great ship goes through it: then every block bursts where her bow meets it, and what is left flies out to both sides of her, turns, and is gone. There is room for a small ship between the blocks.
// Rubble that moves (act 2) shows it while it lies there: every block rolls the way it goes, slowly, and behind each rock hangs a tail of small stones and dust that it leaves.
// Where a piece is now follows from the seconds since it was hit; nothing is remembered from picture to picture.
import * as T from 'three'
import { clamp, rnd, smooth, SUN } from './hulls.js'
import { FLAT, INK, vec } from './palette.js'
import { rock } from './rock.js'
import { sound } from './sound.js'

const MOST = 900, LONG = 184, HALF = 60 // how many pieces of each shape at once; a great ship: what comes in there is broken
const GONE = 5 // seconds until the last of it is gone
/** the blocks of one cell: how far from its middle, which way, how large, how high it hangs */
const BLOCKS = [[13, 0.3, 17, 3], [14, 2.5, 15, 1], [15, 4.4, 13, 5], [23, 1.5, 5, 9], [24, 3.6, 4, -4], [22, 5.6, 4.5, 8]], PARTS = 5

const stuff = () => new T.ShaderMaterial({ toneMapped: false, uniforms: { uSun: SUN }, vertexShader: 'attribute float aT; varying vec3 vN; varying float vT; void main(){ vT = aT; vN = mat3(instanceMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*instanceMatrix*vec4(position, 1.0); }',
  fragmentShader: `varying vec3 vN; varying float vT; uniform vec3 uSun; ${FLAT} void main(){ float l = dot(normalize(vN), uSun); vec3 c = mix(${vec(INK.ice)}, ${vec(INK.rock)}, step(0.84, vT)); gl_FragColor = vec4(l > 0.74 ? mix(c, ${vec(INK.herEdge)}, 0.62) : l > 0.22 ? c*0.84 : c*0.42, 1.0); }` })

let told = '', shapes = [], cells = new Map(), doomed = new Set(), clock = 0, still = false, last = -99, stale = true, drifts = { on: false, until: -99, from: '' }, way = null // way: which way all of it goes, [x, z] of length 1
const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), Q1 = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), AX = new T.Vector3()
const name = ([x, z]) => `${Math.round(x)},${Math.round(z)}`
export function begin(space, { calm = false } = {}) {
  still = calm; clear(); const m = stuff()
  shapes = [5, 12, 31].map((s) => { const o = new T.InstancedMesh(rock(s, { long: 1.15, high: 1, wide: 0.95 }), m, MOST); o.tone = new T.InstancedBufferAttribute(new Float32Array(MOST), 1); o.geometry.setAttribute('aT', o.tone); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.count = 0; o.frustumCulled = false; return o }); space.scene.add(...shapes)
}
function heap([x, z]) { const r = (n) => rnd(x * 0.0137 + n * 1.7, z * 0.0211 + n * 0.31), turn = r(1) * 6.28; return { at: [x, z], hit: null, list: BLOCKS.map(([far, a, size, y], i) => ({ x: x + Math.cos(a + turn) * far, z: z + Math.sin(a + turn) * far, y: y + 5 * (r(i + 10) - 0.5), s: size * (0.88 + 0.24 * r(i + 20)), k: Math.floor(r(i + 30) * 3), t: r(i + 40), seed: r(i + 50), q: new T.Quaternion().setFromEuler(E.set(r(i + 60) * 6, r(i + 70) * 6, r(i + 80) * 6)), hit: null })) } }
/** pts: the middles of the cells on which it stands; left: those on which it still stands when this turn is over. What is not named any more, and has not been broken, breaks now. goes: which way it moves at the end of every turn */
export function stand(pts, left, goes) {
  if (goes && !still) way = goes
  if (drifts.from && drifts.from === pts.map(name).join()) return // it has moved on since, and the page still tells where it lay when the turn ended
  drifts.from = ''; told = pts.map(name).join()
  const all = new Set(pts.map(name)), stay = new Set((left ?? pts).map(name)); doomed = new Set([...all].filter((k) => !stay.has(k)))
  for (const [k, c] of cells) if (!all.has(k)) { if (drifts.on && c.hit === null) { cells.delete(k); stale = true } else if (c.hit === null) shatter(c, null) } else if (c.hit !== null && clock - c.hit > 0.2 && !doomed.has(k)) { cells.delete(k); stale = true } // it stands after all: an order was taken back
  for (const p of pts) if (!cells.has(name(p))) { cells.set(name(p), heap(p)); stale = true }
}
/** one block bursts; dx, dz: which way it is thrown */
const burst = (s, t0, dx, dz, far) => { s.hit = { t0, dx, dz, far }; last = Math.max(last, t0); stale = true }
/** a cell of it is broken from `from`, or by nobody in particular: [x, z] */
function shatter(c, from, late = 0) {
  if (still) { cells.delete(name(c.at)); stale = true; return } c.hit = clock + late
  for (const s of c.list) if (!s.hit) { const [fx, fz] = from ?? c.at, d = Math.hypot(s.x - fx, s.z - fz) || 1; burst(s, clock + late + 0.12 * s.seed, (s.x - fx) / d, (s.z - fz) / d, 30 + 40 * s.seed) } sound('chain')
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
export const clear = () => { cells = new Map(); doomed = new Set(); stale = true; drifts = { on: false, until: -99, from: '' }; told = ''; way = null }
export const done = () => { for (const [k, c] of cells) if (c.hit !== null) cells.delete(k); last = -99; stale = true }
export const busy = () => stale || clock - last < GONE || clock < drifts.until

/** What a hull has come to: block by block, so that each goes when the bow is there and not before */
function met(she) {
  const c = Math.cos(she.rotation.y), n = Math.sin(she.rotation.y)
  for (const k of doomed) { const h = cells.get(k); if (!h || Math.hypot(h.at[0] - she.position.x, h.at[1] - she.position.z) > LONG + 70) continue
    for (const s of h.list) { if (s.hit) continue; const x = s.x - she.position.x, z = s.z - she.position.z, a = x * c - z * n, b = x * n + z * c, wide = HALF * Math.min(1, 0.55 + Math.max(0, LONG - a) / 110) + s.s; if (Math.abs(a) > LONG + s.s || Math.abs(b) > wide) continue
      const o = Math.sign(b) || 1, on = 0.45 + 0.5 * s.seed; burst(s, clock, n * o + c * on, c * o - n * on, wide + 34 + 50 * s.seed - Math.abs(b)); if (h.hit === null) { h.hit = clock; if (she.kind === 'her') sound('ice', she) } } }
}
const TAIL = 26, ALONG = new T.Quaternion(), FORE = new T.Vector3(1, 0, 0)
/** What a rock that moves leaves behind it: drawn out along its way, thinner and smaller the farther back. Behind a cell that has another behind it there is no room for it. gx, gz: how far it still has to go; fast: 1 in the middle of its move */
function tail(c, gx, gz, fast, put) {
  if (cells.get(name([c.at[0] - way[0] * 50, c.at[1] - way[1] * 50]))?.hit === null) return; ALONG.setFromUnitVectors(FORE, AX.set(way[0], 0, way[1]))
  for (let i = 0; i < TAIL; i++) { const r = (n) => rnd(i * 3 + n, c.list[0].seed * 77), u = (r(0) + clock * 0.035 * (0.6 + r(1))) % 1, back = 14 + (104 + 60 * fast) * u, side = (r(2) - 0.5) * 48 * (1 - 0.6 * u), s = (1.8 + 5.2 * r(3) ** 2) * (1 - u) ** 0.8 * smooth(0, 0.08, u); if (s < 0.2) continue
    P.set(c.at[0] - gx - way[0] * back - way[1] * side, (r(4) - 0.5) * 22 + 3, c.at[1] - gz - way[1] * back + way[0] * side); Q.copy(ALONG); S.set(s * (2.8 + 2.6 * fast), s * 0.6, s * 0.7); put(i % 3, r(5)) }
}
/** ships: the great ships that are there */
export function frame(seconds, { she, ships = she ? [she] : [] }) {
  clock = seconds; if (cells.size && doomed.size && !still) ships.forEach(met); if (!stale && !(way && cells.size) && clock - last > GONE + 0.5 && clock > drifts.until + 0.1) return
  for (const [k, c] of cells) if (c.hit !== null && c.list.every((s) => s.hit && clock - s.hit.t0 > GONE)) cells.delete(k)
  const n = [0, 0, 0], put = (k, tone) => { const o = shapes[k]; if (n[k] >= MOST) return; o.tone.setX(n[k], tone); o.setMatrixAt(n[k]++, M.compose(P, Q, S)) }
  for (const c of cells.values()) { const [mx, mz, t1, span] = c.slide ?? [0, 0, 0, 1], left = still ? 0 : 1 - smooth(0, 1, (clock - t1) / span); if (way && c.hit === null) tail(c, mx * left, mz * left, left > 0 ? 4 * left * (1 - left) : 0, put); for (const s of c.list) {
    const t = s.hit ? clock - s.hit.t0 : -1; if (t > GONE) continue
    if (t < 0) { P.set(s.x - mx * left, s.y, s.z - mz * left); Q.copy(s.q); if (way) Q.premultiply(Q1.setFromAxisAngle(AX.set(way[1], 0, -way[0]), clock * (0.10 + 0.10 * s.seed) + ((c.far ?? 0) - left * Math.hypot(mx, mz)) / 34)); S.setScalar(s.s); put(s.k, s.t); continue }
    const go = 1 - Math.exp(-t * 1.6), some = s.s > 8 ? PARTS : 2; for (let i = 0; i < some; i++) { // it comes apart at once, and its parts go on for good, each its own way
      const u = rnd(i, s.seed * 91), v = rnd(i + 9, s.seed * 53), a = i / some * 6.28 + u, w = s.s * 0.45, out = s.hit.far * (0.55 + 0.75 * u) * go + 5 * t; P.set(s.x + Math.cos(a) * w * (1 + 1.6 * go) + s.hit.dx * out, s.y + (v - 0.45) * (w * 2 + 60 * go + 9 * t), s.z + Math.sin(a) * w * (1 + 1.6 * go) + s.hit.dz * out)
      Q.copy(s.q).premultiply(Q1.setFromAxisAngle(AX.set(u - 0.5, v - 0.5, 0.4).normalize(), t * (0.8 + 2.2 * v) + i)); S.setScalar(s.s * (0.42 + 0.26 * v) * (1 - smooth(GONE * 0.45, GONE, t + 0.8 * clamp(u)))); put((s.k + i) % 3, s.t) }
  } }
  shapes.forEach((o, i) => { o.count = n[i]; o.visible = n[i] > 0; o.instanceMatrix.needsUpdate = o.tone.needsUpdate = true }); stale = false
}
