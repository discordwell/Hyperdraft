import * as THREE from 'three'
import { buildShip, buildStudentDriver, buildTailgater, buildSchoolBus, buildWideLoad, buildGloria, setDamage, setLightState } from './ships.js'
import { buildRoad, addCoursePreview, addGhostFootprint, addGunSweep, addEnemyPath, addDangerZone, addHitMark } from './road.js'
import { makeEffectsRoot, makeBroadsideRipple, makeHitBurst, makeScrape, makeCrash, makeDeathSmoke, makeTyreMarks, updateEffects, setBrakeGlow } from './effects.js'

const canvas = document.querySelector('#stage')
const help = document.querySelector('#help')
const query = new URLSearchParams(location.search)
const requestedFrame = Number.isFinite(Number(query.get('frame'))) ? Number(query.get('frame')) : 0
const frozenTime = query.has('t') ? Number(query.get('t')) : null
const still = query.get('still') === '1'

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
renderer.setSize(window.innerWidth, window.innerHeight, false)
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(43, window.innerWidth / window.innerHeight, 0.1, 180)
const hemi = new THREE.HemisphereLight(0xf1f4ff, 0x3b356b, 2.35)
const key = new THREE.DirectionalLight(0xfff0cf, 3.4)
const cool = new THREE.DirectionalLight(0x9ddcff, 1.6)
key.castShadow = true
key.shadow.mapSize.set(1024, 1024)
key.shadow.camera.left = -40
key.shadow.camera.right = 40
key.shadow.camera.top = 40
key.shadow.camera.bottom = -40
scene.add(hemi, key, cool)

const frames = [
  { name: 'Side Streets', skyTop: 0xaaa4da, skyBottom: 0x736ba8, road: 0x4b6eae, paint: 0xb8f2dc, light: 0xffedc7, mode: 'side' },
  { name: 'Freeway', skyTop: 0x66b4ee, skyBottom: 0x2d62a4, road: 0x356aa6, paint: 0xffe08a, light: 0xffffff, mode: 'freeway' },
  { name: 'Coast Road', skyTop: 0xf4b0c1, skyBottom: 0xd7789d, road: 0x68528d, paint: 0xffd39b, light: 0xffc17b, mode: 'coast' },
  { name: 'Turn Loop', skyTop: 0x9ca8d7, skyBottom: 0x565c9d, road: 0x405f9a, paint: 0xb8f2dc, light: 0xffe7bb, mode: 'loop' },
  { name: 'Turntable', skyTop: 0x9aa7d0, skyBottom: 0x555d9a, road: 0x3f5f99, paint: 0xb8f2dc, light: 0xffe7bb, mode: 'turntable' },
  { name: 'Silhouettes', skyTop: 0xc2bce2, skyBottom: 0x7d73ad, road: 0x385d98, paint: 0xb8f2dc, light: 0xffe7bb, mode: 'silhouettes' }
]

let root = null
let currentFrame = ((requestedFrame % frames.length) + frames.length) % frames.length
let setup = null
let clock = 0
let lastTime = performance.now()

function makeSky(top, bottom, mode) {
  const geometry = new THREE.SphereGeometry(110, 48, 24)
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { top: { value: new THREE.Color(top) }, bottom: { value: new THREE.Color(bottom) }, time: { value: 0 } },
    vertexShader: 'varying float vY; void main(){vY=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform vec3 top; uniform vec3 bottom; varying float vY; void main(){float t=smoothstep(-0.35,0.8,vY); vec3 c=mix(bottom,top,t); float haze=pow(1.0-abs(vY),5.0); c+=vec3(${mode === 'coast' ? '0.18,0.06,0.07' : mode === 'freeway' ? '0.03,0.06,0.09' : '0.06,0.05,0.13'})*haze; gl_FragColor=vec4(c,1.0);}`
  })
  const sky = new THREE.Mesh(geometry, material)
  sky.name = 'gradient sky dome'
  scene.add(sky)
}

