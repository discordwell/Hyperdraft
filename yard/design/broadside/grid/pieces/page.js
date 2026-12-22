// page.js: every piece on squares, on hexes, and in one row by things everybody knows the size of. Press a piece, press what it does.
// ?view=squares|hexes|sizes, ?ui=0 hides the words. window.show(kind, side, motion, seconds) holds one moment still, for a picture.
import * as T from 'three'
import { makeStage, makeFinish } from '../../../../games/broadside/client/board/look/stage.js'
import { setSoft, U } from '../../../../games/broadside/client/board/look/kit.js'
import { film, Paint } from '../../../../games/broadside/client/board/look/road.js'
import { make, pose, bolt, play, begin, frame, motions, middle, METRES, SMALL, PARTS, KNOWN } from './pieces.js'
import { squares, hexes } from './grid.js'

const q = new URLSearchParams(location.search), cv = document.getElementById('c'), ui = document.getElementById('ui'), phone = Math.min(innerWidth, innerHeight) < 500, PI = Math.PI, H = PI / 2, S = 4, FAR = 400
if (phone) setSoft(6, 10)
const R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); R.setPixelRatio(1)
const fin = makeFinish(R, { levels: phone ? 4 : 5 }), cam = new T.PerspectiveCamera(26, 1, 2, 900), st = makeStage(R, 'dawn', { shadow: phone ? 1536 : 2048, reach: 44 }), haze = st.A.hazeV.slice()
let W = 1, Hh = 1, scale = Math.min(devicePixelRatio || 1, phone ? 2 : 1.5), clock = 0, last = 0, hold = false, view = q.get('view') ?? 'squares', picked = null, near = 1, slide = 0
begin(st.scene)
const NAME = { fighters: 'Fighters', corvette: 'Corvette', bomber: 'Bomber', carrier: 'Carrier', tow: 'Tow truck', rammer: 'Rammer', layer: 'Layer', torpedo: 'Torpedo', tug: 'Tug', mines: 'Mines', her: 'She (a block)', turret: 'Turret', twin: 'Twin mount', hangar: 'Hangar', towbar: 'Towbar', plating: 'Plating', anchor: 'Anchor', thruster: 'Thruster', chute: 'Parachute', cone: 'Cone', person: 'Person', car: 'Car', lamp: 'Street lamp', house: 'House' }

