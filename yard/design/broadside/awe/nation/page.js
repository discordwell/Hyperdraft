import * as T from 'three'

const canvas = document.querySelector('#c')
const orderBar = document.querySelector('#orders')
const status = document.querySelector('#status')
const q = new URLSearchParams(location.search)
const phone = Math.min(innerWidth, innerHeight) < 500

const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(1)
renderer.outputColorSpace = T.SRGBColorSpace
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.16
const scene = new T.Scene()
scene.background = new T.Color('#10343d')
scene.fog = new T.Fog('#315b60', 5600, 16500)
const camera = new T.PerspectiveCamera(27, 1, 10, 30000)
const simClock = new T.Clock()
let width = 0, height = 0

const C = {
  hull: '#e7e1cc', hullBright: '#f3edd4', deck: '#b2cbbd', green: '#2c6a68', deep: '#123e47',
  pearl: '#d9f2d7', mint: '#8fd8c0', sky: '#143d47', cloud: '#a7c8c5', shadow: '#173b49',
  glass: '#74d0bd', water: '#4d9da0', stadium: '#4a9b72', smoke: '#86a9a5'
}
const mat = (color, rough = .68, metal = .08, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra })
const hullMat = mat(C.hull, .66, .18), hullBrightMat = mat(C.hullBright, .54, .12)
const deckMat = mat(C.deck, .72, .12), greenMat = mat(C.green, .72, .2), deepMat = mat(C.deep, .86, .12)
const cityMat = mat('#b9d2c1', .72, .08), cityAltMat = mat('#d2ddc7', .67, .1), roofMat = mat('#7aaba0', .66, .18)
const towerMat = mat('#d9dfc9', .58, .12), glassMat = mat(C.glass, .3, .1, { transparent: true, opacity: .68 })
const lightMat = new T.MeshBasicMaterial({ color: C.pearl, transparent: true, opacity: .94 })
const mintLightMat = new T.MeshBasicMaterial({ color: C.mint, transparent: true, opacity: .92 })
const glowMat = new T.MeshBasicMaterial({ color: '#c9f1ca', transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false })
const fireMat = new T.MeshBasicMaterial({ color: '#ecf5c8', transparent: true, opacity: .92, blending: T.AdditiveBlending, depthWrite: false })
const smokeMat = new T.MeshBasicMaterial({ color: C.smoke, transparent: true, opacity: .075, depthWrite: false })

scene.add(new T.HemisphereLight('#d2ecdb', '#0b2530', 1.8))
const sun = new T.DirectionalLight('#f3e6c5', 3.0)
sun.position.set(-7000, 9000, 3500); scene.add(sun)

let seed = 932841
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
const colorFrom = (hex) => new T.Color(hex)
const dummy = new T.Object3D()
function box(parent, sx, sy, sz, x, y, z, material) {
  const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), material); m.position.set(x, y, z); parent.add(m); return m
}
function line(points, material) { return new T.Line(new T.BufferGeometry().setFromPoints(points), material) }
function prism(parent, points, y0, y1, material) {
  const n = points.length, pos = [], idx = []
  for (const [x, z] of points) pos.push(x, y0, z)
  for (const [x, z] of points) pos.push(x, y1, z)
  idx.push(0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7, 0, 7, 8, 0, 8, 9)
  idx.push(n, n + 2, n + 1, n, n + 3, n + 2, n, n + 4, n + 3, n, n + 5, n + 4, n, n + 6, n + 5, n, n + 7, n + 6, n, n + 8, n + 7, n, n + 9, n + 8)
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(i, j, n + j, i, n + j, n + i) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  const m = new T.Mesh(g, material); parent.add(m); return m
}