function addMotes(mode) {
  const points = []
  for (let i = 0; i < 180; i++) points.push((Math.random() - 0.5) * 170, 26 + Math.random() * 62, (Math.random() - 0.5) * 170)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  const material = new THREE.PointsMaterial({ color: mode === 'freeway' ? 0xd6f1ff : 0xffe6cf, size: 0.18, transparent: true, opacity: mode === 'freeway' ? 0.35 : 0.48, sizeAttenuation: true })
  const motes = new THREE.Points(geometry, material)
  motes.name = 'pale sky motes'
  scene.add(motes)
}

function addDistantPlace(mode) {
  const place = new THREE.Group()
  place.name = 'distant place depth'
  scene.add(place)
  if (mode === 'side') {
    for (let i = 0; i < 11; i++) {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(3 + i % 4, 0.5, 5 + (i % 3) * 2), new THREE.MeshStandardMaterial({ color: [0x53558f, 0x6778a8, 0x7d6b99][i % 3], roughness: 0.9 }))
      roof.position.set(-42 + i * 8, -1.4, -30 - (i % 4) * 4)
      roof.rotation.y = (i % 2 ? 0.18 : -0.12)
      place.add(roof)
    }
  }
  if (mode === 'freeway') {
    const planet = new THREE.Mesh(new THREE.SphereGeometry(32, 32, 16), new THREE.MeshStandardMaterial({ color: 0x5d8bc1, roughness: 1, transparent: true, opacity: 0.28 }))
    planet.position.set(0, -92, -112)
    place.add(planet)
    for (let i = 0; i < 5; i++) {
      const cloud = new THREE.Mesh(new THREE.SphereGeometry(5 + i, 16, 8), new THREE.MeshBasicMaterial({ color: 0xc8edff, transparent: true, opacity: 0.17 }))
      cloud.scale.set(2.6, 0.28, 1)
      cloud.position.set(-26 + i * 12, 3 + i * 0.4, -34)
      place.add(cloud)
    }
  }
  if (mode === 'coast') {
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(180, 120), new THREE.MeshStandardMaterial({ color: 0x3c6991, roughness: 0.75, metalness: 0.18 }))
    sea.rotation.x = -Math.PI / 2
    sea.position.set(0, -3.1, -38)
    place.add(sea)
    for (let i = 0; i < 12; i++) {
      const cliff = new THREE.Mesh(new THREE.ConeGeometry(2 + (i % 4), 7 + (i % 3) * 3, 6), new THREE.MeshStandardMaterial({ color: [0x67537f, 0x8e6482, 0x47698c][i % 3], roughness: 1 }))
      cliff.position.set(-46 + i * 8, -1.5, -24 - (i % 3) * 4)
      place.add(cliff)
    }
    const sun = new THREE.Mesh(new THREE.SphereGeometry(4.8, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe09b, transparent: true, opacity: 0.9 }))
    sun.position.set(-19, 18, -60)
    place.add(sun)
  }
}

function setLighting(info) {
  key.color.set(info.light)
  key.position.set(info.mode === 'coast' ? -24 : -18, info.mode === 'freeway' ? 42 : 28, 18)
  key.intensity = info.mode === 'freeway' ? 4.2 : 3.2
  cool.color.set(info.mode === 'coast' ? 0xe19bce : 0x9ddcff)
  scene.fog = new THREE.Fog(info.skyBottom, 82, 145)
}

function placeShip(ship, x, z, rotation = 0, scale = 1) {
  ship.position.set(x, 0, z)
  ship.rotation.y = rotation
  ship.scale.setScalar(scale)
  ship.traverse(object => { if (object.isMesh) { object.castShadow = true; object.receiveShadow = true } })
  root.add(ship)
  return ship
}

