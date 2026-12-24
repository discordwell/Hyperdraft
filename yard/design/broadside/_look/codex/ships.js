import * as THREE from 'three'

const M = {}
const COLORS = {
  lavender: 0x6d5fa6,
  lilac: 0x9f91d2,
  teal: 0x2d8b91,
  mint: 0x8bd7c3,
  cream: 0xf4dfaf,
  butter: 0xffe08a,
  rose: 0xc85a7a,
  pink: 0xf29bb5,
  blue: 0x315c9d,
  navy: 0x203663,
  steel: 0xc9d7df,
  chrome: 0xf2fbf5,
  glass: 0x7fd9e7,
  red: 0xff647e,
  white: 0xf9fbef,
  soot: 0x3a355f
}

function material(name, color, options = {}) {
  const key = `${name}-${color}-${JSON.stringify(options)}`
  if (!M[key]) {
    M[key] = new THREE.MeshStandardMaterial({
      color,
      roughness: options.roughness ?? 0.5,
      metalness: options.metalness ?? 0.22,
      emissive: options.emissive ?? 0x000000,
      emissiveIntensity: options.emissiveIntensity ?? 0,
      transparent: options.transparent ?? false,
      opacity: options.opacity ?? 1,
      side: THREE.FrontSide
    })
  }
  return M[key]
}

function box(parent, name, size, color, position = [0, 0, 0], options = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material(name, color, options))
  mesh.name = name
  mesh.position.set(...position)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function cylinder(parent, name, radius, height, color, position = [0, 0, 0], rotation = [0, 0, 0], segments = 12, options = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.96, height, segments), material(name, color, options))
  mesh.name = name
  mesh.position.set(...position)
  mesh.rotation.set(...rotation)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function torus(parent, name, radius, tube, color, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 24), material(name, color, { metalness: 0.8, roughness: 0.18 }))
  mesh.name = name
  mesh.position.set(...position)
  mesh.rotation.set(...rotation)
  parent.add(mesh)
  return mesh
}

function extrudedHull(parent, name, length, width, height, color, options = {}) {
  const shape = new THREE.Shape()
  const x = width / 2
  const y = height / 2
  shape.moveTo(-x + 0.34, -y)
  shape.lineTo(x - 0.34, -y)
  shape.quadraticCurveTo(x, -y, x, -y + 0.34)
  shape.lineTo(x, y - 0.34)
  shape.quadraticCurveTo(x, y, x - 0.34, y)
  shape.lineTo(-x + 0.34, y)
  shape.quadraticCurveTo(-x, y, -x, y - 0.34)
  shape.lineTo(-x, -y + 0.34)
  shape.quadraticCurveTo(-x, -y, -x + 0.34, -y)
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: true, bevelSegments: 2, bevelSize: options.bevel ?? 0.24, bevelThickness: options.bevel ?? 0.24, curveSegments: 2 })
  geometry.translate(0, 0, -length / 2)
  const mesh = new THREE.Mesh(geometry, material(name, color, { metalness: options.metalness ?? 0.38, roughness: options.roughness ?? 0.43 }))
  mesh.name = name
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function wedgeHull(parent, name, length, width, height, color) {
  const shape = new THREE.Shape()
  shape.moveTo(-width * 0.5, -height * 0.5)
  shape.lineTo(width * 0.5, -height * 0.5)
  shape.lineTo(width * 0.44, height * 0.5)
  shape.lineTo(-width * 0.44, height * 0.5)
  shape.closePath()
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.18, bevelThickness: 0.18, curveSegments: 2 })
  geometry.translate(0, 0, -length / 2)
  const mesh = new THREE.Mesh(geometry, material(name, color, { metalness: 0.42, roughness: 0.42 }))
  mesh.name = name
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function glow(parent, name, color, position, radius = 0.18) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), material(name, color, { emissive: color, emissiveIntensity: 3.3, roughness: 0.2 }))
  mesh.name = name
  mesh.position.set(...position)
  parent.add(mesh)
  const lamp = new THREE.PointLight(color, 2.4, 9, 2)
  lamp.name = `${name} light`
  lamp.position.set(...position)
  parent.add(lamp)
  return mesh
}

