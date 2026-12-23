// ship.js: she, as the table asks for her: begin, make, pose, play, arm, bays, struck, drop, frame, pace. slabs.js is her shape, steel.js what it is made of; the ice, the evening and the voices are those of ../organ.
// WHAT ONE SEES OF HER IS WHAT SHE CAN DO. A bay stands open and lit: something can be laid there. A ship lies in it, bow out: it leaves; bow in: it has come home. A torpedo, a mine: it leaves. Two great guns are rolled into it and run out, and the four beside it with them: it fires. Its lid is over it: nothing goes in or out this turn.
import * as T from 'three'
import { Light } from '../pieces/light.js'
import { BOATS, body } from '../pieces/hulls.js'
import { hullOf } from '../pieces/models.js'
import { after, fails, FIRST, STEP } from '../pieces/hurt.js'
import { clamp, ice, ICE, lerp, LIGHTS, SHOTS, smooth, SUN, U } from '../organ/look.js'
import { curtains, splinters } from '../organ/stops.js'
import { tune, voice } from '../organ/voice.js'
import { weather } from '../organ/weather.js'
import { BACK, BAYS, BESIDES, DECK, FLOOR, GREAT, GUN, shapes } from './slabs.js'
import { side, WIDE } from './line.js'
import { steel } from './steel.js'
import { lane } from './ring.js'
import { calm, late } from './weight.js'
export { hear } from '../organ/voice.js'

/** how high the ice lies on which she leaves her mark: ../board/sea.js */
export const SEA = ICE + 0.5
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), S = 50, WARM = '#ffb45e', HOT = '#ffc98a', UP = V(0, 1, 0)
const slowly = (q) => { q = clamp(q); return q * q * q * (q * (6 * q - 15) + 10) }, bump = (t) => (t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI))
let phone = false, floor, space, light, air, clock = 0, she = null

/** a low sun, a blue hour, and a floor of ice under the cells */
export function begin(s, o = {}) {
  phone = !!o.phone; U.uFine.value = 0; space = s; s.covered = true /* the ice lies under all of the picture */; s.dir.copy(SUN); s.sun.color.set('#ffd9b0'); s.sun.intensity = 3.6; s.scene.children.find((c) => c.isHemisphereLight).color.set('#7d8fc4')
  s.sun.shadow.autoUpdate = false; light = new Light({ glows: 900, streaks: 600, marks: 60, bits: 1 }); air = weather({ phone, train: false, clouds: false }); s.scene.add(floor = ice(), ...[curtains(), splinters()].map((m) => Object.assign(m, { name: 'spout' })), light); if (air.steam) s.scene.add(air.steam); globalThis.setTimeout(tune, 900)
}
/** The seconds of a side of n guns. A few guns are a short breath; all of them are the hush, the roll and the quiet after it. */
export const pace = (n, some) => ({ first: some ? lerp(0.4, 0.8, clamp((n - 1) / 4)) : 0.8, span: Math.min(2.6, some ? 0.12 + 0.22 * n : 0.4 + 0.22 * n), rest: 0.5 + 0.16 * Math.min(n, 5), len: -1 })

// ---------------------------------------------------------------- her twelve districts: what she can lose
const DISTRICTS = [1, -1].flatMap((s) => [-129, -80, -28, 20, 68, 116].map((x) => ({ x, z: s * 24, y: 30 })))
/** how many still stand when so much of her hull is lost: the last one is out when all of it is */
const whole = (hurt) => clamp(Math.ceil(LIGHTS * (1 - hurt) - 1e-6), 0, LIGHTS)
/** n of them stand. The last to go come back first; without word of where she was struck they go from the bow */
function burn(p, n) { p.at0.lights = n; while (p.dark.length > LIGHTS - n) p.dark.pop(); for (const i of [5, 11, 0, 6, 4, 10, 1, 7, 3, 9, 2, 8]) if (p.dark.length < LIGHTS - n && !p.dark.includes(i)) p.dark.push(i) }
const nearest = (p, x, z) => DISTRICTS.map((l, i) => [Math.hypot(l.x - x, l.z - z), i]).filter(([, i]) => !p.dark.includes(i)).sort((a, b) => a[0] - b[0])[0]?.[1]
/** Something lands on her. It is told beside whatever she is doing, for she may be going or turning. over: it is what she runs over, and she does not notice. held: what lies in the bay has taken it.
 *  Gives where it was, and which districts it burns out one after another, for ../pieces/hurt.js. */
