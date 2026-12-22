// main.js: the page
import * as T from 'three'
import { makeFinish } from '../../../../games/broadside/client/board/look/stage.js'
import { setSoft } from '../../../../games/broadside/client/board/look/kit.js'
import { U, L, SUN, dark, flash, surface, mesh, ringMat, worldMat, thick, ICE } from './shade.js'
import { makeHer, half, sheer } from './ship.js'
import { Form, K, rng } from './form.js'
import { focal, rocks, PATCH, copies, points } from './parts.js'
import { Fx, gulls } from './fx.js'
import { Marks } from './marks.js'
import { fresh, order, step, ahead, DT } from './motion.js'
import * as S from './sound.js'

const Q = new URLSearchParams(location.search), phone = innerHeight < 500, still = Q.has('still'), canvas = document.querySelector('canvas'); if (phone) setSoft(6, 10); else setSoft(8, 14)
if (Q.has('sun')) { SUN.set(...Q.get('sun').split(',').map(Number)).normalize(); const h = Math.hypot(SUN.x, SUN.z); U.uDawnN.value.set(SUN.x / h, SUN.z / h) } if (Q.has('dawn')) U.uDawn.value = +Q.get('dawn')
const R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = T.BasicShadowMap
const fin = makeFinish(R, { levels: phone ? 5 : 6 }), scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 150, 30000), REACH = 4900, MAP = phone ? 2048 : 4096
const sun = new T.DirectionalLight('#ffffff', 1); sun.castShadow = true; sun.shadow.mapSize.set(MAP, MAP); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0; { const c = sun.shadow.camera; c.left = -REACH; c.right = REACH; c.top = REACH * 0.46; c.bottom = -REACH * 0.40; c.near = 100; c.far = 15000; const soft = 0.010; U.uSoft.value.set(soft * 14900 / (2 * REACH), 0.8 / MAP, soft * 1500 / (2 * REACH), 0) } scene.add(sun, sun.target)

const her = makeHer(), fx = new Fx(), birds = gulls(260); her.sway.add(birds); scene.add(her, fx)
const world = new T.Mesh(new T.SphereGeometry(20000, 32, 20), worldMat()); world.frustumCulled = false; world.renderOrder = -10; scene.add(world)
const ice = (() => { const g = new T.PlaneGeometry(26000, 26000, 8, 8); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, ringMat()); m.position.y = ICE; m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = 1; scene.add(m); return m })()
{ const r = rng(31), l = []; for (let i = 0; i < 90000 && l.length < 6000; i++) { const x = (r() - 0.5) * L, z = (r() - 0.5) * L, t = thick(x, z); if (r() > t * t * 1.1) continue; const q = r(), k = 4 + 7 * r() + (q > 0.86 ? 14 * r() : 0) + (q > 0.995 ? 26 * r() : 0), b = 0.72 + r() * 0.22; l.push({ x, y: ICE + (r() - 0.5) * (30 + k), z, a: r() * 6.28, r: k, c: [b * 0.92, b * 0.96, b * 1.04] }) } scene.add(rocks(l, { cast: false }))
  // gravel and floes close to the eye: a patch that goes with it
  const n = []; for (let i = 0; i < 5200; i++) { const q = r(), k = 3.5 + 6 * r() + (q > 0.80 ? 9 * r() : 0) + (q > 0.985 ? 20 * r() : 0), b = 0.74 + r() * 0.22; n.push({ x: (r() - 0.5) * PATCH, y: ICE + 2 + (r() - 0.4) * k * 1.6, z: (r() - 0.5) * PATCH, a: r() * 6.28, r: k, c: [b * 0.93, b * 0.97, b * 1.04] }) } scene.add(rocks(n, { near: true })) }
{ // buoys with a lamp on each, a hundred and forty metres apart, as far as one can see: the lane she was laid in
  const f = new Form(), red = { c: '#d8cbb4', k: K.paint }, w = { c: '#efe7da', k: K.paint }; f.turn([0, 0, 0], [[0, -16], [9, -8], [10, 0], [7, 8], [2, 12], [1.4, 24, w], [2.6, 25, w], [2.6, 28, w], [0, 30]], 8, red); const l = [], P = []; for (const z of [-700, 700]) for (let i = 0; i < 80; i++) { l.push({ x: i * 140 - L / 2, y: -40, z, a: i, c: [1, 1, 1] }); P.push({ x: i * 140 - L / 2, y: -13, z, r: 11, c: z > 0 ? [1, 0.42, 0.22] : [0.45, 1, 0.75], k: 1, s: i / 9 % 1 }) } scene.add(copies('buoy', f.bake(), l, true), points(P, true, { min: 1.8 })) }

