// What is seen: the board (2D canvas, projected through the 3D camera), the ships (WebGL), sparks and numbers (2D canvas above).
import * as THREE from 'three'
import * as T from './rules.mjs'
import { ship, wreck, rock, mine, HUE, OUTLINE } from './ships.js'

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t
export const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})` }
let back, board, fx, gl, B, X, renderer, scene, cam, dpr = 1, Wd = 0, Hd = 0, sun
export const V = { ents: new Map(), things: new Map(), state: null, plan: null, preview: null, anchors: null, snap: null, arcs: null, hover: null, tether: null, busy: false, t: 0, pops: [], sparks: [], beams: [], firing: [], shake: 0, fade: 1, unit: 80, phone: false, calm: false, banner: null }

// ---------------------------------------------------------------- setting up
export function init(root) {
  const mk = (z) => { const c = document.createElement('canvas'); c.style.cssText = `position:absolute;inset:0;width:100%;height:100%;z-index:${z};pointer-events:none`; root.append(c); return c }
  back = mk(0); board = mk(1); gl = mk(2); fx = mk(3)
  B = board.getContext('2d'); X = fx.getContext('2d')
  renderer = new THREE.WebGLRenderer({ canvas: gl, alpha: true, antialias: true })
  renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(9, 1, 10, 500)
  scene.add(new THREE.HemisphereLight('#cfe4ff', '#5a3f7a', 1.5))
  sun = new THREE.DirectionalLight('#fff3e0', 2.6); sun.position.set(-6, 12, 4); scene.add(sun)
  const rim = new THREE.DirectionalLight('#8f7bff', 1.4); rim.position.set(8, 4, -10); scene.add(rim)
}
export function fit(rect) {
  Wd = innerWidth; Hd = innerHeight; dpr = Math.min(2, devicePixelRatio || 1)
  for (const c of [back, board, fx]) { c.width = Wd * dpr; c.height = Hd * dpr }
  renderer.setPixelRatio(dpr); renderer.setSize(Wd, Hd, false)
  const mx = Math.sqrt(3) * (T.W + 0.5) / 2 - Math.sqrt(3) / 2, mz = 1.5 * (T.H - 1) / 2, el = (V.phone ? 50 : 49) * Math.PI / 180
  cam.aspect = Wd / Hd; cam.fov = 9
  const pts = []; for (const x of [-0.95, 2 * mx + 0.95]) for (const z of [-1.1, 2 * mz + 1.05]) pts.push([x, z, 0]); pts.push([mx, -1, 0.7])
  let D = 130
  const place = (ox, oy) => { cam.position.set(mx, Math.sin(el) * D, mz + Math.cos(el) * D); cam.lookAt(mx, 0, mz); cam.setViewOffset(Wd, Hd, ox, oy, Wd, Hd); cam.updateProjectionMatrix(); cam.updateMatrixWorld() }
  const box = () => { const q = pts.map((p) => P(p[0], p[1], p[2])); return [Math.min(...q.map((p) => p[0])), Math.max(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[1]))] }
  for (let i = 0; i < 12; i++) { place(0, 0); const [a, b, c, d] = box(); D *= Math.max((b - a) / (rect.r - rect.l), (d - c) / (rect.b - rect.t)) }
  place(0, 0); const [a, b, c, d] = box(); place((a + b) / 2 - (rect.l + rect.r) / 2, (c + d) / 2 - (rect.t + rect.b) / 2)
  V.unit = P(mx + 0.5, mz)[0] - P(mx - 0.5, mz)[0]
  sky()
}
const v3 = new THREE.Vector3()
export function P(x, z, y = 0) { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * Wd, (1 - v3.y) / 2 * Hd] }
export const PC = (c, y = 0) => { const [a, b] = T.px(c); return P(a, b, y) }

function sky() {
  const g = back.getContext('2d'), w = back.width, h = back.height
  const l = g.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#0d1b3e'); l.addColorStop(0.45, '#1c2358'); l.addColorStop(0.8, '#35275f'); l.addColorStop(1, '#4b2a5e'); g.fillStyle = l; g.fillRect(0, 0, w, h)
  let r = 12345; const R = () => (r = (r * 16807) % 2147483647) / 2147483647
  g.globalCompositeOperation = 'lighter'
  for (const [x, y, s, c, a] of [[0.12, 0.2, 0.5, '#1f8fa8', 0.34], [0.85, 0.1, 0.55, '#7a3fb0', 0.34], [0.62, 0.75, 0.6, '#b04a86', 0.22], [0.3, 0.9, 0.5, '#1f6fb8', 0.26], [0.5, 0.3, 0.4, '#2aa79a', 0.12]]) for (let i = 0; i < 7; i++) {
    const cx = (x + (R() - 0.5) * 0.3) * w, cy = (y + (R() - 0.5) * 0.35) * h, rr = s * w * (0.25 + R() * 0.3), q = g.createRadialGradient(cx, cy, 0, cx, cy, rr)
    q.addColorStop(0, rgba(c, a * (0.25 + R() * 0.35))); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(0, 0, w, h)
  }
  for (let i = 0; i < 420; i++) { const s = R() ** 6 * 2.4 + 0.4; g.fillStyle = ['rgba(255,255,255,', 'rgba(170,220,255,', 'rgba(255,205,230,'][i % 3] + (0.2 + R() * 0.6) + ')'; g.beginPath(); g.arc(R() * w, R() * h, s * dpr * 0.7, 0, TAU); g.fill() }
  g.globalCompositeOperation = 'source-over'
  // a far world, low on the right
  const px = w * 0.985, py = h * 0.4, pr = h * 0.13, q = g.createRadialGradient(px - pr * 0.4, py + pr * 0.3, pr * 0.1, px, py, pr); q.addColorStop(0, '#e9b9c4'); q.addColorStop(0.5, '#a86a9c'); q.addColorStop(1, '#4d3278'); g.fillStyle = q; g.beginPath(); g.arc(px, py, pr, 0, TAU); g.fill()
}

// ---------------------------------------------------------------- what stands on the board
const ang = (h) => h * Math.PI / 3
function ent(id, k, c, h) {
  let e = V.ents.get(id)
  if (!e) {
    const [x, z] = T.px(c), m = ship(k)
    e = { id, k, m, x, z, a: ang(h), tx: x, tz: z, ta: ang(h), roll: 0, hp: 0, flash: 0, sink: 0, born: V.t, bob: Math.random() * 9, c, h, heavy: k === 'dread' ? 5 : k === 'you' ? 9 : 11 }
    m.traverse((o) => { if (o.isMesh) { o.userData.e = o.material.emissive?.clone(); o.userData.i = o.material.emissiveIntensity } })
    scene.add(m); V.ents.set(id, e)
  }
  return e
}
export function aim(e, c, h) { const [x, z] = T.px(c); e.tx = x; e.tz = z; e.c = c; if (h != null) { let d = ang(h) - e.ta % TAU; while (d > Math.PI + 0.01) d -= TAU; while (d < -Math.PI) d += TAU; e.ta += d; e.h = h } }
export function drop(id) { const e = V.ents.get(id); if (e) { scene.remove(e.m); V.ents.delete(id) } }
export const spawn = (id, k, c, h) => ent(id, k, c, h)
export function thing(key, make, c) { let t = V.things.get(key); if (!t) { t = { m: make(), c, spin: Math.random() }; const [x, z] = T.px(c); t.m.position.set(x, 0, z); t.m.rotation.y = c * 1.7; t.m.scale.setScalar(0.01); scene.add(t.m); V.things.set(key, t) } return t }
export function sync(s, soft) {
  const live = new Set(['you'])
  const y = ent('you', 'you', s.you.c, s.you.h); aim(y, s.you.c, s.you.h); y.hp = s.you.hp; y.gone = false
  for (const f of s.foes) { live.add(f.i); const e = ent(f.i, f.k, f.c, f.h); aim(e, f.c, f.h); e.hp = f.hp; e.gone = false }
  for (const [id, e] of V.ents) if (!live.has(id)) { if (soft) e.gone = true; else drop(id) }
  const keep = new Set()
  s.rocks.forEach((c) => { keep.add('r' + c); thing('r' + c, () => rock(c), c) })
  s.wrecks.forEach((c) => { keep.add('w' + c); thing('w' + c, () => wreck(c), c) })
  s.mines.forEach((c) => { keep.add('m' + c); thing('m' + c, mine, c) })
  for (const [k, t] of V.things) if (!keep.has(k)) { scene.remove(t.m); V.things.delete(k) }
}
export function clear() { for (const id of [...V.ents.keys()]) drop(id); for (const [k, t] of V.things) { scene.remove(t.m); V.things.delete(k) } V.pops = []; V.sparks = []; V.beams = [] }

// What would happen if the turn ended in state s, told ship by ship. It is the fight's own events, read.
export function read(s) {
  const f = T.forecast(s), foes = new Map(s.foes.map((x) => [x.i, { f: x, path: [{ c: x.c, h: x.h }], end: { c: x.c, h: x.h }, shots: [], hits: [], loss: 0, dies: false }]))
  const you = { path: [{ c: s.you.c, h: s.you.h }], end: { c: s.you.c, h: s.you.h }, hits: [], loss: 0 }, of = (w) => w === 'you' ? you : foes.get(w), born = []
  for (const e of f.events) {
    const o = of(e.who)
    if (e.e === 'go' && o) { o.end = { c: e.c, h: o.end.h }; o.path.push({ c: e.c, h: o.end.h, pushed: e.pushed }) } else if (e.e === 'turn' && o) { o.end = { c: o.end.c, h: e.h }; o.path.push({ ...o.end }) } else if (e.e === 'bump' && o) o.bump = e
    else if (e.e === 'fire' && o) { o.shots.push(e) } else if (e.e === 'hurt' && o) { o.hits.push({ ...e, from: typeof e.by === 'number' ? of(e.by)?.end.c : e.by === 'you' ? you.end.c : null, at: o.end.c }); o.loss += e.n } else if (e.e === 'die' && o) { o.dies = true; o.silent = !o.shots.length && !!T.FOES[o.f.k].guns.length } else if (e.e === 'mend' && o) o.mend = (o.mend || 0) + e.n
    else if (e.e === 'arrive') born.push(e)
  }
  return { you, foes, born, health: f.health, over: f.over }
}
// The numbers of what it fires: how hard each of its guns hits.
export const loads = (f) => { const G = T.gunsOf(f).filter((g) => g.t !== 'mend' && g.t !== 'launch').map((g) => g.d + (f.z || 0)); return G.length ? G : T.FOES[f.k].ram ? [T.FOES[f.k].ram] : [] }

// ---------------------------------------------------------------- drawing
const HEX = [0, 1, 2, 3, 4, 5].map((i) => [Math.cos((i * 60 - 30) * Math.PI / 180), Math.sin((i * 60 - 30) * Math.PI / 180)])   // corner i and i+1 make the edge toward direction i
function hexPath(g, c, k) { const [x, z] = T.px(c); g.beginPath(); HEX.forEach(([a, b], i) => { const p = P(x + a * k, z + b * k); i ? g.lineTo(...p) : g.moveTo(...p) }); g.closePath() }
function outline(g, cells, k) { const S = new Set(cells); g.beginPath(); for (const c of S) { const [x, z] = T.px(c); for (let d = 0; d < 6; d++) if (!S.has(T.NB[c * 6 + d])) { const [a, b] = HEX[d], [p, q] = HEX[(d + 1) % 6]; g.moveTo(...P(x + a * k, z + b * k)); g.lineTo(...P(x + p * k, z + q * k)) } } }
function shapeAt(g, k, x, z, a, s = 1) { const o = OUTLINE[k], c = Math.cos(a), n = Math.sin(a); g.beginPath(); o.forEach(([u, v], i) => { const p = P(x + (u * c - v * n) * s, z + (u * n + v * c) * s); i ? g.lineTo(...p) : g.moveTo(...p) }); g.closePath() }
function arcAt(g, x, z, r, a0, a1, y = 0) { g.beginPath(); const n = 14; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), p = P(x + Math.cos(a) * r, z + Math.sin(a) * r, y); i ? g.lineTo(...p) : g.moveTo(...p) } }
const font = (px) => `${px}px "League Gothic", "Arial Narrow", sans-serif`
function pill(g, x, y, s, color, ink = '#fff', size = 24, line) { g.font = font(size); const w = g.measureText(s).width + size * 0.55, h = size * 1.12; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h * 0.32); g.fillStyle = color; g.fill(); if (line) { g.lineWidth = 2; g.strokeStyle = line; g.stroke() } g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + size * 0.05); return w }
export const pillAt = pill
function skull(g, x, y, r, col) { g.strokeStyle = 'rgba(10,8,30,.85)'; g.lineCap = 'round'; for (const [w, c] of [[r * 0.72, 'rgba(10,8,30,.8)'], [r * 0.36, col]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x - r, y - r * 0.8); g.lineTo(x + r, y + r * 0.8); g.moveTo(x + r, y - r * 0.8); g.lineTo(x - r, y + r * 0.8); g.stroke() } }

function drawBoard() {
  const g = B, u = V.unit, s = V.state
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, Wd, Hd); g.lineJoin = 'round'; g.lineCap = 'round'
  if (!s) return
  for (let c = 0; c < T.N; c++) { hexPath(g, c, 0.97); g.fillStyle = 'rgba(150,190,255,.055)'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(170,205,255,.2)'; g.stroke() }
  g.save(); outline(g, [...Array(T.N).keys()], 1.04); g.strokeStyle = 'rgba(150,200,255,.5)'; g.lineWidth = Math.max(1.5, u * 0.03); g.stroke(); g.restore()
  const pl = V.plan, focus = V.hover?.foe
  // the hexes your guns reach
  if (V.arcs) { const { c, h, r } = V.arcs; for (let b = 0; b < T.N; b++) if (T.dist(c, b) <= r && (T.arcOf(c, h, b) & 1)) { hexPath(g, b, 0.9); g.fillStyle = 'rgba(60,230,205,.13)'; g.fill(); g.setLineDash([u * 0.06, u * 0.08]); g.strokeStyle = 'rgba(90,255,230,.55)'; g.lineWidth = Math.max(1, u * 0.018); g.stroke(); g.setLineDash([]) } }
  // their fire
  if (pl && V.fade > 0.01) {
    let i = 0
    for (const [id, o] of pl.foes) {
      const col = HUE[o.f.k], dim = focus && focus !== id ? 0.22 : 1, a = V.fade * dim
      const ram = T.FOES[o.f.k].ram && { t: 'ram', cells: o.path.slice(1).filter((p, j) => p.c !== o.path[j].c).map((p) => p.c) }
      for (const shot of ram ? [ram] : o.shots) {
        const { t: kind, cells } = shot
        if (!cells.length || kind === 'launch') continue
        const from = ram ? o.path[0].c : o.end.c, [fx0, fz0] = T.px(from), last = cells[cells.length - 1]
        if (kind === 'track') {                                                      // the line that follows you
          const p = PC(from), q = PC(last); g.lineWidth = u * 0.2; g.strokeStyle = rgba(col, 0.2 * a); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); g.lineWidth = u * 0.055; g.strokeStyle = rgba(col, 0.95 * a); g.setLineDash([u * 0.22, u * 0.12]); g.lineDashOffset = -V.t * u * 1.1; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); g.setLineDash([])
          const [x, z] = T.px(last); g.lineWidth = u * 0.045; for (const r of [0.78, 0.94]) { arcAt(g, x, z, r, V.t * (r > 0.8 ? 1 : -1), V.t * (r > 0.8 ? 1 : -1) + 4.4); g.strokeStyle = rgba(col, 0.9 * a); g.stroke() }
          continue
        }
        for (const c of cells) {
          hexPath(g, c, 0.95 - (i % 4) * 0.05); g.fillStyle = rgba(col, (0.2 + (focus === id ? 0.14 : 0)) * a); g.fill()
          const [x, z] = T.px(c), d = Math.hypot(x - fx0, z - fz0) || 1, w = (V.t * 0.75 - d * 0.16) % 1, k = Math.max(0, 1 - Math.abs(((w + 1) % 1) - 0.5) * 3), ux = (x - fx0) / d, uz = (z - fz0) / d
          if (kind === 'mend') { const p = P(x, z); g.strokeStyle = rgba(col, (0.4 + 0.5 * k) * a); g.lineWidth = u * 0.07; g.beginPath(); g.moveTo(p[0] - u * 0.16, p[1]); g.lineTo(p[0] + u * 0.16, p[1]); g.moveTo(p[0], p[1] - u * 0.13); g.lineTo(p[0], p[1] + u * 0.13); g.stroke(); continue }
          g.strokeStyle = rgba(col, (0.28 + 0.72 * k) * a); g.lineWidth = u * (0.035 + 0.03 * k)
          for (const off of [-0.16, 0.12]) { const tx = x + ux * (off + 0.14), tz = z + uz * (off + 0.14); g.beginPath(); g.moveTo(...P(tx - ux * 0.2 - uz * 0.24, tz - uz * 0.2 + ux * 0.24)); g.lineTo(...P(tx, tz)); g.lineTo(...P(tx - ux * 0.2 + uz * 0.24, tz - uz * 0.2 - ux * 0.24)); g.stroke() }
        }
        outline(g, cells, 0.95 - (i % 4) * 0.05); g.strokeStyle = rgba(col, 0.9 * a); g.lineWidth = Math.max(1.5, u * (focus === id ? 0.055 : 0.032)); g.stroke()
      }
      i++
    }
    // courses and ends
    const course = (o, k, col, a, solid) => {
      const pts = o.path.map((p) => T.px(p.c)), far = o.path[0].c !== o.end.c, turned = o.path[0].h !== o.end.h
      if (far) { g.beginPath(); pts.forEach((p, j) => j ? g.lineTo(...P(...p)) : g.moveTo(...P(...p))); g.strokeStyle = 'rgba(8,8,34,.5)'; g.lineWidth = u * 0.13; g.stroke(); g.strokeStyle = rgba(col, 0.95 * a); g.lineWidth = u * 0.06; g.setLineDash([u * 0.05, u * 0.13]); g.lineDashOffset = -V.t * u * 0.5; g.stroke(); g.setLineDash([]) }
      if (far || turned) { const [x, z] = T.px(o.end.c); shapeAt(g, k, x, z, ang(o.end.h), SIZE[k] * 0.94); g.fillStyle = rgba(col, (solid ? 0.5 : 0.34) * a); g.fill(); g.strokeStyle = rgba(col, a); g.lineWidth = Math.max(1.5, u * 0.035); if (o.dies) g.setLineDash([4, 4]); g.stroke(); g.setLineDash([])
        const c = Math.cos(ang(o.end.h)), n = Math.sin(ang(o.end.h)), b = 0.62; g.beginPath(); g.moveTo(...P(x + c * b - c * 0.22 - n * 0.2, z + n * b - n * 0.22 + c * 0.2)); g.lineTo(...P(x + c * b, z + n * b)); g.lineTo(...P(x + c * b - c * 0.22 + n * 0.2, z + n * b - n * 0.22 - c * 0.2)); g.strokeStyle = 'rgba(255,255,255,' + 0.9 * a + ')'; g.lineWidth = u * 0.05; g.stroke() }
    }
    for (const [id, o] of pl.foes) course(o, o.f.k, HUE[o.f.k], V.fade * (focus && focus !== id ? 0.3 : 1), focus === id)
    if (!s.over) course(pl.you, 'you', HUE.you, V.fade, true)
    for (const b of pl.born) { const [x, z] = T.px(b.c); shapeAt(g, 'torp', x, z, ang(b.h)); g.fillStyle = rgba(HUE.torp, 0.5 * V.fade); g.fill(); g.strokeStyle = rgba(HUE.torp, V.fade); g.lineWidth = 2; g.stroke() }
  }
  for (const f of V.firing) { const k = Math.max(0, 1 - f.t / f.life); for (const c of f.cells) { hexPath(g, c, 0.96); g.fillStyle = rgba(f.col, 0.75 * k); g.fill() } }
  // who is still coming, and where
  for (const l of s.later) { const [x, z] = T.px(l.c), col = HUE[l.k], k = 0.5 + 0.5 * Math.sin(V.t * 3); hexPath(g, l.c, 0.8); g.setLineDash([u * 0.1, u * 0.1]); g.strokeStyle = rgba(col, 0.4 + 0.4 * k); g.lineWidth = u * 0.04; g.stroke(); g.setLineDash([]); shapeAt(g, l.k, x, z, l.c % T.W < T.W / 2 ? 0 : Math.PI, 0.7); g.fillStyle = rgba(col, 0.25); g.fill(); g.strokeStyle = rgba(col, 0.7); g.lineWidth = 1.5; g.stroke() }
  // where things stood before the act in hand, and how they went
  if (V.from) for (const f of V.from) { const [x, z] = T.px(f.c); shapeAt(g, f.k, x, z, ang(f.h), SIZE[f.k] * 0.94); g.setLineDash([5, 6]); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.07)'; g.fill(); g.setLineDash([]); if (f.way.length > 1) { g.beginPath(); f.way.forEach((c, i) => i ? g.lineTo(...PC(c)) : g.moveTo(...PC(c))); g.strokeStyle = 'rgba(8,8,34,.5)'; g.lineWidth = u * 0.12; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = u * 0.05; g.stroke() } }
  // places the thing in hand can go: all of them as one outline, a few as marks, the one under the hand strongly
  if (V.zone) { for (const c of V.zone) { hexPath(g, c, 0.97); g.fillStyle = 'rgba(255,255,255,.05)'; g.fill() } outline(g, V.zone, 0.99); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1.5, u * 0.03); g.stroke() }
  if (V.snap && V.zone && V.snap.ram == null) { hexPath(g, V.snap.c ?? V.snap.t.c, 0.95); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = u * 0.06; g.stroke() }
  // shadows, and the three kinds of side, on the hull you look at
  for (const e of V.ents.values()) { g.save(); shapeAt(g, e.k, e.x + 0.07, e.z + 0.12, e.a, SIZE[e.k]); g.fillStyle = `rgba(6,6,30,${0.45 * (1 - e.sink)})`; g.fill(); g.restore() }
  const sides = (e, on) => { const r = e.k === 'dread' ? 1.12 : 0.88; for (const [m, w, col, lw] of [[0, 0.5, '#eaf2ff', 0.12], [Math.PI, 0.5, '#ff6a4a', 0.12], [Math.PI / 2, 0.95, '#a9b6ff', 0.035], [-Math.PI / 2, 0.95, '#a9b6ff', 0.035]]) { arcAt(g, e.x, e.z, r, e.a + m - w, e.a + m + w); g.strokeStyle = rgba(col, on); g.lineWidth = u * lw; g.stroke() } }
  for (const e of V.ents.values()) if (V.hover?.id === e.id || V.sides?.has(e.id)) sides(e, 0.9)
  // your shields, on the sides they guard
  const y = V.ents.get('you'), sh = V.shown?.you.sh ?? s.you.sh
  if (y && !y.lost) sh.forEach((n, i) => { if (n > 0) { const m = y.a + i * Math.PI / 2, w = i & 1 ? 0.86 : 0.5, r = 0.98; for (const [lw, al] of [[0.3, 0.2], [0.12, 0.95]]) { arcAt(g, y.x, y.z, r, m - w, m + w, 0.1); g.strokeStyle = `rgba(110,225,255,${al * (0.85 + 0.15 * Math.sin(V.t * 5 + i))})`; g.lineWidth = u * lw; g.stroke() } } })
}

function drawMarks(g, u) {
  if (V.anchors) for (const a of V.anchors) {
    const on = a === V.snap, p = P(a.at[0], a.at[1]), n = a.cost ?? 0
    if (a.h != null) {
      const c = Math.cos(ang(a.h)), z = Math.sin(ang(a.h)), k = on ? 0.42 : 0.2, [x, y] = a.at, col = a.ram != null ? '#ffb25e' : ['#ffffff', '#ffe27a', '#ffb0d0', '#c9a2ff'][Math.min(3, n)]
      g.beginPath(); g.moveTo(...P(x + c * k, y + z * k)); g.lineTo(...P(x - c * k * 0.8 - z * k * 0.8, y - z * k * 0.8 + c * k * 0.8)); g.lineTo(...P(x - c * k * 0.3, y - z * k * 0.3)); g.lineTo(...P(x - c * k * 0.8 + z * k * 0.8, y - z * k * 0.8 - c * k * 0.8)); g.closePath()
      g.fillStyle = rgba(col, on ? 1 : 0.85); g.fill(); g.strokeStyle = 'rgba(8,10,40,.8)'; g.lineWidth = on ? 3 : 1.5; g.stroke()
    } else if (a.side != null) { const y = V.ents.get('you'), m = y.ta + [0, 1, 2, 3][a.side] * Math.PI / 2; arcAt(g, y.tx, y.tz, 1.05, m - 0.62, m + 0.62); g.strokeStyle = on ? '#bff6ff' : 'rgba(120,220,255,.4)'; g.lineWidth = u * (on ? 0.14 : 0.07); g.stroke() } else { g.beginPath(); g.arc(p[0], p[1], u * (on ? 0.2 : 0.09), 0, TAU); g.fillStyle = on ? '#fff' : 'rgba(255,255,255,.6)'; g.fill() }
  }
}
function bar(e, hp, max, x, y, loss, col, big) {
  const g = X, u = V.unit, w = clamp(u * 0.86, 36, 84) * (e.k === 'dread' ? 1.5 : 1), h = clamp(u * 0.15, 8, 13), k = clamp(hp / max, 0, 1), left = clamp((hp - loss) / max, 0, 1)
  g.fillStyle = 'rgba(8,8,34,.82)'; g.beginPath(); g.roundRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, 4); g.fill()
  g.fillStyle = rgba(col, 0.35 + 0.3 * Math.abs(Math.sin(V.t * 4))); g.fillRect(x - w / 2, y - h / 2, w * k, h)
  g.fillStyle = col; g.fillRect(x - w / 2, y - h / 2, w * left, h)
  const f = clamp(u * 0.27, 15, 24); g.font = font(f); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = f * 0.24; g.strokeStyle = 'rgba(8,8,34,.95)'; g.strokeText(hp, x, y + 1); g.fillStyle = '#fff'; g.fillText(hp, x, y + 1)
}
function drawFx(dt) {
  const g = X, u = V.unit, s = V.shown ?? V.state
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, Wd, Hd); g.lineCap = 'round'; g.lineJoin = 'round'
  if (!V.state) return
  g.globalCompositeOperation = 'lighter'
  for (const e of V.ents.values()) if (e.k !== 'torp' || true) {                      // engines burn at the stern
    const go = Math.hypot(e.tx - e.x, e.tz - e.z), r = e.k === 'dread' ? 1.15 : e.k === 'torp' ? 0.45 : 0.72, [x, y] = P(e.x - Math.cos(e.a) * r, e.z - Math.sin(e.a) * r, 0.1), R = u * (0.16 + Math.min(0.5, go * 0.5) + 0.03 * Math.sin(V.t * 23 + e.bob)) * (e.k === 'dread' ? 1.7 : 1), q = g.createRadialGradient(x, y, 0, x, y, R)
    q.addColorStop(0, `rgba(255,190,140,${0.9 * (1 - e.sink)})`); q.addColorStop(0.4, `rgba(255,110,90,${0.4 * (1 - e.sink)})`); q.addColorStop(1, 'rgba(255,80,120,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R)
  }
  for (const b of V.beams) { b.t += dt; const k = 1 - b.t / b.life; if (k <= 0) continue; const p = P(...b.a, 0.14), q = P(...b.b, 0.14); for (const [w, a, c] of [[0.42, 0.25, b.col], [0.16, 0.8, b.col], [0.06, 1, '#ffffff']]) { g.strokeStyle = rgba(c, a * k); g.lineWidth = u * w * (b.w || 1) * (0.5 + k * 0.5); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke() } }
  V.beams = V.beams.filter((b) => b.t < b.life); for (const f of V.firing) f.t += dt; V.firing = V.firing.filter((f) => f.t < f.life)
  for (const p of V.sparks) { p.t += dt; const k = 1 - p.t / p.life; if (k <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; if (p.ring) { g.strokeStyle = rgba(p.col, k * 0.8); g.lineWidth = u * 0.12 * k; g.beginPath(); g.ellipse(p.x, p.y, p.ring * (1 - k * k) * u, p.ring * (1 - k * k) * u * 0.72, 0, 0, TAU); g.stroke() } else { const r = p.r * u * (p.puff ? 1.4 - k * 0.6 : k), q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); q.addColorStop(0, rgba(p.col, k)); q.addColorStop(1, rgba(p.col, 0)); g.fillStyle = q; g.fillRect(p.x - r, p.y - r, 2 * r, 2 * r) } }
  V.sparks = V.sparks.filter((p) => p.t < p.life)
  g.globalCompositeOperation = 'source-over'
  // the string from the card to the place
  if (V.tether) { const [[x, y], [a, b]] = V.tether; g.lineWidth = 9; g.strokeStyle = 'rgba(8,8,34,.5)'; const pth = () => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (a - x) * 0.15, b + (y - b) * 0.25, a, b) }; pth(); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.setLineDash([2, 11]); g.lineDashOffset = -V.t * 40; pth(); g.stroke(); g.setLineDash([]) }
  drawMarks(g, u)
  const pl = V.plan, quiet = V.busy
  // health under every hull
  for (const e of V.ents.values()) {
    if (e.k === 'torp' || e.lost) continue
    const [x, y] = P(e.x, e.z + (e.k === 'dread' ? 0.86 : 0.66), 0), o = e.id === 'you' ? pl?.you : pl?.foes.get(e.id), max = e.id === 'you' ? V.state.you.max : T.FOES[e.k].hp
    bar(e, Math.max(0, e.hp), max, x, y, !quiet && o ? Math.min(o.loss, e.hp) : 0, e.id === 'you' ? HUE.you : HUE[e.k])
  }
  if (!quiet && pl) {
    // how hard each gun hits, at the end of its course
    for (const [id, o] of pl.foes) {
      const e = V.ents.get(id); if (!e || e.gone) continue
      const dim = V.hover?.foe && V.hover.foe !== id ? 0.25 : 1, moved = o.end.c !== o.f.c, [x, y] = P(T.px(o.end.c)[0], T.px(o.end.c)[1] - (moved ? 0 : 0.1), moved ? 0 : 0.75), hot = o.f.z || 0
      g.globalAlpha = dim * V.fade
      if (o.silent) skull(g, x, y, u * 0.2, '#fff')
      else if (!o.f.spent && !(o.dies && !o.shots.length && !T.FOES[o.f.k].ram)) {
        const size = clamp(u * (0.36 + Math.min(0.2, hot * 0.012)), 18, 46), all = loads(o.f); g.font = font(size); g.textAlign = 'center'; g.textBaseline = 'middle'
        all.forEach((n, i) => { const w = x + (i - (all.length - 1) / 2) * size * 1.1; g.lineWidth = size * 0.26; g.strokeStyle = 'rgba(10,8,36,.92)'; g.strokeText(n, w, y); g.fillStyle = hot ? '#ffe9a8' : '#fff'; g.fillText(n, w, y) })
        if (hot && all.length) flame(g, x + size * ((all.length - 1) * 0.55 + (String(all.at(-1)).length > 1 ? 0.55 : 0.4)), y - size * 0.1, size * 0.36, Math.min(3, hot / 3))
      }
      if (o.f.hold) { const [a, b] = P(e.x, e.z, 0.8); g.font = font(u * 0.4); g.strokeStyle = '#fff'; g.lineWidth = u * 0.05; g.beginPath(); g.arc(a, b - u * 0.16, u * 0.06, 0, TAU); g.moveTo(a, b - u * 0.1); g.lineTo(a, b + u * 0.16); g.moveTo(a - u * 0.14, b + u * 0.02); g.quadraticCurveTo(a - u * 0.12, b + u * 0.17, a, b + u * 0.17); g.quadraticCurveTo(a + u * 0.12, b + u * 0.17, a + u * 0.14, b + u * 0.02); g.stroke() }
      g.globalAlpha = 1
      if (o.loss > 0) { const [a, b] = P(T.px(o.end.c)[0], T.px(o.end.c)[1], 0.95), col = o.hits.at(-1)?.cross ? HUE[pl.foes.get(o.hits.at(-1).by)?.f.k] ?? '#fff' : '#fff'; if (o.dies && !o.silent) skull(g, a, b, u * 0.17, '#fff'); pill(g, a + (o.dies ? u * 0.5 : 0), b, '-' + o.loss, '#1a1038', '#fff', clamp(u * 0.3, 16, 28), col) }
      if (o.mend) { const [a, b] = PC(o.end.c, 0.95); pill(g, a, b, '+' + o.mend, '#0e5a4a', '#cffff0', clamp(u * 0.3, 16, 28)) }
    }
    // what lands on you, and on which side
    const laid = [], by = {}, end = pl.you.end; for (const h of pl.you.hits) { const k = (h.from ?? -1) + '.' + h.how; (by[k] ??= { ...h, n: 0, stopped: 0 }); by[k].n += h.n; by[k].stopped += h.stopped }
    for (const h of Object.values(by)) {
      const [x, z] = T.px(h.at), a = h.from != null && h.from !== h.at ? Math.atan2(T.px(h.from)[1] - z, T.px(h.from)[0] - x) : ang(end.h), [p, q0] = P(x + Math.cos(a) * 1.02, z + Math.sin(a) * 1.02, 0.25), S = clamp(u * 0.36, 20, 34); let q = q0; while (laid.some(([m, n]) => Math.abs(m - p) < S * 1.6 && Math.abs(n - q) < S * 1.12)) q += S * 0.3
      laid.push([p, q])
      const [tx, ty] = P(x + Math.cos(a) * 0.5, z + Math.sin(a) * 0.5, 0.15); g.strokeStyle = h.n ? '#ff3f5e' : '#6fe3ff'; g.lineWidth = u * 0.1; g.beginPath(); g.moveTo(p, q); g.lineTo(tx, ty); g.stroke()
      if (h.stopped) pill(g, p, q - (h.n ? S * 1.05 : 0), String(h.stopped), '#11618a', '#d9f7ff', S * 0.8, '#6fe3ff')
      if (h.n) pill(g, p, q, '-' + h.n, h.side === 2 ? '#ff2a4d' : '#d32650', '#fff', S * (h.side === 2 ? 1.2 : 1), '#fff')
    }
    if (pl.you.mend) { const [a, b] = PC(end.c, 1.2); pill(g, a, b, '+' + pl.you.mend, '#0e5a4a', '#cffff0', clamp(u * 0.34, 18, 30)) }
    if (pl.health <= 0) { const [a, b] = PC(end.c, 0.3); skull(g, a, b, u * 0.4, '#ff4a66') }
  }
  // what the act in hand does at once
  if (V.now) for (const [id, n] of V.now) { const e = V.ents.get(id); if (!e) continue; const [x, y] = P(e.x, e.z, 1.05); if (n.dies) skull(g, x - u * 0.42, y, u * 0.2, '#fff'); pill(g, x, y, '-' + n.n, '#0b8f80', '#fff', clamp(u * 0.42, 22, 40), '#fff'); if (n.side != null && n.side !== 1 && n.side !== 3) pill(g, x + u * 0.55, y - u * 0.18, n.side ? '×2' : '×½', n.side ? '#ff5a3c' : '#59617f', '#fff', clamp(u * 0.26, 15, 24)) }
  if (V.marks) for (const m of V.marks) { const e = V.ents.get(m.id); if (!e || V.now?.has(m.id)) continue; const [x, y] = P(e.x, e.z, 0.85); pill(g, x + u * 0.36, y, ['×½', '×1', '×2'][m.k], ['#59617f', '#2a7f93', '#ff5a3c'][m.k], '#fff', clamp(u * 0.27, 15, 26)) }
  for (const l of V.state.later) if (!quiet) { const [x, y] = PC(l.c, 0.25), n = l.t - V.state.turn; pill(g, x, y, n <= 1 ? 'next' : 'in ' + n, rgba(HUE[l.k], 0.95), '#1a1038', clamp(u * 0.26, 14, 22)) }
  if (V.flag) { const e = [...V.ents.values()].find((q) => q.id !== 'you' && !q.gone && q.k !== 'torp'); if (e) { const [x, y] = P(e.x, e.z, 0.4), k = u * 0.9; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - k); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - k); for (let i = 0; i <= 8; i++) g.lineTo(x + i * k * 0.09, y - k + Math.sin(V.t * 6 - i * 0.7) * k * 0.05); for (let i = 8; i >= 0; i--) g.lineTo(x + i * k * 0.09, y - k * 0.52 + Math.sin(V.t * 6 - i * 0.7) * k * 0.05); g.fill() } }
  for (const p of V.pops) { p.t += dt; const k = p.t / p.life; if (k >= 1) continue; const [x, y] = P(p.x, p.z, 0.8 + k * 0.9), S = clamp(u * 0.5, 24, 48) * (p.big || 1) * (k < 0.12 ? 0.6 + k * 5 : 1.2 - Math.min(0.2, k)); g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; g.font = font(S); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = S * 0.24; g.strokeStyle = 'rgba(10,8,36,.95)'; g.strokeText(p.s, x + p.dx, y); g.fillStyle = p.col; g.fillText(p.s, x + p.dx, y); g.globalAlpha = 1 }
  V.pops = V.pops.filter((p) => p.t < p.life)
}
function flame(g, x, y, r, n) { for (let i = 0; i < n; i++) { const cx = x + i * r * 0.85, w = 1 + 0.12 * Math.sin(V.t * 14 + i); g.fillStyle = '#ff6a3c'; g.beginPath(); g.moveTo(cx, y - r * w); g.quadraticCurveTo(cx + r * 0.75, y - r * 0.1, cx + r * 0.42, y + r * 0.6); g.quadraticCurveTo(cx, y + r * 0.95, cx - r * 0.42, y + r * 0.6); g.quadraticCurveTo(cx - r * 0.7, y, cx, y - r * w); g.fill(); g.fillStyle = '#ffd76a'; g.beginPath(); g.arc(cx, y + r * 0.35, r * 0.25, 0, TAU); g.fill() } }

export function boom(x, z, col, big = 1) { const [a, b] = P(x, z, 0.2), u = V.unit; for (let i = 0; i < 16 * big; i++) { const t = Math.random() * TAU, v = (0.4 + Math.random() * 1.8) * u * big; V.sparks.push({ x: a, y: b, vx: Math.cos(t) * v, vy: Math.sin(t) * v * 0.7, t: 0, life: 0.35 + Math.random() * 0.5, r: 0.12 + Math.random() * 0.2, col: i % 3 ? col : '#ffffff' }) } V.sparks.push({ x: a, y: b, vx: 0, vy: 0, t: 0, life: 0.5, ring: 1.1 * big, col }); V.sparks.push({ x: a, y: b, vx: 0, vy: 0, t: 0, life: 0.45, r: 0.9 * big, puff: 1, col }) }
export const pop = (e, s, col, big) => V.pops.push({ x: e.x, z: e.z, s, col, big, t: 0, life: 1.0, dx: (Math.random() - 0.5) * 24 })
export const beam = (a, b, col, w) => V.beams.push({ a, b, col, w, t: 0, life: 0.32 })

export function frame(dt) {
  V.t += dt
  for (const e of V.ents.values()) {
    const k = 1 - Math.exp(-dt * (V.quick ? e.heavy * 2.2 : e.heavy)), da = e.ta - e.a
    e.x += (e.tx - e.x) * k; e.z += (e.tz - e.z) * k; e.a += da * k
    e.roll += (clamp(da * 0.55, -0.4, 0.4) - e.roll) * Math.min(1, dt * 9)
    e.flash = Math.max(0, e.flash - dt * 3.5); e.sink += ((e.gone ? 0.6 : 0) - e.sink) * Math.min(1, dt * 10)
    const born = clamp((V.t - e.born) / 0.5, 0, 1), s = SIZE[e.k] * (0.4 + 0.6 * born)
    e.m.position.set(e.x, 0.06 + 0.02 * Math.sin(V.t * 1.3 + e.bob), e.z); e.m.rotation.set(0, -e.a, 0); e.m.rotateX(e.roll); e.m.scale.setScalar(s * (1 - e.sink * 0.35)); e.m.visible = !e.lost
    const eye = e.k === 'tracker' && e.m.getObjectByName('eye'), y = V.ents.get('you'); if (eye && y) eye.rotation.y = e.a - Math.atan2(y.z - e.z, y.x - e.x)
    if (e.flash > 0 || e.lit) { e.lit = e.flash > 0; e.m.traverse((o) => { if (o.isMesh) { o.material.emissive.copy(o.userData.e).lerp(WHITE, e.flash * 0.8); o.material.emissiveIntensity = o.userData.i } }) }
  }
  for (const t of V.things.values()) { const s = t.m.scale.x; t.m.scale.setScalar(s + (1 - s) * Math.min(1, dt * 8)) }
  V.shake = Math.max(0, V.shake - dt * 2.6)
  const q = V.shake ** 2 * 14, sx = (Math.random() - 0.5) * q, sy = (Math.random() - 0.5) * q
  for (const c of [board, gl, fx]) c.style.transform = q > 0.05 ? `translate(${sx}px,${sy}px)` : ''
  V.fade = clamp(V.fade + (V.busy ? -dt * 6 : dt * 3), 0, 1)
  drawBoard(); renderer.render(scene, cam); drawFx(dt)
}
export const SIZE = { you: 1.22, dart: 1.2, slab: 1.14, bell: 1.16, lobber: 1.22, tracker: 1.18, bull: 1.18, tender: 1.2, torp: 1.2, dread: 1.02 }
const WHITE = new THREE.Color('#ffffff')
