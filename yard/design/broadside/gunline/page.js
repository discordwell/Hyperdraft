// The page: it shows the state, lets a hand change the plan, and plays what step() says happened. It decides nothing.
import * as THREE from 'three'
import * as T from './rules.mjs'
import { flagship, foe as foeModel, mine as mineModel, flare, COLORS } from './ships.js'
import { icon } from './icons.js'

const $ = (id) => document.getElementById(id), { K, CARDS, KINDS, SIDES } = T, RAD = Math.PI / 180
const el = (tag, cls, html, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (parent) parent.append(e); return e }
const lerp = (a, b, t) => a + (b - a) * t, turnTo = (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t

// ------------------------------------------------------------------------------------------------------------- the state of the page
let S, past = [], fc = null, set = { fight: 'first', deck: 'starter', seed: 1 }
let held = null, hoverFoe = null, over = null, drag = null, playing = null, W = 0, H = 0, phone = false, R = 80
const cardColor = (c) => { const d = CARDS[c]; return d.stays ? '#a8783a' : d.burn || d.bellows || d.flash ? '#c9502e' : d.mines || d.stop || d.smoke ? '#6b5b95' : d.sides && !d.sides.length ? '#1f7a78' : d.tow || d.push || d.mute ? '#8a4a78' : '#33608f' }

// ------------------------------------------------------------------------------------------------------------- the scene
const canvas = $('sea'), gl = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' })
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 1, 200)
scene.background = new THREE.Color(0x0d2033)
scene.add(new THREE.HemisphereLight(0xbfe3ff, 0x2a2140, 1.5))
{ const sun = new THREE.DirectionalLight(0xfff0d8, 2.6); sun.position.set(-7, 12, -5); scene.add(sun); const rim = new THREE.DirectionalLight(0x58c7ff, 1.1); rim.position.set(8, 5, 9); scene.add(rim) }
const board = new THREE.Group(), plan = new THREE.Group(), fleet = new THREE.Group(), fx = new THREE.Group(); scene.add(board, plan, fleet, fx)
let streams = null
{ // what is behind it all: a cloud of dust in three colours, stars, and the rim with its current
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d'); g.fillStyle = '#0d2033'; g.fillRect(0, 0, 1024, 640)
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  for (const [x, y, s, col] of [[210, 170, 330, '#1d5a66'], [800, 470, 380, '#4a2c66'], [560, 250, 300, '#17456b'], [930, 120, 230, '#205f5a'], [130, 540, 280, '#3a2a5e'], [520, 560, 260, '#6b3350']]) { const q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, col + 'cc'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(0, 0, 1024, 640) }
  for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(255,255,255,${0.12 + rnd() * 0.6})`; const s = rnd() < 0.05 ? 2 : 1; g.fillRect(rnd() * 1024, rnd() * 640, s, s) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t
  const deck = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ color: 0x9fd8e8, transparent: true, opacity: 0.055, depthWrite: false })); deck.rotation.x = -Math.PI / 2; deck.scale.set(K.A, K.B, 1); deck.position.y = -0.05; deck.renderOrder = -5; board.add(deck)
  const ring = (k, o) => { const p = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2; p.push(new THREE.Vector3(Math.cos(a) * K.A * k, 0, Math.sin(a) * K.B * k)) } board.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), new THREE.LineBasicMaterial({ color: 0x7fd0e0, transparent: true, opacity: o }))) }
  ring(1.02, 0.7); ring(1.045, 0.25)
  const n = 260, pos = new Float32Array(n * 3); streams = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0x9fe6f0, size: 0.09, transparent: true, opacity: 0.55, depthWrite: false })); streams.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3)); streams.userData = Array.from({ length: n }, () => [rnd() * 6.283, 0.985 + rnd() * 0.07, 0.02 + rnd() * 0.03]); board.add(streams); streams.frustumCulled = false
  const dust = new Float32Array(300 * 3); for (let i = 0; i < 300; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()); dust.set([Math.cos(a) * d * K.A, -0.03, Math.sin(a) * d * K.B], i * 3) }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dust, 3)); board.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xbfe8f2, size: 0.05, transparent: true, opacity: 0.4, depthWrite: false })))
}
const v3 = new THREE.Vector3(), ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2)
const px = (x, y, h = 0.25) => { v3.set(x, h, y).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H] }
const world = (sx, sy) => { ray.setFromCamera({ x: sx / W * 2 - 1, y: 1 - sy / H * 2 }, cam); const p = ray.ray.intersectPlane(floor, v3); return p ? [p.x, p.z] : [0, 0] }
function layout() {
  W = innerWidth; H = innerHeight; phone = H < 500; R = phone ? 62 : 84
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(W, H, false); cam.aspect = W / H
  const box = phone ? [96, 22, W - 104, H - 106] : [20, 62, W - 20, H - 200], ang = 58 * RAD
  const fit = (d, ox, oy) => { cam.position.set(0, Math.sin(ang) * d, Math.cos(ang) * d); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, ox, oy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (let i = 0; i < 40; i++) { const t = i / 40 * 6.283, [x, y] = px(Math.cos(t) * K.A * 1.04, Math.sin(t) * K.B * 1.05, 0); a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y) } return [a, b, c, e] }
  let lo = 8, hi = 120
  for (let i = 0; i < 26; i++) { const d = (lo + hi) / 2, [a, b, c, e] = fit(d, 0, 0); if (c - a > box[2] - box[0] || e - b > box[3] - box[1]) lo = d; else hi = d }
  const [a, b, c, e] = fit(hi, 0, 0); fit(hi, (a + c) / 2 - (box[0] + box[2]) / 2, (b + e) / 2 - (box[1] + box[3]) / 2)
}

// a strip along a course, from a to b to one side (side -1 port, 1 starboard, 0 both); each pixel is painted once however the course bends
let ref = 1
const stripShader = (color, alpha, close) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: ref = ref % 250 + 1, stencilZPass: THREE.ReplaceStencilOp,
  uniforms: { c: { value: new THREE.Color(color) }, a: { value: alpha }, k: { value: close } },
  vertexShader: 'attribute vec2 q; varying vec2 v; varying vec2 w; void main(){ v=q; w=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 c; uniform float a; uniform float k; varying vec2 v; varying vec2 w; void main(){ if(length(w/vec2(${(K.A * 1.045).toFixed(2)},${(K.B * 1.05).toFixed(2)}))>1.) discard;  float o=abs(v.y); float n=k>0.&&o<k?1.9:1.; float line=smoothstep(.34,.5,abs(fract(v.x*1.1)-.5)); float e=smoothstep(.965,.985,o); float e2=k>0.?smoothstep(.02,.0,abs(o-k)):0.; float t=a*n*(.62+.5*line)*(1.-.35*o)+e*a*2.2+e2*a*1.6; gl_FragColor=vec4(c,min(t,.85)); }`,
})
function strip(path, side, a, b, color, alpha, { close = 0, ends = K.HALF, y = 0.02 } = {}) {
  const p = [], n = path.length / 3; for (let i = 0; i < n; i++) p.push([path[i * 3], path[i * 3 + 1], path[i * 3 + 2] * RAD])
  if (ends) { const f = p[0], l = p[n - 1]; p.unshift([f[0] - Math.cos(f[2]) * ends, f[1] - Math.sin(f[2]) * ends, f[2]]); p.push([l[0] + Math.cos(l[2]) * ends, l[1] + Math.sin(l[2]) * ends, l[2]]) }
  const pos = [], uv = [], ix = [], lo = side ? a * side : -b, hi = side ? b * side : b
  let run = 0
  p.forEach(([x, z, h], i) => { if (i) run += Math.hypot(x - p[i - 1][0], z - p[i - 1][1]); const nx = -Math.sin(h), nz = Math.cos(h); for (const o of [lo, hi]) { pos.push(x + nx * o, y, z + nz * o); uv.push(run, o / b) } if (i) { const q = i * 2; ix.push(q - 2, q - 1, q, q, q - 1, q + 1) } })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix)
  const m = new THREE.Mesh(g, stripShader(color, alpha, close / b)); m.frustumCulled = false; m.renderOrder = 1; return m
}
function beam(x1, y1, x2, y2, w, color, alpha, y = 0.3) {
  const d = Math.hypot(x2 - x1, y2 - y1) || 0.01, m = new THREE.Mesh(new THREE.PlaneGeometry(d, w), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alpha, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }))
  m.rotation.set(-Math.PI / 2, 0, -Math.atan2(y2 - y1, x2 - x1)); m.position.set((x1 + x2) / 2, y, (y1 + y2) / 2); m.renderOrder = 4; return m
}
function lane(path, w, color, alpha, y = 0.05) { const m = strip(path, 0, 0, w, color, alpha, { ends: 0, y }); m.renderOrder = 3; return m }
const wipe = (g) => { for (const c of [...g.children]) { g.remove(c); c.traverse?.((o) => { if (o.userData.keep) return; o.geometry?.dispose?.(); if (o.material && !o.userData.shared) o.material.dispose?.() }) } }
const ghostMat = {}
function ghost(model, color, alpha) { const key = color + ':' + alpha, m = ghostMat[key] ||= new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alpha, depthWrite: false }), g = model.clone(true); const drop = []; g.traverse((o) => { if (o.isMesh) { o.material = m; o.userData = { keep: 1 } } else if (o.isSprite) drop.push(o) }); drop.forEach((o) => o.parent.remove(o)); return g }
const place = (g, x, y, h) => { g.position.set(x, 0, y); g.rotation.y = -h * RAD; return g }

