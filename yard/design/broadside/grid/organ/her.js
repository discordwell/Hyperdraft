// her.js: the pieces of the board, and she among them is the organ. It gives everything ../pieces/pieces.js gives, so the board takes her by naming this file in its place.
import * as T from 'three'
import * as pieces from '../pieces/pieces.js'
import { Light } from '../pieces/light.js'
import * as plain from '../pieces/space.js'
import { build, LAMP, LANTERNS } from './body.js'
import { clamp, district, ice, lerp, LIGHTS, SHOTS, smooth, SUN, U } from './look.js'
import { curtains, splinters } from './stops.js'
import { voice } from './voice.js'
export * from '../pieces/pieces.js'
export { hexes, squares } from '../pieces/space.js'
export { hear } from './voice.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), WARM = '#ffb45e', HOT = '#ffc98a', S = 50
const slowly = (q) => { q = clamp(q); return q * q * q * (q * (6 * q - 15) + 10) }, bump = (t) => (t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI))
let light, clock = 0, she = null, rush = 0
const small = new Set()

/** as ../pieces/space.js, with a low sun and a floor of ice */
export function makeSpace(R, o) {
  const s = plain.makeSpace(R, o), size = new T.Vector2(), render = s.render; s.dir.copy(SUN); s.sun.color.set('#ffd9b0'); s.sun.intensity = 3.6; s.scene.children.find((c) => c.isHemisphereLight).color.set('#7d8fc4'); s.scene.add(ice(), curtains(), splinters())
  s.render = (cam) => { R.getDrawingBufferSize(size); U.uPx.value = cam.projectionMatrix.elements[5] * size.y / 2; render(cam) }
  return s
}
export function begin(scene) { pieces.begin(scene); light = new Light({ glows: 600, streaks: 400, marks: 60, bits: 1 }); scene.add(light) }
export const finish = () => { rush = 2; pieces.finish() }

// ---------------------------------------------------------------- the parts of her sides, each with a card or without
// A side is a list from the bow: 0 open, a half when what lies there is not ready yet, 1 ready. Her guns stand over the cells they fire along.
const FROM = { port: [-1, 0], starboard: [1, 0], 'port bow': [-1, 75], 'port stern': [-1, -75], 'starboard bow': [1, 75], 'starboard stern': [1, -75] }
function layout(p, load) {
  const old = p.parts, had = (k) => old?.find((q) => q.key === k); p.parts = []
  for (const [side, list] of Object.entries(load)) list.forEach((want, i) => { const key = `${side} ${i}`, n = list.length, f = FROM[side], c = (n - 1) / 2 - i, end = f ? 0 : side === 'bow' ? 1 : -1, x = f ? f[1] + c * S : end * 175, z = f ? f[0] * S : -c * S * end; p.parts.push({ key, side, i, n, s: f ? f[0] : 0, end, x, z, want, air: had(key)?.air ?? want, shot: had(key)?.shot ?? -99 }) })
  const near = (g) => { let best = null, d = 1e9; for (const q of p.parts) { const e = g.end || q.end ? (g.end === q.end ? Math.abs(g.u * 75 - q.z) : 1e9) : q.s === g.s ? Math.abs(q.x - g.x) : 1e9; if (e < d) { d = e; best = q } } return d < 1e8 ? best : null }
  p.of = new Map(); for (const g of p.body.pipes) p.of.set(g, near(g)); for (const g of p.body.guns) { const q = near(g); p.of.set(g, q && (g.end || Math.abs(q.x - g.x0) <= 25.1) ? q : null) } // the pipes past the last gun are that gun's too; the trumpets are only where a row begins
  /* a notch between two parts, so that they can be counted: not between seven, for then they are one side and nobody counts */
  const notch = (g) => { const q = p.of.get(g); if (!q || q.n > 6) return 0; const c = g.end ? g.u * 75 : g.x, m = g.end ? q.z : q.x, d = Math.abs(c - m); return p.parts.some((o) => o !== q && o.end === q.end && o.s === q.s && Math.sign((g.end ? o.z : o.x) - m) === Math.sign(c - m)) && Math.abs(d - 25) < (g.end ? 2.6 : g.main ? g.R * 1.03 : g.R) ? 0.62 : 0 }
  p.body.stand((g) => (g.end && !p.of.get(g) ? 1 : Math.max(notch(g), Math.max(0, ...p.bolted.map((b) => (Math.abs(g.x - b.x) < 25 && Math.abs(g.z - b.z) < 25 ? 0.93 : 0))))))
}
const key = (load) => Object.entries(load).map(([k, l]) => `${k}${l.length}`).join()
/** load: { port: [1, 1, 0.5, 0, 1], starboard: [...] } or her six sides by name, with nought to three numbers each */
function fill(p, load) {
  const full = Object.fromEntries(Object.entries(load).map(([k, l]) => [k, k in FROM && k.includes(' ') || k === 'bow' || k === 'stern' ? [0, 1, 2].map((i) => +(l[i] ?? 0)) : l.map(Number)]))
  if (key(full) !== p.shape) { p.shape = key(full); layout(p, full) }
  for (const q of p.parts) { const w = full[q.side][q.i]; if (w > q.want + 0.01) voice.breath(part7(q), w, q.s); q.want = w }
}
/** which seventh of the chord a part of a side is */
const part7 = (q) => Math.round(clamp((150 - q.x) / 300) * 6)

