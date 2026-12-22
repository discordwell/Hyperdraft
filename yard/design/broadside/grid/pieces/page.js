// page.js: every piece on squares, on hexes, and in one row by things everybody knows the size of. Press a piece, press what it does.
// ?view=squares|hexes|row, ?ui=0 hides the words. window.show(kind, side, motion, seconds) holds one moment still, for a picture.
import * as T from 'three'
import { make, pose, bolt, play, begin, frame, motions, middle, pace, sound, METRES, SMALL, PARTS, CELL } from './pieces.js'
import { hear } from './sound.js'
import { makeSpace, squares, hexes } from './space.js'
const q = new URLSearchParams(location.search), cv = document.getElementById('c'), ui = document.getElementById('ui'), phone = Math.min(innerWidth, innerHeight) < 500, PI = Math.PI, H = PI / 2, S = CELL, FAR = 20000, words = q.get('ui') !== '0'
const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }), cam = new T.PerspectiveCamera(26, 1, 2, 9000), st = makeSpace(R, { shadow: phone ? 1536 : 2048 }); begin(st.scene)
let W = 1, Hh = 1, clock = 0, last = 0, hold = false, view = q.get('view') ?? 'squares', picked = null, far = 1, fly = null, loud = false, spot = q.get('zoom')?.split(',').map(Number)
const NAME = { fighters: 'Fighters', corvette: 'Corvette', bomber: 'Bomber', carrier: 'Carrier', tow: 'Tow ship', rammer: 'Rammer', layer: 'Minelayer', torpedo: 'Torpedo', tug: 'Tug', mines: 'Mines', her: 'She (a plain block)', turret: 'Turret', twin: 'Twin mount', hangar: 'Hangar', claw: 'Claw', plating: 'Plating', thruster: 'Thrusters', anchor: 'Anchor', person: 'A person', tower: 'A tower of thirty floors', slice: 'A slice of her side' }

const views = {}
function board(kind) { // the small ones above, friend over foe; she below with one of every part on her
  const G = new T.Group(), hex = kind === 'hexes', B = hex ? hexes(16, 10, S) : squares(16, 9, S), list = []; G.add(B.group); st.scene.add(G)
  const add = (k, side, c, r) => { const p = make(k, { side }), [x, z] = B.at(c, r); G.add(p); p.home = { x, z, turn: 0, hurt: 0, open: 0, load: 1, aim: 0, n: 9, run: k === 'torpedo' ? 2 : 0, sunk: false, down: 0, lean: 0 }; pose(p, p.home); list.push(p); return p }
  SMALL.slice(0, 5).forEach((k, i) => { add(k, 'you', 1 + i * 3, 0); add(k, 'them', 1 + i * 3, 1) }); SMALL.slice(5).forEach((k, i) => { add(k, 'you', 1 + i * 3, 2); add(k, 'them', 1 + i * 3, 3) }); add('mines', 'them', 13, 2); add('mines', 'you', 13, 3)
  const she = add('her', 'you', 8, hex ? 7 : 6); if (hex) { she.home.x -= S / 2; pose(she, she.home) } const on = (k, c, r, turn) => { const p = make(k); bolt(she, p, c, r, turn); p.home = { ...p.at0, open: 0, down: 0, aim: 0 }; list.push(p); return p }
  on('anchor', 1, 0); on('twin', 2, 1); on('hangar', 2, 2); on('claw', 2, 3); on('thruster', 2, 4); on('thruster', 2, 5); on('turret', 1, 2, 0); on('turret', 1, 4, 0); on('plating', 2, 6); on('twin', 0, 3); on('plating', 0, 1); on('hangar', 0, 5); return { G, B, list, she, wide: B.wide, deep: B.deep }
}
function row() { // from a person to a slice of her side; the eye goes from twenty metres to five kilometres
  const G = new T.Group(), list = []; st.scene.add(G); let x = 0; const put = (k, gap, y = 0, o = {}) => { const p = make(k, { mark: false }), L = o.long ?? METRES[k].long / 20; G.add(p); pose(p, { x: x + L / 2, y, z: FAR + (o.z ?? 0), turn: 0 }); p.home = { ...p.at0 }; p.right = x + L; x += L + gap; list.push(p); return p }
  const tug = put('tug', 1.4), man = make('person', { mark: false }); G.add(man); pose(man, { x: tug.at0.x + 0.66, y: 0.35, z: FAR + 0.56, turn: -1 }); man.home = { ...man.at0 }; list.unshift(man); put('tower', 3, -2.6, { long: 1.6 }); put('fighters', 4, 0, { long: 18 }); for (const k of ['torpedo', 'bomber', 'corvette', 'tow', 'rammer', 'layer', 'carrier']) put(k, 5); put('turret', 8, -4, { long: 45 }); put('slice', 0, -22, { long: 60, z: -14 })
  const P = [], wide = x; for (let m = 0; m * 5 <= wide; m++) P.push(m * 5, 0, 0, m * 5, m % 10 ? (m % 5 ? -1 : -1.8) : -3.2, 0); P.push(0, 0, 0, Math.floor(wide / 5) * 5, 0, 0); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const l = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#8fb0e0', transparent: true, opacity: 0.6, fog: false })); l.position.set(0, -9.5, FAR + 9); G.add(l); return { G, list, wide, man }
}
const V = (v = view) => (views[v] ??= v === 'row' ? row() : board(v))
function open(v) { view = v; const N = V(v); for (const k in views) views[k].G.visible = k === v; picked = v === 'row' ? null : N.list.find((p) => p.kind === 'corvette'); if (v === 'row' && !hold) { far = 0; fly = { t: -1.2 } } look(); bar() }