// ---------------------------------------------------------------- the two boards: the small ones above, friend over foe; she below, with one of every part on her
const views = {}
function board(kind) {
  const G = new T.Group(), hex = kind === 'hexes', B = hex ? hexes('dawn', 16, 10, S) : squares('dawn', 16, 9, S), list = []; G.add(B.group); st.scene.add(G)
  const add = (k, side, c, r, turn = 0) => { const p = make(k, { side, square: S }), [x, z] = B.at(c, r); G.add(p); p.home = { x, z, turn, hurt: 0, open: 0, load: 1, aim: 0, n: 5, run: k === 'torpedo' ? 2 : 0, sunk: false, off: 0, down: 0, lean: 0 }; pose(p, p.home); list.push(p); return p }
  SMALL.slice(0, 5).forEach((k, i) => { add(k, 'you', 1 + i * 3, 0); add(k, 'them', 1 + i * 3, 1) }); SMALL.slice(5).forEach((k, i) => { add(k, 'you', 1 + i * 3, 2); add(k, 'them', 1 + i * 3, 3) }); add('mines', 'them', 13, 2)
  const she = add('her', 'you', 8, hex ? 7 : 6), [hx, hz] = [she.at0.x - S * (hex ? 0.5 : 0), she.at0.z]; she.home.x = hx; pose(she, { x: hx, z: hz }); const on = (k, c, r, turn) => { const p = make(k); bolt(she, p, c, r, turn); p.home = { ...p.at0, off: 0, down: 0, n: 5 }; list.push(p); return p }
  on('anchor', 2, 0); on('twin', 2, 1); on('hangar', 2, 2); on('towbar', 2, 3); on('thruster', 2, 4); on('thruster', 2, 5); on('turret', 1, 1, 0); on('turret', 1, 4, 0); on('chute', 1, 6, PI); on('plating', 0, 3); on('twin', 0, 1)
  return { G, B, list, she, wide: B.wide + 1, deep: B.deep, mid: [0, -0.6] }
}
// ---------------------------------------------------------------- the row
function row() {
  const G = new T.Group(), list = [], u = S / 10; st.scene.add(G); G.add(film('dawn', [[[-6, -14], [120, -14], [120, 9], [-6, 9]]].map((p) => p.map(([x, z]) => [x, z + FAR])), { thick: 1.2 }))
  let x = 0.1; const put = (k, side = 'you', gap = 0.25) => { const p = make(k, { side, square: S, mark: false }), L = (METRES[k].long / 10) * u; G.add(p); x += L / 2; if (k === 'fighters') x += 0.55; pose(p, { x, z: FAR + 1.6 }); p.home = { ...p.at0 }; x += L / 2 + gap + (k === 'fighters' ? 0.55 : 0); list.push(p); return p }
  put('cone', 'you', 0.08); put('person', 'you', 0.1); put('car', 'you', 0.12); put('lamp', 'you', 0.12); put('house', 'you', 0.45); put('fighters'); for (const k of ['tug', 'torpedo', 'bomber', 'tow', 'rammer', 'layer', 'corvette', 'carrier', 'mines']) put(k, 'you', 0.45)
  const she = make('her', { square: S }); G.add(she); pose(she, { x: 14.1, z: FAR - 7 }); she.home = { ...she.at0 }; list.push(she); bolt(she, make('turret'), 1, 1, 0); bolt(she, make('twin'), 2, 2); bolt(she, make('hangar'), 2, 4)
  const p = new Paint({ order: -40, y: 0.02 }), z = FAR + 2.9; p.stroke([[0, z], [28, z]], { w: 0.02, k: 0.9 }); for (let m = 0; m <= 700; m += 10) { const X = m * 0.04; p.stroke([[X, z], [X, z + (m % 100 ? 0.14 : 0.34)]], { w: m % 100 ? 0.012 : 0.03, k: 0.9 }); if (m % 100 === 0) p.number(m, X, z + 0.85, { h: 0.42, w: 0.05 }) } G.add(p.done()); return { G, list, she }
}
const at = (v) => (views[v] ??= v === 'sizes' ? row() : board(v))
function open(v) { view = v; const V = at(v); for (const k in views) views[k].G.visible = k === v; picked = null; pick(V.list.find((p) => p.kind === 'corvette')); look() }
// ---------------------------------------------------------------- the eye
function size() { W = innerWidth; Hh = innerHeight; R.setSize(Math.round(W * scale), Math.round(Hh * scale), false); fin.size(Math.round(W * scale), Math.round(Hh * scale)); cam.aspect = W / Hh; look() }
function look() {
  const V = at(view), t = Math.tan(cam.fov * PI / 360); let D, p, aim
  if (view === 'sizes') { const wide = 1.4 * Math.pow(26, 1 - near) ; D = wide / 2 / (t * cam.aspect); p = 0.30 + 0.12 * (1 - near); aim = [slide, wide * 0.10, FAR + 1.6 - 2.4 * (1 - near)] } else { p = 0.86; D = Math.max(V.wide / 2 / (t * cam.aspect), (V.deep * Math.sin(p) + 5) / 2 / t) + 3; const z = q.get('zoom')?.split(',').map(Number); aim = z ? [z[0], 0, z[1]] : [0, 0, 1.0]; if (z) D = z[2] / 2 / (t * cam.aspect) }
  cam.near = Math.min(2, D * 0.1); cam.position.set(aim[0], aim[1] + Math.sin(p) * D, aim[2] + Math.cos(p) * D); cam.lookAt(...aim); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); st.A.hazeV = view === 'sizes' ? [1e5, 0, 0, 1] : [D * 1.1, haze[1] * 0.6, haze[2], haze[3]]; st.look(aim[0], aim[2]); words()
}
// ---------------------------------------------------------------- the words
const px = (v) => { const e = v.clone().project(cam); return [(e.x + 1) / 2 * W, (1 - e.y) / 2 * Hh] }, tags = document.createElement('div'); tags.id = 'tags'; document.body.append(tags)
function words() { if (q.get('ui') === '0') return; tags.innerHTML = at(view).list.filter((p) => view === 'sizes' || p.side === 'them' || p.part || p.kind === 'tug').map((p) => { const m = p.part ? middle(p) : new T.Vector3(p.home.x, 0, p.home.z + (view === 'sizes' ? 0.75 / 1.2 * 0.8 : S * 0.40)), [x, y] = px(m); if (p.kind === 'her' && view !== 'sizes') return ''; const w = p.part ? 0 : 1; return x < -60 || x > W + 60 ? '' : `<b style="left:${x}px;top:${y + (p.part ? 26 : 2)}px" class="${p.part ? 'on' : ''}">${NAME[p.kind]}${view === 'sizes' ? `<i>${METRES[p.kind].long} m</i>` : ''}</b>` }).join('') }
function pick(p) { picked = p; bar() }
function bar() {
  if (q.get('ui') === '0') return; const m = picked && !KNOWN.includes(picked.kind) ? motions(picked.kind) : [], M = picked && METRES[picked.kind]
  ui.innerHTML = `<nav>${[['squares', 'On squares'], ['hexes', 'On hexes'], ['sizes', 'True sizes']].map(([k, n]) => `<button data-v="${k}" class="${k === view ? 'on' : ''}">${n}</button>`).join('')}${view === 'sizes' ? `<label>near <input type="range" min="0" max="1" step="0.01" value="${1 - near}"> far</label>` : ''}</nav>${picked ? `<p><strong>${NAME[picked.kind]}</strong> <em>${picked.side === 'them' ? 'foe' : 'friend'}, ${M.long} m${M.what ? ', ' + M.what : ''}</em></p>` : ''}${view === 'sizes' ? '' : `<div>${m.map((k) => `<button data-m="${k}">${k}</button>`).join('')}<button data-all="1">all, one after another</button></div>`}`
}
// ---------------------------------------------------------------- what is asked of each piece when its button is pressed
const ahead = (p, n, a = p.at0.turn) => { const m = p.getWorldPosition(new T.Vector3()); return [m.x + Math.cos(a) * S * n, m.z + Math.sin(a) * S * n] }
function ask(p, m) {
  const V = at(view), step = V.B.step, wall = [V.she.at0.x + S * 0.9, V.she.at0.z + S * 1.5], foe = V.list.find((x) => x.kind === 'corvette' && x.side === 'them')
  if (p.kind === 'her') return { move: { to: ahead(p, 1) }, turn: { turn: p.at0.turn - step / 2 }, fire: { side: 'right' }, hit: { from: ahead(p, 6, H) } }[m] ?? {}
  if (m === 'move') return { to: ahead(p, p.kind === 'torpedo' ? 2 : 1) }; if (m === 'turn') return { turn: p.at0.turn + step }
  if (m === 'smash' || m === 'lean') { pose(p, { x: wall[0], z: wall[1] + S * 0.9, turn: -H }); return { at: wall } }
  if (m === 'fire') return p.kind === 'turret' ? { at: ahead(p, 3, 0.9) } : p.part ? { dist: 2 } : { at: ahead(p, 2, p.kind === 'corvette' ? H : p.at0.turn) }
  if (m === 'aim') return { aim: p.at0.aim > 0.1 ? 0 : 1.2 }; if (m === 'hit') return { from: ahead(p, 2, -2.2) }; if (m === 'strike' || m === 'ram' || m === 'bomb') return { at: ahead(p, m === 'bomb' ? 1 : 2) }
  if (m === 'hook') { const to = p.part ? [V.she.at0.x + S * 0.2, V.she.at0.z + S * 2.2] : ahead(p, -2), pull = V.list.find((x) => x.kind === 'rammer' && x.side === 'them'); const [x, z] = p.part ? [to[0] + S * 1.2, to[1] + S * 0.1] : to; pose(pull, { x, z }); return { at: [x, z], pull, to: p.part ? to : ahead(p, -1) } }
  if (m === 'lay') { const what = V.list.find((x) => x.kind === 'mines'); return { what, at: ahead(p, -1) } } if (m === 'launch' || m === 'land') return p.kind === 'torpedo' ? { from: ahead(p, 1, -H), high: 1.5 } : { from: ahead(p, -1), to: ahead(p, 1) }; return {}
}
const home = () => { for (const p of at(view).list) if (!p.act) pose(p, p.home) }
let turnNo = 0
async function run(p, list) { const me = ++turnNo; for (const m of list) { if (me !== turnNo) return; if (!['close', 'haul'].includes(m)) home(); else if (m === 'close') pose(p, { open: 1 }); else pose(p, { down: 1 }); const o = ask(p, m); if (o.at && ['fire', 'strike', 'ram', 'bomb'].includes(m)) o.strike = () => {}; await play(p, m, o); await new Promise((r) => setTimeout(r, 450)) } if (me === turnNo && !hold) home() }
window.show = async (kind, side, motion, t = 0, extra = {}) => { hold = true; const V = at(view); home(); const p = V.list.find((x) => x.kind === kind && x.side === side); turnNo++; clock += 5; frame(cam, clock); if (motion) { if (motion === 'close') pose(p, { open: 1 }); if (motion === 'haul') pose(p, { down: 1 }); const n = play(p, motion, { ...ask(p, motion), ...extra }); await null; await null; await null; void n; for (let k = 0; k < t; k += 1 / 24) { clock += 1 / 24; frame(cam, clock) } } pick(p); draw(0); return [kind, motion, t].join(' ') }
/** a strip of moments of one motion, for the eye: returns a picture as text */
window.film = async (kind, side, motion, times, wide = 14, dx = 0, dz = 0, w = 460, h = 330) => { const out = document.createElement('canvas'); out.width = w * times.length; out.height = h; const c = out.getContext('2d'); await window.show(kind, side); const [x, z] = window.where(kind, side), spot = motion === 'smash' || motion === 'lean' ? [at(view).she.at0.x + S * 0.9, at(view).she.at0.z + S * 2.2] : [x, z]; cam.fov = 26; const V = at(view), D = wide / 2 / (Math.tan(cam.fov * PI / 360) * w / h); void V
  for (let i = 0; i < times.length; i++) { await window.show(kind, side, motion, times[i]); const p = 0.86, a = [spot[0] + dx, 0, spot[1] + dz]; cam.aspect = w / h; cam.near = 1; cam.position.set(a[0], Math.sin(p) * D, a[2] + Math.cos(p) * D); cam.lookAt(...a); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); st.look(a[0], a[2]); R.setSize(w, h, false); fin.size(w, h); frame(cam, clock); st.render(fin, cam, clock); c.drawImage(cv, i * w, 0); c.fillStyle = '#43305f'; c.font = '700 20px sans-serif'; c.fillText(`${kind} ${motion} ${times[i]}`, i * w + 8, 22); const P = V.list.find((q) => q.kind === kind && q.side === side); P.act = null; P.queue = Promise.resolve() }
  size(); return out.toDataURL('image/png') }