// the small ship that crosses under her bow: 130 metres
const dart = (() => { const f = new Form(), c = { c: '#f2e6d0', k: K.wall, w: 0.8 }, red = { c: '#b8432f', k: K.paint }, P = [[66, 0], [20, 13], [-46, 17], [-58, 10], [-58, -10], [-46, -17], [20, -13]]; f.prism(P, -7, 8, c, { c: '#e9dcc2', k: K.paint }, 0.86); f.prism(P.map(([x, z]) => [x * 0.86, z * 0.86]), -13, -7, red, null); f.box(-20, 8, 0, 34, 9, 13, c, red); f.quad([-52, 2, 14], [6, 2, 13], [-34, 0, 52], [-56, 0, 52], { ...red, out: [0, 1, 0] }); f.quad([-52, 2, -14], [6, 2, -13], [-34, 0, -52], [-56, 0, -52], { ...red, out: [0, 1, 0] }); for (const z of [-7, 7]) f.turn([-56, 0, z], [[6, 0], [7, -8], [0, -6, { c: '#a9d4ff', k: K.glow, w: 6 }]], 10, { c: '#c08a3e', k: K.bronze, w: 0 }, 'x'); const m = mesh(f.bake(), surface('body', '', '')); m.position.y = 90; scene.add(m); return m })()

// ---------------------------------------------------------------- the eye you play from: over her starboard quarter, her stern behind you
const VIEW = { a: 0.90, pitch: 0.50, d: 4200, x: 1130, z: 170, y: 130 }; for (const k in VIEW) if (Q.has(k)) VIEW[k] = +Q.get(k)
const eye = { x: 0, z: 0, h: 0, jolt: 0 }, marks = new Marks(her.outline); scene.add(marks); marks.through(); marks.set({ ends: [], track: [] })
function look() {
  const c = Math.cos(eye.h), s = Math.sin(eye.h), fx = eye.x + VIEW.x * c - VIEW.z * s, fz = eye.z + VIEW.x * s + VIEW.z * c, a = eye.h - VIEW.a, cp = Math.cos(VIEW.pitch), j = eye.jolt; cam.position.set(fx - Math.cos(a) * cp * VIEW.d, Math.sin(VIEW.pitch) * VIEW.d + VIEW.y + j * 9 * Math.sin(t * 23), fz - Math.sin(a) * cp * VIEW.d); cam.lookAt(fx, VIEW.y + j * 7 * Math.sin(t * 17 + 1), fz); cam.updateMatrixWorld(); world.position.copy(cam.position)
  const gx = fx + Math.cos(a) * 1200, gz = fz + Math.sin(a) * 1200, g = 2 * REACH / MAP * 8; U.uFocus.value.set(gx, gz); U.uNear.value.set(fx - Math.cos(a) * 450, fz - Math.sin(a) * 450); const tx = Math.round(fx / g) * g, tz = Math.round(fz / g) * g; sun.target.position.set(tx, 0, tz); sun.position.copy(SUN).multiplyScalar(7500).add(sun.target.position); ice.position.set(tx, ICE, tz)
}
function size() { const k = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k); R.setSize(w, h, false); fin.size(w, h); cam.aspect = innerWidth / innerHeight; cam.fov = 34; cam.updateProjectionMatrix(); focal(h / 2 / Math.tan(cam.fov * Math.PI / 360)) }

