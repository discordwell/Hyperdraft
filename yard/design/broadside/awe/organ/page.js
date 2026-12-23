// page.js: the captain's place. Four stops, one ship, and time. What she does is worked out in fixed steps (helm.js), so
// that what is foretold on the ice is what happens; everything seen and heard is read off that one clock.
import * as T from 'three'
import { U, dome, ring, makeShadow, makeFinish, makeMap, clamp, lerp, smooth, ROLL } from './look.js'
import { build, inside, DOMES, QUAY } from './her.js'
import { F, shots, curtain, ice, motes, marks, trams, people, liners, LINERS, FERRIES } from './fx.js'
import { fresh, order, step, after, foretell, settling, STEP, BAR, WHEEL } from './helm.js'
import { makeSound, GUNS } from './sound.js'
import { makeFoe } from './foe.js'
import { line, about } from './words.js'

const R = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance' }); R.setPixelRatio(1); R.info.autoReset = true
const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.3, 20000), fin = makeFinish(R), sh = makeShadow(), map = makeMap(fin), H = build(), S = makeSound()
const SH = shots(H.guns), CU = [curtain(1), curtain(-1)], LI = liners()
scene.add(dome(), ring(), H.her, SH, ...CU, ice(), motes(), marks(), trams(), people(), LI)
const foe = makeFoe(scene, map)

// ---------------------------------------------------------------- the clock and all that hangs on it
const SIDES = ['starboard', 'port'], SIGN = [1, -1]
const FIRE = { ports: 0.8, dim: 1.2, gun: 4.6, spent: 9.5 } // seconds from the order: ports open, the house goes dark, the first gun; and from the first gun until that side has its breath again
let s = fresh(), was = s, now = 0, acc = 0, rush = 0, rushTo = 0
const side = [0, 1].map(() => ({ order: -99, gun: -99, heard: GUNS, told: true, pose: null, chain: 0 })) // each side: when its last full side was ordered, when its first gun spoke, how many of its notes have been heard
const kept = [] // full sides ordered while both sides were empty: they are not forgotten
let roll = 0, sway = 0, steamHeard = 0, turned = null, moved = null, orders = 0, camH = 0, camSide = 1, wantSide = 1, lean = 0, step1 = 0, wantStep = 0, look = null, barAt = 0