export function struck(p, at, { harm = true, part = 1 / LIGHTS, over = false, held = false } = {}) {
  const [x, z] = own(p, at), gone = []; if (harm) p.at0.hurt += part
  for (let n = p.at0.lights - whole(p.at0.hurt); n > 0; n--) { const k = nearest(p, x, z); if (k == null) break; p.dark.push(k); gone.push(k); p.at0.lights-- }
  const n = gone.length, s = Math.sign(z); if (n) voice.out(s, n, FIRST, STEP); else voice[held ? 'held' : 'knock'](s); if (!over) p.heelV -= s * 0.013 * (n || 0.5) // all of her gives way to it, slowly
  p.blows.push({ gone, x, z, t0: clock, k: over ? 0 : harm ? Math.sqrt(n || 0.5) : 0.4, held }); return { x, z, y: DECK + 4, out: gone.map((i) => DISTRICTS[i]) }
}
/** somebody wanted to see the end: whatever has struck her is over */
export const stands = (p) => { p.blows = [] }

// ---------------------------------------------------------------- her bays
/** How her bays stand. list: up to six { bay, holds, card, shut }, as `see(state).me.bays` has them (../shadow/README.md): holds: null, 'gun', 'torpedo', 'mine', 'out' or 'home'; card: what lies there; shut: null or why. quiet: at once */
export function bays(p, list, { quiet = false } = {}) {
  list.forEach((q, i) => {
    const b = p.bays[q?.bay ?? i]; if (!b) return; const holds = (q?.holds === undefined ? q?.id && 'gun' : q.holds) || null, name = holds && holds !== 'gun' ? hullOf(String(q.kind ?? q.card ?? q.id ?? 'corvette').match(/^[a-zA-Z]+/)?.[0], 'you') ?? { torpedo: 'torpedoOurs', mine: 'mineOurs' }[holds] ?? 'corvette' : null
    const was = b.gun; b.shut = q?.shut ? 1 : 0; b.gun = holds === 'gun' ? 1 : 0; if (b.gun > was && !quiet) voice.breath(b.i % 3 * 3, 1, b.s)
    if (`${name} ${holds}` !== b.has) { b.what?.removeFromParent(); b.what = name ? load(p, b, name, holds) : null; b.has = `${name} ${holds}`; b.came = quiet ? -9 : clock }
  }); if (quiet) for (const b of p.bays) { b.lid = b.shut; b.out = b.gun }
}
/** what lies in a bay, as it is out on the ice: a swarm stands in rows */
function load(p, b, name, holds) {
  const it = BOATS[name], w = it.swarm, g = new T.Group(), k = Math.min(1.2, 40 / it.long), hull = body(name); if (w) hull.fly?.(0, 0, 1); hull.dress?.({ uFloor: -60 }); hull.scale.setScalar(k); g.add(hull)
  g.position.set(b.x, FLOOR + (holds === 'torpedo' ? 3 : 1.4 * k), b.s * Math.max(BACK + 3 + it.long * k / 2, 44)); g.rotation.y = -b.s * Math.PI / 2 * (holds === 'home' ? -1 : 1); p.sway.add(g); return g
}
/** For a toy whose guns stand in rows along her sides and not in bays: a bay is loaded when a gun of its third is */
export function arm(p, sides, o = {}) { bays(p, BAYS.map(({ s }, i) => { const l = sides[s < 0 ? 'port' : 'starboard'] ?? [], n = l.length / 3; return { bay: i, holds: l.slice(Math.floor(i % 3 * n), Math.ceil((i % 3 + 1) * n)).some((w) => w.startsWith('ready') || w.startsWith('loaded')) ? 'gun' : null } }), o) }