const models = {}, proto = (k) => models[k] ||= k === 'me' ? flagship() : foeModel(k)
let ships = {}, wakes = [], mines = []
const sizeOf = (k) => k === 'me' ? 1 : 1.05
function dress() { // stand every ship of S on the board
  wipe(fleet); ships = {}
  const add = (id, kind, x, y, h) => { const g = place(kind === 'me' ? flagship() : foeModel(kind), x, y, h); g.scale.setScalar(sizeOf(kind)); fleet.add(g); ships[id] = { g, kind, x, y, h } }
  add('me', 'me', S.me.x, S.me.y, S.me.h)
  for (const f of S.foes) add(f.id, f.kind, f.x, f.y, f.h)
  for (const d of S.due) { const g = place(ghost(proto(d.kind), COLORS.foe, 0.3), d.x * 1.0, d.y * 1.0, d.h); fleet.add(g) }
  mines = S.mines.map((m) => { const g = mineModel(m.mine); g.position.set(m.x, 0, m.y); fleet.add(g); return { g, m } })
  for (const w of S.wakes) fleet.add(wakeMesh(w.p, w.lay.map((l) => l.c)))
  chainLinks()
}
let linkLines = []
function chainLinks() { linkLines.forEach((l) => fleet.remove(l)); linkLines = []; const c = S.foes.filter((f) => KINDS[f.kind].chain); for (let i = 1; i < c.length; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 6), new THREE.MeshStandardMaterial({ color: 0x8b7f8c, metalness: 0.7, roughness: 0.4 })); m.userData.pair = [c[i - 1].id, c[i].id]; fleet.add(m); linkLines.push(m) } }
const wakeColor = (cards) => { const d = cards.map((c) => CARDS[c]); return d.some((q) => q.burn || q.bellows || q.flash) ? COLORS.fire : d.some((q) => q.smoke) ? COLORS.smoke : d.some((q) => q.stop) ? COLORS.tar : COLORS.stern }
function trail(path, w, color, alpha) { // a wake as a ribbon, or a round patch when she was stopped before she got anywhere
  if (path.length > 3) return lane(path, w, color, alpha)
  const m = new THREE.Mesh(new THREE.CircleGeometry(w, 20), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alpha, depthWrite: false, depthTest: false })); m.rotation.x = -Math.PI / 2; m.position.set(path[0], 0.05, path[1]); m.renderOrder = 3; return m
}
function wakeMesh(p, cards) { const path = [], n = p.length - 2; for (let i = 0; i <= n; i += 2) { const j = Math.min(i + 2, n), k = Math.max(0, j - 2); path.push(p[i], p[i + 1], Math.atan2(p[j + 1] - p[k + 1], p[j] - p[k]) / RAD) } return trail(path, 0.62, wakeColor(cards), 0.42) }