// ---------------------------------------------------------------- a piece like any other
export function make(kind, o = {}) {
  if (kind !== 'her') { const q = pieces.make(kind, o); if (!q.part) { q.traverse((m) => { m.castShadow = false }); small.add(q) } return q }
  const { side = 'you', square = 50 } = o, p = new T.Group(), b = build(); p.sway = new T.Group(); p.add(p.sway); p.sway.add(b.all); p.rotation.order = 'YXZ'
  Object.assign(p, { kind, side, square, u: square / 50, body: b, queue: Promise.resolve(), bolted: [], blows: [], fired: [], lit: new Float32Array(LIGHTS).fill(1), dark: [], slot: 0, house: [1, 1], beam: 0, at0: { x: 0, z: 0, turn: 0, lights: LIGHTS } }); p.scale.setScalar(p.u); fill(p, { port: Array(7).fill(1), starboard: Array(7).fill(1) }); she = p; return p
}
/** beside what every piece takes: load, as above; lights: how many of her twelve still burn */
export function pose(p, o = {}) { if (p.kind !== 'her') return pieces.pose(p, o); const { load, lights, ...rest } = o; Object.assign(p.at0, rest); if (load) { p.told = true; fill(p, load) } if (lights != null) burn(p, lights); return put(p) }
export function bolt(ship, part, col, row, ...turn) { const q = pieces.bolt(ship, part, col, row, ...turn); if (ship.kind === 'her') { ship.bolted.push({ part, x: (3 - row) * S, z: (col - 1) * S }); ship.shape = ''; refill(ship) } return q }
export function drop(p) { if (p.kind === 'her') { if (she === p) she = null; return p.removeFromParent() } const s = p.ship; small.delete(p); pieces.drop(p); if (s?.kind === 'her') { s.bolted = s.bolted.filter((b) => b.part !== p); s.shape = ''; refill(s) } }
const refill = (p) => { const l = {}; for (const q of p.parts) (l[q.side] ??= [])[q.i] = q.want; fill(p, l) }
function put(p, o = {}) { const a = p.at0; p.position.set(o.x ?? a.x, 0, o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); p.sway.position.set(0, 0, o.kick ?? 0); p.sway.rotation.set(o.roll ?? 0, 0, 0); p.run = o.run ?? 0; p.dim = o.dim ?? 1; p.dims = o.dims; p.hush = o.dims ? 1 : 0; p.look = o.look ?? 0.10 * Math.sin(clock * 0.21); return p }