function addLights(parent, length, width) {
  const headlights = new THREE.Group()
  headlights.name = 'headlights'
  parent.add(headlights)
  glow(headlights, 'headlamp L', COLORS.white, [-width * 0.28, 0.7, -length * 0.5 + 0.45], 0.2)
  glow(headlights, 'headlamp R', COLORS.white, [width * 0.28, 0.7, -length * 0.5 + 0.45], 0.2)

  const brakes = new THREE.Group()
  brakes.name = 'brake lights'
  parent.add(brakes)
  glow(brakes, 'brake L', COLORS.red, [-width * 0.32, 0.74, length * 0.5 - 0.45], 0.17)
  glow(brakes, 'brake R', COLORS.red, [width * 0.32, 0.74, length * 0.5 - 0.45], 0.17)

  const left = new THREE.Group()
  left.name = 'left turn signals'
  parent.add(left)
  glow(left, 'left signal', COLORS.butter, [-width * 0.5, 0.72, -length * 0.36], 0.15)
  const right = new THREE.Group()
  right.name = 'right turn signals'
  parent.add(right)
  glow(right, 'right signal', COLORS.butter, [width * 0.5, 0.72, -length * 0.36], 0.15)
}

function addRubbingStrakes(parent, length, width, color = COLORS.steel) {
  for (const side of [-1, 1]) {
    box(parent, side < 0 ? 'left rubbing strake' : 'right rubbing strake', [0.22, 0.46, length * 0.78], color, [side * (width / 2 + 0.14), 0.25, 0], { metalness: 0.7, roughness: 0.23 })
    box(parent, side < 0 ? 'left bumper belt' : 'right bumper belt', [0.3, 0.82, length * 0.56], COLORS.soot, [side * (width / 2 + 0.23), 0.12, 0.2], { metalness: 0.45, roughness: 0.35 })
  }
}

function addWindows(parent, length, width, height, color = COLORS.glass, rows = 2, count = 30) {
  const geometry = new THREE.BoxGeometry(0.11, 0.35, 0.52)
  const mesh = new THREE.InstancedMesh(geometry, material('lit window', color, { emissive: color, emissiveIntensity: 0.42, roughness: 0.23 }), count * rows * 2)
  mesh.name = 'hundreds of lit windows'
  const dummy = new THREE.Object3D()
  let i = 0
  for (let row = 0; row < rows; row++) {
    const y = height * 0.55 + row * 0.48
    for (let n = 0; n < count; n++) {
      const z = -length * 0.42 + (n / Math.max(1, count - 1)) * length * 0.84
      for (const side of [-1, 1]) {
        dummy.position.set(side * (width / 2 + 0.018), y, z)
        dummy.updateMatrix()
        mesh.setMatrixAt(i++, dummy.matrix)
      }
    }
  }
  mesh.instanceMatrix.needsUpdate = true
  parent.add(mesh)
}

function addEngines(parent, length, width, count = 2) {
  const group = new THREE.Group()
  group.name = 'whitewall drum engines'
  parent.add(group)
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * 1.15
    cylinder(group, 'engine drum', 0.72, 1.06, COLORS.steel, [x, 1.45, length * 0.35], [0, 0, 0], 14, { metalness: 0.8, roughness: 0.2 })
    torus(group, 'whitewall', 0.64, 0.12, COLORS.white, [x, 1.45, length * 0.35], [0, 0, 0])
  }
}

function addFunnels(parent, positions, colors = [COLORS.steel, COLORS.mint]) {
  const funnels = new THREE.Group()
  funnels.name = 'funnels'
  parent.add(funnels)
  positions.forEach((position, i) => {
    cylinder(funnels, `funnel ${i + 1}`, 0.37, 1.35, colors[i % colors.length], position, [0, 0, 0], 12, { metalness: 0.72, roughness: 0.2 })
    cylinder(funnels, `funnel cap ${i + 1}`, 0.48, 0.13, COLORS.soot, [position[0], position[1] + 0.7, position[2]], [0, 0, 0], 12, { metalness: 0.52 })
  })
}