// ------------------------------------------------------------------------------------------------------------- the plan on the board
const SUM = { }
function sums(events) { // every number the end of the turn will show, gathered by who it lands on
  const on = {}, me = { dmg: 0, stopped: 0, lines: [], end: 0, at: [] }
  for (const e of events) {
    if (e.t === 'hit') { const o = on[e.to] ||= { dmg: 0, lines: [], m: 1, by: {} }; o.dmg += e.dmg; o.lines.push(e); const w = e.by === 'me' ? (e.wake ? 'stern' : e.side || 'other') : e.by === 'fire' ? 'fire' : 'foe'; o.by[w] = (o.by[w] || 0) + e.dmg; if (e.m > o.m) o.m = e.m }
    if (e.t === 'hurt') { me.dmg += e.dmg; me.stopped += e.stopped || 0; me.lines.push(e) }
  }
  return { on, me }
}
const pathAt = (p, of, at) => { const n = p.length / 3 - 1, f = Math.max(0, Math.min(n, at * of)), i = Math.min(n, Math.floor(f)), j = Math.min(n, i + 1), t = f - i; return [lerp(p[i * 3], p[j * 3], t), lerp(p[i * 3 + 1], p[j * 3 + 1], t), turnTo(p[i * 3 + 2], p[j * 3 + 2], t)] }
let shownState = null
function fan(s, color, alpha, from) {
  const me = from || s.me, q = from ? { ...s, me: from, helm: { turn: 0, thrust: 0, n: 0 } } : s, r = T.reach(q), pos = [], uv = [], ix = [], NL = 3, NT = 14
  for (let i = 0; i <= NL; i++) { const l = lerp(r.lo, r.hi, i / NL), m = Math.min(270, T.most(q, l)); for (let j = -NT; j <= NT; j++) { const e = T.endOf({ me }, l, m * j / NT); const rim = (e.x / K.A) ** 2 + (e.y / K.B) ** 2 > 0.93; pos.push(e.x, 0.01, e.y); uv.push(j, !from && !rim && (i === 0 || i === NL || Math.abs(j) === NT) ? 1 : 0.5); if (i && j > -NT) { const w = NT * 2 + 1, a = i * w + j + NT; for (const t of [[a - w - 1, a - w, a - 1], [a - 1, a - w, a]]) if (t.every((u, n) => { const v = t[(n + 1) % 3]; return Math.hypot(pos[u * 3] - pos[v * 3], pos[u * 3 + 2] - pos[v * 3 + 2]) < 3.2 })) ix.push(...t) } } } // two courses the rim sweeps apart are no piece of the fan
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix)
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: ref = ref % 250 + 1, stencilZPass: THREE.ReplaceStencilOp, uniforms: { c: { value: new THREE.Color(color) }, a: { value: alpha } }, vertexShader: 'attribute vec2 q; varying vec2 v; void main(){ v=q; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; uniform float a; varying vec2 v; void main(){ float e=smoothstep(.94,1.,v.y); gl_FragColor=vec4(c,a*(.5+e*3.)); }' }))
  m.renderOrder = 0; m.frustumCulled = false; return m
}
function tentative() { // the state with the held card where the hand holds it
  if (!held || !over) return S
  const a = actionFor(held, over); if (!a) return S
  try { return T.step(S, a).state } catch { return S }
}
const actionFor = (h, where) => where === 'helm' ? { kind: 'helm', card: h.card, i: h.i, ...(h.from ? { from: h.from } : {}) } : h.from ? null : T.fits(S, h.card, where) ? { kind: 'card', card: h.card, i: h.i, side: where } : null
function draw() {
  wipe(plan); labelsClear()
  if (playing || T.over(S)) return
  const s = tentative(); shownState = s
  fc = T.forecast(s)
  const ev = fc.events, sum = sums(ev), mine = ev.find((e) => e.t === 'sail' && e.id === 'me'), path = mine.path
  SUM.on = sum.on; SUM.me = sum.me
  // where she could go
  plan.add(fan(s, 0xffffff, drag ? 0.1 : 0.06))
  if (held && !over) { const c = CARDS[held.card], t = { ...s, helm: { ...s.helm, [c.helm]: s.helm[c.helm] + 1 } }; plan.add(fan(t, 0xffffff, 0.05)) }
  // her two sides, what the bow sees, what lies in the wake
  for (const [side, q] of [['port', -1], ['starboard', 1]]) { const live = s.ports[side].some((l) => !CARDS[l.c].stays), far = s.ports[side].some((l) => CARDS[l.c].far) ? 2 : 1; plan.add(strip(path, q, 0.35, K.REACH * far, COLORS[side], live ? 0.3 : 0.11, { close: K.CLOSE })) }
  const e = fc.me, n = path.length / 3 - 1, ex = path[n * 3], ey = path[n * 3 + 1], eh = path[n * 3 + 2] + (mine.swing || 0)
  if (s.ports.bow.some((l) => !CARDS[l.c].stays)) { const h = eh * RAD, l = K.BOW; plan.add(strip([ex, ey, eh, ex + Math.cos(h) * l, ey + Math.sin(h) * l, eh], 0, 0, 0.3, COLORS.bow, 0.55, { ends: 0 })) }
  const lay = s.ports.stern.filter((l) => !CARDS[l.c].stays); if (lay.length) plan.add(trail(path, 0.7, wakeColor(lay.map((l) => l.c)), 0.4))
  plan.add(lane(path, 0.06, 0xffffff, 0.9, 0.06))
  if (lay.some((l) => CARDS[l.c].mines) && fc.next) for (const m of fc.next.mines.filter((m) => m.mine && !s.mines.some((o) => o.x === m.x && o.y === m.y))) { const g = mineModel(true); g.position.set(m.x, 0, m.y); g.scale.setScalar(0.8); plan.add(g) }
  if (drag && !fc.over) plan.add(fan(s, 0xffffff, 0.05, { ...e, x: ex, y: ey, h: eh, len: e.len }))
  const me = place(ghost(proto('me'), 0xf3fbff, 0.62), ex, ey, eh); plan.add(me)
  // the foes: where each goes, what she sweeps on the way, whom she hits
  const mute = {}, where = {}
  for (const f of s.foes) { where[f.id] = [f.x, f.y, f.h]; mute[f.id] = new Set() }
  for (const v of ev) { if (v.t === 'mute') mute[v.to].add(v.side); if (v.t === 'hurt' && v.answer) mute[v.from].add(v.side); if ((v.t === 'push' || v.t === 'towed') && where[v.to]) { where[v.to] = [v.x, v.y, v.h ?? where[v.to][2]] } }
  for (const f of s.foes) {
    const k = KINDS[f.kind], go = ev.find((v) => v.t === 'sail' && v.id === f.id), o = sum.on[f.id], hot = hoverFoe === f.id, dim = hoverFoe && !hot && !held ? 0.45 : 1
    const [wx, wy, wh] = where[f.id]
    if (wx !== f.x || wy !== f.y || wh !== f.h) { plan.add(place(ghost(proto(f.kind), 0xffd0a0, 0.45), wx, wy, wh)); plan.add(beam(f.x, f.y, wx, wy, 0.1, 0xffd0a0, 0.8, 0.1)) }
    if (go && !(fc.foes.find((q) => q.id === f.id).health <= 0 && go.path.length <= 3)) {
      const p = go.path, m = p.length / 3 - 1, gx = p[m * 3], gy = p[m * 3 + 1], gh = p[m * 3 + 2], a = (hot ? 0.34 : 0.17) * dim
      if (f.open && !mute[f.id].has('all')) for (const u of k.guns) {
        if (mute[f.id].has(u.side)) continue
        if (u.side === 'bow') { const h = gh * RAD; plan.add(strip([gx, gy, gh, gx + Math.cos(h) * u.reach, gy + Math.sin(h) * u.reach, gh], 0, 0, 0.32, COLORS.foe, a * 1.7, { ends: 0 })) }
        else if (u.side === 'touch') plan.add(strip(p, 0, 0, k.r, COLORS.foe, a * 1.5, { ends: 0 }))
        else plan.add(strip(p, u.side === 'port' ? -1 : 1, 0.3, u.reach, COLORS.foe, a))
      }
      if (k.guns.length && f.open && !mute[f.id].has('all') && k.guns.some((u) => !mute[f.id].has(u.side))) label(gx, gy, 'aim', k.guns[0].hit + Math.max(0, S.turn - K.LONG + 1))
      if (m > 0) { plan.add(lane(p, 0.05, 0xff8a94, 0.85 * dim, 0.06)); plan.add(place(ghost(proto(f.kind), COLORS.foe, 0.36), gx, gy, gh)) }
      if (k.mines) for (const q of ev.filter((v) => v.t === 'mine' && v.by === f.id)) { const g = mineModel(false); g.position.set(q.x, 0, q.y); g.scale.setScalar(0.8); plan.add(g) }
      if (hot && fc.next) { const nx = fc.next.foes.find((q) => q.id === f.id); if (nx && nx.plan && nx.plan.len) { const t = T.track(nx.x, nx.y, nx.h, nx.plan.len, nx.plan.turn).flat(); plan.add(lane(t, 0.04, 0xffffff, 0.5, 0.05)); const j = t.length - 3; plan.add(place(ghost(proto(f.kind), 0xffffff, 0.16), t[j], t[j + 1], t[j + 2])) } }
    }
  }
  // the shots, as lines from where they are fired
  const from = (id, at) => { const q = ev.find((v) => v.t === 'sail' && v.id === id); return q ? pathAt(q.path, q.of, at) : where[id] }
  const seen = new Set()
  for (const v of ev) {
    if (v.t === 'hit' && v.by === 'me' && !v.wake && v.side && v.card !== 'crash' && v.card !== 'mine') { const key = v.to + v.at; if (seen.has(key)) continue; seen.add(key); const f = s.foes.find((q) => q.id === v.to), a = pathAt(path, mine.of, v.at); plan.add(beam(a[0], a[1], f.x, f.y, 0.05 + 0.05 * (v.m || 1), COLORS[v.side], 0.9)) }
    if (v.t === 'hurt' && v.from) { const a = v.answer ? s.foes.find((q) => q.id === v.from) : null, b = v.answer ? [a.x, a.y] : from(v.from, v.at), c = v.answer ? pathAt(path, mine.of, v.at) : [ex, ey]; plan.add(beam(b[0], b[1], c[0], c[1], 0.16, COLORS.foe, 1)); if (v.answer) cut(c[0], c[1], hurtText(v), v.dmg ? 'mine' : 'held', -26) }
    if (v.t === 'hit' && v.by !== 'me' && v.by !== 'fire') { const b = from(v.by, v.at), c = from(v.to, 0), o = s.foes.find((q) => q.id === v.to), act = s.foes.findIndex((q) => q.id === v.by) > s.foes.indexOf(o), d = act ? from(v.to, 1) : c; plan.add(beam(b[0], b[1], d[0], d[1], 0.14, COLORS.foe, 0.8)) }
  }
  // the numbers
  for (const f of s.foes) { const left = fc.foes.find((q) => q.id === f.id), o = sum.on[f.id]; plate(f, left.health, o, left.yields) }
  const late = sum.me.lines.filter((v) => !v.answer)
  if (late.length) { const d = late.reduce((a, v) => a + v.dmg, 0), g = late.reduce((a, v) => a + (v.stopped || 0), 0); cut(ex, ey, hurtText({ dmg: d, stopped: g }), d ? 'mine' : 'held', phone ? 24 : 38, 'me') }
  for (const d of S.due) label(d.x, d.y, 'due', `in ${d.turn - S.turn}`, d.y > 3 ? (phone ? -24 : -44) : phone ? 16 : 26)
  hud(s); queueMicrotask(spread)
}
const hurtText = (v) => (v.dmg ? '−' + v.dmg : '') + (v.stopped ? `<small>${icon('plate')}</small>${v.stopped}` : '')

