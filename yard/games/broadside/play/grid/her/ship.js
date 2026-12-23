// ship.js: the two great ships, hers and his, as the table asks for them: begin, make, pose, play, bays, struck, drop, frame, pace. build.js, slabs.js and his.js are their shapes, steel.js what they are made of, sky.js where they are, voice.js what one hears.
// WHAT ONE SEES OF A SHIP IS WHAT IT CAN DO. A bay stands open and lit: something can be laid there. A ship lies in it, bow out: it leaves; bow in: it has come home. A torpedo, a mine: it leaves. Guns are rolled into it and run out: it fires. Its lid is over it: nothing goes in or out this turn. The lid has the other side's color: it is taken.
import * as T from 'three'
import { Light } from '../pieces/light.js'
import { boatOf, body } from '../pieces/hulls.js'
import { hullOf } from '../pieces/models.js'
import { after, fails, FIRST, STEP } from '../pieces/hurt.js'
import { INK } from '../pieces/palette.js'
import { clamp, ICE, lerp, LIGHTS, ownU, SHOTS, smooth, SUN, U } from './look.js'
import { voice } from './voice.js'
import { BAYS } from './line.js'
import { slabs } from './slabs.js'
import { his } from './his.js'
import { CAPTAINS } from './captains.js'
import { steel } from './steel.js'
import { makeSky } from './sky.js'
import { calm, late } from './weight.js'
import { BREAKS, DIES, ends, lies, LONG, mends, ready, RUNS } from './wreck.js'

/** the great ships by what the table calls them: how each is built, and where the shaders have it (look.js) */
const GREATS = { her: { build: slabs, there: ['uHers', 'x'] }, his: { build: his, there: ['uHis', 'y'] }, ...Object.fromEntries(Object.entries(CAPTAINS).map(([id, build]) => [id, { build, there: ['uHis', 'y'] }])) }
/** which great ship a captain has, by his id in ../shadow/captains.mjs. One of his own, or the plain one */
export const shipOf = (id) => (id in CAPTAINS ? id : 'his')
export const has = (kind) => Object.hasOwn(GREATS, kind)
/** the great ships that are there, hers first */
export const there = () => [...ships].sort((a, b) => (a.kind === 'her' ? -1 : b.kind === 'her' ? 1 : 0))

/** a little over the ring: where a mark on it is drawn */
export const SEA = ICE + 0.5
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), S = 50, UP = V(0, 1, 0)
const slowly = (q) => { q = clamp(q); return q * q * q * (q * (6 * q - 15) + 10) }
let space, light, clock = 0; const ships = new Set()

/** one sun, and what is behind everything: sky.js */
export function begin(s) {
  space = s; s.covered = true /* sky.js brings the stars */; s.dir.copy(SUN); s.sun.color.set('#ffd9b0'); s.sun.intensity = 3.6; s.scene.children.find((c) => c.isHemisphereLight).color.set('#7d8fc4')
  s.sun.shadow.autoUpdate = false; light = new Light({ glows: 900, streaks: 600, marks: 60, bits: 1 }); s.scene.add(makeSky(), light, ready())
}
/** The seconds of a side of n guns. A few guns are a short breath; all of them are the hush, the roll and the quiet after it. */
export const pace = (n, some) => ({ first: some ? lerp(0.4, 0.8, clamp((n - 1) / 4)) : 0.8, span: Math.min(2.6, some ? 0.12 + 0.22 * n : 0.4 + 0.22 * n), rest: 0.5 + 0.16 * Math.min(n, 5), len: -1 })

