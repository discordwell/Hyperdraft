// pieces.js: the pieces of the board. make() one, pose() it, play() a motion, and call frame() before every picture. README.md has the rest.
// A motion is a function of its own time and nothing else, so any moment of it can be drawn again. The small are away at once; she takes her time.
import * as T from 'three'
import { MODELS, METRES, DECK, FLIGHT, LINKS, cellAt, heavy } from './models.js'
import { CELL, COLOR, clamp, lerp } from './shape.js'
import { Light } from './light.js'
import { sound } from './sound.js'
export { METRES, CELL, COLOR, sound }
export { dress } from './shape.js'
export const SMALL = ['fighters', 'corvette', 'bomber', 'carrier', 'tow', 'rammer', 'layer', 'torpedo', 'tugs'], PARTS = ['turret', 'twin', 'hangar', 'claw', 'plating', 'thruster', 'anchor'], KNOWN = ['person', 'tower', 'slice']
const PI = Math.PI, H = PI / 2, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), WHITE = '#ffffff', HOT = '#ffd9a0'
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }, bump = (t) => t <= 0 || t >= 1 ? 0 : Math.sin(t * PI), rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return s - Math.floor(s) }
const quick = (q) => { q = clamp(q); return 1 - (1 - q) ** 3 * (1 + 3 * q) }, slowly = (q) => { q = clamp(q); return q * q * q * (q * (6 * q - 15) + 10) } // away at once and long in settling; slow in both
const SLOW = { fighters: 0.55, torpedo: 0.55, tug: 0.7, tugs: 0.7, rammer: 0.6, corvette: 0.85, tow: 0.9, layer: 0.9, bomber: 1.05, carrier: 1.25, her: 6.5 } // seconds for one cell
const STILL = new Set([...KNOWN, 'mines']), all = new Set()
let light, eye = V(), lamps = [], burning = [], clock = 0, tempo = 1, rush = 0

export function begin(scene) { light = new Light(); scene.add(light); lamps = [0, 1, 2].map(() => { const l = new T.PointLight('#ffffff', 0, 0, 2); scene.add(l); return l }) }
/** one press shows the end: whatever plays, and whatever waits behind it, is over at the next picture. Every strike is still told */
export const finish = () => { rush = 3 }
/** how fast everything goes: 1 as made, 3 for a player in a hurry */
export const pace = (k) => { tempo = k }
/** a new piece at its true size. side: 'you' | 'them'; square: how wide a cell is in your scene; mark: a ring on the board, whole for a friend, broken for a foe */
export function make(kind, { side = 'you', square = CELL, mark = true } = {}) {
  const p = MODELS[kind](side); Object.assign(p, { kind, side, square, u: square / CELL, seed: all.size * 1.37 + kind.length, mark: mark && !p.part && !STILL.has(kind) && kind !== 'her', queue: Promise.resolve(), old: [], color: COLOR[side] })
  p.at0 = { x: 0, y: 0, z: 0, turn: 0, hurt: 0, open: 0, load: 1, aim: 0, n: FLIGHT, run: 0, down: 0, lean: 0, sunk: false }; p.scale.setScalar(p.u); p.rotation.order = 'YXZ'; all.add(p); put(p); return p
}
/** at rest somewhere: { x, z, turn } in the world; hurt, open, load, down, lean 0..1; aim: a turret's angle; n: fighters left; run: cells a torpedo will go, drawn ahead of it */
export function pose(p, o = {}) { if (p.at0.sunk && !('sunk' in o)) p.at0.sunk = false; Object.assign(p.at0, o); put(p); return p }
/** bolt a part on a cell of her deck: col 0 port, 1 middle, 2 starboard; row 0 at the bow. It looks out over its own side */
export function bolt(ship, p, col, row, turn = [-H, 0, H][col]) { const [x, z] = cellAt(col, row); ship.sway.add(p); p.ship = ship; p.square = ship.square; p.u = 1; p.scale.setScalar(1); return pose(p, { x, z, y: DECK, turn }) }
/** it goes where the ship goes from now on: a tug that leans on her while she turns. free(p) lets it go again */
export function ride(p, ship) { p.updateWorldMatrix(true, false); ship.updateWorldMatrix(true, true); const w = ship.sway.worldToLocal(p.getWorldPosition(V())), a = p.at0; p.home0 = p.parent; ship.sway.add(p); p.ship = ship; p.u = 1; return pose(p, { x: w.x, y: w.y, z: w.z, turn: wrap(a.turn - ship.at0.turn) }) }
export function free(p) { if (!p.home0) return p; p.updateWorldMatrix(true, false); const w = p.getWorldPosition(V()), turn = wrap(p.at0.turn + p.ship.at0.turn); p.home0.add(p); p.home0 = null; p.ship = null; p.u = p.square / CELL; return pose(p, { x: w.x, y: 0, z: w.z, turn, lean: 0 }) }
/** whatever it was doing is dropped where it stands, and so is what waited behind it; those promises are never kept */
export function stop(p) { if (p.act?.holds) p.act.holds.held = null; p.act = null; p.queue = Promise.resolve(); return p }
/** off the board for good */
export function drop(p) { all.delete(p); p.act = null; p.extra?.removeFromParent(); p.removeFromParent() }
/** a point of its own, in the world */
const at = (p, x, y, z) => { p.updateWorldMatrix(true, false); p.sway.updateWorldMatrix(false, false); return p.sway.localToWorld(V(x, y, z)) }
const real = (p) => p.ship ? p.ship.u : p.u, ways = (p) => { p.updateWorldMatrix(true, false); return V(1, 0, 0).transformDirection(p.matrixWorld) }
export const middle = (p) => at(p, 0, p.part ? 4 : 1, 0)

// ---------------------------------------------------------------- one moment of a piece
function put(p, o = {}) {
  const a = p.at0, t = clock + p.seed, free = !p.ship && !STILL.has(p.kind) && p.kind !== 'her' && !o.still ? 1 : 0, get = (k) => o[k] ?? a[k]
  p.position.set(o.x ?? a.x, a.y + (o.y ?? 0) * p.u, o.z ?? a.z); p.rotation.set(0, -(o.turn ?? a.turn), 0); p.scale.setScalar(p.u * Math.max(0.001, o.size ?? 1)); p.visible = !o.hide && (!a.sunk || !!o.show)
  p.sway.position.set(o.shake ?? 0, free * 0.3 * Math.sin(t * 1.1), 0); p.sway.scale.set(o.flat ?? 1, 1, 1); p.sway.rotation.set((o.roll ?? 0) + free * 0.03 * Math.sin(t * 0.9), 0, (o.pitch ?? 0) + free * 0.02 * Math.sin(t * 0.7 + 1), 'YZX')
  p.open?.(get('open')); p.load?.(get('load')); p.rack?.(Math.round(get('load') * 12)); p.aim?.(get('aim'), o.kick ?? 0); p.swing?.(o.swing ?? 0); p.line?.(o.line ?? a.lean); p.spin?.(clock); if (p.kind === 'anchor') hang(p, get('down'), o.slack ?? 0); if (p.claw) { p.claw.position.set(...p.rest); p.claw.rotation.y = 0; p.claw.shut(o.shut ?? 0) }
  if (p.kind === 'fighters') { p.form = o.form ?? 0; for (let i = 0; i < FLIGHT; i++) fly(p, i, p.form) }
  p.thrust = o.thrust ?? 0.1; p.dark = o.dark ?? 0; const s = [p.dark, get('hurt'), p.them ? 1 : 0, 1 - (o.white ?? 0)]; for (const m of p.meshes) { for (let i = 0; i < m.count; i++) m.state.setXYZW(i, ...s); m.state.needsUpdate = true } return p
}
/** one fighter of nine. form 0: round and round with the others; 1: in its place in the wedge */
function fly(p, i, form, { x = 0, y = 0, z = 0, yaw = 0, roll = 0, k = 1 } = {}) {
  const w = i * 2.4 + p.seed, t = clock * (1.5 + 0.25 * rnd(i)) + w, R = 5.5 + 5 * rnd(i, 1), c = Math.cos(t) * R, s = Math.sin(t) * R * 0.8, h = Math.atan2(Math.cos(t) * 0.8, -Math.sin(t)), [px, pz] = p.places[i], g = 1 - form
  p.at(i, c * g + px * form + x, (2.4 * Math.sin(t * 0.7 + i) * g) + y, s * g + pz * form + z, wrap(h) * g + yaw, 0.7 * g + roll, i < p.at0.n ? k : 0.001)
}
/** the chain runs from the winch to the anchor; k: how far it is out; slack: how much it hangs aside */
function hang(p, k, slack) {
  const to = p.at0.to ?? [120, 0], a = V(5, 12, 0), b = V(lerp(20, to[0], k), lerp(9, -DECK + 1, smooth(0, 0.5, k)), lerp(0, to[1], k)), d = b.clone().sub(a), l = d.length(), yaw = Math.atan2(d.z, d.x); p.fluke.position.copy(b); p.fluke.rotation.set(0, -yaw, 0); p.spread(smooth(0.75, 1, k)); const end = b.clone().sub(V(Math.cos(yaw), 0, Math.sin(yaw)).multiplyScalar(13))
  const n = k < 0.02 ? 0 : Math.min(LINKS, Math.ceil(a.distanceTo(end) / 3.6)), M = new T.Matrix4(), side = V(-Math.sin(yaw), 0, Math.cos(yaw)), spot = (q) => a.clone().lerp(end, q).addScaledVector(side, bump(q) * slack * l * 0.18).add(V(0, -bump(q) * (3 + slack * 6), 0)); p.chain.count = n
  for (let i = 0; i < n; i++) { const q = i / Math.max(1, n - 1), c = spot(q), f = spot(q + 0.01).sub(spot(q - 0.01)).normalize(); M.compose(c, new T.Quaternion().setFromUnitVectors(V(1, 0, 0), f).multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), i % 2 ? H : 0)), V(1, 1, 1)); p.chain.setMatrixAt(i, M) } p.chain.instanceMatrix.needsUpdate = true
}

