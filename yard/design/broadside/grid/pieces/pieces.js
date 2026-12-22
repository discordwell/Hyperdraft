// pieces.js: the pieces of the new board. make() one, pose() it, play() a motion, and call frame() on every frame. README.md has the rest.
import * as T from 'three'
import { clamp, smooth, lerp, rng, flash, clearFlashes, Geo } from '../../../../games/broadside/client/board/look/kit.js'
import { part } from '../../../../games/broadside/client/board/look/ships.js'
import { Fx, heave, crash } from '../../../../games/broadside/client/board/look/effects.js'
import { Paint, PAINT, curve, along } from '../../../../games/broadside/client/board/look/road.js'
import { MODELS, METRES, TINT, CELL, DECK, LINKS, FLIGHT, cellAt, flyingHook, bomb } from './models.js'
import { Wet } from './wet.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI, H = PI / 2
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), bump = (t) => t <= 0 || t >= 1 ? 0 : Math.sin(t * PI)
// ---------------------------------------------------------------- how each one goes. slow: seconds for one cell; the small ones are away at once and turn on the spot, she takes her time
const KIND = {
  fighters: { slow: 0.42, fly: 0.3 }, torpedo: { slow: 0.5 }, tug: { slow: 0.7, mouths: [[1.3, 0.8, 0, 0]] }, bomber: { slow: 0.85, fly: 0.1, mouths: [[1.8, 2.2, 0, 0]] }, tow: { slow: 0.85, mouths: [[1.9, 0.9, 0, 0]] }, rammer: { slow: 0.6, mouths: [[2.3, 0.8, 0, 0]] },
  layer: { slow: 0.85, mouths: [[2.2, 0.9, 0, 0]] }, corvette: { slow: 0.8, mouths: [[1.0, 1.25, -1.5, -H], [1.0, 1.25, 1.5, H]] }, carrier: { slow: 1.1, mouths: [[3.1, 1.1, 0, 0]] }, her: { slow: 5.5, mouths: [[35, 6, 0, 0]] }, mines: {},
}
export { METRES }
export const SMALL = ['fighters', 'corvette', 'bomber', 'carrier', 'tow', 'rammer', 'layer', 'torpedo', 'tug'], PARTS = ['turret', 'twin', 'hangar', 'towbar', 'plating', 'anchor', 'thruster', 'chute'], KNOWN = ['cone', 'person', 'car', 'lamp', 'house']
const STILL = new Set(['mines', ...KNOWN])
const all = new Set(), layer = {}, WHITE = '#ffffff'
let clock = 0, tempo = 1

/** a new piece, at its true size: a cell of the board is a hundred metres. side: 'you' | 'them'; square: how wide a cell is in your scene; mark: friend or foe painted on the road under it */
export function make(kind, { side = 'you', square = 4, mark = true } = {}) {
  const p = MODELS[kind](side); p.kind = kind; p.side = side; p.square = square; p.seed = all.size * 1.37 + kind.length; mark &&= !STILL.has(kind) && kind !== 'her'
  p.u = square / CELL; p.f = square / 4 * (kind === 'her' || p.part ? 2 : 0.5) // u: its scale, the same for everything; f: how large its smoke and light are
  p.scale.setScalar(p.u); p.rotation.order = 'YXZ'; p.at0 = { x: 0, z: 0, turn: 0, hurt: 0, open: 0, load: 1, aim: 0, n: FLIGHT, sunk: false, run: 0 }; p.queue = Promise.resolve(); p.off = {}
  if (mark && !p.part) { p.mark = new Paint({ order: -33, y: 0.05 / p.u }); p.add(p.mark); base(p) }
  all.add(p); pose(p, {}); return p
}
/** friend or foe, painted on the road under it: a closed mint line, or red teeth */
function base(p, run = 0) {
  const m = p.mark.clear(), S = CELL, r = 0.40 * S, you = p.side === 'you'
  if (you) m.ring(0, 0, r, { w: 0.018 * S, color: PAINT.you, k: 0.8 }); else m.ring(0, 0, r, { w: 0.036 * S, style: 'teeth', period: 0.10 * S, color: PAINT.them, k: 0.95 })
  if (run) { const a = r + 0.10 * S, b = run * S; m.stroke([[a, 0], [(a + b) / 2, 0], [b - 0.1 * S, 0]], you ? { w: 0.08 * S, style: 'chevron', period: 0.30 * S, color: PAINT.you } : { w: 0.10 * S, style: 'teeth', period: 0.26 * S, color: PAINT.them, k: 1.1 }); m.ring(b, 0, 0.15 * S, { w: 0.025 * S, color: you ? PAINT.you : PAINT.them, k: 1 }) }
  m.done(); p.ran = run
}
/** put it somewhere, at rest: { x, z, turn } in the world, and hurt 0..1, open 0..1 (roof, gates, door), load 0..1 (the bomb), aim (a turret's angle), n (scooters left), down 0..1 (the anchor), run (squares a torpedo will go: painted ahead) */
export function pose(p, o = {}) { Object.assign(p.at0, o); if (p.at0.sunk && !('sunk' in o) && ('x' in o || 'z' in o)) p.at0.sunk = false; rest(p, clock); return p }
/** bolt a part on a cell of her deck: col 0 the left side, 1 the middle, 2 the right; row 0 next to the bow. It looks out over its own side unless told otherwise */
export function bolt(ship, p, col, row, turn = [-H, 0, H][col]) { const [x, z] = cellAt(col, row); ship.sway.add(p); p.ship = ship; p.square = ship.square; p.f = ship.f; p.u = 1; p.scale.setScalar(1); (ship.bolts ??= []).push(p); return pose(p, { x, z, y: DECK, turn }) }
/** take it off the board for good */
export function drop(p) { all.delete(p); p.act = null; p.fly?.removeFromParent(); p.removeFromParent(); const b = p.ship?.bolts; if (b) b.splice(b.indexOf(p), 1) }
/** where a point of its own is in the world */
const at = (p, x, y, z) => p.sway.localToWorld(V(x, y, z))
const ways = (p, a = 0) => { const d = V(1, 0, 0).transformDirection(p.matrixWorld); return a ? d.applyAxisAngle(V(0, 1, 0), -a) : d }
export const middle = (p) => { p.updateWorldMatrix(true, true); return at(p, 0, p.kind === 'bomber' ? 2.2 : p.kind === 'fighters' ? 1.5 : p.part ? 2 : 0.6, 0) }