// ---------------------------------------------------------------- time. Everything is taken in the same small steps, so Space can take them all at once
let t = 60, sim = fresh(t), was = { x: 0, z: 0, h: 0 }, wet = t - 45, quiet = false, held = 0; const r = rng(3), lights = [], lean = { a: 0, v: 0, p: 0, q: 0 }
const V3 = (x, y, z) => new T.Vector3(x, y, z), smooth = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u) }
const pose = (x, z, h) => { her.position.set(x, 0, z); her.rotation.y = -h; her.sway.rotation.x = lean.a; her.sway.rotation.z = lean.p; her.updateMatrixWorld(); U.uHer.value.set(x, z, Math.cos(h), Math.sin(h)) }

// a full side. Seconds after the word: doors, guns out, turrets round, one breath held, then bow to stern; the turrets last
const SIDE = { doors: 0.9, out: 2.3, breath: 4.9, guns: 5.9, each: 0.078, turrets: 9.0, apart: 0.34, over: 12.4, back: 20, shut: 26 }, sides = []; let gone = 0
const FAR = 1000, WIDE = 215, LONG = 2150, MID = -280 // the row of the grid that goes: so far off, half as wide, half as long
function fire() { const last = sides.at(-1), s = { at: Math.max(t, last ? last.at + SIDE.over : 0), shot: 0, land: [], beat: 0 }; sides.push(s); return s }
const lateOf = (p) => p.distanceTo(cam.position) / 3200
function gun(p, d, k) { fx.shot(t, p, d, k); lights.push({ p: p.clone().addScaledVector(d, 70 * k), t, k: 13 * Math.min(k, 1.5), reach: 250 * Math.min(k, 2), c: '#ffd7a4' }); if (!quiet) S.gun(0.5 + 0.4 * k, lateOf(p)) }
function side(s) {
  const e = t - s.at, g = SIDE, N = her.count.ports, before = e - DT, hit = (x) => before < x && e >= x; if (e < 0) return
  if (hit(0) || (s.beat === 0 && e >= 0)) { s.beat = 1; if (!quiet && s.told !== true) { s.told = true } }
  for (let i = 0; i < N; i++) { const q = her.ports[i], o = g.doors + i * 0.045, u = g.out + i * 0.050, back = g.back + i * 0.05; q.open = smooth(o, o + 1.5, e) * (1 - smooth(back + 3, back + 4.6, e)); q.out = smooth(u, u + 1.6, e) * (1 - smooth(back, back + 2.4, e)); const f = g.guns + i * g.each; if (e > f) q.out *= 1 - 0.42 * Math.exp(-(e - f) * 1.6) * smooth(0, 0.12, e - f); q.heat = 0.9 * smooth(g.breath - 0.9, g.guns, e) * Math.exp(-Math.max(0, e - f) * 0.35); if (!quiet && i % 5 === 0 && (hit(o) || hit(u))) S.door(1); if (!quiet && i % 7 === 0 && hit(u + 1.4)) S.thud(0.8) }
  her.turrets.forEach((m, i) => { const k = smooth(0.4, g.breath + 1.6, e) * (1 - smooth(g.back, g.back + 9, e)); m.rotation.y = -(m.home + (Math.PI / 2 - m.home) * k) }); s.held = smooth(g.breath, g.breath + 0.3, e) * (1 - smooth(g.guns - 0.05, g.guns, e))
  U.uWave.value = e < 4.6 ? 2700 - e * 1500 : -1e5
  pose(sim.x, sim.z, sim.h)
  const go = (p, d, k, x) => { gun(p, d, k); lean.v -= 0.00135 * k; eye.jolt = Math.min(1, eye.jolt + 0.2 * k); s.land.push({ at: t + 0.42, x, k }) }
  for (; s.shot < N && e >= g.guns + s.shot * g.each; s.shot++) { const a = her.mouth(s.shot, 60), b = her.mouth(s.shot, 122); go(b, b.clone().sub(a).normalize(), 1, her.ports[s.shot].x) }
  for (; s.shot >= N && s.shot < N + 4 && e >= g.turrets + (s.shot - N) * g.apart; s.shot++) { const m = her.turrets[s.shot - N]; for (const z of [-66, 0, 66]) { const a = m.localToWorld(V3(560, 104, z)), b = m.localToWorld(V3(680, 116, z)); go(b, b.clone().sub(a).normalize(), 2.6, m.position.x + z * 4) } }
  if (e >= g.guns && !s.row) { s.row = true; const c = Math.cos(sim.h), q = Math.sin(sim.h), i = gone++ % U.uGoneA.value.length, x = MID; s.c = c; s.q = q; s.x0 = sim.x + c * x - q * FAR; s.z0 = sim.z + q * x + c * FAR; U.uGoneA.value[i].set(s.x0, s.z0, LONG, WIDE); U.uGoneB.value[i].set(c, q, t + 0.35, N * g.each); s.end = t }
  for (const l of s.land) if (!l.done && t >= l.at) { l.done = true; const u = Math.max(-LONG, Math.min(LONG, l.x - MID)), w = (r() - 0.5) * 2 * WIDE * 0.8, p = V3(s.x0 + s.c * u - s.q * w, ICE, s.z0 + s.q * u + s.c * w); fx.burst(t, p, 0.6 + 0.4 * l.k); lights.push({ p: p.setY(ICE + 90), t, k: 3 * l.k, reach: 200, c: '#ffe9cf' }); if (!quiet) S.land(0.4 + 0.4 * l.k, lateOf(p)); if (small.on && Math.hypot(dart.position.x - p.x, dart.position.z - p.z) < 420) sunk() }
  if (!s.said && e > g.over + 1.2) { s.said = true; tell('done') }
}

