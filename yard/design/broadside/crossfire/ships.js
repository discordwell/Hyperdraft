// Ship models, in code. Bow along +x. Every hull says the same two things: a pale thick plate at the bow, open glowing engines at the stern.
import * as THREE from 'three'

export const HUE = { you: '#2fd3c0', dart: '#ff6a63', slab: '#a583ff', bell: '#56dd86', lobber: '#ffd34d', tracker: '#4fb9ff', bull: '#ff8ad0', tender: '#9be8d8', torp: '#ff5f7a', dread: '#ff5472' }

// Top view outlines, for shadows, silhouettes and pictures. Units: hex radius 1.
export const OUTLINE = {
  you: [[0.82, 0], [0.7, 0.2], [0.3, 0.3], [-0.45, 0.32], [-0.7, 0.22], [-0.7, -0.22], [-0.45, -0.32], [0.3, -0.3], [0.7, -0.2]],
  dart: [[0.88, 0], [0.2, 0.1], [-0.2, 0.16], [-0.55, 0.36], [-0.62, 0.12], [-0.62, -0.12], [-0.55, -0.36], [-0.2, -0.16], [0.2, -0.1]],
  slab: [[0.72, 0.16], [0.5, 0.36], [-0.6, 0.4], [-0.76, 0.26], [-0.76, -0.26], [-0.6, -0.4], [0.5, -0.36], [0.72, -0.16]],
  bell: [[0.66, 0.12], [0.42, 0.42], [0, 0.56], [-0.42, 0.42], [-0.66, 0.16], [-0.66, -0.16], [-0.42, -0.42], [0, -0.56], [0.42, -0.42], [0.66, -0.12]],
  lobber: [[0.58, 0.2], [0.4, 0.4], [-0.4, 0.44], [-0.6, 0.26], [-0.6, -0.26], [-0.4, -0.44], [0.4, -0.4], [0.58, -0.2]],
  tracker: [[0.66, 0], [0.3, 0.2], [0.05, 0.5], [-0.25, 0.5], [-0.3, 0.2], [-0.62, 0.16], [-0.62, -0.16], [-0.3, -0.2], [-0.25, -0.5], [0.05, -0.5], [0.3, -0.2]],
  bull: [[0.74, 0.44], [0.46, 0.46], [0.3, 0.22], [-0.4, 0.3], [-0.66, 0.36], [-0.66, -0.36], [-0.4, -0.3], [0.3, -0.22], [0.46, -0.46], [0.74, -0.44]],
  tender: [[0.6, 0], [0.4, 0.26], [-0.4, 0.3], [-0.6, 0.16], [-0.6, -0.16], [-0.4, -0.3], [0.4, -0.26]],
  torp: [[0.4, 0], [0.2, 0.09], [-0.3, 0.09], [-0.42, 0.2], [-0.42, -0.2], [-0.3, -0.09], [0.2, -0.09]],
  dread: [[1.1, 0.12], [0.8, 0.34], [0.2, 0.42], [-0.3, 0.6], [-0.85, 0.58], [-1.05, 0.34], [-1.05, -0.34], [-0.85, -0.58], [-0.3, -0.6], [0.2, -0.42], [0.8, -0.34], [1.1, -0.12]],
}

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.25, flatShading: true, ...o })
const glow = (color, k = 1.6) => new THREE.MeshStandardMaterial({ color: '#000', emissive: color, emissiveIntensity: k })