const spent = (i) => now < side[i].gun + FIRE.spent && side[i].gun > -90, busy = (i) => now < side[i].order + FIRE.gun + 0.1, free = (i) => !busy(i) && !spent(i)
/** the side a full side would go to now: where the small ship is, else where the captain looks; the other one if that is empty */
function aim() { let i = wantSide > 0 ? 0 : 1; if (foe.f.on && foe.f.broke < 0) { const z = -(foe.f.x - s.x) * Math.sin(s.h) + (foe.f.z - s.z) * Math.cos(s.h); i = z > 0 ? 0 : 1 } return free(i) || !free(1 - i) ? i : 1 - i }
function fire(i) {
  const q = side[i]; q.again = q.order > -90; q.order = now; q.told = false; q.heard = 0; q.rung = false; wantSide = SIGN[i]; F.uFlock.value = now; S.tune()
}
/** An order. It is taken at once, whatever else is going on, and kept until it can be carried out. */
function give(what) {
  S.wake(); S.order(what); orders++; U.uRun.value = 0; rush = 0
  if (what === 'fire') {
    const i = aim(); if (free(i)) { const other = busy(1 - i); say(what, other ? 'other' : side[i].order > -90 ? 'again' : 'given', SIDES[i]); fire(i) } else { if (kept.length < 3) kept.push(what); say(what, 'kept') }
  } else {
    const turn = what !== 'ahead', d = what === 'port' ? -1 : 1, left = s.want - s.h; s = order(s, what); F.uFlock.value = now
    if (turn) { say('wheel', turned && !turned.done && Math.sign(left) === d ? 'again' : turned && !turned.done ? 'other' : 'given', what); turned = { side: what, at: now, begun: false, done: false } } else { say('ahead', moved && !moved.done ? 'again' : 'given', ''); moved = { at: now, begun: false, done: false } }
  }
  stops(); look = null
}
function tick() {
  was = s; s = step(s); now += STEP; U.uRun.value += STEP
  for (const i of [0, 1]) {
    const q = side[i], t = now - q.order - FIRE.gun
    if (!q.rung && now >= q.order + FIRE.dim) { q.rung = true; S.breath(FIRE.gun - FIRE.dim) }
    if (t >= 0 && q.gun < q.order) { q.gun = q.order + FIRE.gun; q.pose = { x: s.x, z: s.z, h: s.h }; const m = pose(s, 0); F.uRow.value[i].copy(m); U.uRowInv.value[i].copy(m).invert() }
    while (q.heard < GUNS && q.gun >= q.order && now >= q.gun + ROLL * q.heard / (GUNS - 1)) S.gun(q.heard++, SIGN[i], rush > 0)
    if (q.gun >= q.order && t > 0 && t < ROLL) sway += SIGN[i] * -0.0145 * STEP
    if (!q.told && q.gun >= q.order && t > ROLL + 2.6) { q.told = true; say('fire', 'done', SIDES[i]) }
  }
  // she heels away from her guns, and a little outward in a turn, and rolls back, and forth, and it dies
  sway += (-(roll + s.w * 0.30) * 0.40 - sway * 0.22) * STEP; roll += sway * STEP
  if (kept.length) { const i = aim(); if (free(i)) { kept.shift(); fire(i) } }
  if (turned) { if (!turned.begun && now > turned.at + 3.4) { turned.begun = true; say('wheel', 'begun', turned.side) } else if (!turned.done && turned.begun && !s.due.length && Math.abs(s.want - s.h) < 0.05) { turned.done = true; say('wheel', 'done', turned.side) } }
  if (moved) { if (!moved.begun && now > moved.at + 4.2) { moved.begun = true; say('ahead', 'begun') } else if (!moved.done && now > moved.at + 11) { moved.done = true; say('ahead', 'done') } }
  const did = foe.step(STEP, s, side.filter((q) => q.pose).map((q) => ({ age: now - q.gun, pose: q.pose, side: SIGN[side.indexOf(q)] })))
  if (did === 'shot' && !rush) S.tick(); else if (did === 'touched') { S.ting(); setTimeout(() => tell(about('touched')), 1500) } else if (did === 'gone') setTimeout(() => tell(about('gone')), 3600)
  if (now >= barAt) { barAt = (Math.floor(now / BAR + 1e-6) + 1) * BAR; U.uGhostK.value.set(U.uGhostK.value.y, 0) }
}
/** One press shows the end of whatever is happening: the last gun of a side, or the end of this turn. Time runs; nothing is left out. */
function hurry() {
  S.wake(); let to = 0; for (const q of side) if (q.order > -90 && now < q.order + FIRE.gun + ROLL + 3) to = Math.max(to, q.order + FIRE.gun + ROLL + 3)
  if (!to && (settling(s) || foe.f.on)) to = (Math.floor(now / BAR + 0.12) + 1) * BAR; if (to > now) { rushTo = to; rush = (to - now) / 0.85 }
}

