import * as T from 'three'

const canvas = document.querySelector('#c')
const orderBar = document.querySelector('#orders')
const status = document.querySelector('#status')
const q = new URLSearchParams(location.search)
const phone = Math.min(innerWidth, innerHeight) < 500

const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
renderer.setPixelRatio(1)
renderer.outputColorSpace = T.SRGBColorSpace
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.12
const scene = new T.Scene()
scene.background = new T.Color('#102a32')
const camera = new T.PerspectiveCamera(31, 1, 1, 1200)
const clock = new T.Clock()
let width = 0, height = 0

const C = {
  hull: new T.Color('#e8e4d1'), hullLight: new T.Color('#f5f0d8'), deck: new T.Color('#b9d1c0'),
  green: new T.Color('#346a67'), greenDeep: new T.Color('#153f45'), pearl: new T.Color('#d9f3df'),
  glow: new T.Color('#9ff4d4'), sun: new T.Color('#e8d8a9'), space: new T.Color('#102a32')
}
const mat = (color, rough = 0.72, metal = 0.1, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra })
const hullMat = mat(C.hull, 0.64, 0.18), hullLightMat = mat(C.hullLight, 0.56, 0.14)
const deckMat = mat(C.deck, 0.7, 0.12), greenMat = mat(C.green, 0.7, 0.2), deepMat = mat(C.greenDeep, 0.82, 0.14)
const windowMat = mat(C.pearl, 0.28, 0.05, { emissive: C.pearl, emissiveIntensity: 1.5 })
const windowDimMat = mat('#6fa79a', 0.5, 0.05, { emissive: '#4b857c', emissiveIntensity: 0.55 })
const fireMat = mat(C.glow, 0.18, 0.04, { emissive: C.glow, emissiveIntensity: 8, transparent: true, opacity: 0.9 })
const lineMat = new T.LineBasicMaterial({ color: '#8bc9bd', transparent: true, opacity: 0.18 })
const shadowMat = new T.MeshBasicMaterial({ color: '#103842', transparent: true, opacity: 0.32, depthWrite: false })
const ghostMat = new T.LineBasicMaterial({ color: '#d7efce', transparent: true, opacity: 0.68 })

scene.add(new T.HemisphereLight('#c8e6d9', '#0a1a26', 1.65))
const sun = new T.DirectionalLight('#f6e5bd', 3.0)
sun.position.set(-120, 180, 180)
scene.add(sun)

function box(parent, sx, sy, sz, x, y, z, material, bevel = 0) {
  const g = new T.BoxGeometry(sx, sy, sz, bevel ? 2 : 1, bevel ? 1 : 1, bevel ? 2 : 1)
  const m = new T.Mesh(g, material)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
function prism(parent, points, bottom, top, material) {
  const n = points.length, arr = []
  for (const [x, z] of points) arr.push(x, bottom, z)
  for (const [x, z] of points) arr.push(x, top, z)
  const inds = []
  inds.push(0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7)
  inds.push(n, n + 2, n + 1, n, n + 3, n + 2, n, n + 4, n + 3, n, n + 5, n + 4, n, n + 6, n + 5, n, n + 7, n + 6)
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; inds.push(i, j, n + j, i, n + j, n + i) }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); geo.setIndex(inds); geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, material); parent.add(mesh); return mesh
}
function line(points, material = lineMat) {
  const geo = new T.BufferGeometry().setFromPoints(points)
  return new T.Line(geo, material)
}

// A quiet planetary limb gives the hull a horizon and depth without stars everywhere.
const planet = new T.Mesh(new T.SphereGeometry(310, 48, 20), new T.MeshBasicMaterial({ color: '#153e46' }))
planet.position.set(-70, -300, -235); scene.add(planet)
const limb = new T.Mesh(new T.RingGeometry(264, 278, 96), new T.MeshBasicMaterial({ color: '#6ab3a0', transparent: true, opacity: 0.27, side: T.DoubleSide }))
limb.rotation.x = -Math.PI / 2; limb.position.set(-70, -26, -235); scene.add(limb)
const dawn = new T.Mesh(new T.PlaneGeometry(440, 18), new T.MeshBasicMaterial({ color: '#b9e4c3', transparent: true, opacity: 0.08, blending: T.AdditiveBlending, depthWrite: false }))
dawn.rotation.x = -Math.PI / 2; dawn.position.set(-12, -7, -112); scene.add(dawn)