// ------------------------------------------------------------------------------------------------------------- labels
let labels = []
function labelsClear() { for (const l of labels) l.e.remove(); labels = [] }
function label(x, y, cls, html, dy = 0, h = 0.4) { const e = el('div', cls, html, $('labels')), l = { e, x, y, dy, h }; labels.push(l); put(l); return l }
function put(l) { const [a, b] = px(l.x, l.y, l.h); l.e.style.transform = `translate(${a.toFixed(1)}px,${(b + l.dy).toFixed(1)}px) translate(-50%,-50%)` }
const cut = (x, y, html, cls, dy) => label(x, y, 'cut ' + cls, html, dy)
function spread() { // no number lies on another or on a loaded card: health first, then harm, then the rest; each takes the nearest free height
  const box = (x, y, w, h) => [x - w / 2, y - h / 2, x + w / 2, y + h / 2], hits = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]
  const taken = socks.filter((k) => k.big && !held).map((k) => { const q = phone ? 22 : 30; return box(parseFloat(k.e.style.left), parseFloat(k.e.style.top), q, q) })
  const rank = (l) => l.e.classList.contains('plate') ? 0 : l.e.classList.contains('cut') ? 1 : 2, unit = phone ? 7 : 11
  for (const l of [...labels].sort((a, b) => rank(a) - rank(b))) {
    const [x, y] = px(l.x, l.y, l.h), w = l.e.offsetWidth, h = l.e.offsetHeight * 0.8, dy = l.dy; let best = dy
    for (let i = 0; i < 13; i++) { const t = dy + (i % 2 ? 1 : -1) * (dy < 0 ? 1 : -1) * Math.ceil(i / 2) * unit, b = box(x, y + t, w, h); if (b[1] > 2 && !taken.some((o) => hits(o, b))) { best = t; break } }
    l.dy = best; put(l); taken.push(box(x, y + best, w, h))
  }
}
const low = (f) => px(f.x, f.y)[1] > H - (phone ? 142 : 232)
const high = (f) => px(f.x, f.y)[1] < (phone ? 34 : 76)
function plate(f, left, o, flag) {
  const dead = left <= 0, w = (n) => (100 * n / f.max).toFixed(1) + '%'
  label(f.x, f.y, 'plate' + (dead ? ' dead' : ''), dead ? icon(flag ? 'flag' : 'skull') : `<div class="hp"><i style="width:${w(f.hp)}"></i><i style="width:${w(left)}"></i></div>${left !== f.hp ? `<span class="was">${f.hp}</span>` : ''}${left}${f.burn ? `<span class="burn">${icon('fire')}${f.burn}</span>` : ''}`, high(f) ? (phone ? 24 : 42) : phone ? -25 : -46)
  if (o) { const side = Object.entries(o.by).sort((a, b) => b[1] - a[1])[0][0]; label(f.x, f.y, 'cut ' + side, `−${o.dmg}${o.m > 1 ? `<small>×${o.m}</small>` : ''}`, high(f) ? (phone ? 44 : 74) : low(f) ? (phone ? -46 : -80) : phone ? 21 : 36) }
}

// ------------------------------------------------------------------------------------------------------------- the ports and the helm, round the hull
const dirOf = (side, h) => { const a = (h + { bow: 0, starboard: 90, stern: 180, port: -90 }[side]) * RAD, [x0, y0] = px(ships.me.x, ships.me.y, 0.2), [x1, y1] = px(ships.me.x + Math.cos(a), ships.me.y + Math.sin(a), 0.2), d = Math.hypot(x1 - x0, y1 - y0) || 1; return [(x1 - x0) / d, (y1 - y0) / d] }
let socks = []
function sockets() {
  const root = $('sockets'); root.innerHTML = ''; socks = []
  if (!S || T.over(S)) return
  const s = shownState || S
  for (const side of SIDES) {
    const room = T.room(s, side), load = s.ports[side]; let at = 0
    const add = (cls, html, w, l, i) => { const e = el('div', `sock ${side} ${cls}`, html, root); socks.push({ e, side, at: at + w / 2, room, big: !!l }); at += w; if (l) { e.dataset.tip = l.c; e.onpointerenter = (v) => v.pointerType === 'mouse' && cardTip(l, side, v); e.onpointerleave = tipOff; e.onpointerdown = (v) => { v.preventDefault(); if (l.old && !playing) grab(v, { card: l.c, i, from: side }); else cardTip(l, side, v) } } }
    load.forEach((l, i) => add(CARDS[l.c].cost > 1 ? 'wide' : '', icon(l.c) + (l.g ? `<em>${l.g}</em>` : l.w ? `<em>+${l.w * CARDS[l.c].wait}</em>` : ''), CARDS[l.c].cost, l, i))
    for (let i = T.used(s, side); i < room; i++) add('empty', '', 1)
  }
  if (held) for (const g of ['port', 'starboard', 'bow', 'stern', 'helm']) {
    const ok = !!actionFor(held, g), e = el('div', `goal ${g}${ok ? '' : ' no'}${over === g ? ' on' : ''}`, icon(g === 'helm' ? 'helm' : held.card), root); e.dataset.goal = g; socks.push({ e, goal: g })
    e.onpointerenter = () => { if (held && !held.drag && over !== g) { over = g; draw(); sockets() } }
    e.onpointerdown = (v) => { v.stopPropagation(); if (held && !held.drag) { over = g; drop() } }
  }
  if (S.helm.skid && !held && !playing) { const e = el('div', 'swing', icon('turn'), root); socks.push({ e, swing: 1 }); e.onpointerdown = (v) => { v.preventDefault(); drag = { swing: 1 }; e.setPointerCapture?.(v.pointerId) } }
  putSockets()
}
function centre() { const [x, y] = px(ships.me.x, ships.me.y, 0.2), m = R + (phone ? 28 : 40); return held ? [Math.max(m, Math.min(W - m, x)), Math.max(m, Math.min(H - m - (phone ? 60 : 130), y))] : [x, y] }
function putSockets() {
  if (!ships.me) return
  const [cx, cy] = centre(), h = ships.me.h, f = dirOf('bow', h), gap = phone ? 24 : 34
  const base = { port: phone ? 27 : 46, starboard: phone ? 27 : 46, bow: phone ? 46 : 92, stern: phone ? 46 : 92 }
  for (const k of socks) {
    let x, y
    if (k.goal) { if (k.goal === 'helm') { x = cx; y = cy } else { const d = dirOf(k.goal, h); x = cx + d[0] * R; y = cy + d[1] * R } }
    else if (k.swing) { const q = fc?.me; if (!q) continue; const a = (q.h) * RAD;[x, y] = px(q.x + Math.cos(a) * 2, q.y + Math.sin(a) * 2, 0.2) }
    else { const d = dirOf(k.side, h), l = (k.at - k.room / 2) * gap, b = base[k.side] * (held ? 0.01 : 1), side = k.side === 'port' || k.side === 'starboard'; x = cx + d[0] * b - (side ? f[0] * l : 0) + (side ? 0 : -f[1] * l); y = cy + d[1] * b - (side ? f[1] * l : 0) + (side ? 0 : f[0] * l); if (held) k.e.style.opacity = 0 }
    k.e.style.left = x + 'px'; k.e.style.top = y + 'px'
  }
}