// ---------------------------------------------------------------- what shines
const burn = (w, power, reach, color = HOT) => { if (power > 0.02) burning.push({ w, power, reach, color }) }
/** what an engine throws behind it */
function plumes(p) {
  const f = ways(p), u = real(p), k = p.thrust, c = p.color; if (p.dark > 0.5 || p.scale.x < p.u * 0.05) return
  for (const [i, [x, y, z, r, d = 1]] of p.jets.entries()) { const m = at(p, x, y, z), fl = 0.88 + 0.12 * Math.sin(clock * 47 + i * 2.1 + p.seed), L = r * (1.5 + 13 * k) * fl * u, b = f.clone().multiplyScalar(-d); light.streak(m.clone().addScaledVector(b, L), m, r * (0.62 + 0.25 * k) * u, c, 0.35 + 0.65 * k, 0.08); light.glow(m, r * (1.7 + 1.9 * k) * u, c, 0.45 + 0.5 * k) }
}
/** the thin lines that stay behind it where it has been; way(t): where it was */
function wake(p, way, t, { long = 0.8, k = 1 } = {}) {
  const u = p.u, js = p.jets.length > 2 ? [p.jets[0], p.jets.at(-1)] : p.jets, n = 12
  for (const [x, , z, r] of js) { let old; for (let i = 0; i <= n; i++) { const s = t - i / n * long; if (s < 0) break; const q = way(s), c = Math.cos(q.turn), v = Math.sin(q.turn), w = V(q.x + (x * c - z * v) * u, 0, q.z + (x * v + z * c) * u); if (old && old.distanceToSquared(w) > 1e-6) light.streak(w, old, Math.max(0.16, r * 0.3) * u, p.color, k * 0.6 * (1 - i / n) ** 1.5); old = w } }
}
/** each fighter is a spark and the line it leaves */
function motes(p) {
  if (!p.visible) { p.old = []; return } const u = p.u, c = p.color; p.where.forEach((w, i) => { const o = (p.old[i] ??= []); if (w.k < 0.1) { o.length = 0; return } const q = at(p, w.p.x, w.p.y, w.p.z), l = o.at(-1); if (l && (clock < l.t || clock - l.t > 0.2 || l.w.distanceTo(q) > 25 * u)) o.length = 0; o.push({ t: clock, w: q }); while (clock - o[0].t > 0.42) o.shift()
    for (let j = 1; j < o.length; j++) { const k = 1 - (clock - o[j].t) / 0.42; light.streak(o[j - 1].w, o[j].w, 0.42 * u * (0.2 + 0.8 * k), c, 0.75 * k * k) } const near = clamp(eye.distanceTo(q) / (700 * u)); light.glow(at(p, w.p.x - Math.cos(w.yaw) * 0.55, w.p.y, w.p.z - Math.sin(w.yaw) * 0.55), lerp(0.35, 1.9, near) * u, c, 0.8) })
}
/** something bursts: a white heart, sparks along all sides, a thin ring that runs out. w: where; s: how large, in the world */
function burst(w, t, s, { color = HOT, seed = 1, n = 14, dir, ring = true, lit = true } = {}) {
  if (t < 0 || t > 1.1) return; const q = t / 0.9, e = 1 - (1 - clamp(q)) ** 3; if (t < 0.55) { const k = (1 - t / 0.55) ** 2; light.glow(w, s * (0.9 + 1.3 * e), color, 1.3 * k); light.glow(w, s * 0.55, WHITE, k * k * 1.5); if (lit) burn(w, k * k, s * 1.6, color) }
  if (ring && t < 0.7) light.ring(w, s * (0.3 + 2 * (1 - (1 - t / 0.7) ** 3)), s * 0.022, color, 0.55 * (1 - t / 0.7) ** 1.5)
  if (q < 1) for (let i = 0; i < n; i++) { const a = rnd(i, seed) * 2 * PI, b = (rnd(i, seed + 2) - 0.5) * 2.2, d = V(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); if (dir) d.multiplyScalar(0.8).add(dir); const r = s * (0.8 + 1.5 * rnd(i, seed + 5)), g = r * e; light.streak(w.clone().addScaledVector(d, g * 0.72), w.clone().addScaledVector(d, g), s * 0.035, color, (1 - q) ** 1.3 * 1.1, 0.2) }
}
/** torn plates that drift apart */
function plates(w, t, s, n = 14, { seed = 1, drift, long = 2.2 } = {}) { if (t < 0 || t > long) return; const e = 1 - Math.exp(-t * 2.4); for (let i = 0; i < n; i++) { const a = rnd(i, seed) * 2 * PI, b = (rnd(i, seed + 1) - 0.5) * 2.4, r = s * (0.5 + 1.9 * rnd(i, seed + 3)) * e, q = w.clone().add(V(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r)); if (drift) q.addScaledVector(drift, e * s); light.bit(q, i + t * (2 + 4 * rnd(i, 7)), s * (0.10 + 0.20 * rnd(i, 9)) * (1 - smooth(long * 0.6, long, t))); if (i % 3 === 0) light.glow(q, s * 0.17, '#ff9d5c', 0.95 * (1 - t / long) ** 1.5) } }
/** a shot from a to b that takes T seconds */
function shot(a, b, t, T1, { w = 0.35, color, len = 0.22, flash = 7 } = {}) { if (t < 0) return; if (t < 0.13) { const k = 1 - t / 0.13; light.glow(a, w * flash, color, k * 1.2); burn(a, k * 0.7, w * flash, color) } const q = t / T1; if (q < 1 + len) light.streak(a.clone().lerp(b, clamp(q - len)), a.clone().lerp(b, clamp(q)), w, color, 1, 0.15) }
const rope = (a, b, w, k = 0.55) => light.streak(a, b, w, '#aebbd0', k, 1)
/** a push from the side of her bow or stern, or a brake */
const puff = (p, x, z, dx, dz, k, r = 0.5) => { if (k < 0.03) return; const m = at(p, x, 0, z), e = at(p, x + dx * 5 * k, 0, z + dz * 5 * k); light.streak(e, m, r * real(p), '#cfe0ff', 0.7 * k, 2.6); light.glow(m, r * 2.4 * real(p), '#cfe0ff', 0.6 * k) }