// Faint navigation grid. It is atmosphere, never a board.
const gridPts = []
for (let x = -180; x <= 180; x += 14) gridPts.push(new T.Vector3(x, -9, -160), new T.Vector3(x, -9, 180))
for (let z = -160; z <= 180; z += 14) gridPts.push(new T.Vector3(-180, -9, z), new T.Vector3(180, -9, z))
scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(gridPts), new T.LineBasicMaterial({ color: '#76b2a5', transparent: true, opacity: 0.12 })))

// Dust and distant flecks, all instanced so the sense of grain costs one draw call.
const dustGeo = new T.BufferGeometry(); const dustPos = []
let seed = 841
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
for (let i = 0; i < 1300; i++) dustPos.push((rand() - 0.5) * 430, 10 + rand() * 95, -160 + rand() * 340)
dustGeo.setAttribute('position', new T.Float32BufferAttribute(dustPos, 3))
scene.add(new T.Points(dustGeo, new T.PointsMaterial({ color: '#b8d4bd', size: 0.6, transparent: true, opacity: 0.17, sizeAttenuation: true })))

const shipRoot = new T.Group(), shipVisual = new T.Group()
shipRoot.add(shipVisual); scene.add(shipRoot)
const windows = [], windowAnchors = []
const dummy = new T.Object3D()
const ports = [], portFlashes = [], blastRays = []

const hullPoints = [[-3, -104], [-12, -91], [-15, -62], [-15, 61], [-12, 83], [0, 105], [12, 83], [15, 61], [15, -62], [12, -91], [3, -104]]
prism(shipVisual, hullPoints, -7, 2.6, hullMat)
prism(shipVisual, [[-8,-95],[-12,-58],[-12,62],[-8,85],[0,98],[8,85],[12,62],[12,-58],[8,-95]], -2.5, 3.9, deepMat)
box(shipVisual, 23, 2, 160, 0, 5.1, -8, deckMat)
box(shipVisual, 16, 1.8, 130, 0, 7, -6, hullLightMat)
box(shipVisual, 9, 1.4, 106, 0, 8.5, -5, deckMat)
// Terraced decks break the silhouette like a liner, while keeping the hull legible.
for (let i = 0; i < 9; i++) {
  const z = -76 + i * 18
  const width = 13 - Math.abs(i - 4) * 0.42
  box(shipVisual, width, 1.15, 12, 0, 9.6 + (i % 3) * 0.7, z, hullLightMat)
}
// Long planted promenades, sparse enough to read from orbit.
const treeMat = mat('#6fae8c', 0.9, 0), trunkMat = mat('#7f9c80', 0.95, 0)
for (let i = 0; i < 22; i++) {
  const z = -92 + i * 8.3
  const trunk = box(shipVisual, 0.16, 1.7, 0.16, -3.4 + (i % 2) * 6.8, 10.8, z, trunkMat)
  const crown = new T.Mesh(new T.SphereGeometry(0.82 + (i % 3) * 0.15, 7, 5), treeMat)
  crown.position.set(trunk.position.x, 12, z); shipVisual.add(crown)
}
// Towers with lit floors, the repeating scale cue.
const towerData = [[-64, 7.5, 18],[-40, 10, 25],[-16, 8, 20],[8, 11, 28],[34, 9, 23],[58, 7.8, 18]]
for (let ti = 0; ti < towerData.length; ti++) {
  const [z, w, h] = towerData[ti]
  box(shipVisual, w, h, 11, 0, 11 + h / 2, z, ti % 2 ? hullLightMat : deckMat)
  box(shipVisual, w * 0.82, 0.08, 24 + h * 0.7, 5.5, 9.1, z + 10, shadowMat)
  box(shipVisual, w + 1.2, 1.1, 12.3, 0, 11, z, greenMat)
  const cap = new T.Mesh(new T.CylinderGeometry(Math.max(2, w * 0.24), Math.max(2.3, w * 0.28), 1.5, 8), hullLightMat)
  cap.position.set(0, 12 + h, z); shipVisual.add(cap)
  for (let floor = 0; floor < Math.floor(h / 3); floor += 2) {
    const ledge = box(shipVisual, w + 0.6, 0.16, 11.6, 0, 12 + floor * 3, z, greenMat)
    ledge.material = greenMat
  }
}
// Aft and bow command crowns, restrained and functional.
box(shipVisual, 8, 6, 8, 0, 22, -72, hullLightMat)
box(shipVisual, 4.8, 2.2, 6, 0, 26, -72, greenMat)
box(shipVisual, 10, 2, 14, 0, 10, 88, hullLightMat)
const prow = new T.Mesh(new T.ConeGeometry(5.2, 15, 6), hullLightMat)
prow.rotation.x = Math.PI / 2; prow.position.set(0, 5, 103); shipVisual.add(prow)

