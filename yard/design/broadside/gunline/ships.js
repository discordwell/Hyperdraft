// The hulls, drawn in code. Every ship lies along +x with her bow at +x; port is -z. Gun barrels stand where the rules say a gun is.
import * as THREE from 'three'
const V2 = (x, y) => new THREE.Vector2(x, y)
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.35, flatShading: true, ...o })
const glow = (color, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) })

// a hull from half its outline (bow first), mirrored, raised by h and bevelled
function hull(half, h, m, y = 0, bevel = 0.07) {
  const s = new THREE.Shape(), pts = [...half.map(([x, z]) => V2(x, z)), ...half.slice().reverse().filter(([, z]) => z > 0.001).map(([x, z]) => V2(x, -z))]
  s.setFromPoints(pts)
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 4 })
  g.rotateX(Math.PI / 2); g.translate(0, y + h, 0)
  return new THREE.Mesh(g, m)
}
const box = (x, y, z, w, h, d, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b }
const rod = (x, y, z, r, l, m, axis = 'z', r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, l, 8); if (axis === 'z') g.rotateX(Math.PI / 2); if (axis === 'x') g.rotateZ(-Math.PI / 2); const b = new THREE.Mesh(g, m); b.position.set(x, y, z); return b }
let puff
function flare(color, size) {
  if (!puff) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); puff = new THREE.CanvasTexture(c) }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(size); return s
}
export { flare }

export const COLORS = { port: 0x4db8ff, starboard: 0x5ff0a0, bow: 0xffe29a, stern: 0xc79bff, foe: 0xff4a5c, fire: 0xff9a3c, tar: 0x8fae3a, smoke: 0xaab4c8, mine: 0xffcf4a }