// ---------------------------------------------------------------- her twelve lights
/** n of them burn. The last to go out come back first; without word of where she was struck they go from the bow */
function burn(p, n) { n = clamp(Math.round(n), 0, LIGHTS); p.at0.lights = n; while (p.dark.length > LIGHTS - n) p.dark.pop(); for (const i of [5, 11, 0, 6, 4, 10, 1, 7, 3, 9, 2, 8]) if (p.dark.length < LIGHTS - n && !p.dark.includes(i)) p.dark.push(i) }
/** the district nearest to a place on her that still has its light */
const nearest = (p, x, z) => LANTERNS.map((l, i) => [Math.hypot(l.x - x, l.z - z), i]).filter(([, i]) => !p.dark.includes(i)).sort((a, b) => a[0] - b[0])[0]?.[1]

// ---------------------------------------------------------------- the motions: each gives { len, strike, f(t), end }
const world = (p, x, z) => { const c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn); return [p.at0.x + (x * c - z * n) * p.u, p.at0.z + (x * n + z * c) * p.u] }
const own = (p, [X, Z]) => { const c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn), x = X - p.at0.x, z = Z - p.at0.z; return [(x * c + z * n) / p.u, (-x * n + z * c) / p.u] }
const DO = {
  /** All the stops. side: port, starboard or one of the six (left and right will do); lines: [{ from, to }] in the world, a gun's own cell and the last one it takes, for the guns that fire.
   *  Without lines every ready part of that side fires `cells` far, straight out. lead: seconds of hush before the first gun; span: from then until the last one's shot has landed */
  fire(p, { side = 'starboard', cells = 3, lines, lead = 0.14, span = 2.05 } = {}) {
    side = { right: 'starboard', left: 'port' }[side] ?? side; const mine = p.parts.filter((q) => q.side === side || (q.s && q.side.startsWith(`${side} `))), left = new Set(mine)
    let list = lines ? lines.map((l) => { const [x, z] = own(p, l.from), q = [...left].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; left.delete(q); const to = Math.hypot(l.to[0] - l.from[0], l.to[1] - l.from[1]) < 1 && q ? world(p, q.x + q.end * 30, q.z + q.s * 30) : l.to; return q && { q, l: [...l.from, ...to] } }).filter(Boolean) : (mine.some((q) => q.air > 0.8) ? mine.filter((q) => q.air > 0.8) : mine).map((q) => ({ q, l: q.end ? [...world(p, q.x - q.end * 25, q.z), ...world(p, q.x + q.end * (cells * S - 25), q.z)] : [...world(p, q.x, q.s * S), ...world(p, q.x, q.s * S * (1 + cells))] }))
    list = list.slice(0, SHOTS / 2); const n = list.length, base = p.slot; p.slot = (p.slot + 7) % SHOTS; list.forEach((e, i) => { e.k = base + i; e.t = lead + (i + 1) / n * span - 0.16; e.guns = p.body.guns.filter((g) => p.of.get(g) === e.q) }); voice.hush(lead)
    const s = list[0]?.q.s ?? 0, last = list.at(-1)?.t ?? 0, len = lead + span + 2.41, dims = s ? [s > 0 ? 0.05 : 0.22, s > 0 ? 0.22 : 0.05] : [0.1, 0.1]
    return { len, strike: lead, f(t) {
      list.forEach((e, i) => { if (e.gone || t < e.t) return; e.gone = true; const q = e.q; q.air = 0.0; q.want = 0; q.shot = clock - (t - e.t); q.back = clock + 5; U.uGun.value[e.k].set(q.end ? q.x * 0.92 : q.x, q.end ? q.z * 0.3 : q.s * 62); U.uLine.value[e.k].set(...e.l); p.fired[e.k] = { ...e, t0: q.shot }; voice.gun(part7(q), q.s, last - e.t, i === n - 1) })
      const done = clamp((t - lead) / span), push = smooth(lead, lead + span, t) * (1 - smooth(lead + span * 0.9, len, t)); put(p, { dims: t < last + 1.15 ? dims : undefined, kick: -s * 4 * push, roll: -s * 0.020 * push, look: 0.10 * Math.sin(clock * 0.21), dim: 1 - 0.75 * smooth(0, lead + 0.05, t) * (1 - smooth(last + 1.1, last + 1.9, t)) }); return done } }
  },
  /** slow to begin, the whole length of her. Her lamp looks first to where she will lie, and then she follows it */
  turn(p, { turn = p.at0.turn + Math.PI / 2 } = {}) { const a = p.at0.turn, d = wrap(turn - a), T1 = 3; voice.groan(T1); return { len: T1, end: { turn: wrap(turn) }, f: (t) => { const q = t / T1, e = slowly(q); put(p, { turn: a + d * e, look: d * (smooth(0, 0.42, q) - e), dim: 1 + 0.8 * bump(q), roll: Math.sign(d) * 0.012 * bump(q), run: 0.4 * bump(q) }) } } },
  /** ahead, or with keep any other way without turning */
  move(p, { to = world(p, S, 0), keep = false } = {}) { const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, T1 = 1.3 + 0.8 * Math.hypot(dx, dz) / p.square; voice.groan(T1, 0.45); return { len: T1, end: { x: to[0], z: to[1] }, f: (t) => { const q = t / T1, e = slowly(q); put(p, { x: a.x + dx * e, z: a.z + dz * e, run: keep ? 0 : bump(q) }) } } },
  /** she stops: one light after another from her stern, and the one at her bow last. Nobody sees her break */
  sink(p) { const order = LANTERNS.map((l, i) => [l.x, i]).filter(([, i]) => !p.dark.includes(i)).sort((a, b) => a[0] - b[0]).map(([, i]) => i), T1 = 3.4; let n = 0; voice.groan(T1); return { len: T1, end: { lights: 0, out: true }, f: (t) => { while (n < order.length && t > 0.3 + n / LIGHTS * 2.2) { p.dark.push(order[n++]); voice.out(0) } put(p, { dim: 1 - smooth(2.8, 3.3, t) }) } } },
}
/** something got through. It is told beside whatever she is doing, for she may be going or turning. at: where, in the world (or from: where it came from); lights: how many of the twelve go out for it */
function blow(p, { at, from = world(p, 300, 0), lights = 1, strike } = {}) {
  let [x, z] = own(p, at ?? from); if (!at) { const l = Math.hypot(x, z) || 1; x = x / l * 120; z = z / l * 40 } const gone = []; for (let i = 0; i < lights; i++) { const k = nearest(p, x, z); if (k == null) break; p.dark.push(k); gone.push(k); p.at0.lights-- }
  voice.out(Math.sign(z)); strike?.(); return new Promise((done) => p.blows.push({ gone, x, z, t0: clock, done }))
}
export const her = () => she
export const motions = (kind) => (kind === 'her' ? ['hit', ...Object.keys(DO)] : pieces.motions(kind))
export function play(p, motion, o = {}) { if (p.kind !== 'her') return pieces.play(p, motion, o); if (motion === 'hit') return blow(p, o); const go = () => new Promise((done) => { p.act = { ...DO[motion](p, o), t0: null, done, told: false, tell: o.strike } }); return p.queue = p.queue.then(go) }

