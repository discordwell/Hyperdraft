// cards.js: the pictures: one for every card, one for every part that can be bolted on. Each is one thing on black in the one light there is, made of the shapes and the paint of the board (fleet.js, ../her/slabs.js, palette.js),
// so whoever has seen the card knows the thing when it flies. It has to be told from all the others at sixty pixels: large, in one piece, and nothing beside it.
import * as T from 'three'
import { slabs } from '../her/slabs.js'
import { BAYS } from '../her/line.js'
import { U } from '../her/look.js'
import { body, boatOf, SUN } from './hulls.js'
import { Light } from './light.js'
import { INK } from './palette.js'
import { metal, PICTURES, things } from './things.js'

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
/** where the light stands, for whoever looks: over the left shoulder, so that the side one sees is lit. right, up, towards the eye */
const SHOULDER = [-0.50, 0.72, 0.48]
/** where in the picture the thing stands: its middle, and how wide and how high it may be, of the whole. Above it to the left lies the name, below it the words */
const CARD = { at: [0.57, 0.32], wide: 0.84, high: 0.52 }

/** draw(id, w, h): a canvas with the picture on it, w by h points, or null. ids(): the pictures there are. above(list, w, h, upright): herself with her parts */
export function makeCards({ R }) {
  let set = null
  const stage = () => {
    const scene = new T.Scene(), sun = new T.DirectionalLight('#ffffff', 1), light = new Light({ glows: 60, streaks: 120, marks: 1, bits: 1 }), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000)
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0015; scene.add(sun, sun.target, light); return { scene, sun, light, cam }
  }
  /** The shaders of the pictures are made beside the page, before the first one is asked for: whoever draws without them holds the page up for as long as that takes. */
  async function ready() {
    const { scene, cam } = set ??= stage(), all = new T.Group(), rt = new T.WebGLRenderTarget(4, 4, { samples: 4 }), on = R.getRenderTarget(); all.add(metal(slabs.shapes().lid), body('corvette', boatOf('corvette'))); scene.add(all)
    R.setRenderTarget(rt); const made = R.compileAsync(scene, cam); R.setRenderTarget(on); await made; all.removeFromParent(); rt.dispose()
  }
  const picture = (pic, w, h, ROOM, bare = false) => { // bare: nothing behind it, whatever the page has there is seen
    if (!pic) return null; const { scene, sun, light, cam } = set ??= stage(), [round, up, f] = pic, all = new T.Group(); scene.add(all); const a = things(all, light), { gone, far } = a
    f(a)
    // it is looked at from there, and it fills its room
    const [t, e] = [round, up].map((d) => d * PI / 180), way = V(Math.sin(t) * Math.cos(e), Math.sin(e), Math.cos(t) * Math.cos(e)), THERE = V(...SHOULDER).applyAxisAngle(V(0, 1, 0), t).normalize(), box = new T.Box3().setFromObject(all, true), mid = box.getCenter(V()), size = box.getSize(V()).length()
    cam.position.copy(mid).addScaledVector(way, 2000); cam.lookAt(mid); cam.updateMatrixWorld(true); const see = new T.Box2(), p = V(), inv = cam.matrixWorldInverse.copy(cam.matrixWorld).invert()
    all.traverse((m) => { if (!m.isMesh || !m.visible) return; const q = m.geometry.attributes.position, n = m.isInstancedMesh ? m.count : 1, M = new T.Matrix4(); for (let j = 0; j < n; j++) { if (m.isInstancedMesh) m.getMatrixAt(j, M); for (let i = 0; i < q.count; i += 1) { p.fromBufferAttribute(q, i); if (m.isInstancedMesh) p.applyMatrix4(M); p.applyMatrix4(m.matrixWorld).applyMatrix4(inv); see.expandByPoint(p) } } })
    for (const q of far) see.expandByPoint(p.set(...q).applyMatrix4(inv)); const c = see.getCenter(new T.Vector2()), s = see.getSize(new T.Vector2()), one = Math.max(s.x / (w * ROOM.wide), s.y / (h * ROOM.high)) // units to a point of the picture
    cam.left = c.x - ROOM.at[0] * w * one; cam.right = cam.left + w * one; cam.top = c.y + ROOM.at[1] * h * one; cam.bottom = cam.top - h * one; cam.updateProjectionMatrix()
    sun.position.copy(mid).addScaledVector(THERE, size * 2); sun.target.position.copy(mid); sun.target.updateMatrixWorld(); const sc = sun.shadow.camera; sc.left = sc.bottom = -size * 0.6; sc.right = sc.top = size * 0.6; sc.near = 0.1; sc.far = size * 4; sc.updateProjectionMatrix(); sun.shadow.normalBias = size * 0.002
    // the board has a sun of its own, and a clock: both are as they were when this is done
    const suns = [U.uSun.value.clone(), SUN.value.clone()], on = R.getRenderTarget(), auto = R.shadowMap.autoUpdate, was = R.getClearColor(new T.Color()), alpha = R.getClearAlpha(), rt = new T.WebGLRenderTarget(w, h, { samples: 4 }), bytes = new Uint8Array(w * h * 4)
    U.uSun.value.copy(THERE); SUN.value.copy(THERE); R.shadowMap.autoUpdate = true; light.begin(); a.shines(); light.end(0)
    R.setRenderTarget(rt); R.setClearColor(new T.Color().setStyle(bare ? '#000000' : INK.space, T.LinearSRGBColorSpace), bare ? 0 : 1); R.clear(); R.render(scene, cam); R.readRenderTargetPixels(rt, 0, 0, w, h, bytes)
    R.setRenderTarget(on); R.setClearColor(was, alpha); R.shadowMap.autoUpdate = auto; U.uSun.value.copy(suns[0]); SUN.value.copy(suns[1]); rt.dispose(); all.removeFromParent(); for (const q of gone) q.dispose(); all.traverse((m) => m.isInstancedMesh && m.dispose())
    const cv = document.createElement('canvas'), ctx = cv.getContext('2d'); cv.width = w; cv.height = h; const px = ctx.createImageData(w, h); for (let y = 0; y < h; y++) px.data.set(bytes.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); if (bare) for (let i = 0; i < px.data.length; i += 4) { const a = px.data[i + 3]; if (a && a < 255) for (let j = 0; j < 3; j++) px.data[i + j] = Math.min(255, px.data[i + j] * 255 / a) } ctx.putImageData(px, 0, 0); return cv
  }
  const draw = (id, w, h) => picture(PICTURES[id], w, h, CARD)
  /** She herself from above, as she is now: list: her parts, [{ id, bay }]. Bow to the right, or upright: ahead. She fills the picture */
  const above = (list, w, h, upright = false) => {
    const turn = upright ? -PI / 2 : 0, cv = picture([0, 72, (a) => a.her({ parts: list, turn })], w, h, { at: [0.5, 0.5], wide: 0.98, high: 0.98 }, true)
    cv.bays = BAYS.map(({ x, s }) => { const p = V(x, 12, s * 36).applyAxisAngle(V(0, 1, 0), -turn).project(set.cam); return [(1 + p.x) / 2, (1 - p.y) / 2] }); return cv // where on the picture each bay lies, in parts of its width and height: her page puts names and presses there
  }
  return { draw, above, ready, ids: () => Object.keys(PICTURES) }
}