// ---------------------------------------------------------------- she herself
export function make(kind, { side: whose = 'you', square = S } = {}) {
  const p = new T.Group(), g = shapes(), set = (geo, n) => { const m = new T.InstancedMesh(geo.clone(), p.steel ??= steel('PART'), n); m.now = new T.InstancedBufferAttribute(new Float32Array(n * 4).fill(0), 4); m.geometry.setAttribute('now', m.now); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m }
  p.sway = new T.Group(); p.sway.name = 'her'; p.add(p.sway); p.rotation.order = 'YXZ'; const hull = new T.Mesh(g.hull, steel()); hull.castShadow = hull.receiveShadow = true; hull.frustumCulled = false
  p.moves = { lid: set(g.lid, 6), gate: set(g.gate, 6), besides: set(g.besides, 6), great: set(g.great, 6) }; p.sway.add(hull, ...Object.values(p.moves))
  Object.assign(p, { kind, side: whose, square, u: square / S, bays: BAYS.map(({ x, s }, i) => ({ i, x, s, lid: 0, shut: 0, out: 0, gun: 0, back: 0, shot: -99, has: 'null null', what: null, came: -9 })), queue: Promise.resolve(), body: { pipes: [] }, blows: [], fired: [], heel: 0, heelV: 0, back: 0, backV: 0, spin: 0, lit: new Float32Array(LIGHTS).fill(1), dark: [], house: [0, 0], slot: 0, laid: 0, at0: { x: 0, z: 0, turn: 0, hurt: 0, sunk: false, lights: LIGHTS } })
  p.scale.setScalar(p.u); she = p; return p
}
export function pose(p, o = {}) { Object.assign(p.at0, o); if (o.hurt != null) burn(p, whole(o.hurt)); return put(p) }
export function drop(p) { if (she === p) she = null; p.removeFromParent() }
function put(p, o = {}) { const a = p.at0; p.position.set(o.x ?? a.x, 0, o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); p.sway.position.set(0, 0, calm ? 0 : o.kick ?? 0); p.sway.rotation.set(o.roll ?? 0, 0, 0); p.run = o.run ?? 0; p.hush = o.hush ?? 0; return p }
const world = (p, x, z) => { const c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn); return [p.at0.x + (x * c - z * n) * p.u, p.at0.z + (x * n + z * c) * p.u] }
const own = (p, [X, Z]) => { const c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn), x = X - p.at0.x, z = Z - p.at0.z; return [(x * c + z * n) / p.u, (-x * n + z * c) / p.u] }

