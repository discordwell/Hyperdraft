import * as THREE from 'three'

const effectMaterials = new Map()

function material(name, color, opacity = 0.8, additive = true) {
  const key = `${name}-${color}-${opacity}-${additive}`
  if (!effectMaterials.has(key)) effectMaterials.set(key, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide }))
  return effectMaterials.get(key)
}

function ring(name, color, radius, tube = 0.08) {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 40), material(name, color, 0.82, true))
  mesh.name = name
  mesh.rotation.x = Math.PI / 2
  return mesh
}

export function makeEffectsRoot() {
  const root = new THREE.Group()
  root.name = 'broadside effects'
  return root
}

export function makeBroadsideRipple(parent, ship, side, start = 0.42, color = 0xb8f2dc) {
  const group = new THREE.Group()
  group.name = 'enormous visible HONK broadside ripple'
  group.userData.start = start
  group.userData.duration = 0.22
  group.userData.ship = ship
  group.userData.side = side
  const guns = ship.getObjectByName(side < 0 ? 'left guns' : 'right guns')
  if (guns) guns.children.forEach((gun, index) => {
    const flash = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), material('gun flash', color, 0.95, true))
    flash.name = `ripple flash ${index + 1}`
    flash.position.copy(gun.position)
    flash.position.x += side * 2.45
    group.add(flash)
    const sound = ring(`pressure ring ${index + 1}`, color, 0.55 + index * 0.14, 0.09)
    sound.position.copy(flash.position)
    sound.rotation.z = Math.PI / 2
    group.add(sound)
  })
  const pressure = new THREE.Group()
  pressure.name = 'concentric pressure rings in road paint'
  pressure.position.set(ship.position.x + side * 4.2, 0.12, ship.position.z)
  for (let i = 0; i < 4; i++) pressure.add(ring('road pressure ring', color, 2.1 + i * 1.2, 0.1))
  group.add(pressure)
  group.visible = false
  parent.add(group)
  return group
}

export function makeHitBurst(parent, position, start = 0.62, color = 0xffe08a) {
  const group = new THREE.Group()
  group.name = 'hull hit burst and flank light'
  group.position.set(...position)
  group.userData.start = start
  group.userData.duration = 0.28
  for (let i = 0; i < 14; i++) {
    const spark = new THREE.Mesh(new THREE.TetrahedronGeometry(0.2 + (i % 3) * 0.08), material('hit spark', color, 0.95, true))
    const a = i / 14 * Math.PI * 2
    spark.position.set(Math.cos(a) * 0.5, 0.2 + Math.sin(a) * 0.3, Math.sin(a) * 0.5)
    group.add(spark)
  }
  group.add(ring('hit pressure ring', color, 0.6, 0.12))
  const lamp = new THREE.PointLight(color, 7, 14, 2)
  lamp.name = 'hit flank light'
  group.add(lamp)
  group.visible = false
  parent.add(group)
  return group
}

export function makeScrape(parent, startPoint, endPoint, start = 0.7, color = 0xff9db1) {
  const group = new THREE.Group()
  group.name = 'scrape along two hulls'
  group.userData.start = start
  group.userData.duration = 0.35
  const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(startPoint[0], 0.4, startPoint[1]), new THREE.Vector3(endPoint[0], 0.42, endPoint[1])])
  group.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending })))
  for (let i = 0; i < 6; i++) {
    const r = ring('scrape ring', color, 0.16 + i * 0.12, 0.04)
    r.position.set(startPoint[0] + (endPoint[0] - startPoint[0]) * i / 5, 0.45, startPoint[1] + (endPoint[1] - startPoint[1]) * i / 5)
    group.add(r)
  }
  group.visible = false
  parent.add(group)
  return group
}

export function makeCrash(parent, position, start = 0.58) {
  const group = makeHitBurst(parent, position, start, 0xff6f8b)
  group.name = 'crash collision burst'
  for (let i = 0; i < 4; i++) group.add(ring('crash shockwave', 0xffe08a, 1.2 + i * 0.5, 0.12))
  return group
}

export function makeDeathSmoke(parent, ship, start = 0.78) {
  const group = new THREE.Group()
  group.name = 'ship dying smoke'
  group.userData.start = start
  group.userData.duration = 1.0
  group.userData.ship = ship
  for (let i = 0; i < 9; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.38 + i * 0.08, 10, 8), material('death smoke', 0x6d5fa6, 0.28, false))
    puff.position.set((i % 3 - 1) * 0.55, 1.0 + i * 0.28, (i % 2 ? 0.4 : -0.4))
    group.add(puff)
  }
  group.visible = false
  parent.add(group)
  return group
}

export function makeTyreMarks(parent, points, color = 0xb8f2dc) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points.map(point => new THREE.Vector3(point[0], 0.12, point[1])))
  const object = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending }))
  object.name = 'tyre marks of light after hard turn'
  parent.add(object)
  return object
}

export function updateEffects(root, phase) {
  root.traverse(object => {
    if (!object.userData || object.userData.start === undefined) return
    const local = phase - object.userData.start
    const active = local >= 0 && local < object.userData.duration
    object.visible = active
    if (!active) return
    const strength = Math.sin(Math.min(1, local / object.userData.duration) * Math.PI)
    object.scale.setScalar(1 + local * 6)
    object.traverse(child => { if (child.material && child.material.opacity !== undefined) child.material.opacity = Math.max(0.06, strength) })
    if (object.userData.ship && object.name.includes('HONK')) object.userData.ship.rotation.z = (object.userData.side ?? 1) * strength * 0.08
  })
}

export function setBrakeGlow(ship, active) {
  const group = ship.getObjectByName('brake lights')
  if (!group) return
  group.visible = active
  group.traverse(child => { if (child.material?.emissiveIntensity !== undefined) child.material.emissiveIntensity = active ? 4.0 : 1.0 })
}
