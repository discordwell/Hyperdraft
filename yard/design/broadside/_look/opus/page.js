// page.js: the frames, one at a time. Arrow keys or a tap on either edge. ?f=streets (or a number), ?t=1.2 holds the clock, ?ui=0 hides the dots.
import * as T from 'three'
import { makeStage, makeFinish } from '../../../../games/broadside/client/board/look/stage.js'
import { setSoft, clearFlashes, U, col } from '../../../../games/broadside/client/board/look/kit.js'
import * as S from '../../../../games/broadside/client/board/look/ships.js'
import { FRAMES } from './frames.js'

const q = new URLSearchParams(location.search), cv = document.getElementById('c'), ui = document.getElementById('ui'), phone = Math.min(innerWidth, innerHeight) < 500, still = q.has('t')
if (phone) setSoft(6, 10)
const R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); R.setPixelRatio(1); R.info.autoReset = true
const fin = makeFinish(R, { levels: phone ? 4 : 5 }), cam = new T.PerspectiveCamera(26, 1, 2, 900)
let scale = Math.min(devicePixelRatio || 1, phone ? 2 : 1.5), n = 0, w = 0, h = 0, start = 0
const f0 = q.get('f'); n = f0 ? Math.max(0, FRAMES.findIndex((f, i) => f.id === f0 || String(i + 1) === f0)) : 0
const built = {}; let shown = '' // the outlines stand still: drawn once, not 60 times a second
function open(i) { const f = FRAMES[i]; if (!built[i]) { const st = makeStage(R, f.act, { shadow: phone ? 1536 : 2048, reach: Math.max(30, (f.wide ?? 40) * 0.62) }); built[i] = { st, tick: f.build(st) } } return built[i] }
function size() { w = innerWidth; h = innerHeight; R.setSize(Math.round(w * scale), Math.round(h * scale), false); fin.size(Math.round(w * scale), Math.round(h * scale)); cam.aspect = w / h }
function look(f) {
  const aim = [...(phone ? f.aimPhone ?? f.aim : f.aim)], wide = phone ? f.phone : f.wide * Math.max(1, 1.85 / cam.aspect), p = f.pitch, y = f.yaw ?? 0; cam.fov = 26
  const zm = q.get('zoom')?.split(',').map(Number); if (zm) { aim[0] = zm[0]; aim[1] = zm[1] }
  const D = (zm ? zm[2] : wide) / 2 / (Math.tan(cam.fov * Math.PI / 360) * cam.aspect); cam.position.set(aim[0] + Math.sin(y) * Math.cos(p) * D, Math.sin(p) * D, aim[1] + Math.cos(y) * Math.cos(p) * D); cam.lookAt(aim[0], 0, aim[1]); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
}
function draw(t) {
  const f = FRAMES[n], b = open(n); if (f.flat) { if (still || shown !== n + ':' + w + ':' + h + ':' + scale) outlines(b.st, t); shown = n + ':' + w + ':' + h + ':' + scale; return } shown = ''
  look(f); clearFlashes(); U.uTime.value = t; b.st.look(...(phone ? f.aimPhone ?? f.aim : f.aim)); b.tick(t, cam); b.st.render(fin, cam, t); window.info = { ...fin.info, frame: f.id, seen: count(b.st.scene), top: heavy(b.st.scene) }
}
const heavy = (sc) => { const o = []; sc.traverseVisible((m) => { if (m.isInstancedMesh) { const v = m.geometry.attributes.position.count / 3; o.push([Math.round(v * m.count), (m.name || '') + ' ' + (m.parent?.parent?.name || m.parent?.name || '') + ' ' + Math.round(v)]) } }); return o.sort((a, b) => b[0] - a[0]).slice(0, 14).map((q) => q.join(' ')) }
const count = (sc) => { let n = 0; sc.traverseVisible((m) => { if (m.isMesh) n += (m.geometry.index?.count ?? m.geometry.attributes.position?.count ?? 0) / 3 * (m.isInstancedMesh ? m.count : m.geometry.instanceCount !== undefined && m.geometry.isInstancedBufferGeometry ? m.geometry.instanceCount : 1) }); return Math.round(n) }
// all ships 40 pixels long: dark on light in four headings, in paint, and the same pixels four times as large
let flat
function outlines(st) {
  const names = ['student', 'tailgater', 'sundayDriver', 'bigRig', 'courier', 'camper', 'schoolBus', 'wideLoad', 'gloria'], C = 9, cw = w / (C + 0.6), s = Math.min(1, h / 934)
  if (!flat) { const ink = new T.MeshBasicMaterial({ color: '#43305f' }); flat = { ink, ships: names.map((m) => { const q = S[m](); q.unfold?.(1); q.stop?.(1); q.bend?.(0.35, 0.4); q.lamps({ head: 1 }); return q }), big: new T.WebGLRenderTarget(1, 1) } }
  const hz = st.A.hazeV; st.A.hazeV = [1e6, 0, 0, 1]; const sc = st.scene, o = new T.OrthographicCamera(0, w, 0, -h, -500, 500); sc.children.filter((c) => c.userData.flat).forEach((c) => sc.remove(c)); const dome = st.dome; dome.visible = false; sc.background = col('#ded2f2')
  const cell = (ship, x, y, a, px, mat) => { const G = new T.Group(); G.userData.flat = true; const k = px / ship.len; const tilt = new T.Group(); tilt.rotation.x = 0.80; tilt.scale.setScalar(k); const m = clone(ship, mat); m.rotation.y = -a; tilt.add(m); G.add(tilt); G.position.set(x, -y, 0); sc.add(G) }
  const heads = [0, 0.6, -1.57, 2.5]; flat.ships.forEach((q, i) => { const x = cw * (i + 0.8); const px = Math.min(40, h * 0.092); heads.forEach((a, j) => cell(q, x, h * (0.09 + j * 0.132), a, px, flat.ink)); cell(q, x, h * 0.625, 0.35, px, null); cell(q, x, h * 0.83, 0.35, Math.min(150 * s, cw * 0.8), null) })
  o.position.set(0, 0, 0); o.updateProjectionMatrix(); const sh = R.shadowMap.enabled; R.shadowMap.enabled = false; st.render(fin, o, 0); R.shadowMap.enabled = sh; st.A.hazeV = hz; window.info = { ...fin.info, frame: 'outlines' }
}
function clone(ship, mat) { const g = ship.sway.clone(true); g.traverse((m) => { if (m.isMesh) { m.castShadow = false; if (mat) m.material = mat } }); const G = new T.Group(); G.add(g); return G }
function dots() { if (q.get('ui') === '0') return; ui.innerHTML = `<button data-d="-1" aria-label="before">&#8249;</button><b>${FRAMES[n].name}</b><i>${FRAMES.map((_, i) => `<s class="${i === n ? 'on' : ''}"></s>`).join('')}</i><button data-d="1" aria-label="next">&#8250;</button>` }
function go(d) { n = (n + d + FRAMES.length) % FRAMES.length; start = performance.now(); dots(); if (still) draw(+q.get('t')) }
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === ' ') go(1); if (e.key === 'ArrowLeft') go(-1) }); ui.addEventListener('click', (e) => { const d = e.target.closest('button')?.dataset.d; if (d) go(+d) })
cv.addEventListener('click', (e) => { if (e.clientX < w * 0.2) go(-1); else if (e.clientX > w * 0.8) go(1) }); addEventListener('resize', () => { size(); if (still) draw(+q.get('t')) })
size(); dots(); window.go = go; window.frameAt = (i, t) => { n = i; dots(); draw(t) }
if (still) setTimeout(() => draw(+q.get('t')), 800) // after the page has opened, so that a test hand can take hold of it
else { let last = 0, slow = 0; const tick = (now) => { requestAnimationFrame(tick); const f = FRAMES[n], t = (now - start) / 1000; const dt = now - last; last = now; draw(f.loop ? t % f.loop : t); if (dt > 21 && dt < 400) slow++; else slow = Math.max(0, slow - 1); if (slow > 40 && scale > 0.8) { scale *= 0.85; slow = 0; size() } }; requestAnimationFrame((t) => { start = t; tick(t) }) }