// The world is a sphere under the ship, with cloud forms at several depths.
const world = new T.Mesh(new T.SphereGeometry(16000, 64, 32), new T.MeshBasicMaterial({ color: '#173f4a' }))
world.position.set(0, -17000, 0); scene.add(world)
const atmosphere = new T.Mesh(new T.SphereGeometry(16030, 48, 24), new T.MeshBasicMaterial({ color: '#245966', transparent: true, opacity: .16, side: T.BackSide, depthWrite: false }))
atmosphere.position.copy(world.position); scene.add(atmosphere)
const cloudGeo = new T.SphereGeometry(1, 8, 5), cloudMesh = new T.InstancedMesh(cloudGeo, new T.MeshBasicMaterial({ color: C.cloud, transparent: true, opacity: .24, depthWrite: false }), 220)
for (let i = 0; i < 220; i++) {
  const a = rand() * Math.PI * 2, r = 3200 + rand() * 9500
  dummy.position.set(Math.cos(a) * r, -1150 + rand() * 260, Math.sin(a) * r)
  dummy.scale.set(260 + rand() * 850, 40 + rand() * 130, 120 + rand() * 450)
  dummy.rotation.y = rand() * Math.PI; dummy.updateMatrix(); cloudMesh.setMatrixAt(i, dummy.matrix)
}
cloudMesh.instanceMatrix.needsUpdate = true; scene.add(cloudMesh)
const dawnCurve = []
for (let i = -40; i <= 40; i++) { const x = i * 260; dawnCurve.push(new T.Vector3(x, -1010 + Math.cos(i * .14) * 18, -8600 + Math.sin(i * .08) * 160)) }
scene.add(line(dawnCurve, new T.LineBasicMaterial({ color: '#bce4c0', transparent: true, opacity: .6 })))
const dawnFar = line([new T.Vector3(-14000, -820, -7600), new T.Vector3(14000, -820, -7600)], new T.LineBasicMaterial({ color: '#b9e5c6', transparent: true, opacity: .4 })); scene.add(dawnFar)
function cloudPatch(x, z, sx, sz, opacity = .16) {
  const g = new T.Group(); g.position.set(x, -930, z)
  for (let i = 0; i < 2; i++) {
    const puff = new T.Mesh(new T.SphereGeometry(1, 10, 6), new T.MeshBasicMaterial({ color: C.shadow, transparent: true, opacity: opacity * (.65 + rand() * .45), depthWrite: false }))
    puff.position.set((rand() - .5) * sx, (rand() - .5) * 85, (rand() - .5) * sz); puff.scale.set(260 + rand() * 420, 55 + rand() * 90, 150 + rand() * 260); g.add(puff)
  }
  scene.add(g); return g
}
const worldShadow = [cloudPatch(-2500, -400, 2900, 700, .17), cloudPatch(0, -500, 3600, 820, .2), cloudPatch(2600, -520, 2500, 680, .15)]

// Ship dimensions are metres. Length 16,000, beam 2,600, side cliff 900.
const shipRoot = new T.Group(), shipVisual = new T.Group(); shipRoot.add(shipVisual); scene.add(shipRoot)
const hullPlan = [[-280, -8000], [-980, -7660], [-1300, -6900], [-1300, 6600], [-1000, 7550], [0, 8000], [1000, 7550], [1300, 6600], [1300, -6900], [980, -7660], [280, -8000]]
prism(shipVisual, hullPlan, 0, 190, hullMat)
prism(shipVisual, [[-900, -7550], [-1180, -6700], [-1180, 6350], [-850, 7350], [0, 7750], [850, 7350], [1180, 6350], [1180, -6700], [900, -7550]], 150, 260, deepMat)
// Twelve long liner terraces form the cliff. Every edge carries its own avenue of light.
const tierWidths = []
for (let tier = 0; tier < 12; tier++) {
  const y = 240 + tier * 58, w = 1270 - tier * 40, len = 7440 - tier * 115
  tierWidths.push(w)
  box(shipVisual, w * 2, 54, len * 2, 0, y, 0, tier % 3 === 0 ? hullBrightMat : deckMat)
  box(shipVisual, 34, 16, len * 2 - 80, w + 12, y + 24, 0, greenMat)
  box(shipVisual, 12, 7, len * 2 - 90, w + 31, y + 14, glowMat)
}
box(shipVisual, 2100, 42, 14500, 0, 954, 0, deckMat)
box(shipVisual, 2050, 22, 14400, 0, 982, 0, hullBrightMat)