function addGuns(parent, length, width, height, count = 3, color = COLORS.cream) {
  const groups = { left: new THREE.Group(), right: new THREE.Group() }
  groups.left.name = 'left guns'
  groups.right.name = 'right guns'
  parent.add(groups.left, groups.right)
  for (let i = 0; i < count; i++) {
    const z = -length * 0.34 + i * (length * 0.18)
    for (const [side, group] of [[-1, groups.left], [1, groups.right]]) {
      const gun = new THREE.Group()
      gun.name = `${side < 0 ? 'left' : 'right'} gun ${i + 1}`
      gun.position.set(side * (width / 2 + 0.32), height * 0.48, z)
      group.add(gun)
      box(gun, 'gun casemate', [0.64, 0.68, 1.1], COLORS.soot, [0, 0, 0], { metalness: 0.56, roughness: 0.3 })
      cylinder(gun, 'thick gun barrel', 0.2, 2.35, color, [side * 1.05, 0.04, 0], [0, 0, Math.PI / 2], 12, { metalness: 0.72, roughness: 0.2 })
      glow(gun, 'gun muzzle glow', COLORS.white, [side * 2.2, 0.04, 0], 0.11)
    }
  }
}

function addRailings(parent, length, width, height) {
  const rail = new THREE.Group()
  rail.name = 'tiny railings and ladders'
  parent.add(rail)
  for (const side of [-1, 1]) {
    box(rail, 'top railing', [0.07, 0.07, length * 0.42], COLORS.chrome, [side * (width / 2 + 0.05), height + 1.05, length * 0.06], { metalness: 0.86, roughness: 0.15 })
    for (let z = -length * 0.16; z < length * 0.28; z += 1.0) box(rail, 'railing post', [0.055, 0.82, 0.055], COLORS.chrome, [side * (width / 2 + 0.05), height + 0.66, z], { metalness: 0.86, roughness: 0.15 })
  }
  for (let y = 0.7; y < height + 1.0; y += 0.38) box(rail, 'ladder rung', [0.9, 0.05, 0.06], COLORS.chrome, [width * 0.5 + 0.08, y, length * 0.02], { metalness: 0.86, roughness: 0.15 })
}

function addLaundry(parent, length, width, height) {
  const line = new THREE.Group()
  line.name = 'laundry lines'
  parent.add(line)
  box(line, 'laundry rope', [0.04, 0.04, length * 0.28], COLORS.chrome, [-width * 0.47, height + 1.18, length * 0.06])
  const clothColors = [COLORS.pink, COLORS.butter, COLORS.mint, COLORS.blue, COLORS.cream]
  for (let i = 0; i < 5; i++) box(line, 'laundry cloth', [0.36, 0.5, 0.04], clothColors[i], [-width * 0.47, height + 0.88, -length * 0.08 + i * 0.4], [0, 0, 0])
}

function addDamage(parent, width, length) {
  const damage = new THREE.Group()
  damage.name = 'damage'
  parent.add(damage)
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) box(damage, `plate ${side} ${i}`, [0.16, 0.8, 1.8], COLORS.teal, [side * (width / 2 + 0.08), 0.52, -length * 0.28 + i * 1.5])
  const smoke = new THREE.Group()
  smoke.name = 'damage smoke'
  smoke.visible = false
  parent.add(smoke)
  for (let i = 0; i < 6; i++) { const puff = new THREE.Mesh(new THREE.SphereGeometry(0.35 + i * 0.1, 10, 8), material('smoke', COLORS.lilac, { transparent: true, opacity: 0.26 })); puff.position.set((i % 2 ? -0.3 : 0.3), 2.2 + i * 0.4, 0.5); smoke.add(puff) }
  const bumper = box(damage, 'hanging bumper', [1.7, 0.22, 0.55], COLORS.butter, [width * 0.36, 0.12, length * 0.1])
  bumper.rotation.z = -0.28
  bumper.visible = false
}

function decorateHeavy(parent, length, width, height, options = {}) {
  addLights(parent, length, width)
  addRubbingStrakes(parent, length, width, options.strake ?? COLORS.steel)
  addWindows(parent, length, width, height, options.window ?? COLORS.glass, options.windowRows ?? 2, options.windowCount ?? Math.max(20, Math.floor(length * 2.4)))
  addEngines(parent, length, width, options.engines ?? 2)
  addGuns(parent, length, width, height, options.guns ?? 3, options.gunColor ?? COLORS.cream)
  addRailings(parent, length, width, height)
  addLaundry(parent, length, width, height)
  addDamage(parent, width, length)
}