// ---------------------------------------------------------------- what of it is heard
/** where a place of hers lies in the picture, from the left (-1) to the right: her sounds come from there */
const aside = (p, x, z = 0) => { const a = -p.rotation.y; return clamp((x * Math.cos(a) - z * Math.sin(a)) * p.u / 420, -1, 1) }
/** what it is that strikes her, by its kind or its card: voice.js knows these four, and 'ram' and 'crush', whose blow has been heard already */
const what = (by) => (/^(ram|crush)$/.test(by) ? by : by === 'rubble' ? 'ice' : /torpedo|mine/i.test(by) ? 'torpedo' : /fight|flight|drone|bomb/i.test(by) ? 'shots' : 'gun')
/** A swing is ordered and comes in so many turns, or none is */
export const swings = (p, turns) => { if (p?.kind === 'her') voice.loads(turns) }

// ---------------------------------------------------------------- its twelve parts: what it can lose
const DISTRICTS = [1, -1].flatMap((s) => [-129, -80, -28, 20, 68, 116].map((x) => ({ x, z: s * 24, y: 30 })))
/** how many still stand when so much of her hull is lost: the last one is out when all of it is */
const whole = (hurt) => clamp(Math.ceil(LIGHTS * (1 - hurt) - 1e-6), 0, LIGHTS)
/** n of them stand. The last to go come back first; without word of where she was struck they go from the bow */
function burn(p, n) { p.at0.lights = n; while (p.dark.length > LIGHTS - n) p.dark.pop(); for (const i of [5, 11, 0, 6, 4, 10, 1, 7, 3, 9, 2, 8]) if (p.dark.length < LIGHTS - n && !p.dark.includes(i)) p.dark.push(i) }
const nearest = (p, x, z) => DISTRICTS.map((l, i) => [Math.hypot(l.x - x, l.z - z), i]).filter(([, i]) => !p.dark.includes(i)).sort((a, b) => a[0] - b[0])[0]?.[1]
const MET = {} // where the last blow fell on her and on him: a wreck that is put there at once lies as it was seen to break
/** Something lands on her. It is told beside whatever she is doing, for she may be going or turning. over: it is what she runs over, and she does not notice. held: what lies in the bay has taken it.
 *  by: what struck, a kind or a card; lost: what lay in the bay is gone with it. Gives where it was, and which districts it burns out one after another, for ../pieces/hurt.js. */
export function struck(p, at, { harm = true, part = 1 / LIGHTS, over = false, held = false, by = 'gun', lost = false } = {}) {
  const [x, z] = own(p, at), gone = []; if (harm) { p.at0.hurt += part; p.met = MET[p.side] = { x, z } }
  for (let n = Math.min(p.at0.lights - whole(p.at0.hurt), p.at0.hurt > 1 - 1e-6 ? 2 : LIGHTS) /* the rest goes when all of it does: dies */; n > 0; n--) { const k = nearest(p, x, z); if (k == null) break; p.dark.push(k); gone.push(k); p.at0.lights-- }
  const n = gone.length, s = Math.sign(z), from = aside(p, x, z), w = what(over ? 'crush' : String(by))
  if (p.kind !== 'her') voice.his(from, harm ? 'in' : held ? 'held' : 'stopped', w, lost); else if (harm) voice.out(from, Math.max(1, n), FIRST, STEP, w, p.at0.hurt > 0.75); else if (held) voice.held(from, w, lost); else voice.knock(from, w)
  if (!over) p.heelV -= s * 0.013 * (n || 0.5) // all of her gives way to it, slowly
  p.blows.push({ gone, x, z, t0: clock, k: over ? 0 : harm ? Math.sqrt(n || 0.5) : 0.4, held }); return { x, z, y: p.build.deck + 4, out: gone.map((i) => DISTRICTS[i]) }
}
/** somebody wanted to see the end: whatever has struck her is over */
export const stands = (p) => { p.blows = []; if (p.end) p.end.t0 = Math.min(p.end.t0, clock - LONG) }
/** This was the last of it: wreck.js. Whoever shows it waits DIES seconds. Gives what `struck` gives, for ../pieces/hurt.js: every part of it, from where it was struck outward, one every `step` seconds */
export function dies(p) {
  const at = p.met ?? { x: -14, z: 24 }, [gx, gz, when] = p.went ?? [0, 0, -99], k = clock - when < 9 ? 0.5 : 0, c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn), order = DISTRICTS.map((d, i) => i).sort((a, b) => Math.abs(DISTRICTS[a].x - at.x) - Math.abs(DISTRICTS[b].x - at.x) || a - b)
  mends(p); ends(p, at, clock, [(gx * c + gz * n) * k, (gz * c - gx * n) * k]); for (const i of order) if (!p.dark.includes(i)) p.dark.push(i); p.at0.lights = 0; p.at0.hurt = 1; p.at0.sunk = true; p.blows.push({ gone: order, x: at.x, z: at.z, t0: clock, k: 1.6, step: RUNS }); voice[p.kind === 'her' ? 'lost' : 'won'](aside(p, at.x, at.z), RUNS, BREAKS)
  return { ...at, y: p.build.deck + 4, out: order.map((i) => DISTRICTS[i]), step: RUNS, breaks: { x: p.end.list, at: BREAKS } }
}
export { DIES }