// ---------------------------------------------------------------- one picture
function step(p) {
  const a = p.act; if (!a) { put(p, { dim: p.at0.out ? 0 : 1 }); return } a.t0 ??= clock; const t = rush ? 1e8 : clock - a.t0; if (!a.told && t >= (a.strike ?? 1e9)) { a.told = true; a.tell?.() }
  if (t < a.len) return a.f(t); if (rush) a.f(a.len); p.act = null; Object.assign(p.at0, a.end); put(p); a.done()
}
export function frame(camera, seconds) {
  const dt = clamp(seconds - clock, 0, 0.1); clock = seconds; pieces.frame(camera, seconds); U.uT.value = seconds; light.begin(); U.uOn.value = she ? 1 : 0; for (const q of small) if (q.visible && !q.ship && q.parent) light.disc(V(q.position.x + 5, 0, q.position.z + 7), S * 0.30, '#000008', 0.8); if (she) live(she, dt); if (rush) rush--; light.end(seconds)
}
function live(p, dt) {
  step(p); p.blows = p.blows.filter((b) => { const t = clock - b.t0; p.sway.rotation.x -= Math.sign(b.z) * 0.014 * Math.exp(-t * 3) * Math.sin(t * 11); if (t > 1.3) b.done(); return t <= 1.3 }); p.updateMatrixWorld(true); U.uShip.value.copy(p.matrixWorld); U.uInv.value.copy(p.matrixWorld).invert()
  for (const i of [0, 1]) { const to = p.dims?.[i] ?? 1; p.house[i] += (to - p.house[i]) * (1 - Math.exp(-dt * (to < p.house[i] ? 9 : 1.7))) } U.uHouse.value.set(...p.house); U.uHush.value += (p.hush - U.uHush.value) * (1 - Math.exp(-dt * (p.hush ? 5 : 1.4)))
  for (let i = 0; i < LIGHTS; i++) { const off = p.dark.includes(i), blow = off && p.blows.find((q) => q.gone.includes(i)), b = blow ? clock - blow.t0 : 9; p.lit[i] = off ? (b < 0.8 ? (Math.sin(b * 43) + Math.sin(b * 71) > 0 ? 0.9 * (1 - b) : 0.05) : Math.max(0, p.lit[i] - dt * 2)) : Math.min(1, p.lit[i] + dt * 1.5) } U.uLit.value.set(p.lit)
  for (const q of p.parts) { if (!p.told && q.want < 1 && clock > q.back) { q.want = 1; voice.breath(part7(q), 1, q.s) } q.air += (q.want - q.air) * (1 - Math.exp(-dt * 2.4)) }
  p.body.breathe((g) => { const q = p.of.get(g); return q ? [q.air, clock - q.shot > 6 ? -1 : clock - q.shot] : g.end ? null : [0, -1] })
  U.uBeam.value.set(p.look, p.dim); U.uRun.value += (p.run - U.uRun.value) * (1 - Math.exp(-dt * 3)); shine(p)
}
/** what is brighter than a surface can be: her lamp, her twelve lights, the mouths of her guns and the shots that leave them */
function shine(p) {
  const at = (x, y, z) => p.sway.localToWorld(V(x, y, z)), w = at(LAMP[0], LAMP[1], 0); light.glow(w, 46, WARM, 0.75 * p.dim, { halo: 0.7, core: 0 }); light.glow(w, 15, '#ffe2b4', Math.min(1, p.dim))
  LANTERNS.forEach((l, i) => { const k = p.lit[i] * p.house[l.z > 0 ? 0 : 1]; light.glow(at(l.x, l.y, l.z), 17, WARM, 0.55 * k, { halo: 0.8, core: 0 }); light.glow(at(l.x, l.y, l.z), 6, '#ffe6bd', 0.9 * k) })
  for (const b of p.blows) { const m = at(b.x, 24, b.z), k = Math.max(0, 1 - (clock - b.t0) / 0.5) ** 2; light.glow(m, 44, '#ffffff', k * 0.9); light.glow(m, 90, '#8fb4ff', k * 0.5, { core: 0 }) }
  for (let k = 0; k < SHOTS; k++) { const e = p.fired[k], age = e ? clock - e.t0 : -1; U.uShot.value[k] = age >= 0 && age < 14 ? age : -1; if (!e || age > 0.9) continue
    const a = V(e.l[0], 0, e.l[1]), b = V(e.l[2], 0, e.l[3]), d = b.clone().sub(a).normalize(); e.guns.forEach((g, i) => { const s = age - (i % 5) * 0.028; if (s < 0) return; const m = at(g.x + g.dir[0] * g.L * 0.5, g.y, g.z + g.dir[1] * g.L * 0.5), f = Math.max(0, 1 - s / 0.5) ** 2; m.addScaledVector(d, 6); light.streak(m.clone().addScaledVector(d, 8 + 30 * (1 - f)), m, 5, HOT, f * 1.3, 1.7); light.glow(m, 20, WARM, f * 0.8, { core: 0 }); light.glow(m, 8, '#fff0d8', f)
      if (i % 2) return; const q = s / 0.24, off = m.clone().sub(a); off.addScaledVector(d, -off.dot(d)); if (q < 1.5) { const far = b.clone().addScaledVector(d, 20).add(off), from = m.clone().lerp(far, clamp(q - 0.45)), to = m.clone().lerp(far, clamp(q)); light.streak(from, to, 2.2, '#ffe0b0', 1, 0.2) } }) }
}