// the small ship: ahead of her from port to starboard under her bow, then down her side and away
const small = { on: false, next: t + 9, u: 0 }, WAYP = [[4600, -2600], [2960, -500], [2830, 420], [1500, 860], [-600, 900], [-3600, 1500]]
const curve = new T.CatmullRomCurve3(WAYP.map(([x, z]) => V3(x, 0, z))), LENG = curve.getLength()
const launch = (u = 0) => Object.assign(small, { on: true, u, x: sim.x, z: sim.z, c: Math.cos(sim.h), s: Math.sin(sim.h) })
function place() { const p = curve.getPointAt(Math.min(1, small.u)), d = curve.getTangentAt(Math.min(1, small.u)); dart.position.set(small.x + small.c * p.x - small.s * p.z, 150, small.z + small.s * p.x + small.c * p.z); dart.rotation.y = -(Math.atan2(d.z, d.x) + Math.atan2(small.s, small.c)); small.vx = (small.c * d.x - small.s * d.z) * 105; small.vz = (small.s * d.x + small.c * d.z) * 105 }
function sunk() { small.on = false; small.next = t + 16; fx.wreck(t, dart.position.clone(), [small.vx, 0, small.vz]); if (!quiet) S.clink(); say(pick('knock')) }
function boat() { if (!small.on) { if (t >= small.next) launch(); return } small.u += DT * 105 / LENG; if (small.u >= 1) { small.on = false; small.next = t + 12; return } place(); const dx = dart.position.x - sim.x, dz = dart.position.z - sim.z, c = Math.cos(sim.h), s = Math.sin(sim.h), x = dx * c + dz * s, z = Math.abs(dz * c - dx * s); if (x > -2650 && x < 2480 && z < half(x) * (x > 1300 ? 0.86 : 1) + 45) sunk() }