function studentSign(parent) {
  const sign = new THREE.Group()
  sign.name = 'STUDENT DRIVER roof sign'
  parent.add(sign)
  box(sign, 'roof sign housing', [3.3, 0.5, 1.45], COLORS.cream, [0, 4.0, -0.9], { metalness: 0.1, roughness: 0.75 })
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas')
    canvas.width = 900
    canvas.height = 220
    const context = canvas.getContext('2d')
    context.fillStyle = '#ffe08a'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = '#203663'
    context.font = '900 100px sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText('STUDENT DRIVER', canvas.width / 2, canvas.height / 2)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    const signFace = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 0.74), new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }))
    signFace.name = 'readable STUDENT DRIVER sign'
    signFace.position.set(0, 4.27, -0.9)
    signFace.rotation.x = -Math.PI / 2
    sign.add(signFace)
  }
}

function studentGarageDoor(parent, width, length) {
  const door = new THREE.Group()
  door.name = 'crumpled garage door stuck to bow'
  door.position.set(0, 1.55, -length * 0.52)
  door.rotation.x = -0.18
  parent.add(door)
  box(door, 'garage door slab', [width * 0.9, 2.05, 0.22], COLORS.steel, [0, 0, 0], { metalness: 0.65, roughness: 0.28 })
  for (let y = -0.72; y < 0.8; y += 0.34) box(door, 'garage door panel', [width * 0.78, 0.07, 0.04], COLORS.lavender, [0, y, -0.13])
  for (const x of [-width * 0.36, width * 0.36]) cylinder(door, 'door chain', 0.05, 1.7, COLORS.butter, [x, -1.0, 0], [0, 0, 0.16], 6, { metalness: 0.8 })
}

export function buildStudentDriver(params = {}) {
  const ship = new THREE.Group()
  ship.name = params.name ?? 'Student Driver'
  ship.userData.kind = 'Student Driver'
  const length = 19
  const width = 6.2
  const height = 3.0
  extrudedHull(ship, 'student stepped hull', length, width, height, COLORS.lavender, { bevel: 0.34 })
  box(ship, 'student raised foredeck', [5.1, 0.8, 5.0], COLORS.blue, [0, 2.0, -4.7], { metalness: 0.42 })
  box(ship, 'student aft deck', [5.3, 0.6, 5.0], COLORS.teal, [0, 1.85, 4.1], { metalness: 0.42 })
  box(ship, 'student bridge', [3.6, 1.65, 3.6], COLORS.cream, [0, 3.05, -1.3], { metalness: 0.15, roughness: 0.6 })
  box(ship, 'student bridge glass', [3.3, 0.55, 1.8], COLORS.glass, [0, 3.5, -1.3], { emissive: COLORS.glass, emissiveIntensity: 0.25 })
  decorateHeavy(ship, length, width, height, { guns: 4, windowRows: 2, windowCount: 34, engines: 2, strake: COLORS.cream })
  addFunnels(ship, [[-0.8, 3.3, 2.1], [0.8, 3.3, 3.6]])
  studentSign(ship)
  studentGarageDoor(ship, width, length)
  return ship
}

export function buildTailgater(params = {}) {
  const ship = new THREE.Group()
  ship.name = params.name ?? 'Tailgater'
  ship.userData.kind = 'Tailgater'
  const length = 18
  const width = 7.1
  const height = 1.9
  wedgeHull(ship, 'tailgater low wedge hull', length, width, height, COLORS.rose)
  box(ship, 'tailgater bumper nose', [width * 0.92, 1.25, 1.25], COLORS.soot, [0, 0.2, -9.0], { metalness: 0.5 })
  box(ship, 'tailgater chrome bumper', [width * 1.02, 0.28, 0.45], COLORS.chrome, [0, -0.2, -9.5], { metalness: 0.95, roughness: 0.1 })
  box(ship, 'tailgater low roof', [5.6, 0.8, 5.0], COLORS.cream, [0, 1.55, -0.5], { metalness: 0.2 })
  addRubbingStrakes(ship, length, width, COLORS.butter)
  addLights(ship, length, width)
  addWindows(ship, length, width, height, COLORS.glass, 1, 22)
  addEngines(ship, length, width, 3)
  addGuns(ship, length, width, height, 3, COLORS.cream)
  addRailings(ship, length, width, height)
  addDamage(ship, width, length)
  return ship
}