function buildStage(frame) {
  const info = frames[frame]
  root = new THREE.Group()
  root.name = `frame ${info.name}`
  scene.add(root)
  makeSky(info.skyTop, info.skyBottom, info.mode)
  addMotes(info.mode)
  addDistantPlace(info.mode)
  setLighting(info)
  const road = buildRoad({ paint: info.paint, lane: info.road })
  root.add(road)
  const fx = makeEffectsRoot()
  root.add(fx)

  if (info.mode === 'side') return buildSideScene(info, fx)
  if (info.mode === 'freeway') return buildFreewayScene(info, fx)
  if (info.mode === 'coast') return buildCoastScene(info, fx)
  if (info.mode === 'loop') return buildLoopScene(info, fx)
  if (info.mode === 'turntable') return buildTurntableScene(info, fx)
  return buildSilhouetteScene(info, fx)
}

function setCamera(target = [0, 0, 0], fleet = false) {
  camera.position.set(fleet ? 0 : 0, fleet ? 27 : 27, fleet ? 38 : 35)
  camera.lookAt(new THREE.Vector3(...target))
}

function buildSideScene(info, fx) {
  const player = placeShip(buildStudentDriver({ name: 'player Student Driver' }), -10, 8, -0.12, 1.05)
  const foe = placeShip(buildTailgater({ name: 'enemy Tailgater' }), 9, -6, Math.PI + 0.12, 1.0)
  addCoursePreview(root, [-10, 8], [[-7, 4], [-2, 1], [4, -1]], info.paint)
  addGhostFootprint(root, [4, -1], 6.2, 19, info.paint)
  addGunSweep(root, 1, 9, -6, 10, 0xff9db1, 3)
  addGunSweep(root, -1, -10, 8, 9, info.paint, 4)
  addEnemyPath(root, [[9, -6], [5, -2], [1, -1]], 0xff9db1)
  addDangerZone(root, 1, -1, 7, 5, 0xff6f8b)
  addHitMark(root, 4.0, -1.0, 0xffe08a)
  makeTyreMarks(root, [[-10, 8], [-9, 6], [-7, 4], [-4, 2]], info.paint)
  const broad = makeBroadsideRipple(fx, foe, -1, 0.47, 0xffd39b)
  const hit = makeHitBurst(fx, [4.0, 0.9, -1.0], 0.68, 0xffe08a)
  const scrape = makeScrape(fx, [2, -1], [5, -2], 0.76)
  setCamera([0, 0, 0])
  return { player, foe, broad, hit, scrape }
}

function buildFreewayScene(info, fx) {
  const player = placeShip(buildStudentDriver({ name: 'player Student Driver' }), -11, 8, -0.08, 0.9)
  const bus = placeShip(buildSchoolBus({ name: 'School Bus' }), 1, -3, Math.PI + 0.05, 0.82)
  const wide = placeShip(buildWideLoad({ name: 'Wide Load' }), 12, 8, Math.PI * 0.93, 0.66)
  const courier = placeShip(buildShip('Courier', { name: 'Courier' }), -1, -16, 0.04, 0.72)
  addCoursePreview(root, [-11, 8], [[-7, 7], [-2, 6], [5, 7]], info.paint)
  addGhostFootprint(root, [5, 7], 6.2, 19, info.paint)
  addGunSweep(root, -1, 1, -3, 9, 0xffe08a, 4)
  addEnemyPath(root, [[1, -3], [5, 2], [8, 7]], 0xff9db1)
  addDangerZone(root, 5, 2, 8, 5, 0xff6f8b)
  const broad = makeBroadsideRipple(fx, bus, 1, 0.42, 0xffe08a)
  const hit = makeHitBurst(fx, [5, 1.0, 2], 0.64, 0xffd39b)
  setCamera([0, 0, 0])
  return { player, foe: bus, wide, courier, broad, hit }
}