// ---------------------------------------------------------------- how it stands
/** everything about a piece at one moment; what a motion does not say is as it rests */
function put(p, o = {}) {
  const a = p.at0, x = o.x ?? a.x, z = o.z ?? a.z, t = clock + p.seed, K = KIND[p.kind] ?? {}, bob = p.ship || o.still || STILL.has(p.kind) ? 0 : p.kind === 'her' ? 0.03 : 1
  p.sway.scale.set(1, 1, 1); p.position.set(x, (o.y ?? 0) + (a.y ?? 0), z); p.rotation.set(0, -(o.turn ?? a.turn), 0); p.scale.setScalar(p.u * Math.max(0.001, o.size ?? 1))
  p.sway.position.set(0, (K.fly ? 0.12 * Math.sin(t * 1.9) : 0.05 * Math.sin(t * 2.1)) * bob + (o.up ?? 0) / p.u, 0); p.sway.rotation.set((o.roll ?? 0) + 0.035 * bob * Math.sin(t * 1.7), 0, (o.pitch ?? 0) + 0.028 * bob * Math.sin(t * 1.4 + 1), 'YZX')
  p.visible = o.hide ? false : !a.sunk || !!o.show; p.open?.(o.open ?? a.open); p.load?.(o.load ?? a.load); p.aim?.(o.aim ?? a.aim, o.kick ?? 0); p.kick?.(o.kick ?? 0); if (p.kind === 'anchor') hang(p, o.down ?? a.down ?? 0, o.swing ?? 0); if (p.kind === 'chute') cloth(p, o.open ?? a.open, o.loose ?? 0); p.spin?.(clock * (o.rev ?? 1)); if (p.mark) p.mark.visible = !o.show
  if (p.kind === 'fighters') for (let i = 0; i < FLIGHT; i++) fly(p, i, 0, {})
  p.blink(o.blink ?? 0); p.updateMatrixWorld(true); return p
}
/** a scooter of a flight is never still: it goes round with the others (form 0) or holds its place in the line (form 1), and more on top of that */
function fly(p, i, form, { x = 0, y = 0, z = 0, yaw = 0, roll = 0, k = 1 }) {
  const t = clock * 1.5 + p.seed + i * 6.2832 / FLIGHT, [px, pz] = p.places[i], g = 1 - form, R = 2.0 + 0.5 * Math.sin(t * 0.7 + i * 2), cx = Math.cos(t) * R, cz = Math.sin(t) * R * 0.85, h = Math.atan2(Math.cos(t) * 0.85, -Math.sin(t))
  p.at(i, cx * g + px * form - px + x, 0.35 * Math.sin(t * 1.3 + i * 2.1) * (0.4 + 0.6 * g) + y, cz * g + pz * form - pz + z, wrap(h) * g + yaw, 0.6 * g + roll, i < p.at0.n ? k : 0.001)
}
/** what is seen of a scooter from a kilometre up: a spark, and the line it leaves */
function motes(p, t) {
  const { fx } = layer, c = TINT[p.side].glow, k = p.f; for (let i = 0; i < FLIGHT; i++) { const w = p.where[i], o = p.old[i]; if (w.k < 0.1 || !p.visible) { o.length = 0; continue } const q = p.sway.localToWorld(w.p.clone()); if (o.length && (t < o[o.length - 1].t || o[o.length - 1].p.distanceTo(q) > p.square)) o.length = 0
    o.push({ t, p: q }); while (o.length && t - o[0].t > 0.34) o.shift(); for (let j = 1; j < o.length; j++) { const a = 1 - (t - o[j].t) / 0.34; fx.streak(o[j - 1].p, o[j].p, k * 0.11 * (0.3 + 0.7 * a), c, 0.85 * a) } fx.flare(q, k * 0.26, c, { k: 1, turn: i, points: 2 }); fx.flare(q, k * 0.15, '#ffffff', { k: 1, turn: i, points: 0 }) }
}
function rest(p, t) {
  put(p); if (p.at0.sunk || STILL.has(p.kind)) return; if (p.mark && p.ran !== p.at0.run) base(p, p.at0.run)
  if (!p.part) { if (p.kind === 'torpedo') swim(p, 0.25); p.lamps({ red: Math.sin(t * 9) > 0 ? 1 : 0.1, beacon: 0.5 + 0.5 * Math.sin(t * 7 + p.seed), head: 1 }) }
  if (!layer.wet) return; if (p.at0.lean) churn(p, t, 1); if (p.kind === 'her') hem(p, 0.25)
  if (p.at0.hurt > 0.3 && !p.ship && p.kind !== 'her') for (let i = 0; i < 5; i++) { const q = ((t * 0.7 + i / 5) % 1); layer.fx.puff(at(p, -0.6, 1.2, 0).add(V(q * 0.4, q * 1.6, -q * 0.2).multiplyScalar(p.f)), (0.12 + q * 0.4) * p.f, '#7a62ae', { alpha: 0.7 * (1 - q) * p.at0.hurt, age: q, seed: i * 0.3 }) }
}
/** the street round her hull, always a little troubled; k: how fast she goes */
function hem(p, k) { const r = rng(5); for (let i = 0; i < 26; i++) { const a = r(), s = r() < 0.5 ? -1 : 1, x = 33 - a * 68, m = p.localToWorld(V(x, 0, s * (15.4 - (x > 30 ? (x - 30) * 1.1 : 0)))), q = (clock * 0.12 + r()) % 1; layer.wet.foam(m, p.u * (2.2 + 2.5 * q) * (0.7 + k), 0.15 + q * 0.8, { k: 0.35 + 0.5 * k, seed: i }) } }
/** a torpedo in the street: a long puddle with the thing half in it */
const swim = (p, k) => { const w = layer.wet; if (!w) return; const m = p.getWorldPosition(V()), a = -p.rotation.y, d = V(Math.cos(a), 0, Math.sin(a)), L = p.len * p.u; w.put('pool', m.x - d.x * L * 0.08, m.z - d.z * L * 0.08, L * 0.72, L * 0.30, { a, color: '#e8f2ff', k: 0.9, seed: p.seed }); wake(p, k) }
const wake = (p, k) => { const w = layer.wet; if (!w || k <= 0.02) return; const h = -p.rotation.y, W = p.wid * p.u, b = p.localToWorld(V(p.len * 0.42, 0, 0)); w.vee(b, h, p.len * p.u * (0.55 + 0.75 * k), W * (0.55 + 0.5 * k), clamp(k * 1.1), { seed: p.seed }) }
/** plates off, soot on: only what is not a swarm shows it */
const hurt = (p, k) => { if (p.kind === 'fighters' || p.part || STILL.has(p.kind)) return; for (const b of p.bodies) { b.state.setXYZW(0, 0, k * 0.8, k * 0.8, 1); b.state.needsUpdate = true } if (p.plates.length) p.damage({ left: k, right: k * 0.7, bow: k * 0.6 }) }

// ---------------------------------------------------------------- bits of motion that several share
const splash = (p0, t, k, seed = 1) => { // water thrown up by something heavy: a crown, drops, rings that run out
  if (t < 0 || t > 2.2) return; const { fx, wet } = layer, r = rng(seed * 71)
  for (let i = 0; i < 3; i++) { const a = (t - i * 0.16) / 1.5; if (a > 0 && a < 1) wet.ring(p0, k * (0.6 + 2.6 * Math.sqrt(a)), a, { k: 0.95, seed: i }) } wet.foam(p0, k * (0.8 + 0.9 * smooth(0, 0.5, t)), clamp(t / 1.9), { k: 0.95, seed })
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + r(), o = 0.5 + r() * 0.7, h = 2.2 + r() * 1.7, q = V(p0.x + Math.cos(a) * o * k * (0.5 + t), 0, p0.z + Math.sin(a) * o * k * (0.5 + t)); q.y = k * (h * t - 3.4 * t * t); if (q.y > 0) fx.puff(q, k * (0.24 + 0.22 * t), '#f2f7ff', { alpha: 0.95, age: clamp(t * 0.5), seed: i * 0.17 }) }
}
const burst = (p0, t, k, { seed = 1, color = '#ffd76a', big = 1 } = {}) => { // something goes off
  if (t < 0 || t > 2.6) return; const { fx } = layer, r = rng(seed * 37)
  if (t < 0.34) { fx.flare(p0, k * (2.0 + t * 8) * big, color, { k: 1 - t / 0.34, turn: seed, points: 11 }); fx.flare(p0, k * (1.3 + t * 5) * big, '#ff7d92', { k: 1 - t / 0.34, turn: seed + 0.7, points: 7 }); flash(p0, '#ffc98a', 5 * big * (1 - t / 0.34), 3 * k) }
  for (let j = 0; j < 2; j++) { const a = t - j * 0.12, q = clamp(1 - a / 0.7); if (a > 0 && q > 0) layer.wet.ring(p0, k * (0.6 + (1 - Math.exp(-a * 3.4)) * 3.4 * big), 1 - q, { k: 1, color: j ? WHITE : '#ffe9b0', seed: j }) }
  for (let i = 0; i < 9 * big; i++) { const a = r() * 6.283, o = r(), g = (1 - Math.exp(-t * 3)) * (0.5 + o * 1.3) * k * big, q = clamp(t / (1.2 + r() * 1.1)); if (q < 1) fx.puff(V(p0.x + Math.cos(a) * g, p0.y + k * (0.2 + t * (0.5 + o * 0.6)), p0.z + Math.sin(a) * g), k * (0.35 + 0.6 * Math.sqrt(t)) * (0.7 + 0.3 * big), ['#fff1ea', '#e3cff5', '#c9b2ea'][i % 3], { alpha: 0.9 * (1 - q * q), age: q, hot: Math.max(0, 1 - t * 3), seed: i * 0.23 }) }
}
const bits = (p, p0, t, dir, n, k, seed = 1) => { if (t < 0 || t > 3) return; const r = rng(seed * 53), C = TINT[p.side]; for (let i = 0; i < n; i++) { const a = dir + (r() - 0.5) * 2.2, v = 1 + r() * 2.2, h = 2 + r() * 2.2, s = Math.min(t, h / 3.6), q = V(p0.x + Math.cos(a) * v * s * k, Math.max(0.05, p0.y + k * (h * s - 3.6 * s * s)), p0.z + Math.sin(a) * v * s * k); if (t < 1.7 + r()) layer.fx.shard(q, [s * (4 + r() * 5), r() * 6, s * 5], V(0.34 + r() * 0.3, 0.10, 0.24).multiplyScalar(k), [C.hull, C.light, C.top][i % 3]) } }
/** a honk from here to there: a slug of light, bands of sound, cotton out of the mouth. t = 0 it leaves; FLY later it lands */
export const FLY = 0.38
const shot = (m, to, t, k, { bands = 3, cotton = true, seed = 1, late = 0, long = 1 } = {}) => {
  if (t < 0 || t > 2.4 * long) return; const { fx } = layer, d = to.clone().sub(m), dist = d.length(); d.normalize(); const a = Math.atan2(d.z, d.x)
  if (t < 0.22) { const q = 1 - t / 0.22; fx.flare(m.clone().addScaledVector(d, k * (0.35 + t * 2)), k * (0.95 + t * 4), '#ffcf6a', { k: q * 1.15, turn: seed * 1.7, points: 10 }); fx.flare(m, k * 0.55, '#fff3cf', { k: q, points: 6 }); flash(m, '#ffc98a', 3 * q, 2 * k) }
  if (t < FLY) { const q = t / FLY, g = (z) => m.clone().addScaledVector(d, dist * clamp(z)); fx.streak(g(q - Math.min(0.4, 1.8 * k / dist)), g(q), 0.15 * k, '#ffd76a', 1) }
  for (let j = 0; j < bands; j++) { const b = t - late - j * 0.09 * long, q = clamp(1 - b / (0.8 * long)); if (b > 0 && q > 0) fx.sound(V(m.x - d.x * k * 0.5, 0.9 * k, m.z - d.z * k * 0.5), k * (0.9 + dist / k * 0.95 * (1 - Math.exp(-b * 3))), a, 0.62, { w: 0.26 * k * (0.4 + 0.6 * q), k: q, color: j % 2 ? WHITE : '#ffdf6a' }) }
  if (cotton) for (let j = 0; j < 4; j++) { const q = clamp(t / ((1.0 + j * 0.3) * long)), s = rng(seed * 9 + j); if (q < 1) fx.puff(m.clone().addScaledVector(d, k * (0.25 + (1 - Math.exp(-t * 3)) * (0.5 + j * 0.42))).add(V((s() - 0.5) * 0.4 * t * k, t * 0.4 * k, (s() - 0.5) * 0.4 * t * k)), k * (0.22 + 0.4 * Math.sqrt(t)), '#fff4f2', { alpha: 0.9 * (1 - q * q), age: q, hot: Math.max(0, 1 - t * 4), seed: j * 0.3 + seed }) }
}
const rope = (a, b, sag, k) => { const n = 9, q = (i) => { const s = i / n, v = a.clone().lerp(b, s); v.y = Math.max(0.05, v.y - sag * 4 * s * (1 - s)); return v }; for (let i = 0; i < n; i++) { const u = q(i), w = q(i + 1), d = w.clone().sub(u), l = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(1, 0, 0), d.normalize())); layer.fx.shard(u.lerp(w, 0.5), [e.x, e.y, e.z], V(l * 1.06, 0.075 * k, 0.075 * k), '#ffe2a8') } }
/** slow away, slow to stop: what heavy things do; w: how heavy, 0..1 */
/** the way small things go: away at once, and a short stop */
const light = (t) => 1 - Math.pow(1 - t, 2.4) * (1 + 0.6 * t)
const ease = (p) => p.kind === 'her' ? (q) => heavy(q, 1) : light
const heavy = (t, w) => { const s = t * t * (3 - 2 * t), q = t * t * t * (t * (t * 6 - 15) + 10); return lerp(s, q, w) }
const speed = (f, t, d = 0.01) => (f(Math.min(1, t + d)) - f(Math.max(0, t - d))) / (2 * d)
const far = (o, a, p) => Math.max(0.3, Math.hypot(o.to[0] - a.x, o.to[1] - a.z) / p.square)
const spot = (p, n = 2) => { const d = ways(p), m = p.getWorldPosition(V()); return [m.x + d.x * p.square * n, m.z + d.z * p.square * n] }
const aimed = (p, o, y = 0.7) => { const [x, z] = o.at ?? spot(p); return V(x, y * p.square * 0.25, z) }
/** which of its horns can look at a place best */
const mouth = (p, to) => { const l = KIND[p.kind].mouths, m = p.getWorldPosition(V()), a = Math.atan2(to.z - m.z, to.x - m.x) + p.rotation.y; return l.slice().sort((s, q) => Math.abs(wrap(a - s[3])) - Math.abs(wrap(a - q[3])))[0] }