export function flagship() {
  const g = new THREE.Group(), ivory = mat(0xe9e2d0), teal = mat(0x1f5f6b), dark = mat(0x243340), brass = mat(0xc9a45c, { metalness: 0.7, roughness: 0.35 })
  g.add(hull([[1.25, 0], [0.95, 0.2], [0.45, 0.4], [-0.75, 0.46], [-1.05, 0.3], [-1.05, 0]], 0.2, teal, 0.02))
  g.add(hull([[1.12, 0], [0.85, 0.13], [0.4, 0.3], [-0.7, 0.34], [-0.95, 0.22], [-0.95, 0]], 0.16, ivory, 0.26))
  g.add(hull([[-0.15, 0], [-0.22, 0.17], [-0.78, 0.2], [-0.85, 0]], 0.2, ivory, 0.46, 0.04))
  g.add(box(-0.52, 0.78, 0, 0.28, 0.14, 0.2, teal), box(0.32, 0.5, 0, 0.5, 0.05, 0.1, brass), rod(1.28, 0.26, 0, 0.035, 0.45, brass, 'x', 0.02))
  for (const [z, c] of [[-1, COLORS.port], [1, COLORS.starboard]]) {
    for (let i = 0; i < 4; i++) g.add(rod(0.42 - i * 0.32, 0.24, z * 0.52, 0.05, 0.26, dark))
    g.add(box(-0.08, 0.34, z * 0.465, 1.25, 0.035, 0.03, glow(c)))
  }
  const jets = []
  for (const z of [-0.2, 0.2]) { g.add(rod(-1.14, 0.18, z, 0.11, 0.2, dark, 'x', 0.09)); const f = flare(0x7fd8ff, 0.7); f.position.set(-1.35, 0.2, z); g.add(f); jets.push(f) }
  g.userData.jets = jets
  return g
}
export function foe(kind) {
  const g = new THREE.Group(), plum = mat(0x6e2f45), dark = mat(0x2b1a26), bone = mat(0xb99a86), red = glow(COLORS.foe), steel = mat(0x565060)
  const guns = { port: [], starboard: [], bow: [] }, gun = (side, m) => { guns[side].push(m); g.add(m) }
  const sideGuns = (z0, xs, r = 0.06, l = 0.3) => { for (const z of [-1, 1]) for (const x of xs) { gun(z < 0 ? 'port' : 'starboard', rod(x, 0.26, z * z0, r, l, dark)); gun(z < 0 ? 'port' : 'starboard', rod(x, 0.26, z * (z0 + l / 2), r * 0.75, 0.04, red)) } }
  if (kind === 'skiff') {
    g.add(hull([[0.78, 0], [0.1, 0.17], [-0.45, 0.46], [-0.62, 0.42], [-0.42, 0.12], [-0.42, 0]], 0.13, plum, 0.08, 0.04), hull([[0.4, 0], [0, 0.11], [-0.36, 0.1], [-0.36, 0]], 0.14, bone, 0.22, 0.03))
    gun('bow', rod(0.72, 0.18, 0, 0.055, 0.4, dark, 'x')); gun('bow', rod(0.93, 0.18, 0, 0.045, 0.05, red, 'x'))
  } else if (kind === 'brig') {
    g.add(hull([[0.98, 0], [0.8, 0.26], [0.3, 0.44], [-0.75, 0.44], [-0.92, 0.26], [-0.92, 0]], 0.26, plum, 0.04), hull([[0.7, 0], [0.55, 0.16], [-0.55, 0.22], [-0.7, 0]], 0.16, bone, 0.34, 0.04), box(-0.42, 0.62, 0, 0.3, 0.2, 0.26, dark))
    sideGuns(0.56, [0.42, 0.06, -0.3, -0.62])
  } else if (kind === 'needle') {
    g.add(hull([[0.35, 0], [0.2, 0.18], [-0.4, 0.34], [-0.85, 0.26], [-0.85, 0]], 0.22, plum, 0.05), hull([[0.1, 0], [-0.1, 0.12], [-0.6, 0.16], [-0.7, 0]], 0.14, bone, 0.3, 0.04), box(-0.62, 0.2, 0, 0.16, 0.12, 0.95, steel))
    gun('bow', rod(0.5, 0.3, 0, 0.085, 1.3, dark, 'x', 0.06)); gun('bow', rod(1.18, 0.3, 0, 0.09, 0.1, red, 'x'))
  } else if (kind === 'sower') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 9, 6), plum); body.scale.set(1.25, 0.5, 0.85); body.position.y = 0.24; g.add(body)
    g.add(hull([[0.85, 0], [0.45, 0.14], [-0.2, 0.16], [-0.3, 0]], 0.1, bone, 0.4, 0.03))
    for (const [x, z] of [[-0.55, 0.22], [-0.55, -0.22], [-0.78, 0]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), mat(0x8a2436, { emissive: 0x5a0d18 })); m.position.set(x, 0.3, z); g.add(m) }
  } else if (kind === 'ram') {
    g.add(hull([[0.95, 0], [0.82, 0.3], [0.45, 0.5], [0.3, 0.3], [-0.7, 0.24], [-0.85, 0]], 0.3, plum, 0.04), hull([[1.05, 0], [0.88, 0.34], [0.66, 0.46], [0.74, 0]], 0.36, steel, 0.02, 0.03), box(0.98, 0.24, 0, 0.05, 0.1, 0.5, red), box(-0.35, 0.44, 0, 0.45, 0.18, 0.24, bone))
  } else if (kind === 'head') {
    g.add(hull([[1.15, 0.12], [1.05, 0.34], [0.4, 0.62], [-0.7, 0.5], [-0.9, 0.2], [-0.9, 0]], 0.34, plum, 0.04), hull([[0.6, 0], [0.45, 0.24], [-0.5, 0.32], [-0.65, 0]], 0.2, bone, 0.44, 0.05))
    for (const z of [-0.3, 0.3]) { g.add(box(0.62, 0.52, z, 0.16, 0.08, 0.12, red)) }
    gun('bow', rod(0.95, 0.24, 0, 0.13, 0.5, dark, 'x')); gun('bow', rod(1.22, 0.24, 0, 0.11, 0.06, red, 'x'))
  } else {
    g.add(hull([[0.78, 0.18], [0.6, 0.42], [-0.6, 0.42], [-0.78, 0.18]], 0.26, plum, 0.05), box(0, 0.44, 0, 0.8, 0.12, 0.36, bone), rod(0.98, 0.2, 0, 0.05, 0.5, steel, 'x'))
    sideGuns(0.54, [0.32, 0, -0.32])
  }
  g.userData.guns = guns
  if (kind !== 'link') { const f = flare(0xff6a4a, 0.55); f.position.set(-0.95, 0.2, 0); g.add(f); g.userData.jets = [f] }
  return g
}
export function mine(own) {
  const g = new THREE.Group(), c = own ? 0xffcf4a : 0xff4a5c, core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), mat(own ? 0x8a6a1c : 0x7a2030, { emissive: c, emissiveIntensity: 0.35 }))
  core.position.y = 0.22; g.add(core)
  for (let i = 0; i < 6; i++) { const r = rod(0, 0, 0, 0.02, 0.5, glow(c), 'z'); r.rotation.y = i * Math.PI / 3; r.position.y = 0.22; if (i < 3) g.add(r) }
  const f = flare(c, 0.7); f.position.y = 0.22; g.add(f)
  return g
}