export function buildSundayDriver(params = {}) {
  const ship = new THREE.Group()
  ship.name = params.name ?? 'Sunday Driver'
  ship.userData.kind = 'Sunday Driver'
  const length = 15
  const width = 5.8
  const height = 4.1
  cylinder(ship, 'sunday round hatbox hull', width / 2, length, COLORS.mint, [0, 1.2, 0], [Math.PI / 2, 0, 0], 16, { metalness: 0.36, roughness: 0.5 })
  cylinder(ship, 'sunday hat rim', width / 2 + 0.22, 0.4, COLORS.cream, [0, 3.3, 0], [0, 0, 0], 16, { metalness: 0.25 })
  box(ship, 'sunday tiny cabin window', [1.15, 0.5, 0.2], COLORS.glass, [0, 3.6, -0.8], { emissive: COLORS.glass, emissiveIntensity: 0.35 })
  addLights(ship, length, width)
  addRubbingStrakes(ship, length, width, COLORS.cream)
  addWindows(ship, length, width, height, COLORS.glass, 2, 20)
  addEngines(ship, length, width, 2)
  addGuns(ship, length, width, height, 2, COLORS.cream)
  addRailings(ship, length, width, height)
  addDamage(ship, width, length)
  return ship
}

function rigSection(parent, name, length, width, color, z, angle = 0) {
  const section = new THREE.Group()
  section.name = name
  section.position.z = z
  section.rotation.y = angle
  parent.add(section)
  extrudedHull(section, `${name} separate hull`, length, width, 2.7, color, { bevel: 0.3 })
  box(section, `${name} container slab`, [width * 0.8, 1.55, length * 0.7], COLORS.cream, [0, 2.0, 0], { metalness: 0.2 })
  cylinder(section, `${name} joint`, 0.52, width * 0.9, COLORS.chrome, [0, 0.45, length * 0.5], [0, 0, Math.PI / 2], 12, { metalness: 0.85 })
  return section
}

export function buildBigRig(params = {}) {
  const ship = new THREE.Group()
  ship.name = params.name ?? 'Big Rig'
  ship.userData.kind = 'Big Rig'
  const parts = new THREE.Group()
  parts.name = 'three jointed parts'
  ship.add(parts)
  rigSection(parts, 'tractor front', 7.0, 6.5, COLORS.blue, -7.4, 0.04)
  rigSection(parts, 'trailer middle', 8.0, 6.3, COLORS.cream, -0.1, -0.05)
  rigSection(parts, 'trailer rear', 7.5, 6.3, COLORS.teal, 7.7, 0.06)
  addLights(ship, 23, 6.4)
  addRubbingStrakes(ship, 23, 6.4, COLORS.chrome)
  addWindows(ship, 23, 6.4, 2.7, COLORS.glass, 2, 42)
  addEngines(ship, 23, 6.4, 3)
  addGuns(ship, 23, 6.4, 2.7, 4, COLORS.cream)
  addRailings(ship, 23, 6.4, 2.7)
  addDamage(ship, 6.4, 23)
  return ship
}

export function buildCourier(params = {}) {
  const ship = new THREE.Group()
  ship.name = params.name ?? 'Courier'
  ship.userData.kind = 'Courier'
  const length = 17
  const width = 4.2
  const height = 2.0
  wedgeHull(ship, 'courier needle hull', length, width, height, COLORS.teal)
  box(ship, 'courier square parcel box', [3.8, 3.4, 4.2], COLORS.cream, [0, 2.55, 2.4], { metalness: 0.12, roughness: 0.7 })
  box(ship, 'courier parcel door', [3.2, 2.4, 0.12], COLORS.pink, [0, 2.55, 4.52])
  addLights(ship, length, width)
  addRubbingStrakes(ship, length, width, COLORS.cream)
  addWindows(ship, length, width, height, COLORS.glass, 1, 24)
  addEngines(ship, length, width, 1)
  addGuns(ship, length, width, height, 2, COLORS.cream)
  addRailings(ship, length, width, height)
  addDamage(ship, width, length)
  return ship
}