// ---------------------------------------------------------------- the motions. Each: len(p, o) in seconds; strike(p, o): when what it does arrives; at(p, t, o, a): draw it at time t, a = the pose it began in; end(p, o, a): the pose it leaves
const M = {
  move: {
    len: (p, o, a) => KIND[p.kind].slow * Math.pow(far(o, a, p), 0.7),
    at(p, t, o, a, L) {
      const turn = o.turn ?? a.turn, f = ease(p), k = clamp(t / L), D = wrap(turn - a.turn), bend = Math.abs(D) > 0.05, go = Math.atan2(o.to[1] - a.z, o.to[0] - a.x), pts = o.pts ??= bend ? curve(a.x, a.z, a.turn, o.to[0], o.to[1], turn, { n: 24, pull: 0.5 }) : [[a.x, a.z], [o.to[0], o.to[1]]], dist = far(o, a, p) * p.square, K = KIND[p.kind], big = p.kind === 'her'
      const q = f(k), v = clamp(speed(f, k) / 1.9, 0, 1.2), e = bend ? along(pts, q) : { x: lerp(a.x, o.to[0], q), z: lerp(a.z, o.to[1], q), a: a.turn }, side = wrap(go - a.turn)
      put(p, { x: e.x, z: e.z, turn: e.a, pitch: big ? 0 : (0.16 * v * (1 - k) - 0.12 * bump(clamp((k - 0.75) * 4))) * (K.fly ? -0.7 : 1), roll: big ? -D * v * 0.02 : bend ? (K.fly ? 1 : -1) * D * v * 0.22 : Math.sin(side) * v * 0.2, rev: 1 + v * 2, up: K.fly ? v * K.fly * p.square * 0.3 : 0 })
      if (p.kind === 'fighters') { const l = dist / p.u, F = smooth(0, 0.1, k) * smooth(1, 0.7, k); for (let i = 0; i < FLIGHT; i++) { const d = i * 0.045, own = f(clamp((k - d) / (1 - 0.2))) - q, h = bend ? 0 : side; fly(p, i, F, { x: own * l * Math.cos(h), z: own * l * Math.sin(h) + 0.8 * Math.sin(k * 11 + i * 2) * F, y: 0.5 * F * (i % 2), yaw: h * F, roll: 0.7 * Math.sin(k * 9 + i * 2) * F }) } }
      else if (big) hem(p, 0.25 + v); else { wake(p, v * (K.fly ? 0.3 : 1)); if (p.kind === 'torpedo') swim(p, 0); exhaust(p, t, v) } p.lamps({ engine: 0.4 + v, brake: k > 0.6 && k < 1 ? 1 : 0.2 })
    }, end: (p, o, a) => ({ x: o.to[0], z: o.to[1], turn: o.turn ?? a.turn, lean: 0 }),
  },
  turn: {
    len: (p, o, a) => KIND[p.kind].slow * (p.kind === 'her' ? 1.4 : 0.75) * Math.pow(Math.abs(wrap(o.turn - a.turn)) / 1.05 + 0.15, 0.6),
    at(p, t, o, a, L) {
      const k = clamp(t / L), f = ease(p), q = f(k), d = wrap(o.turn - a.turn), v = clamp(speed(f, k) / 1.9, 0, 1.2), big = p.kind === 'her', fl = KIND[p.kind].fly; put(p, { turn: a.turn + d * q, roll: big ? -Math.sign(d) * v * 0.018 : Math.sign(d) * v * (fl ? 0.5 : -0.26) }); if (p.kind === 'fighters') for (let i = 0; i < FLIGHT; i++) fly(p, i, bump(k), { y: 0.6 * bump(k), roll: Math.sign(d) * bump(k) })
      p.lamps(d > 0 ? { right: Math.floor(t * 7) % 2 ? 0 : 1, left: 0 } : { left: Math.floor(t * 7) % 2 ? 0 : 1, right: 0 }); if (big) { hem(p, 0.25 + v); for (const e of [1, -1]) for (let i = 0; i < 12; i++) { const b = (t * 0.35 + i / 12) % 1, m = p.localToWorld(V(e * (32 - i * 1.6), 0, e * Math.sign(d) * (15 + b * 5))); layer.wet.foam(m, p.u * (2.5 + 4 * b), b, { k: v * 0.9, seed: i }) } }
      else if (!fl) for (const x of [p.len * 0.42, -p.len * 0.42]) for (let i = 0; i < 4; i++) { const b = i / 4 * q, c = a.turn + d * b, m = V(p.position.x + Math.cos(c) * x * p.u, 0, p.position.z + Math.sin(c) * x * p.u); layer.wet.foam(m, p.wid * p.u * 0.34, clamp(0.2 + (q - b) * 0.5 + (k > 0.7 ? (k - 0.7) * 2.6 : 0)), { k: 0.8, seed: i + x }) }
    }, end: (p, o) => { p.lamps({ left: 0, right: 0 }); return { turn: o.turn } },
  },
  fire: {
    len: (p) => p.kind === 'her' ? 5.5 : p.part ? 4.4 : p.kind === 'fighters' ? 1.1 : 1.2, strike: (p) => (p.kind === 'fighters' ? 0.2 : p.kind === 'her' ? 0.8 : p.part ? 0.7 : 0.22) + FLY,
    at(p, t, o, a) {
      if (p.kind === 'her') return broadside(p, t, o, a); if (p.part) return gun(p, t, o, a); const to = aimed(p, o)
      if (p.kind === 'fighters') { put(p); const m = p.getWorldPosition(V()), h = wrap(Math.atan2(to.z - m.z, to.x - m.x) - p.at0.turn), F = smooth(0, 0.18, t) * smooth(1.1, 0.8, t); for (let i = 0; i < a.n; i++) { fly(p, i, F, { yaw: h * F }); p.sway.updateWorldMatrix(true, false); const mz = p.sway.localToWorld(p.where[i].p.clone()); for (let j = 0; j < 3; j++) shot(mz, to.clone().add(V((i - 2) * 0.08 * p.square, 0, (j - 1) * 0.06 * p.square)), t - 0.2 - i * 0.04 - j * 0.16, p.f * 0.34, { bands: 0, cotton: false, seed: i + j * 5 }) } return }
      const g0 = 0.22, [x, y, z, yaw] = mouth(p, to), b = t - g0, rc = b < 0 ? 0 : Math.exp(-b * 7) * Math.min(1, b / 0.03), c = Math.cos(yaw), s = Math.sin(yaw), back = ways(p, yaw).multiplyScalar(-0.05 * p.square * rc); put(p, { x: a.x + back.x, z: a.z + back.z, roll: -s * rc * 0.3, pitch: c * rc * 0.14 }); if (p.at0.run) p.at0.run = 0
      for (let j = 0; j < 2; j++) shot(at(p, x, y, z), to, b - j * 0.13, p.f * 0.62, { bands: 2, seed: j + 1 })
    },
  },
  hit: {
    len: (p) => p.kind === 'her' || p.part ? 2.2 : 1.1,
    at(p, t, o, a, L) {
      if (p.kind === 'plating') return knocked(p, t, o, a); const [fx, fz] = o.from ?? spot(p, 2), big = p.kind === 'her' || !!p.part, g = p.getWorldPosition(V()), dir = Math.atan2(g.z - fz, g.x - fx), rel = dir - a.turn, j = big ? 0 : Math.exp(-t * 4) * Math.sin(t * 13), k = p.f, push = big ? 0 : 0.10 * p.square * bump(clamp(t / 0.45)), more = clamp((a.hurt ?? 0) + (o.hurt ?? 0.34))
      if (p.kind === 'fighters') { put(p); const out = Math.max(0, a.n - 1); for (let i = 0; i < a.n; i++) { if (i === out) { const s = Math.min(t, 0.75); fly(p, i, 1, { x: Math.cos(rel) * s * 3.4, y: 2.2 * s - 5 * s * s, z: Math.sin(rel) * s * 3.4, yaw: t * 16, roll: t * 12, k: t > 0.74 ? 0.001 : 1 }) } else { const b = bump(clamp(t / 0.8)); fly(p, i, 0, { x: Math.cos(rel) * b * 1.2, y: b * 1.1, z: Math.sin(rel) * b * 1.2 + b * (i % 2 ? 1.4 : -1.4) }) } } const q = at(p, p.places[out][0], 1.5, p.places[out][1]); burst(q, t, k * 0.42, { seed: 2, big: 0.8 }); splash(at(p, p.places[out][0] + Math.cos(rel) * 2.5, 0, p.places[out][1] + Math.sin(rel) * 2.5).setY(0), t - 0.74, k * 0.35, 3); return }
      if (big) { put(p); const e = p.kind === 'her' ? V(g.x - Math.cos(dir) * 14 * p.u, 5 * p.u, g.z - Math.sin(dir) * 14 * p.u) : at(p, 0, 2, 0); burst(e, t, k * 0.45, { seed: 5 }); bits(p, e, t, dir + PI, 7, k * 0.4, 6); return } // she does not notice
      put(p, { x: a.x + Math.cos(dir) * push, z: a.z + Math.sin(dir) * push, roll: Math.sin(rel) * j * 0.4, pitch: -Math.cos(rel) * j * 0.25, blink: t < 0.3 ? Math.abs(Math.sin(t * 24)) * 0.6 : 0 }); hurt(p, lerp(a.hurt, more, smooth(0, 0.15, t))); const m0 = middle(p), edge = V(m0.x - Math.cos(dir) * p.wid * p.u * 0.45, m0.y, m0.z - Math.sin(dir) * p.wid * p.u * 0.45)
      burst(edge, t, k * 0.8, { seed: 5 }); bits(p, edge, t, dir + PI, 8, k, 6); if (!KIND[p.kind]?.fly) for (let i = 0; i < 2; i++) { const q = (t - i * 0.12) / 0.8; if (q > 0) layer.wet.ring(m0, p.wid * p.u * (0.7 + q * 1.1), q, { k: 0.7, seed: i }) }
    }, end: (p, o, a) => p.kind === 'fighters' ? { n: Math.max(0, a.n - 1), sunk: a.n <= 1 } : p.kind === 'plating' ? { off: (a.off ?? 0) + 1 } : p.part || p.kind === 'her' ? {} : { hurt: clamp((a.hurt ?? 0) + (o.hurt ?? 0.34)) },
  },
  sink: {
    len: (p) => p.kind === 'fighters' || p.kind === 'mines' ? 1.7 : 2.4,
    at(p, t, o, a, L) {
      const { fx, wet } = layer, k = p.f
      if (p.kind === 'fighters') { put(p, { show: true }); for (let i = 0; i < a.n; i++) { const s = clamp((t - i * 0.18) / 0.6), an = i * 1.6, x = Math.cos(an) * s * 1.4, z = Math.sin(an) * s * 1.4; fly(p, i, 1, { x, y: 1.2 * s - 2.8 * s * s, z, yaw: s * 14, roll: s * 9, k: s >= 1 ? 0.001 : 1 }); splash(at(p, p.places[i][0] + x, 0, p.places[i][1] + z).setY(0), t - i * 0.18 - 0.55, k * 0.4, i + 1); if (t > i * 0.18) burst(at(p, p.places[i][0], 1.5, p.places[i][1]), t - i * 0.18, k * 0.36, { seed: i + 2, big: 0.7 }) } return }
      if (p.kind === 'mines') { put(p, { show: true }); for (let i = 0; i < 7; i++) { const b = t - i * 0.09, m = at(p, p.places[i][0], 0.3, p.places[i][1]); p.at(i, 0, 0, 0, b > 0 ? 0.001 : 1); burst(m, b, k * 0.75, { seed: i, big: 1.1 }); splash(m.clone().setY(0), b, k * 0.6, i + 2) } p.cones.visible = t < 0.2; return }
      const air = p.kind === 'bomber', fall = air ? Math.pow(clamp(t / 0.55), 2) : 0, t0 = air ? 0.5 : 0.25, q = clamp((t - t0) / (L - t0 - 0.4)), s = q * q, deep = p.len * p.u * 0.8
      put(p, { show: true, y: -deep * s - (air ? 1.6 * p.u * fall : 0), pitch: 1.05 * smooth(0, 0.45, q) - (air ? 0.6 * bump(clamp(t / 0.7)) : 0), roll: 0.4 * smooth(0, 0.4, t) * (1 - q), blink: t < 0.25 ? 0.5 * Math.abs(Math.sin(t * 24)) : 0 }); hurt(p, 1); p.lamps({ head: t < L * 0.6 && Math.sin(t * 37) > -0.3 ? 1 : 0, engine: 0, brake: 0, red: 0, beacon: Math.sin(t * 16) > 0 ? 1 : 0 })
      const m = p.getWorldPosition(V()).setY(0), R = p.wid * p.u, L2 = p.len * p.u * 0.5, w = smooth(t0 - 0.1, t0 + 0.3, t); burst(at(p, 0, 1, 0), t, k * 0.95, { seed: 7 }); bits(p, at(p, 0, 1, 0), t, 0.6, 9, k, 8); if (w > 0) wet.put('pool', m.x, m.z, L2 * 1.3 * w, R * 1.0 * w, { a: a.turn, k: 0.95 * w * smooth(L, L - 0.5, t), color: '#eaf4ff' })
      if (t > t0) for (let i = 0; i < 3; i++) { const b = ((t - t0) * 1.1 + i / 3) % 1; wet.ring(m, R * (0.6 + 1.3 * b), b, { k: 0.8 * smooth(L, L - 0.4, t), seed: i }) } if (air) splash(m, t - 0.5, k * 1.1, 5)
      if (q > 0.3) for (let i = 0; i < 8; i++) { const g = rng(i * 7 + 1), b = (t * 2 + g()) % 1; fx.ball(V(m.x + (g() - 0.5) * L2 * 1.2, 0.05 + b * 0.1 * k, m.z + (g() - 0.5) * R * 0.7), V(1, 1, 1).multiplyScalar(k * (0.06 + 0.12 * b * g())), '#f4f9ff') } splash(m, t - (L - 0.75), k * 0.7, 9)
    }, end: (p) => { hurt(p, 0); return { sunk: true } },
  },
  /** it has met her side ({ at: a point of her wall }), and is flat; she has felt nothing */
  smash: {
    len: () => 1.7, strike: () => 0.22,
    at(p, t, o, a) {
      const to = aimed(p, o, 0.5), dir = Math.atan2(to.z - a.z, to.x - a.x), D = Math.hypot(to.x - a.x, to.z - a.z), k = clamp(t / 0.22), n = p.len * p.u * 0.5, b = t - 0.22, flat = clamp(b / 0.16), f = p.f, X = D - n * (1 - 0.85 * flat), go = lerp(0, D - n, k * k), d = b < 0 ? go : X
      if (p.kind === 'fighters') { put(p, { x: a.x + Math.cos(dir) * D * k * k, z: a.z + Math.sin(dir) * D * k * k, show: true, hide: b > 0.1 }); for (let i = 0; i < a.n; i++) burst(V(to.x + (i - 2) * 0.09 * p.square * Math.sin(dir), 0.4 + i * 0.12, to.z + (i - 2) * 0.09 * p.square * Math.cos(dir)), b - i * 0.05, f * 0.3, { seed: i, big: 0.7 }); return }
      put(p, { x: a.x + Math.cos(dir) * d, z: a.z + Math.sin(dir) * d, turn: dir, show: true, hide: b > 0.5, y: b > 0.12 ? -(b - 0.12) * 1.6 * p.square * 0.2 : 0 }); p.sway.scale.set(1 - 0.82 * flat, 1 + 0.5 * flat, 1 + 0.35 * flat); if (b < 0) wake(p, 1); else hurt(p, 1)
      const m = V(to.x, 0.5 * f, to.z); burst(m, b, f * 0.9, { seed: 4 }); bits(p, m, b, dir + PI, 16, f, 12); splash(m.clone().setY(0), b - 0.3, f * 0.7, 3)
    }, end: (p) => { p.sway.scale.set(1, 1, 1); hurt(p, 0); return { sunk: true } },
  },
  /** out of something (from) and on to its own place; a flight streams out one after another */
  launch: { len: (p) => p.kind === 'fighters' ? 1.3 : 1.0, at: (p, t, o, a, L) => leap(p, t, o.from ?? spot(p, -1.2), [a.x, a.z], a, L, true, o.high ?? 0), end: () => ({ sunk: false }) },
  /** the same the other way: home into whatever stands at `to` */
  land: { len: (p) => p.kind === 'fighters' ? 1.3 : 1.0, at: (p, t, o, a, L) => leap(p, L - t, o.to ?? spot(p, 1.2), [a.x, a.z], a, L, false, o.high ?? 0), end: () => ({ sunk: true }) },
  /** roof, booms, door, parachute: whatever it has that opens */
  open: {
    len: (p) => ({ carrier: 0.9, corvette: 0.45, hangar: 2.4, chute: 3.4 })[p.kind] ?? 0.6,
    at(p, t, o, a, L) { const k = clamp(t / L); if (p.kind === 'chute') { put(p, { open: k }); const c = at(p, 3.4, 1.3, 0); if (t < 1) for (let i = 0; i < 6; i++) layer.fx.puff(c.clone().addScaledVector(ways(p), t * (1 + i * 0.4) * p.square * 0.5), p.f * (0.3 + t * 0.6), WHITE, { alpha: 0.9 * (1 - t), age: t, seed: i * 0.3 }); return } const slam = p.kind === 'corvette' ? 0.08 * Math.sin(k * 26) * Math.max(0, 1 - k) : 0; put(p, { open: lerp(a.open, 1, p.kind === 'hangar' ? heavy(k, 0.6) : light(k)) + slam }); p.lamps({ beacon: Math.floor(t * 10) % 2 }) }, end: () => ({ open: 1 }),
  },
  close: { len: (p) => ({ carrier: 0.9, corvette: 0.45, hangar: 2.0, chute: 2.6 })[p.kind] ?? 0.6, at(p, t, o, a, L) { const k = clamp(t / L); if (p.kind === 'chute') put(p, { open: a.open, loose: k }); else put(p, { open: lerp(a.open, 0, p.kind === 'hangar' ? heavy(k, 0.6) : smooth(0, 1, k)) }) }, end: () => ({ open: 0 }) },
  /** a turret looks at a place: { at: [x, z] } or { aim } in its own angle. Four hundred men walk round with it */
  aim: { len: (p, o, a) => 0.8 + Math.abs(wrap(bearing(p, o) - a.aim)) * 1.3, at(p, t, o, a, L) { put(p, { aim: a.aim + wrap(bearing(p, o) - a.aim) * heavy(clamp(t / L), 0.8) }) }, end: (p, o) => ({ aim: bearing(p, o) }) },
  /** throws the hook at { at }, and hauls back what it caught: { pull: a piece, to: where it ends } */
  hook: {
    len: (p) => p.part ? 4.2 : 1.9, strike: (p) => p.part ? 1.3 : 0.5,
    at(p, t, o, a, L) {
      const big = !!p.part, to = aimed(p, o, 0.5), k = p.u === 1 ? p.ship?.u ?? 1 : p.u, head = big ? [5.2, 5.0, 0] : [-2.45, 2.8, 0], T0 = big ? 0.6 : 0.2, hit = big ? 1.3 : 0.5, home = L - 0.2, w = big ? 0.9 : 0.3, back = heavy(clamp((t - hit - 0.1) / (home - hit - 0.1)), w); p.parts.hook.visible = t < T0 || t > home; put(p, big ? {} : { pitch: t < T0 ? -0.12 * bump(t / T0) : 0.10 * smooth(hit, hit + 0.1, t) * smooth(home, home - 0.3, t) }); p.lamps({ beacon: Math.floor(t * 8) % 2 }); p.parts.hook.rotation.z = t < T0 ? Math.sin(t / T0 * 6.28) * 0.7 : 0
      const b = at(p, ...head); p.fly ??= part(flyGeo(flyingHook)); if (!p.fly.parent) layer.root.add(p.fly); p.fly.visible = t >= T0 && t <= home; if (!p.fly.visible) return; const out = clamp((t - T0) / (hit - T0)), h = b.clone().lerp(to, t < hit ? out : 1 - back); h.y += p.square * 0.2 * (t < hit ? bump(out) : 0)
      if (o.pull && o.to) { const [x1, z1] = o.to, x0 = o.pull.at0.x, z0 = o.pull.at0.z; if (t > hit) { put(o.pull, { x: lerp(x0, x1, back), z: lerp(z0, z1, back), roll: 0.3 * bump(clamp((t - hit) / 0.4)), pitch: 0.06 * Math.sin(t * 23) * bump(back) }); layer.wet.foam(o.pull.getWorldPosition(V()).setY(0), o.pull.len * o.pull.u * 0.7, 0.2, { k: bump(back), seed: 2 }); h.set(to.x + (x1 - x0) * back, to.y, to.z + (z1 - z0) * back) } }
      p.fly.position.copy(h); p.fly.scale.setScalar(k * (big ? 3.4 : 1.7)); p.fly.rotation.set(t < hit ? t * 14 : 0.3, -Math.atan2(to.z - b.z, to.x - b.x), 0, 'YXZ'); rope(b, h, t < hit ? 0.12 * p.square * bump(out) : 0.02 * p.square, big ? 3 : 1); burst(to, t - hit, (big ? 0.5 : 0.35) * p.square / 4, { seed: 4, color: '#fff3cf', big: 0.6 })
    }, end: (p, o) => { p.parts.hook.visible = true; if (p.fly) p.fly.visible = false; if (o.pull && o.to) pose(o.pull, { x: o.to[0], z: o.to[1] }); return {} },
  },
  /** head down and into it: { at } is the middle of what it runs into; it stops short of it */
  ram: {
    len: () => 1.7, strike: () => 0.62,
    at(p, t, o, a) {
      const to = aimed(p, o), dir = Math.atan2(to.z - a.z, to.x - a.x), D = Math.hypot(to.x - a.x, to.z - a.z), stop = D - p.square * (o.gap ?? 0.42), W = 0.4, S = 0.22, d = V(Math.cos(dir), 0, Math.sin(dir)), k = p.f, v = t > W && t < W + S ? 1 : 0, b = t - W - S
      const x = t < W ? -0.12 * p.square * Math.sin(t / W * H) : b < 0 ? lerp(-0.12 * p.square, stop, Math.pow((t - W) / S, 1.6)) : stop - 0.14 * p.square * bump(clamp(b / 0.5)); put(p, { x: a.x + d.x * x, z: a.z + d.z * x, turn: a.turn + wrap(dir - a.turn) * smooth(0, 0.25, t), pitch: t < W ? 0.14 * t / W : b < 0 ? -0.08 : 0.35 * bump(clamp(b / 0.4)) }); p.lamps({ engine: b < 0 ? 1 : 0.4 }); wake(p, v)
      for (const s of [-1, 1]) { const q = at(p, -2.4, 0.5, s * 0.28); for (let i = 0; i < 5; i++) { const c = (t * 2.6 + i / 5) % 1; if (c < t && b < 0.3) layer.fx.puff(q.clone().addScaledVector(d, -c * k * 2).add(V(0, c * 0.7 * k, s * c * 0.4)), k * (0.14 + 0.5 * c), '#fff6fb', { alpha: 0.85 * (1 - c), age: c, seed: i * 0.2 + s }) } if (v) layer.fx.streak(q.clone().addScaledVector(d, -k * 3), q, k * 0.25, '#8fc8ff', 0.8) } crash(layer.fx, V(a.x + d.x * (stop + p.len * p.u * 0.55), 0.7 * k, a.z + d.z * (stop + p.len * p.u * 0.55)), dir, b < 0 ? -1 : b * 1.5, { power: k * 0.75, color: TINT[p.side].light })
    }, end: (p, o, a) => { const to = aimed(p, o), dir = Math.atan2(to.z - a.z, to.x - a.x), s = Math.hypot(to.x - a.x, to.z - a.z) - p.square * (o.gap ?? 0.42); return { x: a.x + Math.cos(dir) * s, z: a.z + Math.sin(dir) * s, turn: dir } },
  },
  /** lets its bomb go over { at } (under itself if nothing is said), and shoots up, as light as it has not been for years */
  bomb: {
    len: () => 2.3, strike: () => 0.85,
    at(p, t, o, a) {
      const to = aimed(p, { at: o.at ?? [a.x, a.z] }, 0.1), rel = 0.2, F = 0.65, fall = clamp((t - rel) / F), k = p.f, b = t - rel - F, u = t - rel; put(p, { load: t < rel ? 1 : 0, up: u < 0 ? 0 : 0.28 * p.square * Math.exp(-u * 1.6) * Math.sin(Math.min(u, 1.9) * 1.65) * 1.6, pitch: 0.2 * bump(clamp(u / 0.8)), rev: 1 }); p.fly ??= part(flyGeo(bomb)); if (!p.fly.parent) layer.root.add(p.fly); p.fly.visible = u >= 0 && fall < 1
      p.fly.position.set(lerp(a.x, to.x, fall), lerp(1.0 * p.u, 0.2 * p.u, fall * fall) + (o.at ? 0.12 * p.square * bump(fall) : 0), lerp(a.z, to.z, fall)); p.fly.scale.setScalar(p.u); p.fly.rotation.set(0, -a.turn, -fall * 1.3, 'YXZ'); burst(to.clone().setY(0.6 * k), b, k * 1.7, { seed: 3, big: 1.8 }); splash(to.clone().setY(0), b, k * 1.7, 4)
    }, end: (p) => { p.fly.visible = false; return { load: 0 } },
  },
  /** seven drums roll off over its stern and take their places: { what: the mines, at: the cell they close (behind it) } */
  lay: {
    len: () => 1.7, strike: () => 1.3,
    at(p, t, o, a) { put(p, { pitch: 0.05 * Math.sin(t * 22) * smooth(1.2, 0.8, t) }); const w = o.what, [x, z] = o.at ?? spot(p, -1), m = at(p, -2.6, 0.7, 0); if (!w) return; w.at0.sunk = false; put(w, { x, z, show: true }); w.cones.visible = t > 1.3; const l = w.worldToLocal(m.clone()); w.places.forEach(([px, pz], i) => { const s = clamp((t - 0.1 - i * 0.13) / 0.42); w.at(i, (l.x - px) * (1 - s), l.y * (1 - s) + 2.0 * bump(s), (l.z - pz) * (1 - s), s <= 0 ? 0.001 : 1, s < 1 ? s * 9 : 0); splash(w.localToWorld(V(px, 0, pz)), t - 0.52 - i * 0.13, p.f * 0.4, i + 2) }) },
    end: (p, o) => { if (o.what) { const [x, z] = o.at ?? spot(p, -1); pose(o.what, { x, z, sunk: false }) } return {} },
  },
  /** a torpedo reaches what it was sent for: it leaps, and that is the last of it. { at } */
  strike: {
    len: () => 2.4, strike: () => 0.3,
    at(p, t, o, a) { const T1 = 0.3, to = aimed(p, o), k = clamp(t / T1), dir = Math.atan2(to.z - a.z, to.x - a.x), D = Math.max(0, Math.hypot(to.x - a.x, to.z - a.z) - p.square * (o.gap ?? 0.25)), x = D * k * k; put(p, { x: a.x + Math.cos(dir) * x, z: a.z + Math.sin(dir) * x, turn: dir, y: 0.10 * p.square * bump(k * 0.6), pitch: 0.2 * bump(k * 0.8), hide: t > T1, rev: 3 }); if (t < T1) { wake(p, 1); swim(p, 0) } const m = V(a.x + Math.cos(dir) * D, 0.5 * p.f, a.z + Math.sin(dir) * D); burst(m, t - T1, p.f * 2, { seed: 8, big: 1.7 }); splash(m.clone().setY(0), t - T1, p.f * 2.2, 3); bits(p, m, t - T1, dir + PI, 9, p.f, 5) }, end: () => ({ sunk: true, run: 0 }),
  },
  /** a tug puts its nose to her: { at: a point of her wall }, and pushes until it is told to move */
  lean: {
    len: () => 2.2, strike: () => 0.7,
    at(p, t, o, a) { const to = aimed(p, o), dir = Math.atan2(to.z - a.z, to.x - a.x), D = Math.hypot(to.x - a.x, to.z - a.z) - p.len * p.u * 0.54, k = light(clamp(t / 0.7)), b = t - 0.7; put(p, { x: a.x + Math.cos(dir) * D * k, z: a.z + Math.sin(dir) * D * k, turn: a.turn + wrap(dir - a.turn) * smooth(0, 0.3, t), pitch: b > 0 ? 0.09 * smooth(0, 0.5, b) : 0.1 * bump(k) }); if (b < 0) wake(p, 1 - k); else churn(p, t, smooth(0, 0.8, b)); burst(V(to.x, 0.3, to.z), b, p.f * 0.35, { seed: 2, color: '#fff3cf', big: 0.5 }) },
    end: (p, o, a) => { const to = aimed(p, o), dir = Math.atan2(to.z - a.z, to.x - a.x), D = Math.hypot(to.x - a.x, to.z - a.z) - p.len * p.u * 0.54; return { x: a.x + Math.cos(dir) * D, z: a.z + Math.sin(dir) * D, turn: dir, lean: 1 } },
  },
  /** the anchor goes, and the chain after it, link by link; the street gives way */
  drop: {
    len: () => 4.5, strike: () => 1.35,
    at(p, t, o, a) { const k = t < 0.45 ? 0 : clamp((t - 0.45) / 0.9), b = t - 1.35; put(p, { down: k * k, swing: b > 0 ? Math.exp(-b * 1.6) * Math.sin(b * 7) : 0 }); p.lamps({ beacon: Math.floor(t * 6) % 2 }); const m = p.sway.localToWorld(V(9.4, -DECK, 0)).setY(0), f = p.f; if (t > 0.45 && b < 0.1) for (let i = 0; i < 5; i++) layer.fx.flare(at(p, 5.4, 3.9, 0), f * 0.35, '#ffb04a', { k: 0.4 + 0.4 * Math.sin(t * 90 + i * 2), turn: i, points: 7 })
      splash(m, b, f * 1.7, 3); splash(m, b - 0.15, f * 1.1, 5); burst(m.clone().setY(0.4), b, f * 0.8, { seed: 9, color: '#fff3cf', big: 1.3 }); if (b > 0) for (let i = 0; i < 4; i++) layer.wet.ring(m, p.square * (0.3 + 1.6 * clamp((b - i * 0.25) / 2.2)), clamp((b - i * 0.25) / 2.2), { k: b > i * 0.25 ? 0.9 : 0, seed: i }) }, end: () => ({ down: 1 }),
  },
  haul: { len: () => 5, at(p, t, o, a, L) { const k = heavy(clamp(t / L), 0.7); put(p, { down: (a.down ?? 0) * (1 - k), swing: 0.3 * bump(k) * Math.sin(t * 2) }); p.lamps({ beacon: Math.floor(t * 4) % 2 }) }, end: () => ({ down: 0 }) },
  /** the great screws in her flank: they take a while to turn over, then the street is pushed away from her */
  thrust: {
    len: () => 5.2, strike: () => 1.6,
    at(p, t, o, a, L) {
      const k = smooth(0.3, 1.8, t) * smooth(L, L - 1.2, t); p.whirl = (p.whirl ?? 0) + (0.02 + 0.35 * k); put(p); p.lamps({ beacon: Math.floor(t * 4) % 2 }); const f = p.f, d = ways(p), r = rng(3), S = p.square, m0 = at(p, 3.2, 2.7, 0), g = m0.clone().addScaledVector(d, S * 0.45).setY(0); if (k < 0.02) return
      for (let i = 0; i < 26; i++) { const b = (t * (0.55 + r() * 0.3) + r()) % 1, w = (r() - 0.5) * S * (0.45 + b * 0.9), q = m0.clone().addScaledVector(d, S * (0.1 + 1.7 * b)).add(V(-d.z * w, 0, d.x * w)); q.y = Math.max(0.12 * f, m0.y * Math.pow(1 - b, 2.2)) + b * 0.4 * f; if (t > b * 1.6) layer.fx.puff(q, f * (0.18 + 0.55 * b) * k, '#f2f7ff', { alpha: 0.85 * (1 - b * b) * k, age: b, seed: i * 0.19 }) }
      for (let i = 0; i < 12; i++) { const b = (t * 0.6 + i / 12) % 1; layer.wet.foam(g.clone().addScaledVector(d, S * 1.7 * b).add(V(-d.z, 0, d.x).multiplyScalar((r() - 0.5) * S * 0.8)), S * (0.22 + 0.35 * b), 0.1 + b * 0.8, { k: 0.95 * k, seed: i }) }
    }, end: () => ({}),
  },
}
const flown = new Map(), flyGeo = (f) => { if (!flown.has(f)) { const g = new Geo(); f(g); flown.set(f, g.bake({ ao: false, maxEdge: 0 })) } return flown.get(f) }
const exhaust = (p, t, v) => { if (v < 0.05 || p.kind === 'torpedo') return; const d = ways(p), b = at(p, -p.len * 0.3, 1.5, 0); for (let i = 0; i < 4; i++) { const q = (t * 2.2 + i / 4) % 1; if (q < t * 2) layer.fx.puff(b.clone().addScaledVector(d, -q * p.f * 1.3 * v).add(V(0, q * 0.5 * p.f, 0)), p.f * (0.10 + 0.26 * q), '#fffaf6', { alpha: 0.75 * (1 - q) * clamp(v * 1.5), age: q, seed: i * 0.21 + p.seed }) } }
/** a tug at work: the street boils behind it, and its funnel says how hard it is */
function churn(p, t, k) { const d = ways(p), b = at(p, -1.4, 0, 0).setY(0), n = V(-d.z, 0, d.x), r = rng(7), f = p.f; for (let i = 0; i < 9; i++) { const q = (t * 1.5 + i / 9) % 1, m = b.clone().addScaledVector(d, -q * p.square * 0.42).addScaledVector(n, (r() - 0.5) * p.square * 0.22 * (0.3 + q)); layer.wet.foam(m, f * (0.35 + 0.6 * q), 0.1 + q * 0.85, { k: 0.95 * k, seed: i }); if (i < 5) layer.fx.puff(m.clone().setY(f * (0.15 + 0.3 * bump(q))), f * (0.16 + 0.2 * q), '#f2f7ff', { alpha: 0.85 * (1 - q) * k, age: q, seed: i * 0.3 }) } for (let i = 0; i < 7; i++) { const q = (t * 0.8 + i / 7) % 1; layer.fx.puff(at(p, -0.8, 2.0, 0).add(V(0.5 * q * q, 1.5 * q, -0.3 * q).multiplyScalar(f)), f * (0.12 + 0.42 * q), '#6d579c', { alpha: 0.85 * (1 - q) * k, age: q, seed: i * 0.4 }) } }
/** the angle a turret needs, in its own frame, to look at a place */
function bearing(p, o) { if (!o.at) return o.aim ?? p.at0.aim; const m = p.getWorldPosition(V()), S = p.ship?.at0.turn ?? 0; return wrap(Math.atan2(o.at[1] - m.z, o.at[0] - m.x) - S - p.at0.turn) }
function leap(p, t, from, to, a, L, out, high) {
  const k = p.f; if (p.kind === 'fighters') { // one after another over the ramp, and round
    put(p, { show: true }); const f = p.worldToLocal(V(from[0], high, from[1])); for (let i = 0; i < FLIGHT; i++) { const s = clamp((t - i * 0.09) / (L - 0.5)), q = light(s), [px, pz] = p.places[i], h = Math.atan2(-f.z, -f.x), b = clamp((s - 0.6) / 0.4); fly(p, i, 1 - b, { x: (f.x - px) * (1 - q), y: (f.y - 0.6) * (1 - q) + 0.8 * bump(q), z: (f.z - pz) * (1 - q) + (i % 2 ? 1 : -1) * bump(q) * 1.6, yaw: h * (1 - b), k: s <= 0 ? 0.001 : 1 }) } if (p.mark) p.mark.visible = t > L * 0.8; return }
  const T1 = L * 0.5, s = clamp(t / T1), q = s, x = lerp(from[0], to[0], q), z = lerp(from[1], to[1], q), g = Math.atan2(to[1] - from[1], to[0] - from[0]), tor = p.kind === 'torpedo', b = t - T1
  put(p, { show: true, x, z, turn: tor ? a.turn : a.turn + wrap(g - a.turn) * (1 - q) * 0.5, y: high * (1 - q * q) + p.square * 0.10 * bump(q), pitch: (s < 1 ? -0.35 * q : 0) + (b > 0 ? 0.25 * Math.exp(-b * 6) * Math.sin(b * 16) : 0), hide: t <= 0 }); if (p.mark) p.mark.visible = s >= 1
  if (!KIND[p.kind].fly) splash(V(to[0], 0, to[1]), b, k * 0.95, 2); if (tor && s >= 1) swim(p, 0.3)
}
/** her guns: everything goes white, then the smoke, then the sound; the barrels need two seconds to come home */
const barrels = (p, t, first, each, dist) => { const f = p.f, turret = p.kind === 'turret', a = turret ? p.at0.aimNow ?? p.at0.aim : 0, c = Math.cos(a), s = Math.sin(a), d = V(c, 0, s).transformDirection(p.sway.matrixWorld), D = dist * p.square; p.mouths.forEach(([x, y, z], i) => { const b = t - first - i * each, m = at(p, x * c - z * s, y, x * s + z * c); if (b < 0) { if (b > -0.5) layer.fx.flare(m, f * 0.35 * (1 + b * 2), '#ffcf6a', { k: 0.8 * (1 + b * 2), turn: t * 6 + i, points: 6 }); return }
  shot(m, m.clone().addScaledVector(d, D).setY(0.2 * p.square), b, f * 1.15, { bands: i ? 1 : 4, seed: i + 1, late: 0.22, long: 2.2 }); if (b < 0.16) layer.fx.flare(m.clone().addScaledVector(d, f * 0.6), f * (2.4 + b * 6), '#fff3cf', { k: 1 - b / 0.16, turn: i, points: 8 }); for (let j = 0; j < 5; j++) { const q = clamp(b / (2.6 + j * 0.4)); if (q < 1) layer.fx.puff(m.clone().addScaledVector(d, f * (0.4 + (1 - Math.exp(-b * 1.6)) * (0.8 + j * 0.75))).add(V(0, b * 0.28 * f, 0)), f * (0.3 + 0.62 * Math.sqrt(b)), ['#fff4f2', '#e6d8f6'][j % 2], { alpha: 0.92 * (1 - q * q), age: q, hot: Math.max(0, 1 - b * 2.4), seed: j * 0.3 + i }) } }) }