// Turrets and their port shutters. They are repeated anchors for the broadside.
for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
  const z = -70 + i * 28
  const x = side * 9.8
  const base = new T.Mesh(new T.CylinderGeometry(3.2, 3.7, 1.5, 10), greenMat)
  base.position.set(x, 9.8, z); shipVisual.add(base)
  const barrel = new T.Mesh(new T.CylinderGeometry(0.72, 0.9, 7.5, 8), hullLightMat)
  barrel.rotation.z = Math.PI / 2; barrel.position.set(x + side * 3.3, 10.2, z); shipVisual.add(barrel)
  const slit = box(shipVisual, 0.6, 2.4, 4.4, side * 14.9, 4.7, z, deepMat)
  ports.push({ side, z, slit })
  const flash = new T.Mesh(new T.SphereGeometry(2.6, 10, 6), fireMat)
  flash.scale.set(1.7, 0.55, 0.55); flash.position.set(side * 17.5, 10.2, z); flash.visible = false; shipVisual.add(flash)
  const ray = line([new T.Vector3(side * 15.2, 10.2, z), new T.Vector3(side * 31, 10.2, z)], new T.LineBasicMaterial({ color: '#d5f5db', transparent: true, opacity: 0.84, blending: T.AdditiveBlending }))
  ray.visible = false; shipVisual.add(ray)
  portFlashes.push({ side, z, slit, flash, ray })
  blastRays.push(ray)
}

// Windows on the city-side walls and upper floors, a single instanced mesh.
for (let side of [-1, 1]) {
  for (let floor = 0; floor < 6; floor++) for (let i = 0; i < 136; i++) {
    const z = -92 + i * 1.36 + (floor % 2) * 0.35
    const edge = 11.7 + (floor > 3 ? -floor * 0.75 : 0)
    windowAnchors.push({ x: side * edge, y: 3.7 + floor * 1.02, z, side, bright: rand() > 0.16 })
  }
}
for (let i = 0; i < 420; i++) {
  const z = -91 + (i % 140) * 1.3, x = ((i % 3) - 1) * 3.6
  windowAnchors.push({ x, y: 10.9 + Math.floor(i / 140) * 1.05, z, side: 0, bright: rand() > 0.12 })
}
const winGeo = new T.BoxGeometry(0.16, 0.16, 0.3)
const winMesh = new T.InstancedMesh(winGeo, windowMat, windowAnchors.length)
const winMeshDim = new T.InstancedMesh(winGeo, windowDimMat, windowAnchors.length)
for (let i = 0; i < windowAnchors.length; i++) {
  const a = windowAnchors[i]; dummy.position.set(a.x, a.y, a.z); dummy.scale.set(a.side ? 1 : 0.55, 1, a.side ? 1 : 0.65); dummy.updateMatrix(); (a.bright ? winMesh : winMeshDim).setMatrixAt(i, dummy.matrix)
}
winMesh.instanceMatrix.needsUpdate = true; winMeshDim.instanceMatrix.needsUpdate = true
shipVisual.add(winMesh, winMeshDim)