export function buildCamper(params = {}) {
  const ship = new THREE.Group()
  ship.name = params.name ?? 'Camper'
  ship.userData.kind = 'Camper'
  const length = 16
  const width = 5.3
  const height = 2.9
  extrudedHull(ship, 'camper brick hull', length, width, height, COLORS.cream, { bevel: 0.28 })
  box(ship, 'camper roof', [5.4, 0.45, 8.5], COLORS.mint, [0, 2.1, 0], { metalness: 0.22 })
  const rooms = new THREE.Group()
  rooms.name = 'camper unfolds to wide T'
  ship.add(rooms)
  for (const side of [-1, 1]) {
    const room = new THREE.Group()
    room.name = side < 0 ? 'camper left room' : 'camper right room'
    room.position.set(side * 3.0, 1.25, 0.5)
    room.rotation.y = side * 0.22
    rooms.add(room)
    box(room, 'unfolded room brick', [2.9, 2.4, 6.0], side < 0 ? COLORS.teal : COLORS.rose, [0, 0, 0], { metalness: 0.22 })
    box(room, 'unfolded room window', [2.95, 0.8, 1.7], COLORS.glass, [0, 0.35, -0.6], { emissive: COLORS.glass, emissiveIntensity: 0.25 })
  }
  addLights(ship, length, width)
  addRubbingStrakes(ship, length, width, COLORS.blue)
  addWindows(ship, length, width, height, COLORS.glass, 2, 28)
  addEngines(ship, length, width, 2)
  addGuns(ship, length, width, height, 2, COLORS.cream)
  addRailings(ship, length, width, height)
  addDamage(ship, width, length)
  return ship
}

export function buildSchoolBus(params = {}) {
  const ship = new THREE.Group()
  ship.name = params.name ?? 'School Bus'
  ship.userData.kind = 'School Bus'
  const length = 22
  const width = 5.8
  const height = 3.6
  extrudedHull(ship, 'school bus tall loaf', length, width, height, COLORS.butter, { bevel: 0.3 })
  box(ship, 'school bus snub hood', [width * 0.84, 1.25, 2.1], COLORS.blue, [0, 2.2, -10.3], { metalness: 0.34 })
  addLights(ship, length, width)
  addRubbingStrakes(ship, length, width, COLORS.blue)
  addWindows(ship, length, width, height, COLORS.glass, 2, 46)
  addEngines(ship, length, width, 3)
  addGuns(ship, length, width, height, 4, COLORS.cream)
  addRailings(ship, length, width, height)
  addDamage(ship, width, length)
  const stopArm = new THREE.Group()
  stopArm.name = 'swing out stop sign'
  ship.add(stopArm)
  box(stopArm, 'stop sign arm', [2.2, 0.09, 0.09], COLORS.chrome, [width * 0.65, 2.2, -2.0], [0, 0, 0.08], { metalness: 0.82 })
  cylinder(stopArm, 'stop sign', 0.72, 0.12, COLORS.red, [width * 0.65 + 1.2, 2.2, -2.0], [Math.PI / 2, 0, 0], 8)
  return ship
}

export function buildWideLoad(params = {}) {
  const ship = new THREE.Group()
  ship.name = params.name ?? 'Wide Load'
  ship.userData.kind = 'Wide Load'
  const length = 21
  const width = 8.4
  const height = 2.2
  extrudedHull(ship, 'wide load flat truck', length, width, height, COLORS.rose, { bevel: 0.3 })
  box(ship, 'wide load house body', [7.0, 3.4, 8.0], COLORS.cream, [0, 3.0, 1.8], { metalness: 0.12, roughness: 0.7 })
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.1, 2.4, 4), material('pitched roof', COLORS.blue, { metalness: 0.22, roughness: 0.5 }))
  roof.name = 'wide load pitched roof'
  roof.position.set(0, 5.75, 1.8)
  roof.rotation.y = Math.PI / 4
  ship.add(roof)
  cylinder(ship, 'wide load chimney', 0.35, 1.7, COLORS.soot, [1.9, 6.0, 2.0], [0, 0, 0], 10)
  box(ship, 'wide load porch', [7.5, 0.22, 1.4], COLORS.mint, [0, 1.75, -3.2])
  box(ship, 'wide load dining window', [2.8, 1.3, 0.12], COLORS.glass, [0, 3.5, -2.25], { emissive: COLORS.glass, emissiveIntensity: 0.55 })
  addLights(ship, length, width)
  addRubbingStrakes(ship, length, width, COLORS.butter)
  addWindows(ship, length, width, height, COLORS.glass, 2, 38)
  addEngines(ship, length, width, 3)
  addGuns(ship, length, width, height, 4, COLORS.cream)
  addRailings(ship, length, width, height)
  addDamage(ship, width, length)
  return ship
}