const kicked = (p, t, first, each) => { const b = t - first; return b < 0 ? 0 : p.mouths.reduce((q, _, i) => { const c = b - i * each; return Math.max(q, c < 0 ? 0 : c < 0.08 ? c / 0.08 : 1 - smooth(0.25, 2.3, c)) }, 0) * 1.7 }
function gun(p, t, o, a, first = 0.7, each = 0.16) {
  const turret = p.kind === 'turret', need = turret && o.at ? bearing(p, o) : a.aim, aim = turret ? a.aim + wrap(need - a.aim) * smooth(0, first * 0.9, t) : 0; p.at0.aimNow = aim; if (turret && t >= first) p.at0.aim = need; put(p, { aim, kick: kicked(p, t, first, each) }); const m = p.getWorldPosition(V()); barrels(p, t, first, each, o.at ? Math.hypot(o.at[0] - m.x, o.at[1] - m.z) / p.square - 0.5 : o.dist ?? 2.5)
}
/** every horn on one side of her, bow to stern, one after another. { side: 'left' | 'right' } or { at } */
function broadside(p, t, o, a) {
  const m = p.getWorldPosition(V()), s = o.at ? Math.sign(Math.sin(Math.atan2(o.at[1] - m.z, o.at[0] - m.x) - a.turn)) || 1 : o.side === 'left' ? -1 : 1, guns = (p.bolts ?? []).filter((b) => b.mouths && (b.kind === 'turret' || (b.kind === 'twin' && Math.sign(Math.sin(b.at0.turn)) === s))).sort((x, y) => y.at0.x - x.at0.x)
  put(p, { roll: -s * 0.02 * heave(t - 0.9, 0.5) }); hem(p, 0.5); guns.forEach((g, i) => { if (!g.act) gun(g, t, o.at && g.kind === 'turret' ? { at: o.at } : { dist: o.dist ?? 3 }, g.kind === 'turret' && !o.at ? { ...g.at0 } : g.at0, 0.8 + i * 0.34) })
}
/** plating does what it is for: it takes the blow, and one slab of three slides off over the side */
function knocked(p, t, o, a) {
  const f = p.f, n = a.off ?? 0, q = [p.parts.c, p.parts.a, p.parts.b]; put(p); q.forEach((g, i) => { g.visible = i >= n; const j = i === n ? 0 : 0.12 * Math.sin(t * 34) * Math.exp(-t * 4); g.position.set(g.home.x, g.home.y + j, g.home.z); g.rotation.set(0, g.turn, 0) }); const g = q[n]; burst(at(p, 0, 2, 0), t, f * 0.75, { seed: 6 }); bits(p, at(p, 0, 2, 0), t, 1, 8, f * 0.4, 3); if (!g) return
  const s = clamp((t - 0.25) / 1.6), e = s * s; g.position.set(g.home.x + 9.5 * s, g.home.y + 0.8 * bump(s * 0.6) - e * (DECK + 3), g.home.z); g.rotation.set(0, g.turn, -1.5 * e); g.visible = s < 1; p.updateMatrixWorld(true); splash(at(p, 9.5, 0, 0).setY(0), t - 1.75, f * 0.9, 2)
}
/** the anchor on its chain. k: 0 under the crane, 1 on the street beside her; the links hang between them */
function hang(p, k, swing) {
  const A = p.parts.anchor, top = V(6.3, 3.3, 0), a0 = V(6.3, 1.2, 0), a1 = V(10.2, 1.0 - DECK, 0), q = V(lerp(a0.x, a1.x, k), lerp(a0.y, a1.y, k), 0), lie = smooth(0.8, 1, k); A.position.copy(q); A.rotation.set(0, 0, -1.25 * lie + swing * 0.12 * (1 - lie)); const n = Math.min(LINKS, Math.max(3, Math.round(top.distanceTo(q) / 0.62) + Math.round(lie * 5))), M4 = new T.Matrix4(), Q = new T.Quaternion(), sag = lie * 1.4 + swing * 0.8, pt = (s) => { const v = top.clone().lerp(q, s); v.x += Math.sin(s * PI) * sag; return v }
  for (let i = 0; i < LINKS; i++) { if (i >= n) { M4.makeScale(0, 0, 0); p.chain.setMatrixAt(i, M4); continue } const u = pt(i / n), w = pt((i + 1) / n), d = w.clone().sub(u); Q.setFromUnitVectors(V(1, 0, 0), d.normalize()).multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), i % 2 ? H : 0)); M4.compose(u.lerp(w, 0.5), Q, V(1.05, 1.15, 1.15)); p.chain.setMatrixAt(i, M4) } p.chain.instanceMatrix.needsUpdate = true
}
/** the parachute. k: 0 in its locker; it streams out, fills with a clap at about 0.6, and stands. loose: 0..1, cut away, it folds and settles on the street */
function cloth(p, k, loose) {
  const c = p.parts.cloth; c.visible = k > 0.02 && loose < 1; if (!c.visible) return; const out = smooth(0, 0.45, k), fill = smooth(0.38, 0.66, k), over = 1 + 0.12 * Math.exp(-Math.max(0, k - 0.62) * 14) * Math.sin(Math.max(0, k - 0.62) * 40), t = clock, w = (1 - loose), y = 6 + 1.2 * Math.sin(t * 0.7) * fill
  c.position.set(3.2 + 24 * out + loose * 22, lerp(1.2, y, out) - loose * loose * (DECK + 5), 1.2 * Math.sin(t * 0.5) * fill); c.scale.set(out * (1 + 0.5 * (1 - fill)) * (1 - 0.75 * loose), (0.10 + 0.90 * fill * over) * (1 - 0.7 * loose * loose), (0.10 + 0.90 * fill * over) * (1 + 0.15 * loose)); c.rotation.set(0.04 * Math.sin(t * 0.6), 0, -0.9 * loose + 0.03 * Math.sin(t * 0.8) * w); c.children[1].visible = loose < 0.08
}