// ---------------------------------------------------------------- the motions: each gives { len, f(t), end }
const DO = {
  /** lines: [[from, to, side]] in the world, from the bow: a gun's own cell and the last one it takes. Without them every loaded bay of `side` fires `cells` far, straight out. */
  fire(p, { side: name = 'starboard', cells = 3, lines, first = 0.8, span = 2.05 } = {}) {
    const sign = (w) => (/^(left|port)/.test(w ?? name) ? -1 : 1), full = (l) => { const r = l.filter((b) => b.gun); return r.length ? r : l }, spoke = new Map()
    lines ??= full(p.bays.filter((b) => b.s === sign())).map((b) => [world(p, b.x, b.s * S), world(p, b.x, b.s * S * (1 + cells)), name])
    const n = lines.length, all = clamp(n / 5); if (!p.fired.some((e) => e && clock - e.t0 < 14)) p.slot = 0
    const list = lines.map(([from, to, w], i) => {
      const [x, z] = own(p, from), s = Math.abs(z) > 30 ? Math.sign(z) : sign(w), b = full(p.bays.filter((b) => b.s === s)).sort((a, c) => Math.abs(a.x - x) - Math.abs(c.x - x))[0], again = spoke.get(b) ?? 0; spoke.set(b, again + 1)
      if (Math.hypot(to[0] - from[0], to[1] - from[1]) < 1) to = world(p, x, z + s * 30)
      return { b, s, end: 0, again, x: b.x, l: [...from, ...to], k: (p.slot + i) % SHOTS, t: first + (i + 1) / n * span - 0.16 }
    }); p.slot = (p.slot + n) % SHOTS; voice.hush(first)
    const last = list.at(-1)?.t ?? 0, len = first + span + 2.41, way = Math.sign(list.reduce((a, e) => a + e.s, 0)) * all
    return { len, f(t) {
      list.forEach((e, i) => { if (e.gone || t < e.t) return; e.gone = true; e.t0 = clock - (t - e.t); p.backV -= e.s * 0.050 * all / Math.max(5, n) * 5; e.b.shot = e.t0; e.b.back = 1; U.uGun.value[e.k].set(e.x, e.s * 62); U.uLine.value[e.k].set(...e.l); p.fired[e.k] = e; voice.gun(Math.round((84 - e.x) / 98 * 3), e.s, last - e.t, i === n - 1, !!e.again) })
      const push = smooth(first, first + span, t) * (1 - smooth(first + span * 0.9, len, t)); put(p, { hush: t < last + 1.15 ? all : 0, kick: -way * 7 * push }) } }
  },
  /** slow to begin, the whole length of her */
  turn(p, { turn = p.at0.turn + Math.PI / 2 } = {}) { const a = p.at0.turn, d = wrap(turn - a), T1 = 3.4; voice.groan(T1); return { len: T1, end: { turn: wrap(turn) }, f: (t) => { const q = t / T1, e = slowly(q); put(p, { turn: a + d * e, run: 0.4 * bump(q) }) } } },
  move(p, { to = world(p, S, 0) } = {}) { const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, T1 = 1.3 + 0.8 * Math.hypot(dx, dz) / p.square; voice.groan(T1, 0.45); return { len: T1, end: { x: to[0], z: to[1] }, f: (t) => { const q = t / T1, e = slowly(q); put(p, { x: a.x + dx * e, z: a.z + dz * e, run: bump(q) }) } } },
}
export function play(p, motion, o = {}) {
  if (motion === 'hit') return Promise.resolve(struck(p, o.at ?? o.from ?? [p.at0.x, p.at0.z], { harm: false })); if (!DO[motion]) return Promise.resolve()
  return p.queue = p.queue.then(() => new Promise((done) => { p.act = { ...DO[motion](p, o), t0: null, done } }))
}

/** Does she travel over this board, so that her lane grows behind her, or does it go by under her and the lane lie straight astern: ring.js */
export const travels = (on) => lane.begins(on)
/** which cells are open ice, for a toy in which that is a rule: [[x, z]] in the world, and how wide a cell is */
export const opens = (cells, S, under) => lane.tells(cells, S, under)
/** On the ice there lies no shadow of the sun: for a toy in which her shadow is a rule, and drawn by it. */
export function cast(on) { U.uCast.value = on ? 1 : 0 }
/** A ship was there and what stands in its place is to be seen: the curtains round it give way, x and z in the world */
let roomy = 0
export function room(x, z) { U.uRoom.value[roomy = 1 - roomy].set(x, z, clock) }
/** what else of hers stays in the picture when the rest is taken out of it, and the ice of the fights */
export const stays = () => [light], ground = () => floor