// A body through cross-sections: [x, half width, top, bottom, how wide the deck is of the width]
function loft(secs, m) {
  const ring = ([x, w, t, b, k = 0.6]) => { const c = b + (t - b) * 0.45; return [[x, t, -w * k], [x, t, w * k], [x, c, w], [x, b, w * 0.6], [x, b, -w * 0.6], [x, c, -w]] }
  const v = [], tri = (a, b, c) => v.push(...a, ...b, ...c), R = secs.map(ring)
  for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < 6; j++) { const a = R[i][j], b = R[i][(j + 1) % 6], c = R[i + 1][(j + 1) % 6], d = R[i + 1][j]; tri(a, b, c); tri(a, c, d) }
  for (const [r, flip] of [[R[0], 1], [R[R.length - 1], 0]]) for (let j = 1; j < 5; j++) flip ? tri(r[0], r[j + 1], r[j]) : tri(r[0], r[j], r[j + 1])
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals()
  // outward, whichever way the list of sections ran
  g.computeBoundingSphere()
  const p = g.attributes.position, n = g.attributes.normal; let s = 0
  for (let i = 0; i < p.count; i += 3) s += p.getZ(i) * n.getZ(i)
  if (s < 0) { const a = p.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const q = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = q } g.computeVertexNormals() }
  return new THREE.Mesh(g, m)
}
const box = (x, y, z, l, h, w, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(l, h, w), m); b.position.set(x, y, z); return b }
const rod = (x, y, z, r, l, m, axis = 'x', r2 = r) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, l, 10), m); if (axis === 'x') c.rotation.z = -Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2; c.position.set(x, y, z); return c }

const engines = (g, x, y, zs, r, color, m) => { for (const z of zs) { g.add(rod(x + 0.04, y, z, r * 1.25, 0.16, m, 'x', r * 0.95)); g.add(rod(x - 0.05, y, z, r, 0.03, glow(color, 2.4))) } }