// ---------------------------------------------------------------- the few calls
const SELF = { fighters: [], corvette: ['open', 'close'], bomber: ['bomb'], carrier: ['open', 'close'], tow: ['hook'], rammer: ['ram'], layer: ['lay'], torpedo: ['strike'], tug: ['lean'] }
const PART = { turret: ['aim', 'fire'], twin: ['fire'], hangar: ['open', 'close'], towbar: ['hook'], plating: ['hit'], anchor: ['drop', 'haul'], thruster: ['thrust'], chute: ['open', 'close'] }
/** the motions a piece knows */
export const motions = (kind) => kind === 'her' ? ['move', 'turn', 'fire', 'hit'] : kind === 'mines' ? ['sink'] : PART[kind] ?? (kind === 'torpedo' ? ['launch', 'move', 'turn', 'strike', 'sink', 'smash'] : kind === 'tug' ? ['move', 'turn', 'lean', 'hit', 'sink', 'smash'] : ['move', 'turn', 'fire', ...(SELF[kind] ?? []), 'hit', 'sink', 'smash', 'launch', 'land'])
/** play a motion; what is asked of a piece while it moves waits its turn. Resolves when it is over, in its new pose.
 *  o.strike is called at the moment the shot, the hook, the bomb or the ram arrives: the moment to play 'hit' on what it was meant for */