// ---------------------------------------------------------------- the bays
/** How the bays of a ship stand. list: up to six { bay, holds, card, shut }, as `see(state).me.bays` and `.him.bays` have them (../shadow/README.md): holds: null, 'gun', 'torpedo', 'mine', 'out' or 'home'; card: what lies there; shut: null or why. quiet: at once */
export function bays(p, list, { quiet = false } = {}) {
  let nth = 0; const heard = !quiet && p.kind === 'her'
  list.forEach((q, i) => {
    const b = p.bays[q?.bay ?? i]; if (!b) return; const holds = (q?.holds === undefined ? q?.id && 'gun' : q.holds) || null, name = holds && holds !== 'gun' ? hullOf(String(q.kind ?? q.card ?? q.id ?? 'corvette').match(/^[a-zA-Z]+/)?.[0], p.side) ?? (p.side === 'you' ? { torpedo: 'torpedoOurs', mine: 'mineOurs' } : { torpedo: 'theirTorpedo', mine: 'theirMine' })[holds] ?? 'corvette' : null
    const was = b.gun, lid = b.shut; b.shut = q?.shut ? 1 : 0; b.theirs = q?.shut === 'taken' ? 1 : 0; b.gun = holds === 'gun' ? 1 : 0; if (heard && b.gun > was) voice.breath(aside(p, b.x, b.s * 50)); if (heard && b.shut !== lid) voice.lid(b.shut, aside(p, b.x, b.s * 50), nth++)
    if (`${name} ${holds}` !== b.has) { b.what?.removeFromParent(); b.what = name ? load(p, b, name, holds) : null; b.has = `${name} ${holds}`; b.came = quiet ? -9 : clock }
  }); if (quiet) for (const b of p.bays) { b.lid = b.shut; b.out = b.gun }
}
/** What lay in bay i has left it: from now on it is a ship like any other. kind: what it is */
export function leaves(p, i, kind = '') { const b = p?.bays?.[i]; if (b && p.kind === 'her') voice.leaves(/torpedo/i.test(kind) ? 'torpedo' : /fight|flight|drone|bomb/i.test(kind) ? 'flight' : 'ship', aside(p, b.x, b.s * 50)); if (b?.what) { b.what.removeFromParent(); b.what = null; b.has = 'null null' } }
/** what lies in a bay, as it is outside: a swarm stands in rows */
function load(p, b, name, holds) {
  const it = boatOf(name, p.side), w = it.swarm, g = new T.Group(), k = Math.min(1.4, 32 / it.long, 38 / it.wide), hull = body(name, it); if (w) hull.fly?.(0, 0, 1); hull.scale.setScalar(k); g.add(hull)
  g.position.set(b.x, p.build.floor + (holds === 'torpedo' ? 3 : 1.4 * k), b.s * Math.max(p.build.back + 3 + it.long * k / 2, 44)); g.rotation.y = -b.s * Math.PI / 2 * (holds === 'home' ? -1 : 1); p.sway.add(g); return g
}
// ---------------------------------------------------------------- the ship itself
export function make(kind, { side: whose = 'you', square = S } = {}) {
  const p = new T.Group(), { build } = GREATS[kind], g = build.shapes(), uni = ownU(), part = steel(uni, build, 'PART', whose)
  const set = (geo) => { const m = new T.InstancedMesh(geo.clone(), part, 6); m.now = new T.InstancedBufferAttribute(new Float32Array(24), 4); m.geometry.setAttribute('now', m.now); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m }
  p.sway = new T.Group(); p.sway.name = kind; p.add(p.sway); p.rotation.order = 'YXZ'; const hull = new T.Mesh(g.hull, steel(uni, build)); hull.castShadow = hull.receiveShadow = true; hull.frustumCulled = false; p.hull = hull
  p.moves = Object.fromEntries(Object.entries(g).filter(([k]) => k !== 'hull').map(([k, geo]) => [k, set(geo)])); p.sway.add(hull, ...Object.values(p.moves))
  Object.assign(p, { kind, build, uni, side: whose, square, u: square / S, bays: BAYS.map(({ x, s }, i) => ({ i, x, s, lid: 0, shut: 0, theirs: 0, out: 0, gun: 0, back: 0, shot: -99, has: 'null null', what: null, came: -9 })), queue: Promise.resolve(), blows: [], fired: [], heel: 0, heelV: 0, back: 0, backV: 0, spin: 0, runs: 0, was: null, lit: new Float32Array(LIGHTS).fill(1), dark: [], slot: 0, at0: { x: 0, z: 0, turn: 0, hurt: 0, sunk: false, lights: LIGHTS } })
  p.scale.setScalar(p.u); ships.add(p); return p
}
export function pose(p, o = {}) { Object.assign(p.at0, o); if (o.hurt != null) burn(p, whole(o.hurt)); if (o.sunk === false) mends(p); else if (o.sunk && !p.end) ends(p, p.met ?? MET[p.side] ?? { x: -14, z: 24 }, clock - LONG); return put(p) }
export function drop(p) { mends(p); ships.delete(p); p.removeFromParent(); for (const m of Object.values(p.moves)) { m.geometry.dispose(); m.dispose() } }
function put(p, o = {}) { const a = p.at0; p.position.set(o.x ?? a.x, 0, o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); p.sway.position.set(0, 0, calm ? 0 : o.kick ?? 0); p.sway.rotation.set(o.roll ?? 0, 0, 0); p.hush = o.hush ?? 0; return p }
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
    }); p.slot = (p.slot + n) % SHOTS; { const ps = [...spoke.keys()].map((b) => aside(p, b.x, b.s * 60)); if (p.kind === 'her') voice.aims(ps, first); else voice.far(ps[0] ?? 0, 'turns') } const row = (e) => [...new Set(list.filter((q) => q.s === e.s).map((q) => q.b))]
    const last = list.at(-1)?.t ?? 0, len = first + span + 2.41, way = Math.sign(list.reduce((a, e) => a + e.s, 0)) * all
    return { len, f(t) {
      list.forEach((e, i) => { if (e.gone || t < e.t) return; e.gone = true; e.t0 = clock - (t - e.t); p.backV -= e.s * 0.050 * all / Math.max(5, n) * 5; e.b.shot = e.t0; e.b.back = 1; p.uni.uGun.value[e.k].set(e.x, e.s * 62); p.fired[e.k] = e; const side1 = row(e), from = aside(p, e.x, e.s * 60); if (p.kind === 'her') voice.gun(from, side1.indexOf(e.b), side1.length, !!e.again); else voice.far(from, 'gun') })
      const push = smooth(first, first + span, t) * (1 - smooth(first + span * 0.9, len, t)); put(p, { hush: t < last + 1.15 ? all : 0, kick: -way * 7 * push }) } }
  },
  /** Slow to begin, the whole length of her. The engines on her flanks burn before anything of her moves, and near the end the others burn against it: so much steel does not stop by itself, and it goes a little too far (weight.js) */
  turn(p, { turn = p.at0.turn + Math.PI / 2 } = {}) { const a = p.at0.turn, d = wrap(turn - a), T1 = 3.4, way = Math.sign(d); if (p.kind === 'her') voice.groan(T1, aside(p, 124, -48 * way), aside(p, -150, 59 * way)); return { len: T1, end: { turn: wrap(turn), thrust: 0 }, f: (t) => { const q = t / T1, e = slowly(q); p.at0.thrust = way * (smooth(0, 0.07, q) * (1 - smooth(0.50, 0.62, q)) - 0.75 * smooth(0.66, 0.74, q) * (1 - smooth(0.92, 1, q))); put(p, { turn: a + d * e }) } } },
  move(p, { to = world(p, S, 0) } = {}) { const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, T1 = 1.3 + 0.8 * Math.hypot(dx, dz) / p.square; return { len: T1, end: { x: to[0], z: to[1] }, f: (t) => { const q = t / T1, e = slowly(q); p.went = [Math.sign(Math.round(dx)) * p.square, Math.sign(Math.round(dz)) * p.square, clock]; put(p, { x: a.x + dx * e, z: a.z + dz * e }) } } },
}
export function play(p, motion, o = {}) {
  if (motion === 'hit') return Promise.resolve(struck(p, o.at ?? o.from ?? [p.at0.x, p.at0.z], { harm: false })); if (!DO[motion]) return Promise.resolve()
  return p.queue = p.queue.then(() => new Promise((done) => { p.act = { ...DO[motion](p, o), t0: null, done } }))
}