// ---------------------------------------------------------------- at rest
function rest(p) {
  if (p.held) return; put(p); if (p.at0.sunk) return
  if (p.kind === 'fighters') motes(p); else if (p.at0.lean) { put(p, { thrust: 0.85 + 0.1 * Math.sin(clock * 9), still: true }); press(p, 1) }
  if (p.kind === 'torpedo') { put(p, { thrust: 0.2 }); if (p.at0.run) { const f = ways(p), S = p.square, o = V(p.at0.x, 0, p.at0.z); light.path(o.clone().addScaledVector(f, S * 0.2), o.clone().addScaledVector(f, S * (p.at0.run - 0.18)), S * 0.045, p.color, 0.6); light.ring(o.clone().addScaledVector(f, S * p.at0.run), S * 0.16, S * 0.012, p.color, 0.8, p.them) } }
  if (p.kind === 'mines') { const u = p.u; for (let i = 0; i < 12; i++) { const s = p.spots[i], a = at(p, ...s), k = 0.5 + 0.5 * Math.sin(clock * 3 - i * 0.5); light.glow(a, (1.5 + k) * u, p.color, 0.35 + 0.5 * k); for (const j of [i + 1, i + 4]) if (j < 12 && !(j === i + 1 && i % 4 === 3)) light.streak(a, at(p, ...p.spots[j]), 0.12 * u, p.color, 0.28) } }
  if (p.kind === 'thruster' && p.at0.open) jets(p, p.at0.open); if (p.kind === 'anchor' && p.at0.down > 0.9) hold(p, 1)
  if (p.at0.hurt > 0.3 && !p.part && p.kind !== 'her') wounds(p)
}
/** fire that comes out of a hurt ship and trails behind it, one more place for every third of its life */
const wounds = (p) => { const u = p.u, L = METRES[p.kind].long / 40; for (let j = 0; j < p.at0.hurt * 3 - 0.5; j++) { const x = L * (0.5 - 0.6 * j) * (p.kind === 'fighters' ? 4 : 1), z = (j % 2 ? 1 : -1) * L * 0.16, m = at(p, x, 1.2, z); light.glow(m, (1.9 + 0.5 * Math.sin(clock * 23 + j * 2)) * u, '#ff8a3c', 0.9); for (let i = 0; i < 4; i++) { const q = (clock * 0.9 + i / 4 + j * 0.13) % 1, e = (k) => at(p, x - k * 9, 1.2 + k * 3 + Math.sin(k * 7 + j + p.seed) * k, z + k * 2 * (j % 2 ? 1 : -1)); light.streak(e(q + 0.12), e(q), (0.35 + 0.5 * q) * u, '#ff8a3c', 0.85 * (1 - q) ** 1.5, 0.3) } } }
const press = (p, k) => { const u = real(p); for (const [j, [X, , Z]] of (p.spots ?? [[0, 0, 0]]).entries()) { light.glow(at(p, X + 1.55, 0, Z), 1.6 * u, HOT, 0.35 * k); for (const s of [-1, 1]) { const q = (clock * 2.4 + (s > 0 ? 0.5 : 0) + j * 0.37) % 1; light.streak(at(p, X + 1.5, 0, Z + s * 0.8), at(p, X + 1.5 - q * 0.4, 0, Z + s * (1 + q * 2.6)), 0.09 * u, HOT, 0.8 * k * (1 - q)) } } }
const jets = (p, k) => { const f = ways(p), u = real(p); for (const [i, n] of p.nozzles.entries()) { const m = at(p, ...n), fl = 0.92 + 0.08 * Math.sin(clock * 31 + i * 2); light.streak(m.clone().addScaledVector(f, (8 + 78 * k) * fl * u), m, 5.4 * u, p.color, 0.8 * k, 0.5); light.streak(m.clone().addScaledVector(f, (4 + 34 * k) * fl * u), m, 3 * u, WHITE, 0.7 * k, 0.1); light.glow(m, (9 + 8 * k) * u, p.color, 0.9 * k); burn(m, 0.6 * k, 16 * u, p.color) } }
const hold = (p, k) => { const m = p.fluke.localToWorld(V(8, 0, 0)), S = p.ship ? p.ship.square : p.square; light.ring(m, S * 0.42 * (0.5 + 0.5 * k), S * 0.014, p.color, 0.9 * k); light.ring(m, S * 0.30 * (0.5 + 0.5 * k), S * 0.006, p.color, 0.5 * k); light.glow(m, S * 0.16, p.color, 0.5 * k) }