// Side windows at true scale. Points keep tens of thousands of 2 m rooms fine-grained.
const sideWindowPositions = [], sideWindowColors = []
for (let tier = 0; tier < 12; tier++) {
  const w = tierWidths[tier], zLim = 7440 - tier * 115
  for (let floor = 0; floor < 5; floor++) for (let z = -zLim; z <= zLim; z += 18) {
    const y = 252 + tier * 58 + 10 + floor * 10
    sideWindowPositions.push(w + 20, y, z + ((floor + tier) % 2) * 7)
    const district = Math.sin(z * .0017 + tier * 2.1) * .5 + .5, lit = rand() > (.18 + district * .22)
    const c = colorFrom(lit ? (rand() > .68 ? '#bce7d5' : '#e5e2bc') : '#3f766f'); sideWindowColors.push(c.r, c.g, c.b)
  }
}
const sideWindowGeo = new T.BufferGeometry()
sideWindowGeo.setAttribute('position', new T.Float32BufferAttribute(sideWindowPositions, 3))
sideWindowGeo.setAttribute('color', new T.Float32BufferAttribute(sideWindowColors, 3))
const sideWindowMat = new T.PointsMaterial({ size: 18, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: .92, depthWrite: false })
shipVisual.add(new T.Points(sideWindowGeo, sideWindowMat))

// A second, sparser window field gives the terraces depth from above.
const roofWindowGeo = new T.PlaneGeometry(2, 2), roofWindowMat = new T.MeshBasicMaterial({ color: '#c7eed2', transparent: true, opacity: .74, side: T.DoubleSide })
const roofWindows = new T.InstancedMesh(roofWindowGeo, roofWindowMat, 18000); let roofCount = 0
for (let x = -940; x <= 940; x += 28) for (let z = -7200; z <= 7200; z += 44) {
  if (roofCount >= 18000) break
  dummy.position.set(x, 995, z); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.updateMatrix(); roofWindows.setMatrixAt(roofCount++, dummy.matrix)
}
roofWindows.count = roofCount; roofWindows.instanceMatrix.needsUpdate = true; shipVisual.add(roofWindows)

// District buildings in ten-ish silhouettes, several thousand instances.
function instanceBoxes(records, geometry, material) {
  const mesh = new T.InstancedMesh(geometry, material, records.length)
  records.forEach((r, i) => { dummy.position.set(r.x, r.y, r.z); dummy.rotation.set(0, r.a, 0); dummy.scale.set(r.w, r.h, r.d); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix) })
  mesh.instanceMatrix.needsUpdate = true; shipVisual.add(mesh); return mesh
}
const low = [], round = [], roof = []
for (let i = 0; i < 2600; i++) {
  const x = -960 + rand() * 1920, z = -7200 + rand() * 14400, r = rand(), h = r > .965 ? 560 + rand() * 260 : r > .82 ? 260 + rand() * 210 : 45 + rand() * 190
  const w = 70 + rand() * 170, d = 70 + rand() * 190
  const rec = { x, y: 1010 + h / 2, z, w, h, d, a: (rand() - .5) * .18 }
  ;(i % 6 === 0 ? round : i % 7 === 0 ? roof : low).push(rec)
}
instanceBoxes(low, new T.BoxGeometry(1, 1, 1), cityMat)
instanceBoxes(round, new T.CylinderGeometry(.5, .5, 1, 12), cityAltMat)
instanceBoxes(roof, new T.ConeGeometry(.55, 1, 6), roofMat)
const districtWindowPos = [], districtWindowCol = []
for (const r of [...low, ...round, ...roof]) {
  const floors = Math.max(2, Math.floor(r.h / 42))
  for (let f = 0; f < floors; f++) for (let j = 0; j < 5; j++) {
    districtWindowPos.push(r.x + r.w * .5 + 3, 1010 + f * 42 + 16, r.z - r.d * .35 + j * r.d * .17)
    const lit = rand() > .24, c = colorFrom(lit ? (rand() > .65 ? '#d7eed0' : '#ebdfb7') : '#3d6f6d'); districtWindowCol.push(c.r, c.g, c.b)
  }
}
const districtWindowGeo = new T.BufferGeometry(); districtWindowGeo.setAttribute('position', new T.Float32BufferAttribute(districtWindowPos, 3)); districtWindowGeo.setAttribute('color', new T.Float32BufferAttribute(districtWindowCol, 3))
shipVisual.add(new T.Points(districtWindowGeo, new T.PointsMaterial({ size: 10, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: .85, depthWrite: false })))
// Setbacks with rounded corners, the few towers that say kilometres instead of houses.
const towers = [[-520, -3000, 700], [300, -1450, 820], [-260, 350, 640], [460, 2300, 760], [-430, 4300, 680]]
for (const [x, z, h] of towers) {
  for (let level = 0; level < 4; level++) {
    const hh = 136, r = 230 - level * 28, c = new T.Mesh(new T.CylinderGeometry(r, r + 16, hh, 16), towerMat)
    c.position.set(x, 1005 + level * 150 + hh / 2, z); shipVisual.add(c)
    const belt = new T.Mesh(new T.CylinderGeometry(r + 9, r + 9, 8, 16), greenMat); belt.position.set(x, 1005 + level * 150 + 8, z); shipVisual.add(belt)
  }
  const crown = new T.Mesh(new T.CylinderGeometry(78, 120, 34, 16), hullBrightMat); crown.position.set(x, 1005 + 4 * 150 + 20, z); shipVisual.add(crown)
}