// ------------------------------------------------------------------------------------------------------------- the edge of the screen
function hud(s) {
  const now = S.hp, will = fc && !playing ? fc.health : now
  $('life').querySelector('.will').style.width = 100 * now / S.max + '%'; $('life').querySelector('.now').style.width = 100 * will / S.max + '%'
  $('life').querySelector('b').textContent = now; $('life').querySelector('span').textContent = will !== now ? '→ ' + will : ''
  const e = $('end').querySelector('b'), d = now - will; e.className = d ? '' : 'ok'; e.innerHTML = playing ? '' : fc && fc.over === 'won' ? 'wins' : will <= 0 ? icon('skull') : d ? '−' + d : 'unhurt'
  $('undo').disabled = !past.length || !!playing; $('undo').title = past.length ? '' : 'Nothing to take back: a draw or the end of a turn cannot be undone'
  $('piles').innerHTML = (s.helm.n ? `<div class="h">${icon('helm')}${icon('turn').repeat(s.helm.turn)}${icon('thrust').repeat(s.helm.thrust)}</div>` : '') + (s.drill ? `<div class="h">${icon('drill')}+${s.drill}</div>` : '') + `<div data-pile="draw">${icon('hold')}${S.draw.length}<span class="mut" style="opacity:.55">/ ${S.gone.length}</span></div>`
  for (const p of $('piles').children) { p.onpointerenter = (v) => pileTip(p, v); p.onpointerleave = tipOff }
}
function hand(deal) {
  const root = $('hand'); root.innerHTML = ''; root.className = S.hand.length > (phone ? 6 : 8) ? 'many' : ''
  S.hand.forEach((c, i) => {
    const d = CARDS[c], e = el('div', 'card' + (held && !held.from && held.i === i ? ' up' : '') + (deal ? ' deal' : ''), `<div class="art">${icon(c)}<div class="w" title="At the helm">${icon(d.helm)}</div>${d.cost > 1 ? '<div class="two"><i></i><i></i></div>' : ''}<div class="key">${i + 1}</div></div><h3>${d.name}</h3><p>${d.text}</p>`, root)
    e.style.setProperty('--c', cardColor(c)); if (deal) e.style.animationDelay = i * 50 + 'ms'
    e.onpointerdown = (v) => { if (playing) return; v.preventDefault(); grab(v, { card: c, i, was: held && !held.from && held.i === i }) }
  })
}
function arts() { $('arts').innerHTML = ''; for (const a of S.arts) { const e = el('div', '', icon(a), $('arts')); e.onpointerenter = (v) => tip(v, `<h4>${T.ARTIFACTS[a].name}</h4>${T.ARTIFACTS[a].text}`); e.onpointerleave = tipOff } }

function tip(v, html) { const t = $('tip'); t.innerHTML = html; t.className = 'on'; const r = t.getBoundingClientRect(); let x = v.clientX + 18, y = v.clientY - r.height - 14; if (x + r.width > W - 8) x = v.clientX - r.width - 18; if (y < 8) y = v.clientY + 22; t.style.transform = `translate(${Math.max(8, x)}px,${Math.max(8, Math.min(H - r.height - 8, y))}px)` }
const tipOff = () => { $('tip').className = '' }
const cardTip = (l, side, v) => tip(v, `<h4>${CARDS[l.c].name}</h4>${CARDS[l.c].text}${l.g ? `<div class="mut">${l.g} left</div>` : ''}${l.old ? '<div class="mut">Drag it to the hull to steer with it.</div>' : ''}`)
const pileTip = (p, v) => { const n = {}; for (const c of [...S.draw].sort()) n[c] = (n[c] || 0) + 1; const g = {}; for (const c of [...S.gone].sort()) g[c] = (g[c] || 0) + 1; const l = (o) => Object.entries(o).map(([c, k]) => `${CARDS[c].name}${k > 1 ? ' ×' + k : ''}`).join(', ') || 'none'; tip(v, p.dataset.pile ? `<h4>To draw</h4>${l(n)}<h4 style="margin-top:7px">Used</h4>${l(g)}` : p.textContent.includes('+') ? 'All her guns hit this much harder.' : 'Cards at the helm this turn.') }
const NAMES = { small: 'Small guns', ram: 'Ramming', crash: 'Crash', mine: 'Mine', fire: 'Fire' }
function foeTip(id, v) {
  const f = S.foes.find((q) => q.id === id); if (!f) return
  const k = KINDS[f.kind], o = SUM.on?.[id], who = (e) => e.card ? NAMES[e.card] || CARDS[e.card].name : KINDS[S.foes.find((q) => q.id === e.by)?.kind]?.name || ''
  const why = (e) => (e.close ? ' close' : '') + (e.rake ? ' raked' : '') + (e.tar ? ' tarred' : '')
  tip(v, `<h4>${k.name} ${f.hp}</h4>${k.says}${k.guns.length ? `<div class="mut">Hits ${k.guns[0].hit}${f.open ? '' : ', ports shut this turn'}</div>` : ''}${o ? `<table>${o.lines.map((e) => `<tr><td>${icon(e.card || 'gun')}</td><td>${who(e)}${e.m > 1 ? ` <span class="mut">×${e.m}${why(e)}</span>` : ''}</td><td>${e.dmg}</td></tr>`).join('')}</table>` : ''}`)
}
function meTip(v) { const o = SUM.me; if (!o) return; tip(v, `<h4>You ${S.hp}${fc.health !== S.hp ? ' → ' + fc.health : ''}</h4>${o.lines.length ? `<table>${o.lines.map((e) => `<tr><td>${e.from ? KINDS[S.foes.find((q) => q.id === e.from).kind].name : e.card === 'mine' ? 'Mine' : 'Ramming'}${e.answer ? ' <span class="mut">answers</span>' : ''}</td><td>${e.stopped ? `<span class="mut">${e.stopped} stopped</span> ` : ''}${e.dmg}</td></tr>`).join('')}</table>` : 'Nothing reaches her there.'}`) }