// The crossing ship is deliberately a toy beside the city.
// A lit transit spine makes the decks feel occupied at the scale of a city.
const transitGeo = new T.BoxGeometry(0.42, 0.12, 2.2), transitMesh = new T.InstancedMesh(transitGeo, windowMat, 76)
for (let i = 0; i < 76; i++) { dummy.position.set(0, 10.15, -94 + i * 2.5); dummy.scale.set(1, 1, 0.42 + (i % 3) * 0.18); dummy.updateMatrix(); transitMesh.setMatrixAt(i, dummy.matrix) }
transitMesh.instanceMatrix.needsUpdate = true; shipVisual.add(transitMesh)
const tram = new T.Group(); shipVisual.add(tram); box(tram, 1.2, 0.7, 3.2, 0, 11, -70, hullLightMat); box(tram, 1.25, 0.25, 2.4, 0, 11.43, -70, windowMat)
const scout = new T.Group(); scene.add(scout)
box(scout, 2.4, 1.2, 8, 0, 0, 0, greenMat)
box(scout, 1.1, 1, 3, 0, 1.1, -0.6, hullLightMat)
box(scout, 0.5, 0.7, 2.2, 0, 1.9, -0.4, fireMat)
const scoutWake = new T.Mesh(new T.PlaneGeometry(2.6, 13), new T.MeshBasicMaterial({ color: '#b5e4d1', transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false }))
scoutWake.rotation.x = -Math.PI / 2; scoutWake.position.z = -5.2; scout.add(scoutWake)
const scoutShot = line([new T.Vector3(), new T.Vector3()], new T.LineBasicMaterial({ color: '#d4f4d7', transparent: true, opacity: 0.86, blending: T.AdditiveBlending }))
scoutShot.visible = false; scene.add(scoutShot)
const blastDustGeo = new T.BufferGeometry(), blastDustPos = []
for (let i = 0; i < 96; i++) blastDustPos.push(15 + rand() * 31, 2 + rand() * 13, -88 + rand() * 176)
blastDustGeo.setAttribute('position', new T.Float32BufferAttribute(blastDustPos, 3))
const blastDust = new T.Points(blastDustGeo, new T.PointsMaterial({ color: '#c8e8cd', size: 1.5, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }))
shipVisual.add(blastDust)
const debris = new T.Group(); debris.visible = false; scene.add(debris)
for (let i = 0; i < 9; i++) { const d = box(debris, 0.35 + rand() * 0.8, 0.25 + rand() * 0.4, 0.4 + rand() * 1.2, 0, 0, 0, fireMat); d.userData.a = rand() * Math.PI * 2; d.userData.r = 1 + rand() * 5; d.userData.v = 0.5 + rand() }

const pathGroup = new T.Group(); scene.add(pathGroup)
const markerGeo = new T.RingGeometry(2.5, 2.8, 24)
const markerMat = new T.MeshBasicMaterial({ color: '#c8edd1', transparent: true, opacity: 0.65, side: T.DoubleSide })
function marker() { const m = new T.Mesh(markerGeo, markerMat); m.rotation.x = -Math.PI / 2; pathGroup.add(m); return m }
const markers = [marker(), marker()]
const pathLine = line([new T.Vector3(), new T.Vector3()], ghostMat); pathGroup.add(pathLine)