// Avenue lamps every 40 m, plus side promenade lamps on all twelve tiers.
const lampGeo = new T.SphereGeometry(10, 6, 4), lampCount = 1700, lamps = new T.InstancedMesh(lampGeo, mintLightMat, lampCount)
let lampIndex = 0
for (let z = -7400; z <= 7400 && lampIndex < lampCount; z += 40) for (const x of [-760, 0, 760]) {
  dummy.position.set(x, 1022, z); dummy.scale.setScalar(1 + (Math.abs(x) / 760) * .2); dummy.updateMatrix(); lamps.setMatrixAt(lampIndex++, dummy.matrix)
}
for (let tier = 0; tier < 12 && lampIndex < lampCount; tier++) for (let z = -7200; z <= 7200 && lampIndex < lampCount; z += 52) {
  dummy.position.set(tierWidths[tier] + 25, 250 + tier * 58, z); dummy.scale.setScalar(.75); dummy.updateMatrix(); lamps.setMatrixAt(lampIndex++, dummy.matrix)
}
lamps.count = lampIndex; lamps.instanceMatrix.needsUpdate = true; shipVisual.add(lamps)

// City landmarks.
const stadium = new T.Mesh(new T.CylinderGeometry(560, 610, 110, 32), mat(C.stadium, .72, .08)); stadium.position.set(-350, 1530, 1300); shipVisual.add(stadium)
box(shipVisual, 800, 12, 470, -350, 1590, 1300, new T.MeshBasicMaterial({ color: '#89dca5' }))
for (const x of [-720, 20]) box(shipVisual, 12, 8, 470, x, 1600, 1300, hullBrightMat)
const station = new T.Mesh(new T.CylinderGeometry(470, 470, 150, 12), glassMat); station.position.set(420, 1510, -1150); shipVisual.add(station)
const stationRoof = new T.Mesh(new T.CylinderGeometry(490, 490, 12, 12), new T.MeshBasicMaterial({ color: '#b9f2d4', transparent: true, opacity: .8 })); stationRoof.position.set(420, 1590, -1150); shipVisual.add(stationRoof)
const lake = new T.Mesh(new T.CircleGeometry(330, 32), new T.MeshBasicMaterial({ color: C.water, transparent: true, opacity: .8 })); lake.rotation.x = -Math.PI / 2; lake.scale.set(1.3, .58, 1); lake.position.set(-560, 1488, -2700); shipVisual.add(lake)
const parkTreeMesh = new T.InstancedMesh(new T.ConeGeometry(1, 1, 6), mat('#6da77d', .9, 0), 46)
for (let i = 0; i < 46; i++) { dummy.position.set(-1100 + rand() * 1080, 1125, -3150 + rand() * 900); dummy.scale.set(26 + rand() * 20, 120 + rand() * 80, 26 + rand() * 20); dummy.updateMatrix(); parkTreeMesh.setMatrixAt(i, dummy.matrix) }
parkTreeMesh.instanceMatrix.needsUpdate = true; shipVisual.add(parkTreeMesh)
for (const z of [-3650, -3450, -3250]) { const theatre = new T.Mesh(new T.CylinderGeometry(160, 190, 160, 18), hullBrightMat); theatre.position.set(560, 1080, z); shipVisual.add(theatre); box(shipVisual, 44, 85, 12, 560, 1060, z + 178, glowMat) }