export function buildGloria(params = {}) {
  const ship = new THREE.Group()
  ship.name = params.name ?? 'Gloria'
  ship.userData.kind = 'Gloria'
  const length = 30
  const width = 5.5
  const height = 1.75
  wedgeHull(ship, 'gloria long open chrome hull', length, width, height, COLORS.cream)
  box(ship, 'gloria open deck well', [4.4, 0.18, 21], COLORS.rose, [0, 1.1, 1.2])
  box(ship, 'gloria chrome spine', [0.42, 0.35, 25], COLORS.chrome, [0, 2.2, 1.0], { metalness: 0.96, roughness: 0.08 })
  for (const side of [-1, 1]) {
    box(ship, 'gloria chrome rail', [0.1, 0.12, 25], COLORS.chrome, [side * 2.4, 2.05, 1.0], { metalness: 0.96, roughness: 0.08 })
    for (let z = -10; z < 12; z += 2.4) cylinder(ship, 'gloria chrome rib', 0.08, 4.8, COLORS.chrome, [side * 1.8, 2.0, z], [0, 0, Math.PI / 2], 8, { metalness: 0.96, roughness: 0.08 })
  }
  box(ship, 'gloria tall tail fin L', [0.18, 4.0, 1.2], COLORS.rose, [-2.0, 2.4, 13.2], { metalness: 0.35 })
  box(ship, 'gloria tall tail fin R', [0.18, 4.0, 1.2], COLORS.rose, [2.0, 2.4, 13.2], { metalness: 0.35 })
  const scarf = new THREE.Group()
  scarf.name = 'gloria silk scarf streaming'
  ship.add(scarf)
  for (let i = 0; i < 7; i++) box(scarf, 'silk scarf segment', [0.18, 0.12, 1.2], [COLORS.pink, COLORS.butter, COLORS.mint][i % 3], [2.8 + i * 0.35, 2.9 + Math.sin(i) * 0.2, -1.5 - i * 0.8], [0, 0.2, 0.16])
  addLights(ship, length, width)
  addRubbingStrakes(ship, length, width, COLORS.chrome)
  addWindows(ship, length, width, height, COLORS.glass, 1, 58)
  addEngines(ship, length, width, 3)
  addGuns(ship, length, width, height, 5, COLORS.rose)
  addRailings(ship, length, width, height)
  addDamage(ship, width, length)
  return ship
}

export const SHIP_BUILDERS = {
  'Student Driver': buildStudentDriver,
  Tailgater: buildTailgater,
  'Sunday Driver': buildSundayDriver,
  'Big Rig': buildBigRig,
  Courier: buildCourier,
  Camper: buildCamper,
  'School Bus': buildSchoolBus,
  'Wide Load': buildWideLoad,
  Gloria: buildGloria
}

export function buildShip(kind, params = {}) {
  return (SHIP_BUILDERS[kind] ?? buildStudentDriver)(params)
}

export function setDamage(ship, amount = 0) {
  const group = ship.getObjectByName('damage')
  if (!group) return
  const plates = group.children.filter(child => child.name.startsWith('plate'))
  plates.forEach((plate, index) => { plate.visible = index % 5 >= Math.round(amount * 2.5) })
  const bumper = group.getObjectByName('hanging bumper')
  if (bumper) bumper.visible = amount > 0.5
  const smoke = group.getObjectByName('damage smoke')
  if (smoke) smoke.visible = amount > 0.35
}

export function setLightState(ship, state = {}) {
  const time = state.time ?? 0
  const blink = state.blink === false || Math.sin(time * 10) > 0
  for (const [key, active] of [['left turn signals', state.left], ['right turn signals', state.right]]) {
    const group = ship.getObjectByName(key)
    if (group) group.visible = !!active && blink
  }
  const brakes = ship.getObjectByName('brake lights')
  if (brakes) brakes.visible = !!state.brake
}
