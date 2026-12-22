// her.js: the pieces of the board, and she among them is the organ. It gives everything ../pieces/pieces.js gives, so the board takes her by naming this file in its place.
import * as T from 'three'
import * as pieces from '../pieces/pieces.js'
import { Light } from '../pieces/light.js'
import * as plain from '../pieces/space.js'
import { build, LAMP } from './body.js'
import { clamp, ice, lerp, smooth, SUN, U } from './look.js'
export * from '../pieces/pieces.js'
export { hexes, squares } from '../pieces/space.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), WARM = '#ffb45e'
let light, clock = 0, last = 0, she = null

/** as ../pieces/space.js, with a low sun and a floor of ice */
export function makeSpace(R, o) {
  const s = plain.makeSpace(R, o), size = new T.Vector2(), render = s.render; s.dir.copy(SUN); s.sun.color.set('#ffd9b0'); s.sun.intensity = 3.6; s.scene.children.find((c) => c.isHemisphereLight).color.set('#7d8fc4'); s.scene.add(ice())
  s.render = (cam) => { R.getDrawingBufferSize(size); U.uPx.value = cam.projectionMatrix.elements[5] * size.y / 2; render(cam) }
  return s
}
export function begin(scene) { pieces.begin(scene); light = new Light({ glows: 400, streaks: 300, marks: 4, bits: 1 }); scene.add(light) }

export function make(kind, o = {}) {
  if (kind !== 'her') return pieces.make(kind, o)
  const { side = 'you', square = 50 } = o, p = new T.Group(), b = build(); p.sway = new T.Group(); p.add(p.sway); p.sway.add(b.all)
  Object.assign(p, { kind, side, square, u: square / 50, body: b, queue: Promise.resolve(), at0: { x: 0, z: 0, turn: 0, hurt: 0 } }); p.scale.setScalar(p.u); she = p; return p
}
export function pose(p, o = {}) { if (p.kind !== 'her') return pieces.pose(p, o); Object.assign(p.at0, o); return put(p) }
function put(p, o = {}) { const a = p.at0; p.position.set(o.x ?? a.x, 0, o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); return p }
export function drop(p) { if (p.kind !== 'her') return pieces.drop(p); if (she === p) she = null; p.removeFromParent() }
export const play = (p, motion, o) => (p.kind === 'her' ? Promise.resolve() : pieces.play(p, motion, o))

export function frame(camera, seconds) {
  pieces.frame(camera, seconds); last = clock; clock = seconds; U.uT.value = seconds; light.begin(); U.uOn.value = she ? 1 : 0
  if (she) { she.updateMatrixWorld(true); U.uShip.value.copy(she.matrixWorld); U.uInv.value.copy(she.matrixWorld).invert(); const w = she.sway.localToWorld(V(LAMP[0], LAMP[1], 0)); light.glow(w, 46, WARM, 0.75, { halo: 0.7, core: 0 }); light.glow(w, 15, '#ffe2b4', 1) }
  light.end(seconds)
}