/** What ../board/scene.js still asks for from the days when there was a field under her. There is nothing there now that could change */
export const travels = () => {}, opens = () => {}, cast = () => {}

// ---------------------------------------------------------------- one picture
export function frame(camera, seconds) {
  const dt = clamp(seconds - clock, 0, 0.1), m = camera.matrixWorld.elements, { sun, scene } = space; clock = seconds; U.uT.value = seconds
  U.uSun.value.copy(sun.position).sub(sun.target.position).normalize(); U.uEye.value.set(sun.target.position.x, sun.target.position.z, Math.atan2(m[2], m[0]), sun.shadow.camera.right); [[0.42, 0.45, 0.79], [0.42, 0.50, 0.76]].forEach((v, i) => U.uRim.value[i].set(...v).applyAxisAngle(UP, -U.uEye.value.z).normalize()); light.begin()
  for (const q of scene.children) {
    if (!q.kind || ships.has(q) || !q.at0) continue; if (!q.bare) { q.bare = true; q.traverse((c) => { c.castShadow = false }) }
  }
  let hush = 0; U.uThere.value.set(0, 0); for (const p of ships) { live(p, dt); const [m, on] = GREATS[p.kind].there; U[m].value.copy(p.matrixWorld).invert(); U.uThere.value[on] = 1; hush = Math.max(hush, p.hush) }
  U.uHush.value += (hush - U.uHush.value) * (1 - Math.exp(-dt * (hush ? 5 : 1.4))); if (ships.size) shadows(); light.end(seconds)
}
/** shadows are painted again when a great ship, the light, a lid or a gun has moved */
function shadows() { const { sun } = space, q = sun.position, t = sun.target.position; space.shades([q.x, q.y, q.z, t.x, t.z, ...[...ships].flatMap((p) => [p.position.x * 4, p.position.z * 4, p.rotation.y * 400, p.sway.rotation.x * 140, p.sway.position.z * 4, p.lay ?? 0, p.sway.children.length, ...p.bays.flatMap((b) => [b.lid * 40, (b.out - b.back) * 40])])], clock, 5) }
function step(p) { const a = p.act; if (!a) return put(p); a.t0 ??= clock; const t = clock - a.t0; if (t < a.len) return a.f(t); p.act = null; Object.assign(p.at0, a.end); put(p); a.done() }
function live(p, dt) {
  step(p); sway(p, late(p, dt), dt)
  p.blows = p.blows.filter((b) => { const t = clock - b.t0; if (!calm) { p.sway.rotation.x -= Math.sign(b.z) * 0.009 * b.k * Math.exp(-t * 3) * Math.sin(t * 13); p.sway.position.z -= Math.sign(b.z) * 1.5 * b.k * b.k * smooth(0, 0.25, t) * (1 - smooth(0.4, 3, t)) } return t <= 3 }); p.updateMatrixWorld(true);
  for (let i = 0; i < LIGHTS; i++) { const off = p.dark.includes(i), blow = off && p.blows.find((q) => q.gone.includes(i)); p.lit[i] = blow ? Math.min(p.lit[i], fails(clock - blow.t0 - after(blow.gone.indexOf(i), blow.step))) : off ? Math.max(0, p.lit[i] - dt * 2) : Math.min(1, p.lit[i] + dt * 1.5) } p.uni.uLives.value.set(p.lit)
  doors(p, dt); shine(p); burns(p, dt); p.lay = p.end ? lies(p, clock, light, calm) : 0; if (p.kind === 'her') voice.is(p.runs, Math.min(1, Math.abs(p.spin)), p.at0.hurt)
}
const M = new T.Matrix4(), ONE = V(1, 1, 1), AT = V(), PORT = new T.Quaternion().setFromAxisAngle(UP, Math.PI), AHEAD = new T.Quaternion()
/** The lids, the gates and the guns. A gun comes when the way is open, and a lid closes when the gun is in. What has fired is thrown back and stays in: it is loaded again another day */
function doors(p, dt) {
  const { lid, gate, besides, great } = p.moves, { build: B } = p, go = (a, to, by) => (Math.abs(to - a) <= by * dt ? to : a + Math.sign(to - a) * by * dt)
  for (const b of p.bays) {
    b.lid = go(b.lid, b.out > 0.3 ? 0 : b.shut, 0.75); b.out = go(b.out, b.lid < 0.3 ? b.gun : 0, 0.8); b.back = go(b.back, 0, 0.5); const e = slowly(b.lid), out = slowly(b.out), kick = b.back * b.back * 0.45, z = (d) => b.s * d, turn = b.s > 0 ? AHEAD : PORT
    const set = (m, x, y, d, size = 1) => { m.setMatrixAt(b.i, M.compose(AT.set(b.x + x, y, z(d)), turn, ONE.setScalar(size))); m.now.setXYZW(b.i, b.theirs, clock - b.shot < 8 ? clock - b.shot : -1, b.i, 0) }
    set(lid, 0, B.lid.y, lerp(B.lid.in, B.lid.shut, e)); set(gate, 0, lerp(B.gate.down, B.gate.up, e), B.gate.z); if (besides) set(besides, 0, B.besides.y, B.besides.in + (out - kick) * B.besides.out); set(great, 0, B.great.y, B.great.in + (out - kick) * B.great.out, b.out <= 0.001 ? 0 : 1)
    if (b.what) { b.what.visible = b.lid < 0.98; b.what.scale.setScalar(Math.max(0.001, smooth(0, 0.35, clock - b.came))) }
  }
  for (const m of Object.values(p.moves)) { m.instanceMatrix.needsUpdate = true; m.now.needsUpdate = true }
}
/** What is heavy goes on by itself: she leans out of a swing and comes back when it is long over. A side of hers is slower still: she lies furthest over when the last gun is long quiet, and takes seven seconds to come up again */
function sway(p, rate, dt) {
  p.spin += (rate - p.spin) * (1 - Math.exp(-dt * 3)); const n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n, to = clamp(-p.spin * 0.14, -0.12, 0.12)
  for (let i = 0; i < n; i++) { p.heelV += (-3.2 * (p.heel - to) - 1.5 * p.heelV) * h; p.heel += p.heelV * h; p.backV += (-0.72 * p.back - 0.92 * p.backV) * h; p.back += p.backV * h }
  if (!calm) p.sway.rotation.x += p.heel + p.back
}
/** what is brighter than a surface can be: the mouths of the guns and the shots that leave them */
function shine(p) {
  const at = (x, y, z) => p.sway.localToWorld(V(x, y, z)); let used = 0
  for (let k = 0; k < SHOTS; k++) { const e = p.fired[k], age = e ? clock - e.t0 : -1, on = age >= 0 && age < 14; p.uni.uShot.value[k] = on ? age : -1; if (on) used = k + 1; if (!e || age > 0.9) continue
    const a = V(e.l[0], 0, e.l[1]), b = V(e.l[2], 0, e.l[3]), d = b.clone().sub(a).normalize(); p.build.muzzles.forEach(([x, z, y, big], i) => { const s = age - i * 0.035; if (s < 0) return; const m = at(e.b.x + x, y, e.s * z), f = Math.max(0, 1 - s / 0.5) ** 2; m.addScaledVector(d, 3); light.glow(m, 26 * big, INK.fire, f); light.streak(m.clone().addScaledVector(d, 52 * big), m, 13 * big, INK.fire, f, 0.05)
      if (i % 2) return; const q = s / 0.26, tone = p.side === 'you' ? INK.hersShot : INK.foeShot, off = m.clone().sub(a); off.addScaledVector(d, -off.dot(d)); if (q < 1.5) { const far = b.clone().addScaledVector(d, 20).add(off), from = m.clone().lerp(far, clamp(q - 0.45)), to = m.clone().lerp(far, clamp(q)); light.streak(from, to, 4.4 * big, tone, 1, 0.15); light.streak(from.clone().lerp(to, 0.6), to, 2.2 * big, INK.fire, 1, 0.3) } }) }
  p.uni.uShots.value = used
}
/** The engines. Those behind burn while it goes ahead, those on its flanks while it comes round: at the bow on the one side, at the stern on the other */
function burns(p, dt) {
  const { x, z } = p.position, a = -p.rotation.y, was = p.was ?? { x, z }, ahead = dt > 0 ? ((x - was.x) * Math.cos(a) + (z - was.z) * Math.sin(a)) / dt / p.u : 0; p.was = { x, z }
  p.runs += (clamp(Math.abs(ahead) > 400 ? 0 : ahead / 26) - p.runs) * (1 - Math.exp(-dt * 4)); const run = p.uni.uRun.value = p.runs, [warm, hot] = p.build.burns, at = (x, y, z) => p.sway.localToWorld(V(x, y, z)), flick = (i) => 0.92 + 0.08 * Math.sin(clock * 31 + i * 2.4)
  /** two long points, one in the other: pale, and what is hottest in it */
  const flame = (from, to, r, k) => { light.streak(to, from, r * 1.5, warm, 1, 0.02); light.streak(from.clone().lerp(to, 0.55), from, r * 0.95, hot, 1, 0.05) }
  if (run > 0.02) p.build.engines.forEach(([x, y, z, r], i) => { const k = run * flick(i); flame(at(x + 1, y, z), at(x - r * (2 + 7 * k), y, z), r, k) })
  const push = p.act ? p.at0.thrust ?? 0 : 0, turn = Math.abs(push), s = Math.sign(push); if (turn > 0.03) p.build.jets.forEach(([x, y, z], i) => { const side = (x > 0 ? -1 : 1) * s, k = turn * flick(i); for (const d of [-11, 0, 11]) flame(at(x + d, y, side * z), at(x + d, y - 2, side * (z + 14 + 62 * k)), 5.4, k) })
}