// Main turrets are 700 m across, with 200 m port doors on the cliff.
const turrets = [], gunGlow = []
for (const z of [-5400, -2700, 0, 2700, 5400]) {
  const base = new T.Mesh(new T.CylinderGeometry(350, 390, 120, 24), greenMat); base.position.set(850, 1075, z); shipVisual.add(base)
  const cap = new T.Mesh(new T.CylinderGeometry(250, 280, 50, 24), hullBrightMat); cap.position.set(850, 1145, z); shipVisual.add(cap)
  const barrel = new T.Mesh(new T.CylinderGeometry(55, 70, 700, 12), hullBrightMat); barrel.rotation.z = Math.PI / 2; barrel.position.set(1320, 1100, z); shipVisual.add(barrel)
  const door = box(shipVisual, 32, 205, 200, 1450, 520, z, deepMat)
  box(shipVisual, 18, 228, 220, 1474, 520, z, greenMat)
  const flash = new T.Mesh(new T.SphereGeometry(125, 12, 8), fireMat); flash.scale.set(1.8, .65, .65); flash.position.set(1870, 1100, z); flash.visible = false; shipVisual.add(flash)
  const ray = line([new T.Vector3(1510, 1100, z), new T.Vector3(2450, 1100, z)], new T.LineBasicMaterial({ color: '#e4f5d1', transparent: true, opacity: .9, blending: T.AdditiveBlending })); ray.visible = false; shipVisual.add(ray)
  const glow = box(shipVisual, 70, 20, 820, 1300, 970, z, new T.MeshBasicMaterial({ color: '#bceec6', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); gunGlow.push(glow)
  turrets.push({ z, door, flash, ray })
}
const sideBurn = box(shipVisual, 20, 24, 15000, 1510, 520, 0, new T.MeshBasicMaterial({ color: '#c9edc7', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }))

// A row of ordinary 180 m craft beside her makes the metre ladder visible.
const fleet = new T.Group(); scene.add(fleet)
const fleetHull = new T.InstancedMesh(new T.BoxGeometry(180, 24, 44), greenMat, 15)
const fleetCab = new T.InstancedMesh(new T.BoxGeometry(68, 18, 30), hullBrightMat, 15)
const fleetLamp = new T.InstancedMesh(new T.BoxGeometry(12, 12, 20), glowMat, 15)
for (let i = 0; i < 15; i++) {
  const x = 1900 + (i % 3) * 230, y = 770 + (i % 4) * 55, z = -6200 + i * 880
  dummy.position.set(x, y, z); dummy.rotation.set(0, i % 2 ? .04 : -.03, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); fleetHull.setMatrixAt(i, dummy.matrix)
  dummy.position.set(x, y + 22, z - 4); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); fleetCab.setMatrixAt(i, dummy.matrix)
  dummy.position.set(x, y + 40, z - 10); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); fleetLamp.setMatrixAt(i, dummy.matrix)
}
fleetHull.instanceMatrix.needsUpdate = true; fleetCab.instanceMatrix.needsUpdate = true; fleetLamp.instanceMatrix.needsUpdate = true; fleet.add(fleetHull, fleetCab, fleetLamp)
const tenderMesh = new T.InstancedMesh(new T.BoxGeometry(42, 12, 18), greenMat, 9)
for (let i = 0; i < 9; i++) { dummy.position.set(2450 + (i % 3) * 38, 610 + (i % 3) * 22, -4200 + i * 900); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); tenderMesh.setMatrixAt(i, dummy.matrix) }
tenderMesh.instanceMatrix.needsUpdate = true; fleet.add(tenderMesh)