// Orders are a queue with absolute starts. The queue means the bridge never swallows an input.
let now = 0, timeShift = 0, orderId = 0, muted = false
const commands = []
const durations = { port: 3.25, starboard: 3.25, ahead: 3.7, fire: 3.35 }
const labels = { port: 'PORT', starboard: 'STARBOARD', ahead: 'AHEAD', fire: 'FIRE' }
const pose0 = { x: 0, z: 0, heading: 0 }
function tailPose() {
  let p = { ...pose0 }
  for (const c of commands) p = c.to
  return p
}
function makeTo(from, type) {
  const p = { ...from }
  if (type === 'port') p.heading -= 0.24
  if (type === 'starboard') p.heading += 0.24
  if (type === 'ahead') { p.x += Math.sin(p.heading) * 24; p.z += Math.cos(p.heading) * 24 }
  return p
}
function ease(t) { return t * t * (3 - 2 * t) }
function issue(type) {
  const from = tailPose(), start = Math.max(now, commands.at(-1)?.end ?? now), duration = durations[type]
  const c = { id: ++orderId, type, start, end: start + duration, from, to: makeTo(from, type) }
  commands.push(c); bell(); if (type === 'fire') enginePulse()
  updateStatus()
}
function poseAt(t) {
  let p = { ...pose0 }
  for (const c of commands) {
    if (t <= c.start) break
    const f = Math.min(1, Math.max(0, (t - c.start) / (c.end - c.start))), e = ease(f)
    if (c.type === 'port' || c.type === 'starboard') p.heading = c.from.heading + (c.to.heading - c.from.heading) * e
    else if (c.type === 'ahead') { p.x = c.from.x + (c.to.x - c.from.x) * e; p.z = c.from.z + (c.to.z - c.from.z) * e; p.heading = c.from.heading }
    else p = { ...c.to }
  }
  return p
}
function activeAt(t) { return commands.find((c) => t >= c.start && t < c.end) }
function futureMarkers(t) {
  pathGroup.visible = false
  const active = activeAt(t), next = active ? commands.find((c) => c.start >= active.end - 0.001) : commands.find((c) => c.start >= t)
  if (!active && !next) return
  const a = active ? active.to : next.to
  const b = next && next !== active ? next.to : null
  const bow = (p) => new T.Vector3(p.x + Math.sin(p.heading) * 103, -7.4, p.z + Math.cos(p.heading) * 103)
  const pa = bow(a); markers[0].position.copy(pa); markers[0].visible = true
  if (b) { const pb = bow(b); markers[1].position.copy(pb); markers[1].visible = true; pathLine.geometry.setFromPoints([bow(poseAt(t)), pa, pb]); pathLine.visible = true } else { markers[1].visible = false; pathLine.geometry.setFromPoints([bow(poseAt(t)), pa]); pathLine.visible = true }
  pathGroup.visible = true
}

let audio = null
function ensureAudio() { if (muted) return null; try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); return audio } catch { return null } }
function tone(freq, when, dur, gain = 0.04, type = 'sine') {
  const a = ensureAudio(); if (!a) return
  const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(freq, when); g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(gain, when + 0.018); g.gain.exponentialRampToValueAtTime(0.0001, when + dur); o.connect(g).connect(a.destination); o.start(when); o.stop(when + dur + 0.04)
}
function bell() { const a = ensureAudio(); if (!a) return; tone(176, a.currentTime, 0.18, 0.07, 'sine'); tone(264, a.currentTime + 0.055, 0.22, 0.035, 'sine') }
function enginePulse() { const a = ensureAudio(); if (!a) return; tone(42, a.currentTime, 1.7, 0.08, 'triangle'); tone(63, a.currentTime + 0.18, 2.1, 0.04, 'sine') }
function gunSound(i) { const a = ensureAudio(); if (!a) return; const t = a.currentTime; tone(74 - i * 1.4, t, 0.22, 0.12, 'sawtooth'); tone(112, t + 0.13, 0.38, 0.045, 'triangle') }