// ---------------------------------------------------------------- one picture
export function frame(camera, seconds) {
  const dt = clamp(seconds - clock, 0, 0.1), m = camera.matrixWorld.elements, { sun, scene } = space; clock = seconds; U.uT.value = seconds; U.uOn.value = she ? 1 : 0
  U.uSun.value.copy(sun.position).sub(sun.target.position).normalize(); U.uEye.value.set(sun.target.position.x, sun.target.position.z, Math.atan2(m[2], m[0]), sun.shadow.camera.right); [[0.42, 0.45, 0.79], [0.42, 0.50, 0.76]].forEach((v, i) => U.uRim.value[i].set(...v).applyAxisAngle(UP, -U.uEye.value.z).normalize()); light.begin()
  for (const q of scene.children) {
    if (q.isMesh && q.receiveShadow && q.position.y < -10) q.position.set(U.uEye.value.x, q.position.y, U.uEye.value.y) // the ice is there wherever she goes
    if (!q.kind || q === she || !q.at0) continue; if (!q.bare) { q.bare = true; q.traverse((c) => { c.castShadow = false }) } if (q.visible && !q.boat && !q.rides?.turn) light.disc(V(q.position.x + 5, 0, q.position.z + 7), S * 0.30, '#000008', 0.8)
  }
  if (she) { live(she, dt); shadows(she) } light.end(seconds)
}
/** her shadows are painted again when she, the light, a lid or a gun has moved */
function shadows(p) { const { sun } = space, q = sun.position, t = sun.target.position; space.shades([q.x, q.y, q.z, t.x, t.z, p.position.x * 4, p.position.z * 4, p.rotation.y * 400, p.sway.rotation.x * 140, p.sway.position.z * 4, p.sway.children.length, p.sway.children.some((c) => c.act) ? clock * 1e3 : 0, ...p.bays.flatMap((b) => [b.lid * 40, (b.out - b.back) * 40])], clock, 5) }
function step(p) { const a = p.act; if (!a) return put(p); a.t0 ??= clock; const t = clock - a.t0; if (t < a.len) return a.f(t); p.act = null; Object.assign(p.at0, a.end); put(p); a.done() }
function live(p, dt) {
  step(p); sway(p, late(p, dt), dt); lane.step(p.position.x, p.position.z, -p.rotation.y, dt)
  p.blows = p.blows.filter((b) => { const t = clock - b.t0; if (!calm) { p.sway.rotation.x -= Math.sign(b.z) * 0.009 * b.k * Math.exp(-t * 3) * Math.sin(t * 13); p.sway.position.z -= Math.sign(b.z) * 1.5 * b.k * b.k * smooth(0, 0.25, t) * (1 - smooth(0.4, 3, t)) } return t <= 3 }); p.updateMatrixWorld(true); U.uShip.value.copy(p.matrixWorld); U.uInv.value.copy(p.matrixWorld).invert()
  U.uHouse.value.set(0, 0); U.uHush.value += (p.hush - U.uHush.value) * (1 - Math.exp(-dt * (p.hush ? 5 : 1.4)))
  for (let i = 0; i < LIGHTS; i++) { const off = p.dark.includes(i), blow = off && p.blows.find((q) => q.gone.includes(i)); p.lit[i] = blow ? fails(clock - blow.t0 - after(blow.gone.indexOf(i)), i) : off ? Math.max(0, p.lit[i] - dt * 2) : Math.min(1, p.lit[i] + dt * 1.5) } U.uLit.value.set(p.lit); U.uLives.value.set(p.lit)
  doors(p, dt); U.uRun.value += (p.run - U.uRun.value) * (1 - Math.exp(-dt * 3)); shine(p); air.tick(p, dt, light, U.uHush.value)
}
const M = new T.Matrix4(), Q = new T.Quaternion(), ONE = V(1, 1, 1), AT = V(), PORT = new T.Quaternion().setFromAxisAngle(UP, Math.PI), AHEAD = new T.Quaternion()
/** The lids, the gates and the guns. A gun comes when the way is open, and a lid closes when the gun is in. What has fired is thrown back and stays in: it is loaded again another day */
function doors(p, dt) {
  const { lid, gate, besides, great } = p.moves, go = (a, to, by) => (Math.abs(to - a) <= by * dt ? to : a + Math.sign(to - a) * by * dt)
  for (const b of p.bays) {
    b.lid = go(b.lid, b.out > 0.3 ? 0 : b.shut, 0.75); b.out = go(b.out, b.lid < 0.3 ? b.gun : 0, 0.8); b.back = go(b.back, 0, 0.5); const e = slowly(b.lid), out = slowly(b.out), kick = b.back * b.back * 0.45, z = (d) => b.s * d, turn = b.s > 0 ? AHEAD : PORT, near = side(b.x + 22) - WIDE
    const set = (m, x, y, d) => { m.setMatrixAt(b.i, M.compose(AT.set(b.x + x, y, z(d)), Q.copy(turn), ONE)); m.now.setXYZW(b.i, 0, clock - b.shot < 8 ? clock - b.shot : -1, b.i, 0) }
    set(lid, 0, DECK - 0.7, lerp(-14, BACK - 0.5, e)); set(gate, 0, lerp(-4, DECK - 1.2, e), WIDE - 2.4); set(besides, 0, GUN.y, GUN.in + (out - kick) * GUN.out); set(great, 0, b.out <= 0.001 ? -90 : GREAT.y, GREAT.in + (out - kick) * GREAT.out)
    if (b.what) { b.what.visible = b.lid < 0.98; b.what.scale.setScalar(Math.max(0.001, smooth(0, 0.35, clock - b.came))) } void near
  }
  for (const m of Object.values(p.moves)) { m.instanceMatrix.needsUpdate = true; m.now.needsUpdate = true }
}
/** What is heavy goes on by itself: she leans out of a swing and comes back when it is long over. A side of hers is slower still: she lies furthest over when the last gun is long quiet, and takes seven seconds to come up again */
function sway(p, rate, dt) {
  p.spin += (rate - p.spin) * (1 - Math.exp(-dt * 3)); const n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n, to = clamp(-p.spin * 0.14, -0.12, 0.12)
  for (let i = 0; i < n; i++) { p.heelV += (-3.2 * (p.heel - to) - 1.5 * p.heelV) * h; p.heel += p.heelV * h; p.backV += (-0.72 * p.back - 0.92 * p.backV) * h; p.back += p.backV * h }
  if (!calm) p.sway.rotation.x += p.heel + p.back
}
/** what is brighter than a surface can be: the mouths of her guns and the shots that leave them */
const MOUTHS = [...GREAT.at.map((x) => [x, GREAT.in + GREAT.out, GREAT.y, 1]), ...BESIDES.map((x) => [x, GUN.in + GUN.out, GUN.y, 0.7])]
function shine(p) {
  const at = (x, y, z) => p.sway.localToWorld(V(x, y, z)); let used = 0
  for (let k = 0; k < SHOTS; k++) { const e = p.fired[k], age = e ? clock - e.t0 : -1, on = age >= 0 && age < 14; U.uShot.value[k] = on ? age : -1; if (on) used = k + 1; if (!e || age > 0.9) continue
    const a = V(e.l[0], 0, e.l[1]), b = V(e.l[2], 0, e.l[3]), d = b.clone().sub(a).normalize(); MOUTHS.forEach(([x, z, y, big], i) => { const s = age - i * 0.035; if (s < 0) return; const m = at(e.b.x + x, y, e.s * z), f = Math.max(0, 1 - s / 0.5) ** 2; m.addScaledVector(d, 3); light.streak(m.clone().addScaledVector(d, (10 + 34 * (1 - f)) * big), m, 6 * big, HOT, f * 1.3, 1.7); light.glow(m, 22 * big, WARM, f * 0.8, { core: 0 }); light.glow(m, 9 * big, '#fff0d8', f)
      if (i % 2) return; const q = s / 0.24, off = m.clone().sub(a); off.addScaledVector(d, -off.dot(d)); if (q < 1.5) { const far = b.clone().addScaledVector(d, 20).add(off), from = m.clone().lerp(far, clamp(q - 0.45)), to = m.clone().lerp(far, clamp(q)); light.streak(from, to, 2.4, '#ffe0b0', 1, 0.2) } }) }
  U.uShots.value = used
}