// Small 180 m ship crosses under the bow and fires once.
const scout = new T.Group(); scene.add(scout)
box(scout, 180, 42, 62, 0, 0, 0, greenMat); box(scout, 70, 30, 44, 0, 32, -4, hullBrightMat); box(scout, 20, 18, 36, 0, 65, -8, glowMat)
const scoutShot = line([new T.Vector3(), new T.Vector3()], new T.LineBasicMaterial({ color: '#d5f5db', transparent: true, opacity: .9, blending: T.AdditiveBlending })); scoutShot.visible = false; scene.add(scoutShot)
const wreck = new T.Group(); wreck.visible = false; scene.add(wreck)
for (let i = 0; i < 14; i++) { const p = box(wreck, 18 + rand() * 42, 10 + rand() * 24, 18 + rand() * 42, 0, 0, 0, fireMat); p.userData.a = rand() * Math.PI * 2; p.userData.r = 40 + rand() * 150; }

// Fire smoke is slow, sparse weather, not a fast particle puff.
const smokeGeo = new T.SphereGeometry(1, 8, 5), smoke = new T.InstancedMesh(smokeGeo, smokeMat, 72)
for (let i = 0; i < 72; i++) { dummy.position.set(1450 + rand() * 850, 550 + rand() * 900, -6200 + rand() * 12400); dummy.scale.set(80 + rand() * 220, 50 + rand() * 160, 80 + rand() * 260); dummy.updateMatrix(); smoke.setMatrixAt(i, dummy.matrix) }
smoke.instanceMatrix.needsUpdate = true; smoke.visible = false; shipVisual.add(smoke)

// The order grid is thread-thin and appears only while an order is chosen.
const gridGroup = new T.Group(); gridGroup.visible = false; scene.add(gridGroup)
const gridMat = new T.LineBasicMaterial({ color: '#a9e1cd', transparent: true, opacity: .28 })
const gridPts = []
for (let x = -1200; x <= 1200; x += 200) gridPts.push(new T.Vector3(x, 1010, -7600), new T.Vector3(x, 1010, 7600))
for (let z = -7600; z <= 7600; z += 200) gridPts.push(new T.Vector3(-1200, 1010, z), new T.Vector3(1200, 1010, z))
gridGroup.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(gridPts), gridMat))
const markerMat = new T.MeshBasicMaterial({ color: '#d9f3d2', transparent: true, opacity: .84, side: T.DoubleSide })
const markerGeo = new T.RingGeometry(90, 104, 24)
const markers = [0, 1].map(() => { const m = new T.Mesh(markerGeo, markerMat); m.rotation.x = -Math.PI / 2; m.position.y = 1012; gridGroup.add(m); return m })
const routeLine = line([new T.Vector3(), new T.Vector3()], new T.LineBasicMaterial({ color: '#d1f1d4', transparent: true, opacity: .7 })); gridGroup.add(routeLine)

