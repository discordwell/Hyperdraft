// titleGap.js: the same ice, freighters and yellow lamps as gap.js, composed into the first page.
// It is deliberately small. The map keeps the full field, while this page keeps one hard wall, one lane and one gap in view.
import * as T from 'three'
import { U } from '../her/look.js'
import { flat } from '../pieces/worlds.js'
import { INK, vec } from '../pieces/palette.js'
import { boxes, FREIGHTER } from './gap.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const M = new T.Object3D()

function iceMaterial(name, color = INK.ice) {
  const m = new T.MeshStandardMaterial({ color, roughness: 1, metalness: 0, flatShading: true }); m.name = name; return m
}

function freighterMaterial() {
  return flat('title freighters', 'attribute float tone; attribute vec2 how; varying vec3 vN; varying float vTone, vPlain; void main(){ vec3 p = position; vTone = tone; vPlain = how.y; if(tone > 1.5) p.x = -0.45 + (p.x + 0.45)*how.x; vN = normalize(mat3(instanceMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p, 1.0); }', `varying vec3 vN; varying float vTone, vPlain; uniform vec3 uSun; void main(){ float l = dot(normalize(vN), normalize(uSun)); vec3 c = vTone > 1.5 ? ${vec(INK.fire)} : ${vec(INK.star)}*vTone*(vN.y > 0.7 ? 1.0 : l > 0.25 ? 0.8 : 0.42); gl_FragColor = vec4(c*vPlain, 1.0); }`, { uniforms: { uSun: U.uSun } })
}

function lampMaterial() {
  return flat('title lamps', 'varying float vPlain; attribute float plain; void main(){ vPlain = plain; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_PointSize = max(7.0, 28.0*projectionMatrix[1][1]/gl_Position.w); }', `varying float vPlain; void main(){ float d = length(gl_PointCoord*2.0-1.0), a = d < 0.44 ? 1.0 : 0.26*(1.0-d)/0.56; if(a <= 0.0) discard; gl_FragColor = vec4(${vec(INK.haul)}, a*vPlain); }`, { uniforms: {}, with: { transparent: true, depthTest: false, depthWrite: false } })
}