function buildCoastScene(info, fx) {
  const player = placeShip(buildStudentDriver({ name: 'player Student Driver' }), -11, 8, -0.12, 0.86)
  const gloria = placeShip(buildGloria({ name: 'Gloria overtaking' }), 10, -4, Math.PI + 0.02, 0.58)
  const courier = placeShip(buildShip('Courier', { name: 'Courier' }), -3, -15, 0.06, 0.74)
  addCoursePreview(root, [-11, 8], [[-7, 7], [-3, 3], [3, 0], [8, -2]], info.paint)
  addGhostFootprint(root, [8, -2], 5.5, 17, info.paint)
  addGunSweep(root, -1, 10, -4, 10, 0xff9db1, 5)
  addEnemyPath(root, [[10, -4], [6, -1], [2, 0]], 0xff9db1)
  addDangerZone(root, 2, 0, 7, 5, 0xff6f8b)
  addHitMark(root, 5.2, -1.0, 0xffe08a)
  const broad = makeBroadsideRipple(fx, gloria, -1, 0.37, 0xffd39b)
  const hit = makeHitBurst(fx, [5.2, 0.9, -1], 0.6, 0xffe08a)
  const scrape = makeScrape(fx, [3, 0], [7, -2], 0.7)
  setCamera([0, 0, 0])
  return { player, foe: gloria, courier, broad, hit, scrape }
}

function buildLoopScene(info, fx) {
  const player = placeShip(buildStudentDriver({ name: 'loop Student Driver' }), -9, 6, -0.12, 0.98)
  const foe = placeShip(buildTailgater({ name: 'loop Tailgater' }), 8, -4, Math.PI + 0.1, 0.98)
  addCoursePreview(root, [-9, 6], [[-6, 4], [-1, 1], [4, -1]], info.paint)
  addGhostFootprint(root, [4, -1], 6.2, 19, info.paint)
  addGunSweep(root, -1, -9, 6, 9, info.paint, 4)
  addGunSweep(root, 1, 8, -4, 10, 0xff9db1, 3)
  const broad = makeBroadsideRipple(fx, player, 1, 0.42, info.paint)
  const hit = makeHitBurst(fx, [3.5, 1.0, -1], 0.64, 0xffe08a)
  const crash = makeCrash(fx, [5.0, 0.8, -2], 0.72)
  const smoke = makeDeathSmoke(fx, foe, 0.82)
  setCamera([0, 0, 0])
  return { player, foe, broad, hit, crash, smoke }
}

function makeSilhouetteMaterial(color = 0x29345f) {
  return new THREE.MeshBasicMaterial({ color, side: THREE.FrontSide })
}

function flattenShip(ship, color) {
  const silhouette = makeSilhouetteMaterial(color)
  ship.traverse(object => { if (object.isMesh) object.material = silhouette })
  return ship
}

function buildTurntableScene(info, fx) {
  const fleet = new THREE.Group()
  fleet.name = 'all ships turntable'
  root.add(fleet)
  const names = ['Student Driver', 'Tailgater', 'Sunday Driver', 'Big Rig', 'Courier', 'Camper', 'School Bus', 'Wide Load', 'Gloria']
  names.forEach((name, index) => {
    const angle = index / names.length * Math.PI * 2
    const ship = buildShip(name, { name: `${name} turntable` })
    ship.position.set(Math.cos(angle) * 14, 0, Math.sin(angle) * 14)
    ship.rotation.y = -angle + Math.PI / 2
    ship.scale.setScalar(name === 'Gloria' ? 0.34 : name === 'Big Rig' || name === 'Wide Load' ? 0.37 : 0.43)
    fleet.add(ship)
  })
  const ring = new THREE.Mesh(new THREE.RingGeometry(13.6, 13.9, 64), new THREE.MeshBasicMaterial({ color: info.paint, transparent: true, opacity: 0.46, side: THREE.DoubleSide }))
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.08
  root.add(ring)
  setCamera([0, 0, 0], true)
  return { fleet }
}