// ---------------------------------------------------------------- where things stand
const eye = new T.Vector3(), dir = new T.Vector3(), NEAR = { x: -47, d: 4.62, y: 4.62, yaw: 0.09, up: 0.045, fov: 58 }
export const EYE = { back: -84, out: 41, high: 45, fov: 49, pitch: 19.2, yaw: -9 }
let shade = { x: 1e9, z: 0, h: 0, r: 0 }, lite = false, mapDue = 0, W = 1, HH = 1, scale = 1, best = 1.5
const size = () => { W = innerWidth; HH = innerHeight; scale = Math.min(devicePixelRatio || 1, best); R.setSize(Math.round(W * scale), Math.round(HH * scale), false); fin.size(Math.round(W * scale), Math.round(HH * scale)); cam.aspect = W / HH }
const mA = new T.Matrix4(), pose = (p, r) => mA.makeRotationY(-p.h).setPosition(p.x, 0, p.z).multiply(new T.Matrix4().makeRotationX(r)), AX = new T.Vector3(0, 1, 0), v3 = new T.Vector3(), one = new T.Vector3(1, 1, 1), qq = new T.Quaternion(), mx = new T.Matrix4()
function place(p) {
  const m = pose(p, roll); H.her.matrix.copy(m); H.her.matrixWorldNeedsUpdate = true; H.shadeBody.matrix.copy(m); H.shadeBody.matrixWorldNeedsUpdate = true; U.uShip.value.copy(m); U.uShipInv.value.copy(m).invert()
  const h = camH, c = Math.cos(h), q = Math.sin(h), wide = clamp((1.85 - W / HH) / 1.2), over = 1 - camSide * camSide, back = EYE.back - wide * 14, out = EYE.out * camSide, high = EYE.high + over * 9 + wide * 8, ex = p.x + c * back - q * out, ez = p.z + q * back + c * out, yaw = h + (EYE.yaw * camSide + wide * 3 * camSide + lean * 0.5 * camSide) * Math.PI / 180, dip = (EYE.pitch - lean * 3.6 + Math.sin(U.uT.value * 0.11) * 0.25) * Math.PI / 180
  const fov = (EYE.fov + wide * 16) * (1 - 0.50 * lean * lean * (3 - 2 * lean)), e = step1 * step1 * (3 - 2 * step1); eye.set(ex, high + Math.sin(U.uT.value * 0.17) * 0.25, ez); dir.set(Math.cos(yaw) * Math.cos(dip), -Math.sin(dip), Math.sin(yaw) * Math.cos(dip))
  if (e > 0) { // one step in: at the rail over the town, between the tram and the harbour, where the people are. She carries the eye with her.
    const i = inside(NEAR.x, NEAR.d, camSide < 0 ? -1 : 1), y = NEAR.yaw * Math.sign(camSide || 1); v3.set(i.x, NEAR.y, i.z).applyMatrix4(U.uShip.value); eye.set(lerp(eye.x, v3.x, e), lerp(eye.y, v3.y, 1 - (1 - e) * (1 - e * 0.5)), lerp(eye.z, v3.z, e)); v3.set(Math.cos(y) * Math.cos(NEAR.up), Math.sin(NEAR.up), Math.sin(y) * Math.cos(NEAR.up)).transformDirection(U.uShip.value); dir.lerp(v3, e).normalize() }
  cam.fov = lerp(fov, NEAR.fov, e); cam.near = lerp(0.3, 0.05, e); cam.position.copy(eye); cam.up.set(0, 1, 0); cam.lookAt(v3.copy(eye).add(dir)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); U.uEye.value.copy(cam.position); U.uPx.value = HH * scale / 2 / Math.tan(cam.fov * Math.PI / 360)
}
// the ships about her: eight on the ice to port, eight in line over the ice to starboard, in even steps to her bow; six in her own harbour; and the ferries
const HARBOR = [[-3.6, -1.9, 0.75, 0.62], [-1.0, 3.9, 0.1, 0.62], [1.6, -3.4, -0.35, 0.66], [2.9, 2.6, 0.9, 0.5], [-3.4, 1.9, 2.3, 0.5], [0, 0, 0, 0.6]], big = new T.Vector3()
function escort(p) {
  const c = Math.cos(p.h), q = Math.sin(p.h), t = U.uT.value, set = (i, x, y, z, a, k = 1) => LI.setMatrixAt(i, mx.compose(v3.set(p.x + c * x - q * z, y, p.z + q * x + c * z), qq.setFromAxisAngle(AX, -p.h + a), one.setScalar(k)))
  for (let i = 0; i < 8; i++) set(i, -62 + i * 19, 0.12 + 0.05 * Math.sin(t * 0.4 + i), -38 - Math.sin(i * 1.3) * 0.6, 0)
  for (let i = 0; i < 8; i++) set(8 + i, -47 + i * 18 + Math.sin(i * 4.7) * 2.6, 15 + Math.sin(t * 0.23 + i * 1.7) * 0.35 + Math.sin(i * 3.3), 43 + Math.sin(i * 2.1) * 2.4, Math.sin(t * 0.1 + i) * 0.03, 0.92 + 0.16 * Math.sin(i * 5.1))
  for (let i = 0; i < 6; i++) { let [x, z, a, k] = HARBOR[i]; if (i === 5) { const w = (t * 0.006) % 1; x = lerp(-3.2, 7.5, w); z = 0.5 } LI.setMatrixAt(16 + i, mx.compose(v3.set(DOMES[0].x + x, QUAY + 0.10 * k, z), qq.setFromAxisAngle(AX, a), big.setScalar(k)).premultiply(U.uShip.value)) }
  for (let i = 0; i < FERRIES; i++) { const u = t * 0.011 * (1 + i * 0.07) + i * 0.29, w = (u % 1 + 1) % 1, dir = i % 2 ? 1 : -1, x = (w * 2 - 1) * 105 * dir, z = [5, -6, 9, -9, 24, 1, -20][i] + Math.sin(w * 9 + i) * 2, y = [32, 29, 34, 30, 27, 31, 28][i] + Math.sin(w * 7 + i * 2) * 1.2; set(LINERS + i, x, y, z, (dir > 0 ? 0 : Math.PI) + Math.cos(w * 9 + i) * 0.12, 0.7) }
  LI.instanceMatrix.needsUpdate = true
}
const toward = (a, b, dt, sec) => a + (b - a) * (1 - Math.exp(-dt / sec))
/** everything that is read off the clock, for a frame dt long */
function show(dt) {
  const k = clamp(acc / STEP), p = { x: lerp(was.x, s.x, k), z: lerp(was.z, s.z, k), h: lerp(was.h, s.h, k), v: s.v }, t = now + acc; U.uT.value = 20 + t
  for (const i of [0, 1]) {
    const q = side[i], c = i ? 'y' : 'x', g = q.gun > -90 ? t - q.gun : -99, o = q.order > -90 ? t - q.order : 99; U.uGuns.value[c] = g < 60 ? g : -99
    U.uOpen.value[c] = q.order < -90 ? -99 : o < FIRE.gun + FIRE.spent ? o - FIRE.ports : Math.min(3.6, 3.6 - (o - FIRE.gun - FIRE.spent) * 1.0)
    const dark = smooth(FIRE.dim, FIRE.gun - 1.2, o) * (1 - smooth(FIRE.gun + ROLL + 2.2, FIRE.gun + ROLL + 7.5, o)); U.uHouse.value[c] = 1 - 0.92 * dark; F.uVeil.value[c] = q.gun >= q.order ? 1 : 1 - smooth(0.3, FIRE.gun - 0.4, o); CU[i].visible = g > 0 && g < 26
  }
  step1 = toward(step1, wantStep, dt, 0.7); if (Math.abs(step1 - wantStep) < 0.002) step1 = wantStep
  const lead = 2.6; camH = toward(camH, p.h, dt, lead); camSide = clamp(camSide + clamp(wantSide - camSide, -1, 1) * (1 - Math.exp(-dt / 1.5)), -1, 1); if (Math.abs(wantSide - camSide) < 0.004) camSide = wantSide
  const f = foe.f, close = f.on && f.broke < 5 && !side.some((q, i) => busy(i) || t < q.gun + ROLL + 4) && Math.hypot(f.x - p.x - Math.cos(p.h) * 76, f.z - p.z - Math.sin(p.h) * 76) < 62 && Math.abs(s.w) < 0.03; lean = toward(lean, close ? 1 : 0, dt, close ? 1.5 : 2.2)
  U.uHum.value = toward(U.uHum.value, s.steam * 0.55, dt, 0.8)
  // what was ordered and has not happened yet, drawn on the ice where it will be
  const ask = look && look !== 'fire' ? order(s, look) : s, going = settling(s) || look && look !== 'fire', [a, b] = foretell(ask, 2); U.uGhost.value[0].set(a.x, a.z, Math.cos(a.h), Math.sin(a.h)); U.uGhost.value[1].set(b.x, b.z, Math.cos(b.h), Math.sin(b.h))
  const near = Math.hypot(a.x - p.x, a.z - p.z) + Math.abs(a.h - p.h) * 60; U.uGhostK.value.x = toward(U.uGhostK.value.x, going ? 0.85 * clamp(near / 3) : 0, dt, 0.25); U.uGhostK.value.y = toward(U.uGhostK.value.y, going ? 0.62 : 0, dt, 0.35); U.uGrid.value = toward(U.uGrid.value, look || going ? 1 : 0, dt, 0.4)
  let row = side.findIndex((q) => q.order > -90 && t < q.order + FIRE.gun), when = row < 0 ? 0 : side[row].order + FIRE.gun - t; if (row < 0 && look === 'fire') { row = aim(); when = FIRE.gun } if (row >= 0) { const e = after(s, Math.max(0, Math.round(when / STEP))); U.uAim.value.set(e.x, e.z, Math.cos(e.h), Math.sin(e.h)); U.uAimK.value.y = SIGN[row] } U.uAimK.value.x = toward(U.uAimK.value.x, row >= 0 ? 0.55 : 0, dt, row >= 0 ? 0.35 : 0.08)
  const last = Math.max(...side.map((q) => q.order)), o = t - last, hush = last > -90 ? smooth(FIRE.dim, FIRE.gun - 0.6, o) * (1 - smooth(FIRE.gun + ROLL + 4, FIRE.gun + ROLL + 9, o)) : 0; S.run(s.steam, clamp(Math.abs(s.w) / 0.08), hush)
  place(p); escort(p); foe.draw(t); mapDue += dt * (rush || 1); if (mapDue >= (lite ? 0.5 : 1 / 45) || !dt) { map.draw(Math.min(0.6, mapDue), p); mapDue = 0 } if (lite) return
  // the ice is painted at most forty-five times a second, and her shadow only when she has moved enough to see it
  const m = Math.abs(p.h - shade.h) * 80 + Math.abs(roll - shade.r) * 20 + Math.hypot(p.x - shade.x, p.z - shade.z); if (m > 0.012 || !dt) { sh.draw(R, H.shade, p); shade = { x: p.x, z: p.z, h: p.h, r: roll } }
  fin.draw(scene, cam)
}