/** A title-sized slice of the map. Her stern is the near end of the lane. The Other One is at the wall. */
export function titleGap({ space, cam, her, him, calm }) {
  const g = new T.Group(); g.name = 'title ice'
  const herTurn = her.at0.turn, himTurn = him.at0.turn, front = V(Math.cos(himTurn), 0, Math.sin(himTurn)), across = V(0.45, 0, -0.89).normalize()
  const dir = new T.Vector3(), right = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1)
  cam.getWorldDirection(dir)
  const center = V(), planet = new T.Mesh(new T.SphereGeometry(120, 32, 16), new T.MeshBasicMaterial({ color: INK.far, toneMapped: false })); planet.scale.set(0.95, 0.72, 0.95); planet.material.depthTest = false; planet.material.depthWrite = false; planet.renderOrder = -58; g.add(planet)

  // Two broad slabs make one hard, dark-slate wall with a single opening around him.
  const wall = new T.Group(), wallGeometry = new T.BoxGeometry(1, 1, 1), wallMaterial = new T.MeshBasicMaterial({ color: INK.dusk, toneMapped: false }); wallMaterial.name = 'title wall'; wallMaterial.depthTest = false; wallMaterial.depthWrite = false
  const edgeMaterial = new T.MeshBasicMaterial({ color: INK.star, toneMapped: false }); edgeMaterial.name = 'title ice edge'; edgeMaterial.depthTest = false; edgeMaterial.depthWrite = false
  const putWall = (side) => {
    const slab = new T.Mesh(wallGeometry, wallMaterial), edge = new T.Group()
    slab.renderOrder = -36; wall.add(slab)
    const top = new T.Mesh(new T.BoxGeometry(1, 1, 1), edgeMaterial), seam = new T.Mesh(new T.BoxGeometry(1, 1, 1), edgeMaterial)
    top.position.y = 0.5; top.scale.set(1, 0.025, 1.08); seam.position.x = side < 0 ? -0.5 : 0.5; seam.scale.set(0.012, 1, 1.08); top.renderOrder = seam.renderOrder = -35; edge.add(top, seam); slab.add(edge)
    slab.userData.side = side
  }
  for (const side of [-1, 1]) putWall(side)
  wall.frustumCulled = false; g.add(wall)

  // The plate is the only thing in the gap. It moves home by a hand's breadth on the same ten-second beat.
  const plate = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: INK.ice, toneMapped: false })); plate.material.name = 'title plate'; plate.material.depthTest = false; plate.material.depthWrite = false; plate.renderOrder = -30; g.add(plate)
  const bits = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), iceMaterial('title crumbs'), 28); bits.frustumCulled = false; bits.renderOrder = -34; g.add(bits)

  const freighters = new T.InstancedMesh(boxes(FREIGHTER), freighterMaterial(), 3); const how = new T.InstancedBufferAttribute(new Float32Array(6), 2); freighters.geometry.setAttribute('how', how); freighters.frustumCulled = false; freighters.renderOrder = -14; g.add(freighters)
  const lamps = new T.Points(new T.BufferGeometry(), lampMaterial()); lamps.renderOrder = -13; g.add(lamps)
  const lampAt = new Float32Array(9), lampPlain = new Float32Array(3).fill(1); lamps.geometry.setAttribute('position', new T.BufferAttribute(lampAt, 3)); lamps.geometry.setAttribute('plain', new T.BufferAttribute(lampPlain, 1))
  let screen = () => new T.Vector3(), fleet = [], plateWidth = 1, plateHeight = 1
  const setFleet = (clock) => { for (let i = 0; i < fleet.length; i++) { const q = fleet[i], creep = calm ? 0 : Math.min(0.025, clock * 0.0015), p = screen(q.x - creep, q.y - creep * 0.55, q.z), size = q.size; M.position.copy(p); M.rotation.set(0, -herTurn, 0); M.scale.setScalar(size); M.updateMatrix(); freighters.setMatrixAt(i, M.matrix); how.setXY(i, 0.28 + 0.08 * Math.sin(clock * 0.7 + i), 1); lampAt[i * 3] = p.x + 8 * Math.cos(herTurn) * size / 100; lampAt[i * 3 + 1] = 18 * size / 100; lampAt[i * 3 + 2] = p.z + 8 * Math.sin(herTurn) * size / 100 } freighters.instanceMatrix.needsUpdate = true; how.needsUpdate = true; lamps.geometry.attributes.position.needsUpdate = true }
  const layout = () => {
    const size = () => [Math.max(1, innerWidth), Math.max(1, innerHeight)], [W, H] = size(), point = (x, y, z) => new T.Vector3(x * 2 - 1, 1 - y * 2, z).unproject(cam), span = (x, y, z, w, h) => { const a = point(x - w / 2, y, z), b = point(x + w / 2, y, z), c = point(x, y - h / 2, z), d = point(x, y + h / 2, z); return { at: point(x, y, z), w: a.distanceTo(b), h: c.distanceTo(d) }
    }
    screen = point
    const hn = him.position.clone().project(cam), hx = (hn.x + 1) / 2, hy = (1 - hn.y) / 2, hz = hn.z + 0.015, slabW = 0.20, slabH = 0.12, cy = hy - 0.015, wallX = hx + 0.10
    center.copy(point(wallX + 0.10, cy + 0.03, hz - 0.02)); const pieces = [span(hx - 0.22, cy, hz, slabW, slabH), span(hx + 0.42, cy, hz, slabW, slabH)]
    for (const [i, slab] of wall.children.entries()) { const q = pieces[i]; slab.position.copy(q.at); slab.quaternion.copy(cam.quaternion); slab.scale.set(q.w, q.h, q.w * 0.06) }
    const pn = point(wallX, cy, hz + 0.2); planet.position.copy(pn); planet.material.color.set(INK.farToo); planet.scale.setScalar(1.65)
    const q = span(wallX + 0.03, cy, hz - 0.02, 0.08, 0.085); plateWidth = q.w; plateHeight = q.h; plate.position.copy(q.at); plate.quaternion.copy(cam.quaternion); plate.scale.set(q.w, q.h, q.w * 0.4)
    const hn2 = her.position.clone().project(cam), sx = (hn2.x + 1) / 2, sy = (1 - hn2.y) / 2, sz = hn2.z + 0.01, fleetAt = [[sx - 0.08, sy + 0.28], [sx + 0.05, sy + 0.38], [sx + 0.18, sy + 0.48]]
    fleet = fleetAt.map(([x, y]) => { const q = span(x, y, sz, 0.07, 0.04); return { x, y, z: sz, size: q.w / 1.15 } })
  }
  const setWall = (clock) => { const cycle = calm ? 0 : (clock % 10) / 10, push = plateWidth * 0.30 * (cycle < 0.55 ? cycle / 0.55 : 1 - (cycle - 0.55) / 0.45); plate.position.copy(center).addScaledVector(right, push); const q = plate.position; for (let i = 0; i < 28; i++) { const a = i * 2.399, r = plateWidth * (0.15 + (i % 7) * 0.025), t = calm ? 0 : Math.max(0, cycle - 0.55) * 0.7; M.position.copy(q).addScaledVector(right, Math.cos(a) * r).addScaledVector(up, (i % 5) * plateHeight * 0.12 + Math.sin(a + clock) * plateHeight * 0.18 * t); M.rotation.set(a, a * 0.7, a * 0.3); M.scale.setScalar(t ? plateWidth * (0.04 + (i % 4) * 0.01) : 0.001); M.updateMatrix(); bits.setMatrixAt(i, M.matrix) } bits.instanceMatrix.needsUpdate = true }
  let laid = false
  space.scene.add(g)
  return { g, frame(dt, clock) { if (!laid) { layout(); setFleet(0); setWall(0); laid = true }; if (!calm) { setFleet(clock); setWall(clock) } }, leave() { g.removeFromParent(); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose() }) } }
}