function size() { W = innerWidth; Hh = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 2 : 1.5)); R.setSize(W, Hh, false); cam.aspect = W / Hh; look() }
function look() {
  const N = V(), t = Math.tan(cam.fov * PI / 360); let D, p, a, reach, y = 0
  if (view === 'row') { const wide = 1.15 * (N.wide * 1.06 / 1.15) ** far, m = N.man.at0; p = 0.12 + 0.24 * far; D = wide / 2 / (t * cam.aspect); const k = Math.min(1, far * 2.2); a = [lerp(m.x + wide * 0.04, wide * 0.47, k), lerp(m.y + wide * 0.10, wide * 0.045, k), lerp(m.z, FAR, k)]; reach = Math.max(2, wide * 0.62) } else { p = 0.86; D = Math.max(N.wide / 2 / (t * cam.aspect), (N.deep * Math.sin(p) + 40) / 2 / t) * 1.03; a = [0, 0, words ? 14 : 0]; reach = 470; if (spot) { D = spot[2] / 2 / (t * cam.aspect); a = [spot[0], 0, spot[1]]; reach = Math.min(470, spot[2]) } y = a[1] }
  cam.near = Math.max(0.05, D * 0.12); cam.far = D * 6 + 3000; cam.position.set(a[0], a[1] + Math.sin(p) * D, a[2] + Math.cos(p) * D); cam.lookAt(...a); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); st.aim(cam, a[0], a[2], reach, { far: view === 'row' ? 0.001 : 0.30, w: W, h: Hh, px: 1, y, ...(view === 'row' ? { tilt: 0.86 } : {}) }); label()
}
const lerp = (a, b, k) => a + (b - a) * k, px = (v) => { const e = v.clone().project(cam); return [(e.x + 1) / 2 * W, (1 - e.y) / 2 * Hh] }, tags = document.createElement('div'); tags.id = 'tags'; document.body.append(tags)
function label() {
  if (!words) return; const N = V(); tags.innerHTML = N.list.filter((p) => view === 'row' || (p.kind !== 'her' && (p.part ? p.at0.z > -1 && !(p.kind === 'turret' && p.at0.x < 0) && !(p.kind === 'thruster' && p.at0.x < -60) : p.side === 'them'))).map((p) => {
    const m = p.part && view !== 'row' ? middle(p) : new T.Vector3(p.home.x, view === 'row' ? p.kind === 'person' ? 0.45 : p.kind === 'tower' ? 4.2 : p.kind === 'tug' ? -0.9 : p.kind === 'slice' ? 43 : -11 : 0, p.home.z + (view === 'row' ? 0 : S * 0.43)), [x, y] = px(m), w = view === 'row' ? px(new T.Vector3(p.right ?? p.home.x + 0.2, 0, FAR))[0] - px(new T.Vector3(p.home.x, 0, FAR))[0] : 99
    return x < -80 || x > W + 80 || w < (p.kind === 'person' ? 14 : 5) ? '' : `<b style="left:${x}px;top:${y}px">${NAME[p.kind]}${view === 'row' ? `<i>${METRES[p.kind].long.toLocaleString('en')} m</i>` : ''}</b>` }).join('')
}
function bar() {
  if (!words) return; const m = picked ? motions(picked.kind) : [], M = picked && METRES[picked.kind]
  ui.innerHTML = `<nav>${[['squares', 'Squares'], ['hexes', 'Hexes'], ['row', 'Side by side']].map(([k, n]) => `<button data-v="${k}" class="${k === view ? 'on' : ''}">${n}</button>`).join('')}<button data-loud="1" class="${loud ? 'on' : ''}">Sound</button></nav>${view === 'row' ? `<label>a person <input type="range" min="0" max="1" step="0.002" value="${far}"> her</label>` : ''}${picked ? `<p><strong>${NAME[picked.kind]}</strong><em>${picked.part ? 'a part of hers' : picked.kind === 'her' ? 'you' : picked.side === 'them' ? 'a foe' : 'a friend'}, ${M.long.toLocaleString('en')} m</em></p><div>${m.map((k) => `<button data-m="${k}">${k}</button>`).join('')}<button data-all="1">all of them</button></div>` : ''}`
}
// ---------------------------------------------------------------- what is asked of each piece when its button is pressed
const ahead = (p, n, a = p.at0.turn) => { const m = p.getWorldPosition(new T.Vector3()); return [m.x + Math.cos(a) * S * n, m.z + Math.sin(a) * S * n] }
function ask(p, m) {
  const N = V(), step = N.B.step, wall = [N.she.at0.x - S * 0.3, N.she.at0.z + 64], find = (k) => N.list.find((x) => x.kind === k && x.side === 'them')
  if (p.kind === 'her') return { move: { to: ahead(p, 1) }, turn: { turn: p.at0.turn - step / 3 }, fire: { side: 'left' }, hit: { from: ahead(p, 6, H) } }[m]
  if (m === 'move') return { to: ahead(p, p.kind === 'torpedo' ? 2 : 1) }; if (m === 'turn') return { turn: p.at0.turn + step }
  if (m === 'smash' || m === 'lean') { pose(p, { x: wall[0], z: wall[1] + S * 0.9, turn: -H }); return { at: wall } }
  if (m === 'fire') return p.part ? { at: ahead(p, 3, p.kind === 'turret' ? 0.9 : H) } : { at: ahead(p, 2, p.kind === 'corvette' ? H : p.at0.turn) }
  if (m === 'aim') return { aim: p.at0.aim > 0.1 ? 0 : 1.2 }; if (m === 'hit') return { from: p.part ? [ahead(p, 3, H)[0], ahead(p, 3, H)[1]] : ahead(p, 2, -2.2) }; if (m === 'strike' || m === 'ram' || m === 'bomb') return { at: ahead(p, m === 'bomb' ? 1 : 2) }
  if (m === 'hook') { const w = p.part ? ahead(p, 1.9, 1.1) : ahead(p, 2), pull = find('rammer'); pose(pull, { x: w[0], z: w[1] }); return { at: w, pull, to: p.part ? ahead(p, 1.0, 1.1) : ahead(p, 1) } }
  if (m === 'lay') return { what: N.list.find((x) => x.kind === 'mines' && x.side === p.side), at: ahead(p, -1) }; if (m === 'drop') return { at: ahead(p, 2.2, -0.5) }; if (m === 'launch') return p.kind === 'torpedo' ? { from: ahead(p, 1, -H), high: 1 } : { from: ahead(p, -1.4) }; if (m === 'land') return { to: ahead(p, 1) }; return {}
}
const home = () => { for (const p of V().list) if (!p.act && p.home) pose(p, p.home) }; let turnNo = 0
async function run(p, list) { const me = ++turnNo; for (const m of list) { if (me !== turnNo) return; home(); if (m === 'close') pose(p, { open: 1 }); if (m === 'haul') { ask(p, 'drop'); pose(p, { down: 1 }) } await play(p, m, ask(p, m)); await new Promise((r) => setTimeout(r, 500)) } if (me === turnNo && !hold) home() }
window.show = async (kind, side, motion, t = 0) => { hold = true; turnNo++; for (const p of V().list) { p.act = null; p.held = null; p.queue = Promise.resolve() } home(); const p = V().list.find((x) => x.kind === kind && x.side === side); clock += 5; frame(cam, clock); if (motion) { if (motion === 'close') pose(p, { open: 1 }); if (motion === 'haul') pose(p, { down: 1 }); play(p, motion, ask(p, motion)); await null; await null; await null; for (let k = 0; k < t; k += 1 / 30) { clock += 1 / 30; frame(cam, clock) } } draw(0); return [kind, motion, t].join(' ') }
/** a strip of moments of one motion, for the eye: a picture as text */
window.film = async (kind, side, motion, times, wide = 160, dx = 0, dz = 0, w = 460, h = 330) => { const out = document.createElement('canvas'); out.width = w * times.length; out.height = h; const c = out.getContext('2d'), keep = [W, Hh, spot]; await window.show(kind, side); let [x, z] = window.where(kind, side); if (motion === 'smash' || motion === 'lean') { x = V().she.at0.x - S * 0.3; z = V().she.at0.z + 90 } W = w; Hh = h; R.setPixelRatio(1); R.setSize(w, h, false); cam.aspect = w / h; spot = [x + dx, z + dz, wide]; look(); for (let i = 0; i < times.length; i++) { await window.show(kind, side, motion, times[i]); c.drawImage(cv, i * w, 0); c.fillStyle = '#fff'; c.font = '600 15px sans-serif'; c.fillText(`${kind} ${motion} ${times[i]}`, i * w + 8, 20) } spot = keep[2]; size(); return out.toDataURL('image/png') }
window.zoom = (x, z, wide) => { spot = wide ? [x, z, wide] : null; look(); if (hold) draw(0) }; window.near = (k) => { fly = null; far = k; look(); if (hold) draw(0) }; window.go = (v) => { open(v); if (hold) draw(0) }; window.where = (kind, side) => { const m = V().list.find((x) => x.kind === kind && x.side === side).getWorldPosition(new T.Vector3()); return [m.x, m.z] }; window.live = (on = true) => { hold = !on }
ui.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.loud) { loud = !loud; hear(loud); bar() } else if (b.dataset.v) open(b.dataset.v); else run(picked, b.dataset.all ? motions(picked.kind) : [b.dataset.m]) })
ui.addEventListener('input', (e) => { fly = null; far = +e.target.value; look() })
cv.addEventListener('pointerdown', (e) => { if (view === 'row') return; let best = null, d = 1e9; for (const p of V().list) { const [x, y] = px(middle(p)), k = Math.hypot(x - e.clientX, y - e.clientY) * (p.kind === 'her' ? 2.5 : 1); if (k < d) { d = k; best = p } } picked = best; bar(); run(best, [motions(best.kind)[0]]) })
addEventListener('wheel', (e) => { if (view !== 'row') return; fly = null; far = Math.min(1, Math.max(0, far + e.deltaY * 0.0006)); look(); bar() }, { passive: true })
function draw(dt) { clock += dt; frame(cam, clock); st.render(cam); window.info = R.info.render }
function tick(now) { const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; if (!hold) { if (fly) { fly.t += dt; const k = Math.min(1, Math.max(0, fly.t / 11)); far = k * k * (3 - 2 * k); look(); const r = ui.querySelector('input'); if (r) r.value = far; if (k === 1) fly = null } draw(dt) } requestAnimationFrame(tick) }
if (q.has('pace')) pace(+q.get('pace')); void PARTS; void sound; addEventListener('resize', size); open(view); size(); requestAnimationFrame(tick)