// ------------------------------------------------------------------------------------------------------------- the hand
const push = () => past.push(S)
function act(a) { const r = T.step(S, a), drew = r.events.some((e) => e.t === 'draw'); push(); if (drew) past = []; S = r.state; refresh(drew); sound('click') }
function refresh(deal) { shownState = null; draw(); sockets(); hand(deal) }
function grab(v, h) { tipOff(); held = { ...h, x0: v.clientX, y0: v.clientY, drag: false, down: true }; over = null; hoverFoe = null; $('held').innerHTML = icon(h.card); $('held').style.setProperty('--c', cardColor(h.card)); draw(); sockets(); hand() }
function letGo() { held = null; over = null; $('held').style.display = 'none'; refresh() }
function drop() { const a = over && actionFor(held, over); held = null; over = null; $('held').style.display = 'none'; if (a) act(a); else refresh() }
const nearestGoal = (x, y) => { let best = null, bd = phone ? 36 : 48; for (const k of socks) if (k.goal && !k.e.classList.contains('no')) { const r = k.e.getBoundingClientRect(), d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2); if (d < bd) { bd = d; best = k.goal } } return best }
function steer(x, y) { // the end of the course nearest to the finger
  const r = T.reach(S), [wx, wy] = world(x, y); let best = 1e9, bl = S.plan.len, bt = S.plan.turn
  for (let l = r.lo; l <= r.hi + 1e-6; l += 0.5) { const m = Math.min(270, T.most(S, l)); for (let t = -m; t <= m; t += 5) { const e = T.endOf(S, l, t), d = (e.x - wx) ** 2 + (e.y - wy) ** 2 + Math.abs(t) * 0.0006; if (d < best) { best = d; bl = l; bt = t } } }
  if (bl !== S.plan.len || bt !== S.plan.turn) { S = T.step(S, { kind: 'move', len: bl, turn: bt }).state; draw(); sockets() }
}
const foeAt = (x, y) => { let best = null, bd = phone ? 30 : 44; for (const f of S.foes) { const [a, b] = px(f.x, f.y), d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = f.id } } return best }
canvas.addEventListener('pointerdown', (v) => {
  if (playing) { playing.fast = 5; return }
  $('menu').hidden = true
  if (held) { letGo(); return }
  if (T.over(S)) return
  tipOff(); drag = { x: v.clientX, y: v.clientY, touch: v.pointerType !== 'mouse', moved: false, foe: foeAt(v.clientX, v.clientY), before: S }
  canvas.setPointerCapture?.(v.pointerId); canvas.style.cursor = 'grabbing'
})
addEventListener('pointermove', (v) => {
  if (held && held.down) {
    if (!held.drag && Math.hypot(v.clientX - held.x0, v.clientY - held.y0) > 7) { held.drag = true; $('held').style.display = 'grid' }
    if (held.drag) { $('held').style.transform = `translate(${v.clientX}px,${v.clientY - (v.pointerType === 'mouse' ? 0 : 26)}px)`; const g = nearestGoal(v.clientX, v.clientY - (v.pointerType === 'mouse' ? 0 : 26)); if (g !== over) { over = g; draw(); sockets() } }
    return
  }
  if (drag?.swing) { const q = fc.me, [wx, wy] = world(v.clientX, v.clientY), h = Math.atan2(wy - q.y, wx - q.x) / RAD, b = q.h - S.plan.swing; let w = ((h - b) % 360 + 540) % 360 - 180; const n = T.step(S, { kind: 'move', swing: w }).state; if (n.plan.swing !== S.plan.swing) { if (!drag.kept) { push(); drag.kept = 1 } S = n; draw(); putSockets() } return }
  if (drag) { if (!drag.moved && Math.hypot(v.clientX - drag.x, v.clientY - drag.y) > 6) { drag.moved = true; hoverFoe = null } if (drag.moved) steer(v.clientX, v.clientY - (drag.touch ? 30 : 0)); return }
  if (playing || v.target !== canvas || v.pointerType !== 'mouse' || held) return
  const f = foeAt(v.clientX, v.clientY); if (f !== hoverFoe) { hoverFoe = f; draw() }
  if (f) foeTip(f, v); else if (fc) { const [a, b] = px(fc.me.x, fc.me.y); Math.hypot(a - v.clientX, b - v.clientY) < 40 ? meTip(v) : tipOff() }
})
const up = (v) => {
  if (held && held.down) { held.down = false; if (held.drag) drop(); else if (held.was) letGo(); return }
  if (drag) {
    const d = drag; drag = null; canvas.style.cursor = ''
    if (d.swing) { refresh(); return }
    if (!d.moved && !d.foe) { const [a, b] = px(fc.me.x, fc.me.y); if (d.touch && Math.hypot(a - v.clientX, b - v.clientY) < 34) meTip(v); else steer(v.clientX, v.clientY) }
    else if (!d.moved && d.touch) { hoverFoe = hoverFoe === d.foe ? null : d.foe; draw(); if (hoverFoe) foeTip(hoverFoe, v) }
    if (S !== d.before) { past.push(d.before); sound('helm') }
    refresh()
  }
}
addEventListener('pointerup', up); addEventListener('pointercancel', () => { drag = null; if (held) letGo() })
addEventListener('keydown', (v) => {
  if (v.metaKey || v.ctrlKey || v.altKey) return
  const k = v.key.toLowerCase(), n = +k
  if (playing) { playing.fast = 5; return }
  if (!$('over').hidden && k === 'enter') { $('over').querySelector('button').click(); return }
  if (n >= 1 && n <= 9 && S.hand[n - 1]) { if (held && held.i === n - 1) letGo(); else { held = { card: S.hand[n - 1], i: n - 1 }; over = null; draw(); sockets(); hand() } return }
  if (held) { // the arrows point on the screen, so each means the side that lies that way
    const way = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] }[k]
    if (way) { over = SIDES.map((q) => [q, dirOf(q, ships.me.h)]).sort((a, b) => b[1][0] * way[0] + b[1][1] * way[1] - a[1][0] * way[0] - a[1][1] * way[1])[0][0]; actionFor(held, over) ? drop() : (over = null) } else if (k === ' ' || k === 'h') { over = 'helm'; drop() } else if (k === 'escape') letGo()
    v.preventDefault(); return
  }
  if (k === 'e' || k === 'enter') end(); else if (k === 'z' || k === 'u') undo()
})
function undo() { if (!past.length || playing) return; S = past.pop(); held = null; refresh(); sound('click') }
$('undo').onclick = undo; $('end').onclick = () => end()