// ---------------------------------------------------------------- the motions: each gives { len, f(t), end, strike }
const ahead = (p, n) => { const f = ways(p), w = p.getWorldPosition(V()); return [w.x + f.x * n * p.square, w.z + f.z * n * p.square] }, world = ([x, z], y = 0) => V(x, y, z)
const M = {
  /** keep: sideways or backwards, without turning */
  move(p, { to = ahead(p, 1), keep = false } = {}) {
    const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, n = Math.hypot(dx, dz) / p.square, dh = n > 0.05 && !keep ? wrap(Math.atan2(dz, dx) - a.turn) : 0, big = p.kind === 'her', T1 = big ? 1.4 + SLOW.her * n : SLOW[p.kind] * (0.45 + 0.55 * n)
    const way = (t) => { const q = t / T1, s = big ? slowly((t - 1.4) / (T1 - 1.4)) : quick(q); return { x: a.x + dx * s, z: a.z + dz * s, turn: a.turn + dh * (big ? s : smooth(0, 0.35, q)) } }; sound(big ? 'deep' : 'dart', p)
    return { len: T1 + (big ? 0 : 0.15), end: { x: to[0], z: to[1], turn: wrap(a.turn + dh) }, f: (t) => { const q = t / T1, th = big ? smooth(0, 1.4, t) * (1 - 0.8 * smooth(0.75, 1, q)) : smooth(0, 0.06, q) * (1 - smooth(0.35, 0.8, q)) + 0.1; put(p, { ...way(t), thrust: keep && big ? 0.1 : th, form: bump(clamp(q)) ** 0.5, roll: big ? 0 : -dh * 0.7 * bump(q / 0.4), pitch: big ? 0 : 0.10 * bump(q / 0.3) - 0.08 * bump((q - 0.55) / 0.45) }); if (p.kind === 'fighters') motes(p); else { wake(p, way, t, big ? { long: 5, k: 0.5 } : {}); if (!big && p.kind !== 'torpedo') { const b = bump((q - 0.55) / 0.45), x = METRES[p.kind].long / 50; for (const s of [-1, 1]) puff(p, x, s * 1.2, 0.9, s * 0.5, b, 0.3) } } } }
  },
  /** about: the point in the world it goes round; without one it turns where it is */
  turn(p, { turn = p.at0.turn + H, about } = {}) {
    const a = p.at0.turn, d = wrap(turn - a), o = { ...p.at0 }, [bx, bz] = about ?? [o.x, o.z], way = (e) => { const c = Math.cos(d * e), n = Math.sin(d * e), x = o.x - bx, z = o.z - bz; return { x: bx + x * c - z * n, z: bz + x * n + z * c, turn: a + d * e } }, big = p.kind === 'her', T1 = big ? 8 : 0.35 + Math.abs(d) * 0.22, x = METRES[p.kind].long / 50, s = Math.sign(d); sound(big ? 'deep' : 'tick', p)
    return { len: T1 + (big ? 0 : 0.2), end: { ...way(1), turn: wrap(turn) }, f: (t) => { const q = t / T1, e = big ? slowly((t - 1.2) / (T1 - 1.2)) : quick(q) + 0.05 * bump((q - 0.6) / 0.55); put(p, { ...way(e), roll: big ? 0 : -0.45 * s * bump(q), thrust: big && !about ? 0.5 * bump(q) : 0.1, form: bump(clamp(q)) }); if (p.kind === 'fighters') return motes(p); if (about) return; const k = big ? smooth(0, 1.4, t) * (1 - smooth(0.45, 0.6, q)) : bump(q / 0.45), j = big ? 0 : bump((q - 0.5) / 0.4), w = METRES[p.kind].wide / 60, r = big ? 6 : 0.4; puff(p, x * 0.8, -s * w * 0.6, 0, -s * (big ? 9 : 1), k, r); puff(p, -x * 0.8, s * w * 0.6, 0, s * (big ? 9 : 1), k, r); puff(p, x * 0.8, s * w * 0.6, 0, s, j, r) } }
  },
  /** its own way of hurting along a line of cells. at: where the shots end */
  fire(p, o = {}) {
    if (p.kind === 'her') return side(p, o); if (p.barrels) return salvo(p, o)
    const e = world(o.at ?? ahead(p, 2)), u = p.u; if (p.kind === 'fighters') { const b = p.worldToLocal(e.clone()), d = b.length(), h = Math.atan2(b.z, b.x), c = Math.cos(h), s = Math.sin(h); sound('dart', p); return { len: 1.9, strike: 0.7, f: (t) => { put(p, { form: smooth(0, 0.25, t) * (1 - smooth(1.55, 1.9, t)), thrust: 1 }); for (let i = 0; i < FLIGHT; i++) { const k = i < p.at0.n ? 1 : 0, l = i * 0.035, q = clamp((t - 0.2 - l) / 1.25), g = p.form, sd = i % 2 ? 1 : -1, out = q < 0.5 ? d * 0.74 * smooth(0, 0.5, q) ** 0.9 : d * 0.74 * (1 - smooth(0.5, 1, q)), wide = sd * bump((q - 0.32) / 0.68) * d * 0.22, X = out * c - wide * s, Z = out * s + wide * c, vq = clamp(q + 0.01), oo = vq < 0.5 ? d * 0.74 * smooth(0, 0.5, vq) ** 0.9 : d * 0.74 * (1 - smooth(0.5, 1, vq)), ww = sd * bump((vq - 0.32) / 0.68) * d * 0.22, yaw = q > 0 && q < 1 ? Math.atan2((oo - out) * s + (ww - wide) * c, (oo - out) * c - (ww - wide) * s) : 0; fly(p, i, g, { x: X, z: Z, yaw: yaw * g, roll: sd * 1.2 * bump((q - 0.3) / 0.7), k }); if (k) for (let j = 0; j < 3; j++) { const t1 = 0.42 + l + j * 0.08, w = p.where[i].p; shot(at(p, w.x, w.y, w.z), e.clone().add(V((rnd(i, j) - 0.5) * 9, 0, (rnd(i, j + 4) - 0.5) * 9).multiplyScalar(u)), t - t1, 0.12, { w: 0.22 * u, color: p.color, flash: 5 }) } } motes(p); for (let i = 0; i < 4; i++) burst(e.clone().add(V((rnd(i, 3) - 0.5) * 12, 0, (rnd(i, 5) - 0.5) * 12).multiplyScalar(u)), t - 0.62 - i * 0.09, 3 * u, { seed: i, n: 6, ring: false }) } } }
    sound('snap', p); const g = p.guns ?? [[METRES[p.kind].long / 42, 0, 0]], f = ways(p), sd = f.x * (e.z - p.at0.z) - f.z * (e.x - p.at0.x) > 0 ? 1 : 0, m = p.guns ? p.guns[sd] : g[0], n = 6, T1 = 0.2
    return { len: 1.1, strike: 0.3, f: (t) => { put(p, { roll: (sd ? -1 : 1) * (p.guns ? 0.10 : 0) * bump(t / 0.7) }); for (let i = 0; i < n; i++) { const s = t - i * 0.075, b = e.clone().add(V((rnd(i, 1) - 0.5) * 8, 0, (rnd(i, 2) - 0.5) * 8).multiplyScalar(u)); shot(at(p, m[0] + (i % 2 ? 0.35 : -0.35), m[1], m[2]), b, s, T1, { w: 0.42 * u, color: p.color }); burst(b, s - T1, 3.4 * u, { seed: i, n: 7, ring: false }) } } }
  },
  /** something struck it. from: where that came from */
  hit(p, { from = ahead(p, 3), hurt = 0.4 } = {}) {
    const a = world(from), c = p.part ? at(p, 0, 5, 0) : p.getWorldPosition(V()), u = real(p), big = p.kind === 'her', d = c.clone().sub(a).setY(0).normalize(), e = big ? null : FACE[p.kind] ? at(p, ...FACE[p.kind]) : c.clone().addScaledVector(d, -(p.part ? 8 : 2) * u), hitAt = big ? at(p, 30, 0, Math.sign(p.worldToLocal(a.clone()).z || 1) * 64) : e, h = Math.min(1, p.at0.hurt + (big ? 0 : hurt)), T1 = 0.2, sd = Math.sin(Math.atan2(d.z, d.x) - p.at0.turn) > 0 ? 1 : -1; sound(big || p.part ? 'tap' : 'crack', p, 0.2)
    return { len: 1.2, strike: T1, end: { hurt: h }, f: (t) => { const s = t - T1, k = s > 0 ? Math.exp(-s * 5) : 0, hurt = s > 0 ? h : p.at0.hurt; put(p, big || p.part ? { hurt } : { hurt, x: p.at0.x + d.x * 5 * u * k * smooth(0, 0.06, s), z: p.at0.z + d.z * 5 * u * k * smooth(0, 0.06, s), roll: sd * 0.5 * k * Math.sin(s * 14), white: s > 0 && s < 0.06 ? 0.7 : 0, dark: s > 0 && s < 0.5 ? (Math.sin(s * 60) > 0 ? 1 : 0) : 0 }); if (p.kind === 'fighters') motes(p); shot(a, hitAt, t, T1, { w: 0.5 * u, color: COLOR[p.them ? 'you' : 'them'] }); burst(hitAt, s, (p.part ? 7 : 6) * u, { dir: d.clone().multiplyScalar(-0.7), seed: 3 }); plates(hitAt, s, 5 * u, big ? 5 : 9, { drift: d.clone().multiplyScalar(-0.8) }) } }
  },
  /** it dies: its lights go out from bow to stern, it breaks, and what is left falls towards the world */
  sink(p) {
    const a = { ...p.at0 }, u = p.u, L = METRES[p.kind].long / 40, c = V(a.x, 0, a.z), sd = rnd(p.seed) > 0.5 ? 1 : -1, s0 = 6 + L * 0.5; sound('break', p, 0.45)
    return { len: 2.7, strike: 0.5, end: { sunk: true, hurt: 0 }, f: (t) => { const q = clamp((t - 0.5) / 2), g = q * q; put(p, { show: true, y: -150 * g, x: a.x + 16 * u * g * sd, z: a.z - 10 * u * g, size: Math.max(0.05, 1 - 0.95 * q ** 1.2), roll: sd * 5 * g + 0.2 * Math.sin(t * 30) * (t < 0.5 ? t : 0), pitch: -1.5 * g, turn: a.turn + sd * 1.8 * g, dark: t > 0.42 || Math.sin(t * 70) > 0.2 ? 1 : 0, white: t > 0.48 && t < 0.56 ? 0.9 : 0, thrust: 0, form: 1 })
      p.at0.hurt = Math.max(a.hurt, clamp(t * 1.6)); if (p.kind === 'fighters') { for (let i = 0; i < FLIGHT; i++) { const s = t - 0.1 - i * 0.07, w = p.where[i].p; burst(at(p, w.x, w.y, w.z), s, 3 * u, { seed: i, n: 6, ring: false }); if (s > 0.05) p.at(i, w.x, w.y, w.z, 0, 0, 0.001) } return motes(p) }
      for (let i = 0; i < 4; i++) burst(at(p, L * (0.8 - i * 0.5), 1, (i % 2 ? 1 : -1) * L * 0.2), t - i * 0.11, 3.2 * u, { seed: i, n: 6, ring: false }); burst(c, t - 0.5, s0 * 1.7 * u, { seed: 9, n: 26 }); plates(c, t - 0.5, s0 * u, 26, { seed: p.seed }); if (q > 0 && q < 1) { const m = at(p, 0, 0, 0), b = m.clone().add(V(-sd * 9 * q, 26 * q, 6 * q).multiplyScalar(u)); light.streak(b, m, 1.5 * u * (1 - q * 0.6), '#ff9d5c', 0.9 * (1 - q), 0.1); light.glow(m, 5 * u * (1 - q * 0.7), '#ff9d5c', 0.8 * (1 - q)) } } }
  },
  /** it breaks on her side, and she does not notice. at: the point of her it meets */
  smash(p, { at: b = ahead(p, 1) } = {}) {
    const a = { ...p.at0 }, dx = b[0] - a.x, dz = b[1] - a.z, h = Math.atan2(dz, dx), d = V(Math.cos(h), 0, Math.sin(h)), u = p.u, L = METRES[p.kind].long / 40, w = world(b), n = Math.hypot(dx, dz) - L * u, T1 = 0.25 + n / p.square * SLOW[p.kind] * 0.6, way = (t) => { const s = clamp(t / T1) ** 1.6; return { x: a.x + d.x * n * s, z: a.z + d.z * n * s, turn: h } }; sound('tap', p, T1)
    return { len: T1 + 2, strike: T1, end: { sunk: true }, f: (t) => { const s = t - T1, k = clamp(s / 0.16), q = way(t); if (k < 1) { put(p, { show: true, ...q, x: q.x + d.x * L * u * k * 0.9, z: q.z + d.z * L * u * k * 0.9, flat: 1 - 0.9 * k, thrust: s < 0 ? 1 : 0, dark: s > 0 ? 1 : 0, form: 1 }); if (p.kind === 'fighters') motes(p); else wake(p, way, t) } else put(p, { hide: true }); burst(w.clone().addScaledVector(d, -1.5 * u), s, (6 + L * 0.8) * u, { dir: d.clone().multiplyScalar(-1.1), seed: 5, n: 22, ring: false }); plates(w.clone().addScaledVector(d, -1), s, (3 + L * 0.35) * u, 20, { drift: d.clone().multiplyScalar(-1.3), seed: p.seed }) } }
  },
  /** out of a door, or off her side. from: where it comes out; to: where it goes */
  launch(p, { from = ahead(p, -1), to = [p.at0.x, p.at0.z], high = 0 } = {}) {
    const a = { ...p.at0 }, dx = to[0] - from[0], dz = to[1] - from[1], h = Math.atan2(dz, dx), n = Math.hypot(dx, dz) / p.square, u = p.u, tor = p.kind === 'torpedo', y0 = high * CELL / 4; sound(tor ? 'torpedo' : 'dart', p, tor ? 0.55 : 0)
    if (p.kind === 'fighters') { const T1 = 0.5 + 0.3 * n, b = p.worldToLocal(world(from, 0)); return { len: T1 + 0.8, end: { x: to[0], z: to[1], turn: h, sunk: false }, f: (t) => { put(p, { show: true, x: to[0], z: to[1], turn: h, form: 1 - smooth(T1 + 0.3, T1 + 0.8, t) }); p.updateWorldMatrix(true, false); b.copy(p.worldToLocal(world(from, 0))); for (let i = 0; i < FLIGHT; i++) { const s = t - i * 0.06, q = quick(s / T1), g = 1 - q; if (s < 0 || g > 0.999) { p.at(i, b.x, y0, b.z, 0, 0, 0.001); continue } if (g > 0.001) { const [px, pz] = p.places[i], o = Math.sin(q * PI) * (i % 2 ? 1 : -1) * 5; p.at(i, lerp(b.x, px, q), y0 * g, lerp(b.z, pz, q) + o, 0, o * 0.2, i < p.at0.n ? 1 : 0.001) } } motes(p); light.glow(world(from, y0 * u), 7 * u, p.color, 0.7 * (1 - smooth(0.3, 0.9, t))) } } }
    if (tor) { const T0 = 0.6, T1 = 0.35 + 0.4 * n, slip = 0.22 * p.square, way = (t) => { const c = 1 - (1 - clamp(t / T0)) ** 2, s = quick((t - T0) / T1), k = slip * c; return { x: from[0] + (dx * k) / (n * p.square) + dx * (1 - slip / (n * p.square)) * s, z: from[1] + (dz * k) / (n * p.square) + dz * (1 - slip / (n * p.square)) * s, turn: h } }; return { len: T0 + T1 + 0.2, end: { x: to[0], z: to[1], turn: h, sunk: false }, f: (t) => { const s = t - T0; put(p, { show: true, ...way(t), y: y0 * (1 - smooth(0, T0, t)), thrust: s < 0 ? 0 : 1.6 * (1 - 0.85 * smooth(0.3, 1, s / T1)), roll: t * 2 * (s < 0 ? 1 : 0) }); light.glow(world(from, y0 * u), 5 * u, WHITE, 0.6 * (1 - smooth(0, 0.3, t))); if (s > 0) { wake(p, (q) => way(q + T0), s, { long: 0.7 }); burst(at(p, -5, 0, 0), s, 3.5 * u, { ring: false, n: 6, color: p.color }) } } } }
    const T1 = SLOW[p.kind] * (0.6 + 0.5 * n), way = (t) => { const s = quick(t / T1); return { x: from[0] + dx * s, z: from[1] + dz * s, turn: h } }; return { len: T1, end: { x: to[0], z: to[1], turn: h, sunk: false }, f: (t) => { put(p, { show: true, ...way(t), y: y0 * (1 - smooth(0, 0.7, t / T1)), size: smooth(0, 0.12, t / T1), thrust: 1 - 0.9 * smooth(0.3, 0.9, t / T1) }); wake(p, way, t) } }
  },
  /** home through a door. to: the door */
  land(p, { to = ahead(p, 1), high = 0 } = {}) {
    const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, h = Math.atan2(dz, dx), n = Math.hypot(dx, dz) / p.square, y1 = high * CELL / 4, fl = p.kind === 'fighters', T1 = (SLOW[p.kind] ?? 0.6) * (0.7 + 0.5 * n), way = (t) => { const s = smooth(0, 1, t / T1); return { x: a.x + dx * s, z: a.z + dz * s, turn: a.turn + wrap(h - a.turn) * smooth(0, 0.35, t / T1) } }; sound('tick', p)
    if (fl) return { len: T1 + 0.7, end: { sunk: true }, f: (t) => { put(p, { show: true, form: smooth(0, 0.3, t), turn: way(t).turn }); p.updateWorldMatrix(true, false); const b = p.worldToLocal(world(to)); for (let i = 0; i < FLIGHT; i++) { const q = smooth(0.15, 1, (t - i * 0.07) / T1), w = p.where[i].p; p.at(i, lerp(w.x, b.x, q), lerp(w.y, y1, q), lerp(w.z, b.z, q), 0, 0, q > 0.985 || i >= p.at0.n ? 0.001 : 1) } motes(p) } }
    return { len: T1, end: { sunk: true }, f: (t) => { put(p, { show: true, ...way(t), y: y1 * smooth(0.3, 1, t / T1), size: 1 - smooth(0.88, 1, t / T1), thrust: 0.6 * bump(t / T1) }); wake(p, way, t, { k: 0.6 }) } }
  },
  open: (p) => (sound('clank', p), { len: p.part ? 1.1 : 0.55, end: { open: 1 }, f: (t) => { const q = p.part ? smooth(0, 1, t / 1.1) : quick(t / 0.55); put(p, { open: q }); mouth(p, q) } }),
  close: (p) => (sound('clank', p), { len: p.part ? 1.1 : 0.5, end: { open: 0 }, f: (t) => { const q = 1 - smooth(0, 1, t / (p.part ? 1.1 : 0.5)); put(p, { open: q }); mouth(p, q) } }),
  aim(p, { aim = 0 } = {}) { const a = p.at0.aim, d = wrap(aim - a), T1 = 0.5 + Math.abs(d) * 0.9; sound('deep', p); return { len: T1, end: { aim }, f: (t) => { put(p, { aim: a + d * smooth(0, 1, t / T1) }) } } },
  /** it throws its claw at a thing and drags it. at: where it is; pull: that piece; to: where it is put */
  hook(p, { at: b = ahead(p, 2), pull, to } = {}) {
    const a = { ...p.at0 }, e = world(b), u = real(p), hers = !!p.part, T1 = 0.35, T2 = hers ? 0.9 : 0.45, dl = to ? [to[0] - b[0], to[1] - b[1]] : [0, 0], n = Math.hypot(...dl) / (hers ? p.ship.square : p.square), T3 = hers ? 0.8 + 1.1 * n : 0.5 + 0.9 * n, L = T1 + T2 + T3, p0 = pull && { ...pull.at0 }, k = hers ? 2.2 : 1; if (hers) { const q = p.ship.worldToLocal(e.clone()); a.turn = Math.atan2(q.z - a.z, q.x - a.x) } sound('snap', p); sound('clank', p, T1)
    return { len: L + 0.6, strike: T1, holds: pull, end: hers ? {} : { x: a.x + dl[0], z: a.z + dl[1] }, endPull: { x: b[0] + dl[0], z: b[1] + dl[1] }, f: (t) => {
      const q = slowly((t - T1 - T2 * 0.6) / T3), mx = dl[0] * q, mz = dl[1] * q, done = smooth(L, L + 0.5, t), sw = hers ? 0 : smooth(T1, T1 + T2, t) * (1 - done), turn = hers ? lerp(p.at0.turn, a.turn, smooth(0, 0.3, t) * (1 - done)) : a.turn; put(p, { turn, ...(hers ? {} : { x: a.x + mx, z: a.z + mz, swing: sw, thrust: t < T1 ? 0.1 : 0.2 + 0.8 * bump(clamp((t - T1) / (T2 + T3))) ** 0.5 }) }); p.updateWorldMatrix(true, true)
      const g = e.clone().add(V(mx, 0, mz)), s = p.sway.worldToLocal(g.clone()), r = V(...p.rest), dir = s.clone().sub(r), far = dir.length(), out = t < T1 ? 1 - (1 - t / T1) ** 2 : 1 - done, reach = Math.max(0, far - 5 * k) * out, sag = t < T1 ? 0.5 : 0; dir.normalize(); p.claw.position.copy(r).addScaledVector(dir, reach); p.claw.rotation.y = -Math.atan2(dir.z, dir.x); p.claw.shut(smooth(T1 - 0.04, T1 + 0.1, t) * (1 - done)); p.claw.updateWorldMatrix(true, false)
      const h = p.claw.localToWorld(V(-0.8 * k, 0, 0)), w = at(p, r.x - 0.5 * k, r.y, 0); if (reach > 0.5) for (const z of [-0.35, 0.35]) { const o = V(0, 0, z * k * u), m = w.clone().lerp(h, 0.5).add(V(0, -sag * 3 * u, 0)); rope(w.clone().add(o), m.clone().add(o), 0.14 * k * u, 0.8); rope(m.clone().add(o), h.clone().add(o), 0.14 * k * u, 0.8) }
      if (pull) { const j = t - T1; put(pull, { x: p0.x + mx, z: p0.z + mz, still: j > 0, roll: j > 0 ? 0.25 * Math.exp(-j * 4) * Math.sin(j * 22) : 0, thrust: j > 0 && j < T2 + T3 ? 0.9 : 0.1 }); plumes(pull) } burst(g, t - T1, 3 * k * u, { ring: false, n: 8 }) } }
  },
  /** it draws back, lights everything and goes in head first */
  ram(p, { at: b = ahead(p, 2) } = {}) {
    const a = { ...p.at0 }, dx = b[0] - a.x, dz = b[1] - a.z, h = Math.atan2(dz, dx), D = Math.hypot(dx, dz), d = V(Math.cos(h), 0, Math.sin(h)), u = p.u, reach = D - 11 * u, T0 = 0.6, T1 = 0.18 + 0.16 * D / p.square, w = world(b).addScaledVector(d, -2.5 * u), way = (t) => { const c = -0.10 * p.square * smooth(0, T0, t), s = clamp((t - T0) / T1) ** 1.7; return { x: a.x + d.x * lerp(c, reach, s), z: a.z + d.z * lerp(c, reach, s), turn: a.turn + wrap(h - a.turn) * smooth(0, 0.3, t) } }; sound('charge', p); sound('crack', p, T0 + T1); const X = a.x + d.x * (reach - 0.16 * p.square), Z = a.z + d.z * (reach - 0.16 * p.square)
    return { len: T0 + T1 + 1, strike: T0 + T1, end: { x: X, z: Z, turn: h }, f: (t) => { const s = t - T0 - T1; if (s < 0) { const c = smooth(0, T0, t); put(p, { ...way(t), thrust: t < T0 ? 0.1 + 0.4 * c : 1.7, shake: t < T0 ? 0.22 * c * Math.sin(t * 90) : 0 }); wake(p, way, t, { k: t > T0 ? 1.3 : 0 }); if (t < T0) light.glow(at(p, -9, 0, 0), 13 * c * u, p.color, 0.5 * c) } else { const k = quick(s / 0.8), q = way(T0 + T1); put(p, { x: lerp(q.x, X, k), z: lerp(q.z, Z, k), turn: h, roll: 0.3 * Math.exp(-s * 4) * Math.sin(s * 16), thrust: 0.1 }) } burst(w, s, 11 * u, { seed: 4, n: 26, dir: d.clone().multiplyScalar(0.9) }); plates(w, s, 7 * u, 14, { drift: d }) } }
  },
  /** the ball leaves its fork, slowly, and takes the whole cell with it */
  bomb(p, { at: b = ahead(p, 1) } = {}) {
    p.extra ??= heavy(p.side); const x = p.extra, a = { ...p.at0 }, e = world(b), u = p.u, d = e.clone().sub(V(a.x, 0, a.z)).normalize(), D = Math.hypot(b[0] - a.x, b[1] - a.z), T0 = 0.25, T1 = 0.6 + 0.35 * D / p.square, L = T0 + T1; if (!x.parent) p.parent.add(x); sound('clank', p); sound('boom', p, L)
    return { len: L + 1.4, strike: L, end: { load: 0 }, f: (t) => { const s = t - T0, k = clamp(s / T1), r = bump(clamp((t - 0.1) / 1.2)); put(p, { load: s < 0 ? a.load : 0, x: a.x - d.x * 5 * u * r, z: a.z - d.z * 5 * u * r, pitch: 0.12 * r, thrust: 0.1 }); const m = at(p, 2.2, 0, 0).lerp(e, k ** 1.25); x.visible = s >= 0 && k < 1; x.position.copy(m); x.scale.setScalar(u); x.sway.rotation.set(0, 0, t * 2); if (x.visible) { light.glow(m.clone().add(V(0, 3.3 * u, 0)), (2 + Math.sin(t * 40)) * u, HOT, 1); light.streak(m.clone().addScaledVector(d, -12 * u * k), m, 1.6 * u, p.color, 0.35, 0.1); light.ring(e, p.square * 0.44, p.square * 0.012, p.color, 0.9 * k, p.them) } const q = t - L; burst(e, q, 17 * u, { seed: 2, n: 34 }); if (q > 0 && q < 1.4) { light.ring(e, p.square * 0.5 * (1 - (1 - clamp(q / 0.5)) ** 3), p.square * 0.03, WHITE, 0.8 * (1 - q / 1.4)); light.disc(e, p.square * 0.6, HOT, 0.5 * (1 - q / 1.4) ** 2) } } }
  },
  /** it leaves its rack behind it. what: the mines; at: their cell */
  lay(p, { what, at: b = ahead(p, -1) } = {}) {
    const a = { ...p.at0 }, T1 = 1.3, e = world(b), u = p.u; sound('tick', p); sound('tick', p, 0.4); sound('tick', p, 0.8); if (what) pose(what, { x: b[0], z: b[1], sunk: true })
    return { len: T1 + 0.5, strike: T1, holds: what, end: { load: 0 }, endPull: { sunk: false }, f: (t) => { const k = clamp(t / T1); put(p, { load: a.load * (1 - Math.ceil(k * 12) / 12), thrust: 0.3 }); if (!what) return; put(what, { show: true }); what.updateWorldMatrix(true, false); const h = what.worldToLocal(at(p, -9, 0, 0)); what.scatter((i) => { const q = quick((t - (i / 12) * (T1 - 0.4)) / 0.75), s = what.spots[i]; const w = [lerp(h.x, s[0], q), lerp(0, s[1], q), lerp(h.z, s[2], q), q > 0.002 ? 1 : 0.001]; if (q > 0.002 && q < 1) light.glow(what.localToWorld(V(...w)), 2.4 * u, p.color, 0.9); return w }) } }
  },
  /** a torpedo arrives */
  strike(p, { at: b = ahead(p, p.at0.run || 2) } = {}) {
    const a = { ...p.at0 }, dx = b[0] - a.x, dz = b[1] - a.z, D = Math.hypot(dx, dz), h = Math.atan2(dz, dx), u = p.u, T1 = 0.25 + 0.17 * D / p.square, e = world(b), d = V(Math.cos(h), 0, Math.sin(h)), way = (t) => { const s = clamp(t / T1) ** 1.35; return { x: a.x + dx * s, z: a.z + dz * s, turn: h } }; sound('torpedo', p); sound('boom', p, T1)
    return { len: T1 + 1.3, strike: T1, end: { sunk: true, run: 0 }, f: (t) => { const s = t - T1; if (s < 0) { put(p, { show: true, ...way(t), thrust: 1.6 }); wake(p, way, t, { long: 0.6, k: 1.4 }) } else put(p, { hide: true }); burst(e, s, 14 * u, { seed: 6, n: 30, dir: d.clone().multiplyScalar(0.5) }); plates(e, s, 9 * u, 18, { drift: d }) } }
  },
  /** a tug puts its bow against her and gives all it has. at: the point it leans on */
  lean(p, { at: b = ahead(p, 0.5), seconds = 3 } = {}) {
    const a = { ...p.at0 }, dx = b[0] - a.x, dz = b[1] - a.z, h = Math.atan2(dz, dx), u = p.u, D = Math.hypot(dx, dz) - 1.55 * u, T1 = 0.3 + 0.5 * D / p.square, d = V(Math.cos(h), 0, Math.sin(h)), way = (t) => { const s = smooth(0, 1, t / T1); return { x: a.x + d.x * D * s, z: a.z + d.z * D * s, turn: a.turn + wrap(h - a.turn) * smooth(0, 0.4, t / T1) } }; sound('hum', p, T1)
    return { len: T1 + seconds, strike: T1, end: { ...way(T1), lean: 1 }, f: (t) => { const s = t - T1, k = smooth(0, 0.7, s); put(p, { ...way(t), line: smooth(0.3, 1, t / T1), thrust: s < 0 ? 0.5 : 0.1 + 1.1 * k, still: s > 0, shake: s > 0 ? 0.02 * k * Math.sin(t * 80) : 0 }); if (s < 0) wake(p, way, t); else press(p, k) } }
  },
  /** the anchor goes out on its chain and takes hold. at: the cell it holds */
  drop(p, { at: b } = {}) { const q = b && p.worldToLocal(world(b)); p.at0.to = q ? [q.x, q.z] : [120, 0]; const T1 = 1.7; sound('chain', p); sound('boom', p, T1); return { len: T1 + 1.2, strike: T1, end: { down: 1 }, f: (t) => { const s = t - T1; put(p, { down: clamp(t / T1) ** 1.3, slack: 1 - smooth(-0.3, 0.8, s) }); const w = p.fluke.getWorldPosition(V()); if (s < 0) light.glow(w, 7 * real(p), p.color, 0.5); else hold(p, quick(s / 0.7)); burst(w, s, 11 * real(p), { n: 16, color: p.color }) } } },
  haul(p) { const T1 = 2.4; sound('chain', p); return { len: T1, end: { down: 0 }, f: (t) => { put(p, { down: 1 - slowly(t / T1), slack: 0.25 * bump(t / T1) }); if (t < 0.4) hold(p, 1 - t / 0.4) } } },
  /** thrusters: a breath, then a wall of light down one side */
  thrust(p, { seconds = 2.6 } = {}) { sound('deep', p); return { len: seconds + 1.4, strike: 0.7, f: (t) => { put(p); jets(p, 0.12 * smooth(0, 0.4, t) + 0.88 * smooth(0.45, 0.9, t) * (1 - smooth(seconds, seconds + 1.2, t))) } } },
}
/** where a shot from outside meets a part */
const FACE = { plating: [22, -12, 0], hangar: [19, 7, 0], thruster: [16, 4, 0], claw: [6, 6, 0] }
const mouth = (p, k) => { if (p.kind === 'hangar') { light.glow(at(p, 4, 5, 0), 24 * real(p) * k, COLOR.lamp, 0.45 * k, { core: 0 }); burn(at(p, 12, 6, 0), 0.25 * k, 14 * real(p), COLOR.lamp) } if (p.kind === 'carrier') for (const x of [-6, 0, 6]) light.glow(at(p, x, 1, 0), 7 * p.u * k, COLOR.lamp, 0.35 * k, { core: 0 }) }
/** a turret: it turns, and then one barrel after another. A flash that lights the deck, a long recoil */
function salvo(p, { at: b = ahead(p, 3) } = {}) {
  const q = p.ship ? p.ship.worldToLocal(world(b)) : world(b), a = p.at0.aim, goal = wrap(Math.atan2(q.z - p.at0.z, q.x - p.at0.x) - p.at0.turn), d = wrap(goal - a), T0 = Math.abs(d) < 0.02 ? 0.1 : 0.45 + Math.abs(d) * 0.8, n = p.barrels.length, gap = n === 3 ? 0.17 : 0.11, e = world(b), u = real(p), T1 = 0.3; for (let i = 0; i < n; i++) sound('gun', p, T0 + i * gap)
  return { len: T0 + n * gap + 1.5, strike: T0 + T1, end: { aim: goal }, f: (t) => { const s = t - T0, kick = p.barrels.map((_, i) => { const r = s - i * gap; return r < 0 ? 0 : r < 0.05 ? r / 0.05 : 1 - smooth(0.05, 1, r) }); put(p, { aim: a + d * smooth(0, 1, t / T0), kick }); p.top.updateWorldMatrix(true, true)
    for (let i = 0; i < n; i++) { const r = s - i * gap; if (r < 0) continue; const m = p.top.localToWorld(V(...p.muzzles[i])), f = V(1, 0, 0).transformDirection(p.top.matrixWorld), w = e.clone().add(V((rnd(i, 1) - 0.5) * 12, 0, (rnd(i, 2) - 0.5) * 12).multiplyScalar(u)), k = Math.max(0, 1 - r / 0.4) ** 2; light.streak(m.clone().addScaledVector(f, (6 + 26 * (1 - k)) * u), m, 3.4 * u, HOT, k * 1.2, 1.8); light.glow(m, 13 * u, HOT, k); burn(m, k * 1.4, 26 * u); shot(m, w, r, T1, { w: 0.9 * u, color: p.color, flash: 4 }); burst(w, r - T1, 10 * u, { seed: i, n: 16 }); plates(w, r - T1, 6 * u, 6, { seed: i }) } } }
}
/** a full side of hers: gun after gun from bow to stern, and the row they fired into is light and dust */
export const ROW = { first: 0.3, each: 0.2 } // when only some rows of her side fire: the breath before, and from one row to the next; a shot lands as the next row fires
function rowsOf(p, { side: s, rows, power = 1 }) {
  const k = s === 'right' ? 1 : -1, u = p.u, n = 6 + 2 * power, L = 300 / 7, big = 0.8 + 0.28 * power; rows.forEach((_, i) => sound('gun', p, ROW.first + i * ROW.each)); if (rows.length > 4) sound('side', p, ROW.first)
  return { len: ROW.first + rows.length * ROW.each + 2.6, strike: ROW.first + ROW.each, f: (t) => { const all = rows.length * ROW.each; put(p, { roll: -k * 0.004 * rows.length * smooth(ROW.first, ROW.first + all, t) * (1 - smooth(ROW.first + all, ROW.first + all + 1.6, t)) }); const f = at(p, 0, 0, k).sub(at(p, 0, 0, 0)).normalize()
    rows.forEach((row, i) => { const x0 = row.x * L, r0 = t - ROW.first - i * ROW.each, glow = smooth(0, ROW.first, t) * (r0 < 0 ? 1 : 0); if (glow) light.glow(at(p, x0, -6, k * 66), 16 * u * glow, HOT, 0.7 * glow); if (r0 < 0) return
      for (let j = 0; j < n; j++) { const r = r0 - (j % 4) * 0.012, x = x0 + ((j + 0.5) / n - 0.5) * L * 0.86, m = at(p, x, -4 - (j % 2) * 7, k * 65), w = at(p, x0 + ((j + 0.5) / n - 0.5) * L * 0.62, 0, k * (64 + 50 * (row.cells - 0.35 - 0.3 * rnd(j, i)))); w.y = 0; const g = Math.max(0, 1 - r / 0.55) ** 2; light.streak(m.clone().addScaledVector(f, (10 + 30 * (1 - g)) * u * big), m, 4.4 * u * big, HOT, g * 1.3, 1.9); light.glow(m.clone().addScaledVector(f, 10 * u), 20 * u * big, HOT, g); if (j === 2) burn(m, g * 1.8, 50 * u * big)
        shot(m, w, r, ROW.each, { w: 1.4 * u * big, color: p.color, flash: 3 }); burst(w, r - ROW.each, 11 * u * big, { seed: i * 9 + j, n: 7, ring: false, lit: j === 1 }); const d = r - ROW.each - 0.04; if (d > 0 && d < 2.4 && j % 2) light.disc(w, (14 + 9 * d) * u, '#ffb070', 0.16 * (1 - d / 2.4) ** 1.5) } }) } }
}
/** lines: [[from, to], ...] in the world, when her guns do not fire straight out: each gun takes the next of them */
function side(p, { side: s = 'right', cells = 3, guns = 56, lines, rows, power } = {}) {
  if (rows) return rowsOf(p, { side: s, rows, power })
  const k = s === 'right' ? 1 : -1, u = p.u, gap = 0.04, out = V(0, 0, k); sound('side', p)
  return { len: guns * gap + 3.4, strike: 0.9, f: (t) => { put(p, { roll: -k * 0.016 * smooth(0.2, 1.8, t) * (1 - smooth(2.4, 5, t)) }); const f = at(p, out.x, 0, out.z).sub(at(p, 0, 0, 0)).normalize()
    for (let i = 0; i < guns; i++) { const x = 150 - i / (guns - 1) * 300, r = t - i * gap; if (r < 0) continue; const l = lines?.[Math.min(lines.length - 1, Math.floor(i / guns * lines.length))], j = l && 0.55 + rnd(i, 3) * 0.3, e = l && 0.25 + 0.75 * rnd(i, 2), m = l ? V(l[0][0], 6, l[0][1]) : at(p, x, -4 - (i % 2) * 7, k * 65), w = l ? V(lerp(l[0][0], l[1][0], e) + (rnd(i, 1) - 0.5) * 20 * u, 0, lerp(l[0][1], l[1][1], e) + (rnd(i, 4) - 0.5) * 20 * u) : at(p, x + (rnd(i, 1) - 0.5) * 12, 0, k * (64 + 50 * (cells - rnd(i, 2) * 0.95))); w.y = 0; if (l) { f.set(l[1][0] - l[0][0], 0, l[1][1] - l[0][1]).normalize(); m.addScaledVector(f, j * 50 * u) } const g = Math.max(0, 1 - r / 0.55) ** 2; light.streak(m.clone().addScaledVector(f, (8 + 26 * (1 - g)) * u), m, 5 * u, HOT, g * 1.3, 1.9); light.glow(m.clone().addScaledVector(f, 10 * u), 26 * u, HOT, g); if (i % 5 === 0) burn(m, g * 1.6, 44 * u)
      shot(m, w, r, 0.32, { w: 1.5 * u, color: p.color, flash: 3 }); burst(w, r - 0.32, 15 * u, { seed: i, n: 9, ring: false, lit: i % 7 === 3 }); const d = r - 0.36; if (d > 0 && d < 2.8) light.disc(w, (18 + 9 * d) * u, '#ffb070', 0.16 * (1 - d / 2.8) ** 1.5) } } }
}
/** what a piece knows */
export const motions = (kind) => ({ fighters: ['move', 'fire', 'turn', 'hit', 'sink', 'smash', 'launch', 'land'], corvette: ['move', 'fire', 'open', 'close', 'turn', 'hit', 'sink', 'smash'], bomber: ['move', 'bomb', 'turn', 'hit', 'sink', 'smash', 'launch', 'land'], carrier: ['open', 'close', 'move', 'turn', 'hit', 'sink', 'smash'], tow: ['hook', 'move', 'turn', 'hit', 'sink', 'smash'], rammer: ['ram', 'move', 'turn', 'hit', 'sink', 'smash'], layer: ['lay', 'move', 'turn', 'hit', 'sink', 'smash'], torpedo: ['launch', 'move', 'strike', 'turn', 'hit', 'sink', 'smash'], tug: ['lean', 'move', 'turn', 'hit', 'sink'], tugs: ['lean', 'move', 'turn', 'hit', 'sink', 'smash'], mines: ['sink'], her: ['fire', 'move', 'turn', 'hit'], turret: ['fire', 'aim', 'hit'], twin: ['fire', 'aim', 'hit'], hangar: ['open', 'close', 'hit'], claw: ['hook', 'hit'], plating: ['hit'], thruster: ['thrust', 'hit'], anchor: ['drop', 'haul'] })[kind] ?? []
/** play a motion. The promise is kept when it is over; what is asked while one plays waits its turn. o.strike is called at the moment it arrives */
export function play(p, motion, o = {}) { const go = () => new Promise((done) => { const m = M[motion](p, o); p.act = { ...m, t0: null, done, told: false, tell: o.strike } }); return p.queue = p.queue.then(go) }
/** a carrier or a hangar opens, lets a flight out to a cell, and closes */
export function send(p, what, { to = ahead(p, 1.5) } = {}) { pose(what, { sunk: true }); return play(p, 'open').then(() => { p.at0.load = 0; const w = at(p, p.part ? 14 : 2, 0, 0); return Promise.all([play(what, 'launch', { from: [w.x, w.z], to, high: p.part ? 1.7 : 0.05 }), play(p, 'close')]) }) }
function step(p) {
  const a = p.act; if (!a) return rest(p); a.t0 ??= clock; const t = rush ? 1e8 : (clock - a.t0) * tempo; if (!a.told && t >= (a.strike ?? 1e9)) { a.told = true; a.tell?.() } if (a.holds) a.holds.held = p
  if (t < a.len) return a.f(t); if (a.holds) { a.holds.held = null; if (a.endPull) Object.assign(a.holds.at0, a.endPull) } p.act = null; Object.assign(p.at0, a.end); rest(p); a.done()
}
/** is it in a scene that is drawn at all */
const shown = (p) => { for (let q = p.parent; q; q = q.parent) { if (!q.visible) return false; if (q.isScene) return true } return false }
/** everything as it is at this second. Call it before every picture */
export function frame(camera, seconds) {
  clock = seconds; eye.setFromMatrixPosition(camera.matrixWorld); light.begin(); burning = []; let busy = false; for (const p of [...all].sort((a, b) => (b.kind === 'her') - (a.kind === 'her'))) if (p.act || shown(p)) { if (p.act) busy = true; step(p) } if (rush && !busy) rush--
  for (const p of all) { if (!p.visible || p.at0.sunk && !p.act || !shown(p)) continue; plumes(p); const u = real(p); if (p.dark < 0.5) p.lamps.forEach(([x, y, z, s], i) => light.glow(at(p, x, y, z), s * 1.5 * u, COLOR.lamp, 0.35 + 0.65 * Math.max(0, Math.sin(clock * 2.6 + p.seed * 3 + i * 2)) ** 6)); if (p.mark && !p.act?.end?.sunk) { const w = p.getWorldPosition(V()); light.ring(w, p.square * 0.40, p.square * 0.006, p.color, p.them ? 0.55 : 0.36, p.them) } }
  burning.sort((a, b) => b.power * b.reach - a.power * a.reach); lamps.forEach((l, i) => { const f = burning[i]; l.intensity = f ? f.power * f.reach * f.reach * 5 : 0; if (f) { l.position.copy(f.w); l.position.y += f.reach * 0.3; l.color.set(f.color); l.distance = f.reach * 7 } }); light.end(clock)
}
