import * as THREE from 'three'

const materials = new Map()

function flatMaterial(name, color, options = {}) {
  const key = `${name}-${color}-${JSON.stringify(options)}`
  if (!materials.has(key)) materials.set(key, new THREE.MeshBasicMaterial({ color, transparent: options.transparent ?? true, opacity: options.opacity ?? 1, depthWrite: options.depthWrite ?? false, side: THREE.DoubleSide, blending: options.additive ? THREE.AdditiveBlending : THREE.NormalBlending }))
  return materials.get(key)
}

function ribbonMaterial(color, opacity = 0.7, glow = false) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { color: { value: new THREE.Color(color) }, opacity: { value: opacity }, time: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `uniform vec3 color; uniform float opacity; uniform float time; varying vec2 vUv; void main(){float worn=0.82+0.18*sin(vUv.x*48.0+sin(vUv.y*12.0)); float edge=smoothstep(0.0,0.16,vUv.y)*smoothstep(1.0,0.84,vUv.y); gl_FragColor=vec4(color,opacity*worn*edge);}`,
    side: THREE.DoubleSide,
    blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending
  })
}

function ribbonFromPoints(name, points, width, color, opacity = 0.72, y = 0.02) {
  const vertices = []
  const uvs = []
  for (let i = 0; i < points.length; i++) {
    const current = new THREE.Vector2(points[i][0], points[i][1])
    const before = new THREE.Vector2(points[Math.max(0, i - 1)][0], points[Math.max(0, i - 1)][1])
    const after = new THREE.Vector2(points[Math.min(points.length - 1, i + 1)][0], points[Math.min(points.length - 1, i + 1)][1])
    const tangent = after.sub(before).normalize()
    const normal = new THREE.Vector2(-tangent.y, tangent.x).multiplyScalar(width / 2)
    vertices.push(current.x - normal.x, y, current.y - normal.y, current.x + normal.x, y, current.y + normal.y)
    uvs.push(0, i / Math.max(1, points.length - 1), 1, i / Math.max(1, points.length - 1))
  }
  const indices = []
  for (let i = 0; i < points.length - 1; i++) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  const mesh = new THREE.Mesh(geometry, ribbonMaterial(color, opacity))
  mesh.name = name
  return mesh
}

function line(points, color, width = 1, dashed = false, y = 0.08) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points.map(point => new THREE.Vector3(point[0], y, point[1])))
  const material = dashed ? new THREE.LineDashedMaterial({ color, dashSize: 0.75, gapSize: 0.5, linewidth: width, transparent: true, opacity: 0.82 }) : new THREE.LineBasicMaterial({ color, linewidth: width, transparent: true, opacity: 0.9 })
  const object = new THREE.Line(geometry, material)
  if (dashed) object.computeLineDistances()
  return object
}

function arrow(parent, x, z, rotation, color) {
  const group = new THREE.Group()
  group.name = 'painted direction arrow'
  group.position.set(x, 0.1, z)
  group.rotation.y = rotation
  const stem = ribbonFromPoints('arrow stem', [[0, 1.2], [0, -0.25]], 0.3, color, 0.9, 0)
  const headShape = new THREE.Shape()
  headShape.moveTo(-1.0, 0.1)
  headShape.lineTo(1.0, 0.1)
  headShape.lineTo(0, -1.15)
  headShape.lineTo(-1.0, 0.1)
  const head = new THREE.Mesh(new THREE.ShapeGeometry(headShape), flatMaterial('arrow head', color, { opacity: 0.9 }))
  head.rotation.x = -Math.PI / 2
  group.add(stem, head)
  parent.add(group)
}

function overheadSignals(parent, x, z, color) {
  const gantry = new THREE.Group()
  gantry.name = 'overhead traffic signal gantry'
  gantry.position.set(x, 0, z)
  parent.add(gantry)
  for (const side of [-1, 1]) cylinder(gantry, 'gantry leg', 0.16, 8.2, 0xb2c4d7, [side * 7.4, 4.1, 0], [0, 0, 0], 10)
  box(gantry, 'gantry beam', [15, 0.3, 0.3], 0xb2c4d7, [0, 8.0, 0])
  for (const lane of [-4.5, 0, 4.5]) {
    box(gantry, 'signal housing', [1.3, 1.9, 0.45], 0x243461, [lane, 7.0, 0])
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8), flatMaterial('signal lamp', color, { opacity: 1, depthWrite: true, additive: true }))
    lamp.name = 'signal lamp'
    lamp.position.set(lane, 7.0, -0.3)
    gantry.add(lamp)
  }
}