// ------------------------------------------------------------------------------------------------------------- the end of the turn, played out
const parts = []
function spark(x, y, color, size, life = 0.4, vx = 0, vy = 0, h = 0.3) { const s = flare(color, size); s.position.set(x, h, y); fx.add(s); parts.push({ s, t: 0, life, vx, vy, size }) }
function burstAt(x, y, big) { for (let i = 0; i < (big ? 26 : 7); i++) { const a = Math.random() * 6.283, v = Math.random() * (big ? 4 : 1.8); spark(x, y, i % 3 ? 0xff8a3c : 0xffe9b0, (big ? 1 : 0.5) * (0.5 + Math.random()), 0.35 + Math.random() * (big ? 0.7 : 0.25), Math.cos(a) * v, Math.sin(a) * v) } if (big) spark(x, y, 0xfff2cc, 4.5, 0.35) }
function bolt(x1, y1, x2, y2, color, w) { const b = beam(x1, y1, x2, y2, w, color, 1, 0.32); fx.add(b); parts.push({ s: b, t: 0, life: 0.22, beam: 1 }) }
function pop(x, y, html, cls, dy = 0) { const l = label(x, y, 'cut ' + cls, `<span class="pop">${html}</span>`, dy); setTimeout(() => { l.e.remove(); labels = labels.filter((q) => q !== l) }, 1000) }
function end() {
  if (playing || T.over(S) || held && (held = null)) return
  tipOff(); hoverFoe = null; drag = null
  const was = S, r = T.step(S, { kind: 'end' }), mine = r.events.find((e) => e.id === 'me' && e.t === 'sail'), acts = Math.max(0, ...r.events.map((e) => e.act || 0))
  const d1 = 0.45 + 0.13 * Math.hypot(mine.path.length / 3 * 0.45), gap = acts ? Math.min(0.32, 1 / acts) : 0, d2 = 0.62, todo = []
  const when = (e) => e.act ? d1 + 0.18 + (e.act - 1) * gap + d2 * (e.at || 0) : d1 * (e.at || 0)
  let last = -1, same = 0
  for (const e of r.events) { const t = when(e); same = t === last ? same + 1 : 0; last = t; todo.push([t + Math.min(same, 8) * 0.045, e]) }
  playing = { t: 0, fast: quick, todo: todo.sort((a, b) => a[0] - b[0]), moves: [], next: r.state, total: d1 + (acts ? 0.18 + (acts - 1) * gap + d2 : 0) + 0.45, hp: Object.fromEntries(was.foes.map((f) => [f.id, f.hp])), me: was.hp, d1, d2 }
  document.body.classList.add('busy'); wipe(plan); labelsClear(); for (const f of was.foes) livePlate(f, f.hp); shownState = null; sockets()
  if (mine.path.length > 3 && was.ports.stern.some((l) => !CARDS[l.c].stays)) { const p = []; for (let i = 0; i < mine.path.length; i += 3) p.push(mine.path[i], mine.path[i + 1]); playing.wake = wakeMesh(p, was.ports.stern.map((l) => l.c)); playing.wake.geometry.setDrawRange(0, 0); fleet.add(playing.wake) }
  sound('sail'); hud(S)
}
function livePlate(f, hp) { const old = labels.find((l) => l.of === f.id); if (old) { old.e.remove(); labels = labels.filter((l) => l !== old) } if (hp <= 0) return; const l = label(ships[f.id].x, ships[f.id].y, 'plate', `<div class="hp"><i style="width:${100 * hp / f.max}%"></i><i style="width:${100 * hp / f.max}%"></i></div>${hp}`, phone ? -25 : -46); l.of = f.id }
function happen(e) {
  const P = playing, q = ships[e.to], me = ships.me
  if (e.t === 'sail') { P.moves.push({ id: e.id, path: e.path, of: e.of, t0: P.t, d: e.act ? P.d2 : P.d1, swing: e.swing || 0 }); return }
  if (e.t === 'hit' && q) {
    const src = e.by === 'me' ? (e.wake || e.card === 'mine' || e.card === 'crash' ? null : me) : ships[e.by], col = e.by === 'me' ? COLORS[e.side] || 0xffffff : COLORS.foe
    if (src && e.card !== 'ram') { bolt(src.x, src.y, q.x, q.y, col, 0.08 + 0.06 * (e.m || 1)); spark(src.x, src.y, col, 1.1, 0.18) }
    burstAt(q.x, q.y); q.shake = 0.25; P.hp[e.to] = e.hp; const f = S.foes.find((o) => o.id === e.to); if (f) livePlate(f, e.hp)
    pop(q.x + (Math.random() - 0.5) * 0.7, q.y, '−' + e.dmg + (e.m > 1 ? `<small>×${e.m}</small>` : ''), e.by === 'me' ? (e.wake ? 'stern' : e.side || 'other') : e.by === 'fire' ? 'fire' : 'foe', phone ? 18 : 28); sound(e.dmg > 11 ? 'big' : 'hit')
  }
  if (e.t === 'hurt') { const src = ships[e.from]; if (src) bolt(src.x, src.y, me.x, me.y, COLORS.foe, 0.2); burstAt(me.x, me.y); me.shake = 0.3; P.me = e.hp; $('life').querySelector('b').textContent = e.hp; $('life').querySelector('.now').style.width = 100 * e.hp / S.max + '%'; pop(me.x, me.y, hurtText(e), e.dmg ? 'mine' : 'held', 30); sound(e.dmg ? 'hurt' : 'clang') }
  if (e.t === 'dies' && q) { burstAt(q.x, q.y, true); q.g.visible = false; q.dead = 1; sound('die') }
  if (e.t === 'push' && q) q.slide = { x: e.x, y: e.y, h: q.h, t: 0, x0: q.x, y0: q.y }
  if (e.t === 'towed' && q) q.slide = { x: e.x, y: e.y, h: e.h, t: 0, x0: q.x, y0: q.y }
  if (e.t === 'boom') { burstAt(e.x, e.y); for (const m of mines) if (Math.hypot(m.m.x - e.x, m.m.y - e.y) < 0.02) m.g.visible = false; sound('hit') }
  if (e.t === 'mine') { const g = mineModel(false); g.position.set(e.x, 0, e.y); fleet.add(g); mines.push({ g, m: e }) }
  if (e.t === 'burn' && q) { spark(q.x, q.y, 0xff8a2c, 1.6, 0.5); pop(q.x + 0.5, q.y, icon('fire').replace('<svg', '<svg width="18"') + e.n, 'fire', -10) }
  if (e.t === 'miss') { const s = ships[e.by], k = KINDS[s?.kind]; if (s) { const h = s.h * RAD, l = k.guns[0].reach; bolt(s.x, s.y, s.x + Math.cos(h) * l, s.y + Math.sin(h) * l, COLORS.foe, 0.1) } }
  if (e.t === 'yields' && q) { pop(q.x, q.y, icon('flag').replace('<svg', '<svg width="34"'), 'held', -40); q.g.traverse((o) => { if (o.isSprite) o.visible = false }) }
  if (e.t === 'ram') { me.shake = 0.35; sound('big') }
}
function finish() {
  const P = playing; playing = null; document.body.classList.remove('busy'); S = P.next; past = []; $('labels').innerHTML = ''; labels = []
  dress(); fc = null
  if (T.over(S)) { shownState = null; draw(); sockets(); hud(S); hand(); setTimeout(result, 350) } else refresh(true)
}
function result() { const won = T.over(S) === 'won', lost = start0 - S.hp; $('over').hidden = false; $('over').innerHTML = `<div><h2>${won ? 'Won' : 'Lost'}</h2><p>${S.turn} turn${S.turn > 1 ? 's' : ''}, ${lost} health lost</p><button>Again</button><button>New waters</button></div>`; const [a, b] = $('over').querySelectorAll('button'); a.onclick = () => begin(); b.onclick = () => { set.seed = 1 + Math.floor(Math.random() * 9999); begin() } }