function buildSilhouetteScene(info, fx) {
  const gallery = new THREE.Group()
  gallery.name = '40 pixel silhouettes and enlarged silhouettes'
  root.add(gallery)
  const names = ['Student Driver', 'Tailgater', 'Sunday Driver', 'Big Rig', 'Courier', 'Camper', 'School Bus', 'Wide Load', 'Gloria']
  names.forEach((name, index) => {
    const ship = flattenShip(buildShip(name, { name: `${name} silhouette` }), 0x273560)
    ship.position.set(-17 + (index % 5) * 6.1, 0, 6 - Math.floor(index / 5) * 7)
    ship.rotation.y = Math.PI
    ship.scale.setScalar(name === 'Gloria' ? 0.18 : 0.23)
    gallery.add(ship)
  })
  const enlarged = ['Student Driver', 'Tailgater', 'Gloria']
  enlarged.forEach((name, index) => {
    const ship = flattenShip(buildShip(name, { name: `${name} enlarged silhouette` }), 0x1f2d57)
    ship.position.set(12, 0, 8 - index * 8)
    ship.rotation.y = Math.PI * 0.92
    ship.scale.setScalar(name === 'Gloria' ? 0.32 : 0.37)
    gallery.add(ship)
  })
  setCamera([0, 0, 0])
  return { gallery }
}

function createFrame(index) {
  if (root) scene.remove(root)
  scene.children.filter(child => child.name === 'gradient sky dome' || child.name === 'pale sky motes' || child.name === 'distant place depth').forEach(child => scene.remove(child))
  currentFrame = (index + frames.length) % frames.length
  setup = buildStage(currentFrame)
  return setup
}

function animate(now) {
  const delta = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  clock += delta
  const phase = frozenTime === null ? ((clock / 8) % 1) : (((frozenTime / 8) % 1) + 1) % 1
  const info = frames[currentFrame]
  const player = setup?.player
  const foe = setup?.foe
  if (player && info.mode !== 'turntable' && info.mode !== 'silhouettes') {
    const from = info.mode === 'coast' ? [-11, 8] : info.mode === 'freeway' ? [-11, 8] : [-10, 8]
    const to = info.mode === 'coast' ? [8, -2] : info.mode === 'freeway' ? [5, 7] : [4, -1]
    const move = THREE.MathUtils.smoothstep(phase, 0.14, 0.48)
    player.position.x = THREE.MathUtils.lerp(from[0], to[0], move)
    player.position.z = THREE.MathUtils.lerp(from[1], to[1], move)
    player.rotation.z = Math.sin(phase * Math.PI * 2) * 0.035
    setLightState(player, { left: true, time: clock, brake: phase > 0.78 })
    setBrakeGlow(player, phase > 0.78)
  }
  if (foe && info.mode !== 'silhouettes' && info.mode !== 'turntable') {
    foe.rotation.z = Math.sin(phase * Math.PI * 2 + 1) * 0.026
    if (info.mode === 'coast') foe.position.x = 10 - THREE.MathUtils.smoothstep(phase, 0.22, 0.78) * 6
    setLightState(foe, { right: true, time: clock })
    setDamage(foe, phase > 0.73 ? 0.6 : 0)
  }
  if (setup?.fleet) setup.fleet.rotation.y = phase * Math.PI * 2
  updateEffects(root, phase)
  if (still) { renderer.render(scene, camera); return }
  renderer.render(scene, camera)
  requestAnimationFrame(animate)
}

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight, false)
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
})
window.addEventListener('keydown', event => {
  if (event.key.toLowerCase() === 'h') help.classList.toggle('visible')
  if (event.key === 'ArrowRight') { createFrame(currentFrame + 1); if (still) renderer.render(scene, camera) }
  if (event.key === 'ArrowLeft') { createFrame(currentFrame - 1); if (still) renderer.render(scene, camera) }
  if (event.key === ' ') { clock = 0; lastTime = performance.now() }
})

createFrame(currentFrame)
window.__broadside = { scene, camera, renderer, frames, createFrame }
requestAnimationFrame(animate)