/** one step of the world */
function tick() {
  was = { x: sim.x, z: sim.z, h: sim.h }; const v0 = sim.v, last = sim.orders.at(-1); step(sim); t = sim.t; if (last && !sim.orders.length) tell(last.turn ? 'round' : 'there'); for (const s of sides) side(s); while (sides.length && t > sides[0].at + SIDE.shut) sides.shift()
  held = sides.reduce((m, s) => Math.max(m, s.held ?? 0), 0); boat()
  // she leans out of a turn and back from her own guns, and swings on when it is over: one swing in thirteen seconds
  const w = 0.48; lean.v += ((sim.w * 0.62 - lean.a) * w * w - 2 * 0.10 * w * lean.v) * DT; lean.a += lean.v * DT; lean.q += ((-(sim.v - v0) / DT * 0.00035 - lean.p) * w * w - 2 * 0.12 * w * lean.q) * DT; lean.p += lean.q * DT; if (!quiet && Math.abs(lean.v) > 0.011 && t > (tick.g ?? 0)) { tick.g = t + 5; S.groan(Math.min(1.4, Math.abs(lean.v) * 70)) }
  const k = 1 - Math.exp(-DT / 1.5), kh = 1 - Math.exp(-DT / 2.4); eye.x += (sim.x - eye.x) * k; eye.z += (sim.z - eye.z) * k; eye.h += (sim.h - eye.h) * kh; eye.jolt *= 1 - DT * 2.6
  while (wet < t) { for (const p of her.feet) { const f = 6.5 + r() * 5, o = 38 + 7 * f, u = (r() - 0.5) * p.w * 1.6, q = her.localToWorld(V3(p.x + p.c * u - p.s * o, 372 - 4.9 * f * f, p.z + p.s * u + p.c * o)); fx.put(1, wet, q, [-3 - r() * 12, -16 - r() * 12, (r() - 0.5) * 16], 26 + r() * 22, 16 + f * 2.5, 60 + f * 9 + r() * 70, [0.98, 0.98, 1], 0.15) } wet += 0.4 }
}
const busy = () => sim.orders.length > 0 || sides.some((s) => t < s.at + SIDE.over + 1)
/** Space or a tap: the end of whatever is happening, at once; no order is lost */
function end() { if (!busy()) return; quiet = true; let n = 0; const guns = sides.some((s) => t < s.at + SIDE.turrets); while (busy() && n++ < 9000) tick(); for (let i = 0; i < 90; i++) tick(); quiet = false; Object.assign(eye, { x: sim.x, z: sim.z, h: sim.h, jolt: 0 }); if (guns) S.gun(1.2, 0); replan(); if (tale) say(pick(tale)); tale = null }

// ---------------------------------------------------------------- orders and the people who carry them out
const LINES = {
  first: [['h', 'One engine in twelve, sir. The others are asleep.'], ['c', 'Then we shall go quietly.']],
  port: [['h', 'Wheel to port.'], ['h', 'Port. She has heard.'], ['h', 'Port it is. Mind the orchards.']], star: [['h', 'Wheel to starboard.'], ['h', 'Starboard. Give her a moment.'], ['h', 'Starboard it is.']], ahead: [['h', 'Ahead.'], ['h', 'Ahead. The tugs are leaning.'], ['h', 'Ahead it is. Slowly, there are swans.']],
  fire: [['g', 'Full side. Doors.'], ['g', 'Full side. Wake the lower gallery.'], ['g', 'Full side. Cover your ears, all villages.']], again: [['g', 'And again, when they are loaded.']], done: [['g', 'The row is gone, sir.'], ['g', 'Gone, sir. One window broken. Ours.'], ['g', 'Nothing left to hit, sir.']],
  round: [['h', 'She is round, sir.'], ['h', 'Round, and steady.'], ['h', 'She has turned. The cows have not noticed.']], there: [['h', 'There, sir. She has moved.'], ['h', 'That is far enough, she says.'], ['h', 'There. All chimneys still standing.']],
  knock: [['v', 'The gardens heard a small noise.'], ['v', 'Something touched us. It has stopped.'], ['v', 'Did anyone drop a cup?']] }, PITCH = { h: 104, g: 78, c: 122, v: 176 }, turnOf = {}