function cylinder(parent, name, radius, height, color, position, rotation = [0, 0, 0], segments = 10) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.05, height, segments), flatMaterial(name, color, { opacity: 1, depthWrite: true }))
  mesh.name = name
  mesh.position.set(...position)
  mesh.rotation.set(...rotation)
  parent.add(mesh)
  return mesh
}

function box(parent, name, size, color, position) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), flatMaterial(name, color, { opacity: 1, depthWrite: true }))
  mesh.name = name
  mesh.position.set(...position)
  parent.add(mesh)
  return mesh
}

function buoy(parent, x, z, color) {
  cylinder(parent, 'large road buoy cone', 0.7, 1.3, color, [x, 0.68, z], [0, 0, 0], 10)
  cylinder(parent, 'buoy base', 0.95, 0.16, 0xf4dfaf, [x, 0.08, z], [0, 0, 0], 10)
  const light = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), flatMaterial('buoy light', 0xffe08a, { opacity: 1, additive: true }))
  light.position.set(x, 1.38, z)
  parent.add(light)
}

function island(parent, x, z) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 0.3, 8), flatMaterial('splitter island', 0x7ed2c0, { opacity: 0.85, depthWrite: true }))
  mesh.name = 'splitter island'
  mesh.position.set(x, 0.15, z)
  parent.add(mesh)
}

export function buildRoad(options = {}) {
  const road = new THREE.Group()
  road.name = 'light painted road in space'
  const paint = options.paint ?? 0xb8f2dc
  const lane = options.lane ?? 0x74a6cb
  for (let i = -4; i <= 4; i++) {
    const x = i * 6
    const glow = ribbonFromPoints('soft lane glow', [[x, -58], [x, 58]], 5.5, lane, 0.12, -0.01)
    const stripe = ribbonFromPoints('broad lane paint', [[x, -58], [x, 58]], 0.16, paint, 0.7, 0.025)
    road.add(glow, stripe)
    for (let z = -54; z <= 54; z += 5.5) road.add(ribbonFromPoints('lane dash', [[x, z], [x, z + 2.2]], 0.18, paint, 0.76, 0.04))
  }
  for (const z of [-12, 14]) for (let i = -3; i <= 3; i++) road.add(ribbonFromPoints('crossing bar', [[i * 1.0, z], [i * 1.0 + 0.55, z]], 1.0, 0xeaf8dc, 0.78, 0.06))
  arrow(road, -15, -8, 0, 0xffe08a)
  arrow(road, 15, 10, Math.PI, 0xffe08a)
  overheadSignals(road, 0, -20, 0xffe08a)
  for (const [x, z] of [[-21, -15], [-21, -8], [21, -15], [21, -8]]) buoy(road, x, z, 0xf29bb5)
  const round = new THREE.Group()
  round.name = 'roundabout lanes and splitter islands'
  round.position.set(16, 0.06, 15)
  round.add(new THREE.Mesh(new THREE.RingGeometry(3.8, 4.25, 48), flatMaterial('roundabout lane ring', paint, { opacity: 0.7 })))
  round.children[0].rotation.x = -Math.PI / 2
  island(round, 0, 0)
  island(round, -4.7, 0)
  island(round, 4.7, 0)
  arrow(round, -2.2, 0, -Math.PI / 2, paint)
  arrow(round, 2.2, 0, Math.PI / 2, paint)
  road.add(round)
  return road
}

export function addCoursePreview(parent, start, points, color = 0xb8f2dc) {
  const group = new THREE.Group()
  group.name = 'player course with chevrons and handle'
  const all = [start, ...points]
  const glow = ribbonFromPoints('course soft edge', all, 1.25, color, 0.18, 0.09)
  const ribbon = ribbonFromPoints('course bright ribbon', all, 0.7, color, 0.92, 0.13)
  group.add(glow, ribbon)
  for (let i = 0; i < all.length - 1; i++) {
    const a = new THREE.Vector2(...all[i])
    const b = new THREE.Vector2(...all[i + 1])
    const direction = b.clone().sub(a).normalize()
    const p = a.clone().lerp(b, 0.5)
    const chevron = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.72, 3), flatMaterial('course chevron', color, { opacity: 0.95, additive: true }))
    chevron.name = 'flowing course chevron'
    chevron.rotation.x = Math.PI / 2
    chevron.rotation.z = Math.atan2(direction.y, direction.x) - Math.PI / 2
    chevron.position.set(p.x, 0.18, p.y)
    group.add(chevron)
  }
  const end = points[points.length - 1]
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 8, 20), flatMaterial('course handle', color, { opacity: 1, additive: true }))
  handle.name = 'course drag handle'
  handle.rotation.x = -Math.PI / 2
  handle.position.set(end[0], 0.2, end[1])
  group.add(handle)
  parent.add(group)
  return group
}