// ------------------------------------------------------------------------------------------------------------- the menu, a new fight
let start0 = K.HEALTH, quick = 1
function begin() { S = T.start({ seed: set.seed, fight: set.fight, deck: T.DECKS[set.deck] }); start0 = S.hp; past = []; held = drag = hoverFoe = playing = null; shownState = null; $('over').hidden = true; $('menu').hidden = true; document.body.classList.remove('busy'); wipe(fx); parts.length = 0; dress(); arts(); refresh(true); hud(S) }
let loud = true
function menu() {
  const row = (t, list, on, f) => { el('h5', '', t, $('menu')); const r = el('div', 'row', '', $('menu')); for (const [id, name] of list) { const b = el('button', on === id ? 'on' : '', name, r); b.onclick = () => f(id) } }
  $('menu').innerHTML = ''
  row('Fight', T.FIGHTS.map((f) => [f.id, f.name]), set.fight, (id) => { set.fight = id; begin() })
  row('Deck', Object.keys(T.DECKS).map((d) => [d, d[0].toUpperCase() + d.slice(1)]), set.deck, (id) => { set.deck = id; begin() })
  row('Seed ' + set.seed, [['same', 'Same again'], ['new', 'New']], '', (id) => { if (id === 'new') set.seed = 1 + Math.floor(Math.random() * 9999); begin() })
  row('Sound', [['on', 'On'], ['off', 'Off']], loud ? 'on' : 'off', (id) => { loud = id === 'on'; hum(loud); menu() })
}
$('menuB').onclick = () => { $('menu').hidden = !$('menu').hidden; menu() }

// ------------------------------------------------------------------------------------------------------------- sound, all of it made here
let ac = null, humG = null
function audio() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A() } return ac }
function hum(on) { const a = audio(); if (!a) return; if (!humG) { humG = a.createGain(); humG.gain.value = 0; humG.connect(a.destination); for (const [f, g] of [[41, 0.5], [61.7, 0.3], [82.6, 0.16], [123.4, 0.06]]) { const o = a.createOscillator(), q = a.createGain(), l = a.createOscillator(), lg = a.createGain(); o.frequency.value = f; q.gain.value = g; l.frequency.value = 0.05 + f / 2000; lg.gain.value = g * 0.4; l.connect(lg).connect(q.gain); o.connect(q).connect(humG); o.start(); l.start() } } humG.gain.linearRampToValueAtTime(on ? 0.07 : 0, a.currentTime + 1.5) }
function sound(k) {
  if (!loud) return
  const a = ac; if (!a || a.state !== 'running') return
  const t = a.currentTime, g = a.createGain(); g.connect(a.destination)
  const noise = (d, f, v) => { const n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length) ** 2; n.buffer = b; const q = a.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = f; n.connect(q).connect(g); g.gain.value = v; n.start() }
  const tone = (f, to, d, v, type = 'sine') => { const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); o.start(); o.stop(t + d) }
  if (k === 'hit') noise(0.22, 900, 0.28); else if (k === 'big') noise(0.5, 500, 0.6); else if (k === 'die') noise(1.1, 320, 0.8); else if (k === 'hurt') noise(0.4, 1500, 0.4); else if (k === 'clang') tone(620, 410, 0.35, 0.12, 'triangle'); else if (k === 'click') tone(320, 250, 0.07, 0.08, 'triangle'); else if (k === 'helm') tone(180, 140, 0.16, 0.08, 'triangle'); else if (k === 'sail') tone(60, 95, 1, 0.18)
}
addEventListener('pointerdown', () => { const a = audio(); if (a) { a.resume?.(); if (!humG) hum(loud) } }, { capture: true })

// ------------------------------------------------------------------------------------------------------------- the clock
let before = performance.now()
function frame(now) {
  const dt = Math.min(0.1, (now - before) / 1000); before = now
  if (playing) {
    const P = playing; P.t += dt * P.fast
    while (P.todo.length && P.todo[0][0] <= P.t) happen(P.todo.shift()[1])
    for (const m of P.moves) { const s = ships[m.id]; if (!s || s.slide || m.done) continue; const f = (P.t - m.t0) / m.d, [x, y, h] = pathAt(m.path, m.of, Math.min(1, f)); s.x = x; s.y = y; s.h = h + (f >= 0.8 && m.swing ? m.swing * Math.min(1, (f - 0.8) / 0.2) : 0); if (m.id === 'me' && P.wake) P.wake.geometry.setDrawRange(0, Math.floor(Math.min(1, f) * (m.path.length / 3 - 1)) * 6); if (f >= 1) m.done = 1 }
    for (const l of labels) if (l.of && ships[l.of]) { l.x = ships[l.of].x; l.y = ships[l.of].y; put(l) }
    putSockets()
    if (P.t > P.total) finish()
  }
  for (const id in ships) {
    const s = ships[id]
    if (s.slide) { const q = s.slide; q.t = Math.min(1, q.t + dt * 4 * (playing?.fast || 1)); const e = 1 - (1 - q.t) ** 2; s.x = lerp(q.x0, q.x, e); s.y = lerp(q.y0, q.y, e); s.h = turnTo(s.h, q.h, e); if (q.t >= 1) delete s.slide }
    place(s.g, s.x, s.y, s.h)
    const b = Math.sin(now / 900 + s.x * 3) * 0.03; s.g.position.y = b
    if (s.shake > 0) { s.shake -= dt; s.g.position.x += (Math.random() - 0.5) * 0.16; s.g.position.z += (Math.random() - 0.5) * 0.16 }
    for (const j of s.g.userData.jets || []) j.scale.setScalar((playing ? 1 : 0.6) * (0.75 + 0.15 * Math.sin(now / 60 + s.y)))
  }
  for (const m of linkLines) { const [a, b] = m.userData.pair.map((i) => ships[i]); m.visible = !!a && !!b && !a.dead && !b.dead; if (!m.visible) continue; m.position.set((a.x + b.x) / 2, 0.2, (a.y + b.y) / 2); const d = Math.hypot(a.x - b.x, a.y - b.y); m.scale.y = d; m.rotation.set(0, 0, 0); m.rotateY(-Math.atan2(b.y - a.y, b.x - a.x)); m.rotateZ(Math.PI / 2) }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; const f = p.t / p.life; if (f >= 1) { fx.remove(p.s); p.s.material.dispose(); parts.splice(i, 1); continue } p.s.material.opacity = 1 - f; if (!p.beam) { p.s.position.x += p.vx * dt; p.s.position.z += p.vy * dt; p.s.scale.setScalar(p.size * (1 + f * 0.6)) } }
  { const a = streams.geometry.attributes.position, u = streams.userData; for (let i = 0; i < u.length; i++) { u[i][0] += u[i][2] * dt * 3; a.setXYZ(i, Math.cos(u[i][0]) * K.A * u[i][1] * 1.02, 0.02, Math.sin(u[i][0]) * K.B * u[i][1] * 1.02) } a.needsUpdate = true }
  gl.render(scene, cam)
  requestAnimationFrame(frame)
}
addEventListener('resize', () => { layout(); if (!playing) refresh() })
{ const q = new URLSearchParams(location.search + '&' + location.hash.slice(1)); for (const k of ['fight', 'deck', 'seed']) if (q.get(k)) set[k] = k === 'seed' ? +q.get(k) : q.get(k); if (q.get('quick')) quick = +q.get('quick') }
layout(); begin(); requestAnimationFrame(frame)
window.toy = { set quick(v) { quick = v }, get state() { return S }, get forecast() { return fc }, get playing() { return !!playing }, get held() { return held }, px, act, end, begin: (o) => { Object.assign(set, o); begin() }, T }