window.zoom = (x, z, wide) => { q.set('zoom', [x, z, wide].join(',')); if (!wide) q.delete('zoom'); look(); if (hold) draw(0) }; window.near = (k, x) => { near = k; slide = x; look(); if (hold) draw(0) }; window.go = open; window.where = (kind, side) => { const p = at(view).list.find((x) => x.kind === kind && x.side === side), m = p.getWorldPosition(new T.Vector3()); return [m.x, m.z] }; window.live = () => { hold = false }
ui.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v) { near = 1 - 0.45; slide = 3.2; open(b.dataset.v) } else if (b.dataset.all) run(picked, motions(picked.kind)); else run(picked, [b.dataset.m]) })
ui.addEventListener('input', (e) => { near = 1 - e.target.value; look() })
let drag = null
cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, slide]; if (view === 'sizes') return; let best = null, d = 1e9; for (const p of at(view).list) { const [x, y] = px(p.part || p.kind === 'her' ? middle(p) : middle(p)), k = Math.hypot(x - e.clientX, y - e.clientY) * (p.kind === 'her' ? 3 : 1); if (k < d) { d = k; best = p } } if (best) { pick(best); run(best, [motions(best.kind)[0]]) } })
cv.addEventListener('pointermove', (e) => { if (!drag || view !== 'sizes') return; slide = drag[1] - (e.clientX - drag[0]) / W * 1.4 * Math.pow(26, 1 - near); look() }); addEventListener('pointerup', () => { drag = null }); addEventListener('wheel', (e) => { if (view !== 'sizes') return; near = Math.min(1, Math.max(0, near - e.deltaY * 0.0008)); look(); bar() }, { passive: true })
function draw(dt) { clock += dt; U.uTime.value = clock; frame(cam, clock); st.render(fin, cam, clock); window.info = fin.info }
function tick(now) { const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; if (!hold) draw(dt); requestAnimationFrame(tick) }
near = 0.55; slide = 3.2; addEventListener('resize', size); open(view); size(); requestAnimationFrame(tick)