// Orders retain the previous interaction contract.
let now = 0, timeShift = 0, orderId = 0, muted = false, fixed = q.has('clock') || q.has('t')
const commands = [], durations = { port: 3.25, starboard: 3.25, ahead: 3.7, fire: 3.35 }
const labels = { port: 'PORT', starboard: 'STARBOARD', ahead: 'AHEAD', fire: 'FIRE' }, pose0 = { x: 0, z: 0, heading: 0 }
function tailPose() { let p = { ...pose0 }; for (const c of commands) p = c.to; return p }
function makeTo(from, type) { const p = { ...from }; if (type === 'port') p.heading -= .12; if (type === 'starboard') p.heading += .12; if (type === 'ahead') { p.x += Math.sin(p.heading) * 620; p.z += Math.cos(p.heading) * 620 } return p }
function ease(t) { return t * t * (3 - 2 * t) }
function issue(type) { const from = tailPose(), start = Math.max(now, commands.at(-1)?.end ?? now), duration = durations[type]; commands.push({ id: ++orderId, type, start, end: start + duration, from, to: makeTo(from, type) }); bell(); if (type === 'fire') enginePulse(); updateStatus() }
function poseAt(t) { let p = { ...pose0 }; for (const c of commands) { if (t <= c.start) break; const f = Math.min(1, Math.max(0, (t - c.start) / (c.end - c.start))), e = ease(f); if (c.type === 'port' || c.type === 'starboard') p.heading = c.from.heading + (c.to.heading - c.from.heading) * e; else if (c.type === 'ahead') { p.x = c.from.x + (c.to.x - c.from.x) * e; p.z = c.from.z + (c.to.z - c.from.z) * e; p.heading = c.from.heading } else p = { ...c.to } } return p }
function activeAt(t) { return commands.find((c) => t >= c.start && t < c.end) }
function bow(p) { return new T.Vector3(p.x + Math.sin(p.heading) * 8000, 1012, p.z + Math.cos(p.heading) * 8000) }
function updateGrid(t) {
  const active = activeAt(t), next = active ? commands.find((c) => c.start >= active.end - .001) : commands.find((c) => c.start >= t)
  gridGroup.visible = !!(active || next)
  if (!gridGroup.visible) return
  const a = active ? active.to : next.to, b = next && next !== active ? next.to : null, p = bow(poseAt(t)), pa = bow(a)
  markers[0].position.copy(pa); markers[0].visible = true
  if (b) { markers[1].position.copy(bow(b)); markers[1].visible = true; routeLine.geometry.setFromPoints([p, pa, bow(b)]) } else { markers[1].visible = false; routeLine.geometry.setFromPoints([p, pa]) }
}