export function play(p, name, o = {}) {
  const run = () => new Promise((done) => { const m = M[name], a = { ...p.at0 }, L = m.len(p, o, a); p.act = { name, m, o: { ...o }, a, L, t0: clock, done, told: false, tell: m.strike?.(p, o) ?? L } })
  return p.queue = p.queue.then(run)
}
/** once: where to draw. root: the scene or a group in it */
export function begin(root) { layer.root = root; layer.fx = new Fx({ puffs: 900, flares: 160, rings: 90, streaks: 420, shards: 420 }); layer.wet = new Wet(); root.add(layer.wet, layer.fx) }
/** in a group that is not shown: nothing of it is drawn, not even its smoke */
const away = (p) => { for (let q = p.parent; q; q = q.parent) if (!q.visible) return true; return !p.parent }
/** every frame, before the picture is drawn. seconds: a clock that runs on */
export function frame(camera, seconds) {
  clock = seconds * tempo; clearFlashes(); layer.fx.begin(camera); layer.wet.begin(); const over = []
  for (const p of all) { // a ship before what is bolted on her
    if (away(p)) continue
    if (!p.act) { if (!p.busy) rest(p, clock); if (p.kind === 'fighters') motes(p, clock); continue }
    const { m, o, a, L, t0 } = p.act, t = clock - t0; m.at(p, Math.min(t, L), o, a, L); if (p.kind === 'fighters') motes(p, clock); if (!p.act.told && t >= p.act.tell) { p.act.told = true; o.strike?.() } if (t >= L) over.push(p)
  }
  for (const p of over) { const { m, o, a, done } = p.act; p.act = null; Object.assign(p.at0, m.end?.(p, o, a)); rest(p, clock); done(p) }
  layer.fx.end(); layer.wet.end()
}
/** faster or slower than life */
export const pace = (k) => { tempo = k }