// ---------------------------------------------------------------- the four stops, and what is said
const ui = document.getElementById('ui'), GLYPH = { port: 'M18 5 8 14l10 9M8 14h15', starboard: 'M10 5l10 9-10 9M20 14H5', ahead: 'M5 17l9-10 9 10M14 7v16', fire: '' }
ui.innerHTML = `<p id="say" aria-live="polite"></p><nav>${[['port', 'Wheel to port'], ['ahead', 'Ahead'], ['starboard', 'Wheel to starboard'], ['fire', 'All the stops']].map(([o, t]) => `<button data-o="${o}" aria-label="${t}"><span>${GLYPH[o] ? `<svg viewBox="0 0 28 28"><path d="${GLYPH[o]}"/></svg>` : '<svg viewBox="0 0 28 28" class="pipes"><path d="M4 23V13M8 23V9M12 23V6M16 23V6M20 23V9M24 23V13"/></svg>'}<b>${t.replace('Wheel to ', 'Wheel to<br>').replace('All the ', 'All the<br>')}</b></span></button>`).join('')}</nav>`
const knob = Object.fromEntries([...ui.querySelectorAll('button')].map((b) => [b.dataset.o, b]))
/** a stop stays out for as long as what it ordered has not happened yet */
function stops() {
  const d = s.want - s.h, due = (w) => s.due.some((e) => e.what === w), out = { port: due('port') || d < -0.05, starboard: due('starboard') || d > 0.05, ahead: due('ahead') || s.power - s.steam > 0.12, fire: kept.length > 0 || side.some((q) => q.order > -90 && now < q.order + FIRE.gun + ROLL) }
  for (const o in out) if (knob[o].out !== out[o]) { knob[o].out = out[o]; knob[o].classList.toggle('out', out[o]); knob[o].setAttribute('aria-pressed', out[o]) }
}
const sayEl = document.getElementById('say'), lines = []; let sayEnd = 0, sayMin = 0, sayKeep = false, sung = false
// the lines that every run must hear (the first order, the first full side) are never pushed out by a quicker captain
const trim = (most) => { for (let i = 0; lines.length > most && i < lines.length;) lines[i].keep ? i++ : lines.splice(i, 1) }, tell = (l) => { lines.push(...l); trim(3) }
function say(what, when, sd) { const first = orders === 1 && when === 'given', l = first ? line('first') : line(what, when, sd); if (!l) return; if (first || what === 'fire' && when === 'done' && !sung) l.keep = true; if (what === 'fire' && when === 'done') sung = true; if (when !== 'begun' && when !== 'done') { trim(0); if (!sayKeep) sayMin = 0 } lines.push(l); trim(3) }
function speak(t) {
  if (lines.length && t > sayMin) { const l = lines.shift(), n = l.says.length; sayKeep = !!l.keep; sayMin = t + 1200 + n * 32; sayEnd = t + 2600 + n * 52; sayEl.classList.remove('on'); void sayEl.offsetWidth; sayEl.innerHTML = `<i></i><em></em>`; sayEl.firstChild.textContent = l.who; sayEl.lastChild.textContent = l.says; sayEl.classList.add('on') }
  else if (t > sayEnd && sayEnd) { sayEl.classList.remove('on'); sayEnd = 0 }
}
for (const o in knob) { const b = knob[o]; b.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); give(o) }); b.addEventListener('click', (e) => { if (e.detail === 0) give(o) }); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') look = o }); b.addEventListener('pointerleave', () => { look = null }) }
// a tap shows the end; the wheel, or two fingers, takes one step in and out again
const C = document.getElementById('c'), down = new Map(); let gap = 0, moved2 = false
C.addEventListener('pointerdown', (e) => { S.wake(); down.set(e.pointerId, [e.clientX, e.clientY]); if (down.size === 2) { const [a, b] = [...down.values()]; gap = Math.hypot(a[0] - b[0], a[1] - b[1]); moved2 = true } else moved2 = false })
C.addEventListener('pointermove', (e) => { if (!down.has(e.pointerId)) return; down.set(e.pointerId, [e.clientX, e.clientY]); if (down.size === 2) { const [a, b] = [...down.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (Math.abs(g - gap) > 24) { wantStep = g > gap ? 1 : 0; gap = g } } })
for (const n of ['pointerup', 'pointercancel']) C.addEventListener(n, (e) => { if (down.delete(e.pointerId) && n === 'pointerup' && !moved2 && !e.button) hurry() })
addEventListener('wheel', (e) => { e.preventDefault(); if (Math.abs(e.deltaY) > 3) wantStep = e.deltaY < 0 ? 1 : 0 }, { passive: false })
const KEYS = { ArrowLeft: 'port', a: 'port', ArrowRight: 'starboard', d: 'starboard', ArrowUp: 'ahead', w: 'ahead', f: 'fire', Enter: 'fire' }
addEventListener('keydown', (e) => { if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (KEYS[k]) { e.preventDefault(); give(KEYS[k]) } else if (k === ' ') { e.preventDefault(); hurry() } else if (k === 'm') { S.wake(); S.mute() } })
addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('resize', size)

// ---------------------------------------------------------------- frames
let then = 0, slow = 0, fast = 0
function run(dt) { acc += dt * (rush || 1); let n = 0; while (acc >= STEP && n++ < 400) { acc -= STEP; tick(); if (rush && now >= rushTo) { rush = 0; acc = 0 } } }
function frame(t) {
  const real = Math.min(0.25, (t - then) / 1000), dt = Math.min(0.1, real); then = t; run(dt); stops(); speak(t); show(dt)
  // if this machine can't keep up it draws fewer points, never fewer ships
  if (real > 0.021) { fast = 0; if (++slow > 45 && best > 0.6) { best = Math.max(0.6, Math.min(best, scale) * 0.85); slow = 0; size() } } else { slow = Math.max(0, slow - 2); if (real < 0.0125 && ++fast > 900 && best < 1.5) { best = Math.min(1.5, best * 1.1); fast = 0; size() } }
  requestAnimationFrame(frame)
}
size(); const still = location.search.includes('still')
/** everything that is hidden now is drawn once before the first frame, so that no shader is made at the first gun */
{ const hid = []; scene.traverse((o) => { if (!o.visible) { hid.push(o); o.visible = true } }); place(s); map.draw(0, s); map.clear(); sh.draw(R, H.shade, s); fin.draw(scene, cam); for (const o of hid) o.visible = false }
if (!still) requestAnimationFrame((t) => { then = t; frame(t) })
globalThis.organ = { EYE, NEAR, near(v) { wantStep = step1 = v }, U, H, F, fin, side, give, hurry, foe, get s() { return s }, get now() { return now },
  /** for pictures: run the clock on by itself in steps of a twelfth of a second, then draw */
  until(is, most = 40) { lite = true; for (let i = 0; i < most * 12 && !is(); i++) { run(1 / 12); show(1 / 12) } lite = false; return now },
  on(sec) { const n = Math.max(1, Math.round(sec * 12)); lite = true; for (let i = 0; i < n; i++) { lite = i < n - 1; run(1 / 12); show(1 / 12) } lite = false; stops(); speak(performance.now()); return { now, x: s.x, h: s.h, kept: kept.length, ...fin.info } },
  still(t = 0, sd = null) { size(); now = t; foe.f.wait = 99; if (sd !== null) { side[0].order = now - FIRE.gun - sd; side[0].gun = now - sd; side[0].pose = s; F.uRow.value[0].copy(pose(s, 0)); U.uRowInv.value[0].copy(F.uRow.value[0]).invert(); place(s); for (let i = 1; i <= 24; i++) { U.uGuns.value.set(sd * i / 24, -99); map.draw(sd / 24, s) } } show(0); show(0); document.body.dataset.drawn = 'yes'; return { ...fin.info, ...H.counts } } }