export function addGhostFootprint(parent, points, width, length, color = 0xb8f2dc) {
  const group = new THREE.Group()
  group.name = 'ghost exact footprint'
  const outline = [
    [-width / 2, -length / 2], [width / 2, -length / 2], [width / 2, length / 2], [-width / 2, length / 2], [-width / 2, -length / 2]
  ]
  const object = line(outline.map(([x, z]) => [points[0] + x, points[1] + z]), color, 2, false, 0.16)
  object.name = 'ghost footprint outline'
  group.add(object)
  for (const [x, z] of [[-width / 3, -length / 4], [width / 3, -length / 4], [-width / 3, length / 4], [width / 3, length / 4]]) {
    const hatch = line([[points[0] + x - 0.25, points[1] + z - 0.18], [points[0] + x + 0.25, points[1] + z + 0.18]], color, 1.4, false, 0.17)
    hatch.name = 'ghost hatch'
    group.add(hatch)
  }
  parent.add(group)
  return group
}

export function addGunSweep(parent, side, x, z, radius, color, gunCount = 4) {
  const group = new THREE.Group()
  group.name = `${side} broadside sweep fan`
  const startX = x + side * 3.2
  const endX = x + side * radius
  const shape = new THREE.Shape()
  shape.moveTo(startX, z - 3.2)
  shape.lineTo(endX, z - radius * 0.55)
  shape.lineTo(endX, z + radius * 0.55)
  shape.lineTo(startX, z + 3.2)
  shape.closePath()
  const fill = new THREE.Mesh(new THREE.ShapeGeometry(shape), flatMaterial('broadside fan', color, { opacity: 0.13 }))
  fill.name = 'broadside fan fill'
  fill.rotation.x = -Math.PI / 2
  group.add(fill)
  for (let i = 0; i < gunCount; i++) {
    const a = z - 2.5 + i * (5 / Math.max(1, gunCount - 1))
    const hatch = line([[startX, a], [endX, a + side * 1.7]], color, 1.3, true, 0.19)
    hatch.name = `sweep lane ${i + 1}`
    group.add(hatch)
  }
  parent.add(group)
  return group
}

export function addEnemyPath(parent, points, color = 0xff9db1) {
  const group = new THREE.Group()
  group.name = 'enemy sawtooth path'
  group.add(line(points, color, 2, true, 0.18))
  for (let i = 1; i < points.length; i++) {
    const marker = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.72, 3), flatMaterial('enemy triangle marker', color, { opacity: 0.88 }))
    marker.name = 'enemy sawtooth triangle'
    marker.rotation.x = Math.PI / 2
    marker.position.set(points[i][0], 0.2, points[i][1])
    group.add(marker)
  }
  parent.add(group)
  return group
}

export function addDangerZone(parent, x, z, width, length, color = 0xff6f8b) {
  const group = new THREE.Group()
  group.name = 'zebra danger box'
  group.position.set(x, 0.12, z)
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(width, length), flatMaterial('danger box fill', color, { opacity: 0.11 }))
  fill.rotation.x = -Math.PI / 2
  group.add(fill)
  for (let i = -Math.floor(width / 2); i < Math.floor(width / 2); i += 1.5) group.add(ribbonFromPoints('danger zebra', [[i, -length / 2], [i + 1.5, length / 2]], 0.28, color, 0.72, 0.16))
  parent.add(group)
  return group
}

export function addHitMark(parent, x, z, color = 0xffe08a) {
  const mark = new THREE.Group()
  mark.name = 'hit to come hull side burst mark'
  mark.position.set(x, 0.22, z)
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.62, 16), flatMaterial('hit mark ring', color, { opacity: 0.95, additive: true }))
  ring.rotation.x = -Math.PI / 2
  mark.add(ring)
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2
    mark.add(line([[0, 0], [Math.cos(a) * 0.9, Math.sin(a) * 0.9]], color, 2, false, 0.24))
  }
  parent.add(mark)
  return mark
}