export function ship(kind) {
  const g = new THREE.Group(), hue = new THREE.Color(HUE[kind]), dark = mat(hue.clone().multiplyScalar(0.34), { roughness: 0.7 }), body = mat(hue.clone().lerp(new THREE.Color('#d8dcf0'), 0.12)), trim = mat(hue.clone().lerp(new THREE.Color('#fff'), 0.55)), plate = mat('#e9edf7', { metalness: 0.55, roughness: 0.3 }), steel = mat('#59617f', { metalness: 0.5, roughness: 0.45 }), hot = '#ff7a4a'
  const add = (...m) => g.add(...m)
  if (kind === 'you') {
    const ivory = mat('#f4eddc', { roughness: 0.5 }), teal = mat('#1fae9f'), gold = mat('#e8b84a', { metalness: 0.7, roughness: 0.3 })
    add(loft([[0.42, 0.26, 0.24, -0.06], [0.1, 0.31, 0.27, -0.12], [-0.45, 0.32, 0.27, -0.12], [-0.7, 0.22, 0.2, -0.04]], ivory))
    add(loft([[0.86, 0.05, 0.13, 0.02, 0.8], [0.72, 0.21, 0.23, -0.06, 0.7], [0.44, 0.295, 0.29, -0.1, 0.62]], plate))                      // the thick bow
    add(loft([[0.36, 0.13, 0.37, 0.24, 0.8], [-0.02, 0.17, 0.4, 0.24, 0.8], [-0.4, 0.17, 0.38, 0.24, 0.8]], teal))
    add(box(-0.2, 0.47, 0, 0.26, 0.16, 0.2, ivory), box(-0.12, 0.5, 0, 0.12, 0.05, 0.212, glow('#7ff7ff', 1.2)), box(-0.32, 0.58, 0, 0.05, 0.16, 0.05, gold))
    for (const s of [-1, 1]) {
      add(box(-0.12, 0.1, s * 0.3, 0.86, 0.045, 0.05, gold))
      for (let i = 0; i < 5; i++) { add(box(0.24 - i * 0.17, 0.05, s * 0.32, 0.09, 0.09, 0.06, steel)); add(rod(0.24 - i * 0.17, 0.05, s * 0.4, 0.024, 0.13, steel, 'z')) }
      add(box(0.12, 0.31, s * 0.15, 0.12, 0.07, 0.12, steel), box(-0.5, 0.31, s * 0.13, 0.12, 0.07, 0.12, steel))
    }
    engines(g, -0.74, 0.08, [-0.13, 0.13], 0.075, hot, steel)
    return g
  }
  if (kind === 'dart') {
    add(loft([[0.62, 0.03, 0.09, 0.03], [0.1, 0.11, 0.17, 0], [-0.35, 0.16, 0.2, -0.03], [-0.6, 0.12, 0.15, 0.01]], body))
    add(rod(0.62, 0.075, 0, 0.026, 0.62, steel), loft([[0.7, 0.02, 0.12, 0.03, 0.9], [0.5, 0.09, 0.15, 0, 0.8], [0.34, 0.095, 0.17, 0, 0.7]], plate))
    for (const s of [-1, 1]) add(loft([[0, 0.02, 0.09, 0.06, 1], [-0.5, 0.05, 0.1, 0.04, 1]].map(([x, w, t, b, k]) => [x, w, t, b, k]), dark).translateZ(s * 0.24), box(-0.42, 0.08, s * 0.2, 0.26, 0.03, 0.26, body))
    add(box(-0.2, 0.22, 0, 0.18, 0.08, 0.08, dark)); engines(g, -0.62, 0.08, [-0.07, 0.07], 0.055, hot, steel)
  } else if (kind === 'slab') {
    add(loft([[0.52, 0.28, 0.24, -0.04, 0.85], [0.3, 0.36, 0.29, -0.1, 0.8], [-0.58, 0.38, 0.29, -0.1, 0.8], [-0.76, 0.26, 0.22, -0.04, 0.8]], body))
    add(loft([[0.76, 0.14, 0.18, 0.02, 0.9], [0.5, 0.31, 0.27, -0.06, 0.85]], plate), box(-0.16, 0.34, 0, 0.7, 0.12, 0.3, dark), box(-0.42, 0.44, 0, 0.2, 0.14, 0.2, trim))
    for (const s of [-1, 1]) { add(box(-0.12, 0.11, s * 0.38, 1.0, 0.14, 0.07, dark)); for (let i = 0; i < 6; i++) add(rod(0.3 - i * 0.16, 0.11, s * 0.46, 0.034, 0.14, steel, 'z'), rod(0.3 - i * 0.16, 0.11, s * 0.535, 0.022, 0.012, glow(HUE.slab, 1.8), 'z')) }
    engines(g, -0.8, 0.08, [-0.16, 0, 0.16], 0.065, hot, steel)
  } else if (kind === 'bell') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 6, 0, 7, 0, 1.6), body); dome.position.y = 0.1; dome.scale.y = 0.9
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.055, 8, 24), trim); ring.rotation.x = Math.PI / 2; ring.position.y = 0.12
    const under = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.22, 0.16, 12), dark); under.position.y = 0.03
    add(dome, ring, under, rod(0, 0.47, 0, 0.05, 0.14, glow(HUE.bell, 1.8), 'y'))
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2; if (Math.cos(a) > 0.86 || Math.cos(a) < -0.86) continue; const b = box(Math.cos(a) * 0.56, 0.12, Math.sin(a) * 0.56, 0.06, 0.05, 0.05, glow(HUE.bell, 1.5)); b.rotation.y = -a; add(b) }
    add(loft([[0.7, 0.1, 0.2, 0, 0.8], [0.4, 0.24, 0.26, -0.03, 0.8]], plate), box(-0.5, 0.1, 0, 0.26, 0.14, 0.26, dark)); engines(g, -0.66, 0.1, [-0.08, 0.08], 0.06, hot, steel)
  } else if (kind === 'lobber') {
    add(loft([[0.36, 0.34, 0.2, -0.04, 0.8], [-0.36, 0.4, 0.24, -0.08, 0.8], [-0.6, 0.26, 0.18, -0.02, 0.8]], body), loft([[0.6, 0.18, 0.15, 0, 0.9], [0.34, 0.36, 0.23, -0.05, 0.85]], plate))
    const tube = rod(0.1, 0.42, 0, 0.17, 0.6, dark, 'x', 0.2); tube.rotation.z = -Math.PI / 2 + 0.75; const lip = rod(0.31, 0.625, 0, 0.215, 0.07, trim, 'x'); lip.rotation.z = tube.rotation.z; const mouth = rod(0.34, 0.655, 0, 0.14, 0.03, glow(HUE.lobber, 1.3), 'x'); mouth.rotation.z = tube.rotation.z
    add(tube, lip, mouth, box(-0.12, 0.27, 0, 0.36, 0.12, 0.5, dark), box(-0.42, 0.28, 0, 0.14, 0.12, 0.2, trim)); engines(g, -0.63, 0.06, [-0.12, 0.12], 0.06, hot, steel)
  } else if (kind === 'tracker') {
    add(loft([[0.34, 0.16, 0.18, 0, 0.7], [0, 0.22, 0.22, -0.04, 0.7], [-0.6, 0.15, 0.16, 0, 0.7]], body), loft([[0.7, 0.03, 0.12, 0.02, 0.9], [0.32, 0.175, 0.2, -0.01, 0.75]], plate))
    for (const s of [-1, 1]) add(box(-0.1, 0.09, s * 0.32, 0.26, 0.05, 0.36, dark), box(-0.1, 0.11, s * 0.49, 0.3, 0.09, 0.06, trim))
    const eye = new THREE.Group(); eye.name = 'eye'; eye.position.set(-0.06, 0.32, 0)
    eye.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), dark), rod(0.24, 0.01, 0, 0.045, 0.34, steel), rod(0.42, 0.01, 0, 0.052, 0.03, glow(HUE.tracker, 2.4)))
    add(eye); engines(g, -0.63, 0.07, [-0.07, 0.07], 0.055, hot, steel)
  } else if (kind === 'bull') {
    add(loft([[0.3, 0.2, 0.22, -0.04, 0.7], [-0.4, 0.28, 0.28, -0.08, 0.7], [-0.66, 0.32, 0.24, -0.04, 0.7]], body))
    add(loft([[0.78, 0.4, 0.2, 0, 0.95], [0.6, 0.46, 0.28, -0.08, 0.95], [0.42, 0.44, 0.26, -0.06, 0.95]], plate), box(0.36, 0.1, 0, 0.12, 0.2, 0.62, dark), box(-0.24, 0.32, 0, 0.3, 0.12, 0.22, dark))
    for (const s of [-1, 1]) { const horn = rod(0.72, 0.22, s * 0.36, 0.055, 0.3, trim, 'x', 0.01); add(horn, box(-0.45, 0.12, s * 0.32, 0.36, 0.16, 0.1, dark)) }
    engines(g, -0.72, 0.09, [-0.2, 0, 0.2], 0.09, hot, steel)
  } else if (kind === 'tender') {
    add(loft([[0.36, 0.2, 0.2, -0.02, 0.7], [-0.4, 0.26, 0.24, -0.06, 0.7], [-0.6, 0.16, 0.16, 0, 0.7]], mat('#eafaf4')), loft([[0.62, 0.04, 0.12, 0.02], [0.34, 0.21, 0.21, -0.03]], plate), box(-0.05, 0.3, 0, 0.36, 0.09, 0.1, glow(HUE.tender, 1.3)), box(-0.05, 0.3, 0, 0.1, 0.09, 0.36, glow(HUE.tender, 1.3))); engines(g, -0.62, 0.06, [0], 0.07, hot, steel)
  } else if (kind === 'torp') {
    add(rod(0, 0.12, 0, 0.075, 0.56, body), rod(0.34, 0.12, 0, 0.075, 0.14, plate, 'x', 0.01), box(-0.3, 0.12, 0, 0.16, 0.02, 0.34, dark), box(-0.3, 0.12, 0, 0.16, 0.34, 0.02, dark)); engines(g, -0.38, 0.12, [0], 0.05, hot, steel)
  } else if (kind === 'dread') {
    const navy = mat('#4a3566'), rose = mat(HUE.dread)
    add(loft([[0.62, 0.3, 0.3, -0.06, 0.75], [0.1, 0.42, 0.36, -0.14, 0.7], [-0.35, 0.56, 0.38, -0.16, 0.7], [-0.85, 0.54, 0.36, -0.12, 0.7], [-1.04, 0.34, 0.28, -0.04, 0.7]], navy))
    add(loft([[1.12, 0.1, 0.2, 0.02, 0.9], [0.9, 0.26, 0.3, -0.05, 0.8], [0.6, 0.33, 0.34, -0.1, 0.75]], plate), rod(0.86, 0.3, 0, 0.07, 0.72, steel), rod(1.23, 0.3, 0, 0.05, 0.02, glow(HUE.dread, 2.4)))
    add(loft([[0.3, 0.18, 0.5, 0.34, 0.8], [-0.7, 0.28, 0.54, 0.34, 0.8]], rose), box(-0.42, 0.66, 0, 0.42, 0.26, 0.28, navy), box(-0.34, 0.7, 0, 0.2, 0.06, 0.292, glow('#ffd2b8', 1.3)), box(-0.56, 0.86, 0, 0.1, 0.24, 0.1, rose))
    for (const s of [-1, 1]) {
      add(box(-0.36, 0.14, s * 0.55, 0.96, 0.16, 0.08, rose))
      for (let i = 0; i < 7; i++) add(rod(0.06 - i * 0.14, 0.14, s * 0.64, 0.036, 0.16, steel, 'z'), rod(0.06 - i * 0.14, 0.14, s * 0.725, 0.024, 0.012, glow(HUE.dread, 1.8), 'z'))
      add(box(0.42, 0.38, s * 0.16, 0.16, 0.1, 0.14, steel), rod(0.58, 0.4, s * 0.16, 0.022, 0.2, steel))
    }
    engines(g, -1.08, 0.1, [-0.27, 0, 0.27], 0.11, hot, steel)
  }
  return g
}
export function wreck(seed) {
  const g = new THREE.Group(), m = mat('#6b6f86', { roughness: 0.9 }), d = mat('#3b3e55', { roughness: 0.95 }); let r = seed * 9301 + 7
  const R = () => (r = (r * 9301 + 49297) % 233280) / 233280
  for (let i = 0; i < 6; i++) { const b = box((R() - 0.5) * 0.7, 0.08 + R() * 0.16, (R() - 0.5) * 0.6, 0.2 + R() * 0.35, 0.06 + R() * 0.14, 0.14 + R() * 0.22, i % 2 ? m : d); b.rotation.set(R() * 1.2 - 0.6, R() * 6, R() * 1.2 - 0.6); g.add(b) }
  g.add(rod(0.05, 0.14, 0, 0.09, 0.05, glow('#ff7a4a', 0.7), 'y')); return g
}
export function rock(seed) {
  const g = new THREE.Group(); let r = seed * 7919 + 3
  const R = () => (r = (r * 9301 + 49297) % 233280) / 233280
  for (const [x, z, s] of [[0, 0, 0.62], [0.42, 0.28, 0.26], [-0.4, 0.3, 0.2]]) {
    const geo = new THREE.IcosahedronGeometry(s, 1), p = geo.attributes.position, seen = {}
    for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join(); const f = seen[k] ??= 0.8 + R() * 0.38; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.8, p.getZ(i) * f) }
    geo.computeVertexNormals(); const b = new THREE.Mesh(geo, mat(s > 0.5 ? '#7d86b3' : '#6a719c', { roughness: 0.95, metalness: 0 })); b.position.set(x, s * 0.35, z); g.add(b)
  }
  return g
}
export function mine() { const g = new THREE.Group(), s = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mat('#8d93b5')); s.position.y = 0.16; g.add(s); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = rod(Math.cos(a) * 0.2, 0.16, Math.sin(a) * 0.2, 0.025, 0.1, mat('#e9edf7')); q.rotation.y = -a; q.rotation.z = -Math.PI / 2; g.add(q) } const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), glow('#7ff7ff', 2)); l.position.y = 0.34; g.add(l); return g }