let audio = null
function ensureAudio() { if (muted) return null; try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); return audio } catch { return null } }
function tone(freq, when, dur, gain = .04, type = 'sine') { const a = ensureAudio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(freq, when); g.gain.setValueAtTime(.0001, when); g.gain.exponentialRampToValueAtTime(gain, when + .018); g.gain.exponentialRampToValueAtTime(.0001, when + dur); o.connect(g).connect(a.destination); o.start(when); o.stop(when + dur + .04) }
function bell() { const a = ensureAudio(); if (!a) return; tone(176, a.currentTime, .18, .07); tone(264, a.currentTime + .055, .035, .035) }
function enginePulse() { const a = ensureAudio(); if (!a) return; tone(42, a.currentTime, 1.7, .08, 'triangle'); tone(63, a.currentTime + .18, 2.1, .04) }
function gunSound(i) { const a = ensureAudio(); if (!a) return; const t = a.currentTime; tone(66 - i * 1.4, t, .25, .13, 'sawtooth'); tone(108, t + .13, .42, .045, 'triangle') }
let fired = new Set()
function animate(t) {
  const p = poseAt(t), active = activeAt(t)
  shipRoot.position.set(p.x, 0, p.z); shipRoot.rotation.y = p.heading
  const turnHeel = active?.type === 'fire' ? Math.sin(Math.min(1, Math.max(0, (t - active.start) / (active.end - active.start))) * Math.PI) * .018 : 0
  shipVisual.rotation.z += (turnHeel - shipVisual.rotation.z) * .12
  const scoutT = ((t * .025) % 1 + 1) % 1, sx = -2100 + scoutT * 4200
  scout.position.set(sx, 880, 8250); scout.rotation.y = Math.PI / 2
  const hit = scoutT > .88; scout.visible = !hit; wreck.visible = hit; wreck.position.set(1800, 880, 8250); wreck.children.forEach((m) => { m.position.set(Math.cos(m.userData.a + t * .15) * m.userData.r, Math.sin(t * .2 + m.userData.a) * 40, Math.sin(m.userData.a + t * .15) * m.userData.r) })
  scoutShot.visible = scoutT > .57 && scoutT < .9; if (scoutShot.visible) scoutShot.geometry.setFromPoints([new T.Vector3(sx, 930, 8250), new T.Vector3(1320, 950, 7750)])
  let gunPulse = 0
  for (let i = 0; i < turrets.length; i++) {
    const f = turrets[i], pulse = active?.type === 'fire' ? (t - active.start) / (active.end - active.start) : -1, at = i / 6.8
    f.flash.visible = false; f.ray.visible = false; f.door.scale.y = 1
    if (pulse > at - .09 && pulse < at + .22) f.door.scale.y = pulse < at ? .12 : .04
    if (pulse > at && pulse < at + .13) { const k = 1 - Math.abs(pulse - at - .10) / .08; f.flash.visible = true; f.flash.scale.set(1.8 + k, .65 + k * .4, .65 + k * .4); gunPulse = Math.max(gunPulse, k); const key = active.id + ':' + i; if (!fired.has(key)) { fired.add(key); gunSound(i) } }
    gunGlow[i].material.opacity = 0; gunGlow[i].visible = false
  }
  const fire = active?.type === 'fire' ? Math.max(0, 1 - ((t - active.start) / (active.end - active.start)) * 1.1) : 0
  sideBurn.material.opacity = fire * .64
  sideWindowMat.opacity = .72 + Math.sin(t * 28) * fire * .16
  smoke.visible = commands.some((c) => c.type === 'fire' && t > c.end)
  smoke.position.y = Math.sin(t * .08) * 30; smoke.rotation.y = t * .006
  worldShadow.forEach((s, i) => { s.position.z = -450 + Math.sin(t * .03 + i) * 80; s.traverse((m) => { if (m.material) m.material.opacity = (.13 + fire * (.1 + i * .015)) * (.65 + (m.position.y + 50) * .001) }) })
  updateGrid(t); updateStatus(active)
}
function updateStatus(active = activeAt(now)) { const pending = commands.filter((c) => c.start > now).length; status.textContent = active ? `${labels[active.type]}  ·  ${Math.max(0, Math.ceil((active.end - now) * 10) / 10)}s` : pending ? `${pending} ORDER${pending > 1 ? 'S' : ''} IN THE BELLS` : 'AWAITING ORDER'; orderBar.querySelectorAll('button').forEach((b) => b.classList.toggle('queued', commands.some((c) => c.type === b.dataset.order && c.start > now))) }
function fastForward() { const active = activeAt(now), target = active ? active.end + .001 : commands.length ? Math.max(now, commands.at(-1).end) : now; timeShift = target - simClock.getElapsedTime(); now = target; animate(now) }
orderBar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) issue(b.dataset.order) })
canvas.addEventListener('pointerdown', () => { if (activeAt(now)) fastForward(); else issue('ahead') })
addEventListener('keydown', (e) => { if (e.key === 'm' || e.key === 'M') { muted = !muted; if (audio) muted ? audio.suspend() : audio.resume(); return } if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); fastForward(); return } const k = e.key.toLowerCase(); if (k === 'a' || e.key === 'ArrowLeft') issue('port'); else if (k === 'd' || e.key === 'ArrowRight') issue('starboard'); else if (k === 'w' || e.key === 'ArrowUp') issue('ahead'); else if (k === 'f' || e.key === 'Enter') issue('fire') })

function resize() { width = innerWidth; height = innerHeight; renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); camera.position.set(7200, 1700, 11800); camera.lookAt(0, 420, 0); camera.updateMatrixWorld() }
addEventListener('resize', resize); resize()
if (q.get('scene') === 'fire') issue('fire'); if (q.get('scene') === 'ahead') issue('ahead'); if (q.get('scene') === 'fire') now = +(q.get('clock') ?? q.get('t') ?? 1.7)
window.setClock = (seconds) => { now = +seconds || 0; animate(now); render() }; window.issue = issue; window.fastForward = fastForward
function render() { renderer.render(scene, camera); window.__stats = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles } }
function loop() { const real = simClock.getElapsedTime(); if (!fixed) now = real + timeShift; animate(now); render(); requestAnimationFrame(loop) }
loop()