const pick = (k) => { const l = LINES[k], i = turnOf[k] = ((turnOf[k] ?? -1) + 1) % l.length; return l[i] }, line = document.querySelector('#say'); let hush = 0
/** what has just ended is said when it ends; skipped to the end, only the last of it is said */
let tale = null; const tell = (k) => { if (quiet) tale = k; else say(pick(k)) }
function say([who, text]) { if (quiet) return; line.textContent = text; line.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => line.classList.remove('on'), 1600 + text.length * 62); S.say(text, PITCH[who]) }
let think = null, seen = 0, lit = 0; const replan = () => { marks.set(ahead(sim, think)); plan = sim.orders.length }; let plan = 0
function give(k) { S.wake(); if (k === 'fire') { const wait = sides.some((s) => t < s.at + SIDE.over); S.bell(3, 74); fire(); say(pick(wait ? 'again' : 'fire')); birds.up?.(1); scared = t } else { S.bell(k === 'ahead' ? 2 : 1); order(sim, k); say(pick(k)); seen = t; think = null; replan() } const b = document.querySelector(`[data-k=${k}]`); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 260) }
let scared = -1e3
for (const b of document.querySelectorAll('button')) { b.onpointerdown = (e) => { e.preventDefault(); give(b.dataset.k) }; if (b.dataset.k !== 'fire') { b.onpointerenter = (e) => { if (e.pointerType === 'mouse') { think = b.dataset.k; seen = t; replan() } }; b.onpointerleave = () => { think = null; replan() } } }
canvas.onpointerdown = () => { S.wake(); end() }
addEventListener('keydown', (e) => { if (e.repeat) return; const k = { ArrowLeft: 'port', ArrowRight: 'star', ArrowUp: 'ahead', a: 'port', d: 'star', w: 'ahead', f: 'fire', Enter: 'fire' }[e.key]; if (k) { e.preventDefault(); give(k) } else if (e.key === ' ') { e.preventDefault(); S.wake(); end() } else if (e.key === 'm' || e.key === 'M') S.mute() })

let part = 0
function draw() {
  if (plan !== sim.orders.length) replan(); U.uTime.value = t + part * DT; if (!Q.has('dawn')) U.uDawn.value = Math.max(-3600, 330 - (t - 60) * 3)
  const l = (a, b) => a + (b - a) * part; pose(l(was.x, sim.x), l(was.z, sim.z), l(was.h, sim.h)); dart.visible = small.on; if (sides.length) her.guns(); const up = Math.exp(-Math.max(0, t - scared - 6) / 9) * smooth(0, 1.6, t - scared); birds.up(up)
  dark(); while (lights.length && t - lights[0].t > 1.6) lights.shift(); const L8 = lights.map((q) => ({ ...q, now: q.k * Math.exp(-(t - q.t) * 3.4) })).filter((q) => q.now > 0.05).sort((a, b) => b.now - a.now).slice(0, 8); for (const q of L8) flash(q.p, q.c, q.now, q.reach)
  const want = think || sim.orders.length || t - seen < 2.5 ? 1 : 0; lit += (want - lit) * 0.12; marks.show(lit); fx.flush(); look(); fin.render(scene, cam, { expo: +(Q.get('expo') ?? 1) / (1 + 0.42 * smooth(0.25, 0.95, Math.cos(eye.h) * SUN.z - Math.sin(eye.h) * SUN.x)) }) }
addEventListener('resize', () => { size(); draw() }); size(); for (let i = 0; i < 6; i++) tick(); launch(0.345); place(); draw(); say(LINES.first[0]); setTimeout(() => { if (!sim.orders.length && !sides.length) say(LINES.first[1]) }, 4600)
window.awe = { S, draw, VIEW, her, U, cam, fin, R, SUN, sim, small, launch, give, end, busy, lean, eye, step(d) { for (let i = 0; i < Math.round(d / DT); i++) tick(); lit = think || sim.orders.length ? 1 : 0; draw() }, get t() { return t }, get info() { return { ...fin.info, body: her.tris, ...her.count } } }
if (!still) { let last = 0, owe = 0; const f = (n) => { requestAnimationFrame(f); owe += Math.min(0.12, (n - last) / 1000); last = n; while (owe >= DT) { tick(); owe -= DT } part = owe / DT; S.engine(Math.min(1, Math.abs(sim.v) / 150 + Math.abs(sim.w) * 8), held); draw() }; requestAnimationFrame(f) }
void sheer