let lastGun = new Set()
function animateScene(t) {
  const p = poseAt(t), active = activeAt(t)
  shipRoot.position.set(p.x, 0, p.z); shipRoot.rotation.y = p.heading
  tram.position.z = -70 + ((t * 6) % 150); if (tram.position.z > 76) tram.position.z -= 150
  const heel = active?.type === 'fire' ? Math.sin(Math.min(1, Math.max(0, (t - active.start) / (active.end - active.start))) * Math.PI) * 0.026 : 0
  shipVisual.rotation.z += (heel - shipVisual.rotation.z) * 0.12
  const scoutT = ((t * 0.045) % 1 + 1) % 1, sx = -64 + scoutT * 128
  scout.position.set(sx, 0, 108); scout.rotation.y = Math.PI / 2
  const coll = scoutT > 0.73
  scout.visible = !coll; debris.visible = coll
  scoutShot.visible = scoutT > 0.48 && scoutT < 0.78
  if (scoutShot.visible) {
    const sx2 = -64 + scoutT * 128
    scoutShot.geometry.setFromPoints([new T.Vector3(sx2, 1.4, 108), new T.Vector3(0, 3.1, 99)])
  }
  debris.position.set(30, 0, 108); debris.rotation.y = t * 0.4
  debris.children.forEach((d) => { d.position.set(Math.cos(d.userData.a + t) * d.userData.r, 1 + Math.sin(t * d.userData.v) * 0.6, Math.sin(d.userData.a + t) * d.userData.r) })
  let broadsideDust = 0
  portFlashes.forEach((f, i) => {
    f.flash.visible = false; f.ray.visible = false; if (f.side === 1) f.slit.scale.y = 1
    if (active?.type === 'fire' && active.start <= t && t < active.end && f.side === 1) {
      const local = (t - active.start) / (active.end - active.start), at = (i - 6) / 8.8
      if (local > at - 0.06 && local < at + 0.19) f.slit.scale.y = local < at ? 0.22 : 0.06
      if (local > at && local < at + 0.19) {
        const pulse = 1 - Math.abs(local - (at + 0.08)) / 0.08
        f.flash.visible = true; f.flash.scale.set(1.7 + pulse * 1.1, 0.55 + pulse * 0.35, 0.55 + pulse * 0.35)
        f.ray.visible = true; f.ray.material.opacity = 0.34 + pulse * 0.6
        broadsideDust = Math.max(broadsideDust, pulse)
        const key = active.id + ':' + i; if (!lastGun.has(key)) { lastGun.add(key); gunSound(i - 6) }
      }
    }
  })
  const fire = active?.type === 'fire' ? Math.max(0, 1 - ((t - active.start) / (active.end - active.start)) * 1.35) : 0
  blastDust.material.opacity = broadsideDust * 0.28
  dawn.material.opacity = 0.07 + fire * 0.18
  windowMat.emissiveIntensity = 1.5 - fire * 0.8
  windowMat.needsUpdate = true
  markers[0].material.opacity = 0.52 + Math.sin(t * 3) * 0.12
  futureMarkers(t)
  updateStatus(active)
}
function updateStatus(active = activeAt(now)) {
  const pending = commands.filter((c) => c.start > now).length
  status.textContent = active ? `${labels[active.type]}  ·  ${Math.ceil((active.end - now) * 10) / 10}s` : pending ? `${pending} ORDER${pending > 1 ? 'S' : ''} IN THE BELLS` : 'AWAITING ORDER'
  orderBar.querySelectorAll('button').forEach((b) => b.classList.toggle('queued', commands.some((c) => c.type === b.dataset.order && c.start > now)))
}
function fastForward() { const active = activeAt(now); const target = active ? active.end + 0.001 : commands.length ? Math.max(now, commands.at(-1).end) : now; timeShift = target - clock.getElapsedTime(); now = target; animateScene(now) }

orderBar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) issue(b.dataset.order) })
canvas.addEventListener('pointerdown', () => { if (activeAt(now)) fastForward(); else issue('ahead') })
addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') { muted = !muted; if (audio) muted ? audio.suspend() : audio.resume(); return }
  if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); fastForward(); return }
  const k = e.key.toLowerCase(); if (k === 'a' || e.key === 'ArrowLeft') issue('port'); else if (k === 'd' || e.key === 'ArrowRight') issue('starboard'); else if (k === 'w' || e.key === 'ArrowUp') issue('ahead'); else if (k === 'f' || e.key === 'Enter') issue('fire')
})

function resize() { width = innerWidth; height = innerHeight; renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); camera.position.set(112, 142, 180); camera.lookAt(0, 0, 0); camera.updateMatrixWorld() }
addEventListener('resize', resize); resize()

// A deterministic clock is useful for stills and for judging the weight frame by frame.
const fixed = q.has('clock') || q.has('t')
if (q.get('scene') === 'fire') issue('fire')
if (q.get('scene') === 'ahead') issue('ahead')
if (q.get('scene') === 'fire') now = +(q.get('clock') ?? q.get('t') ?? 1.7)
window.setClock = (seconds) => { now = +seconds || 0; animateScene(now); render() }
window.issue = issue
window.fastForward = fastForward

function render() { renderer.render(scene, camera); window.__stats = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles } }
function loop() {
  const real = clock.getElapsedTime(); if (!fixed) now = real + timeShift
  animateScene(now); render(); requestAnimationFrame(loop)
}
loop()
