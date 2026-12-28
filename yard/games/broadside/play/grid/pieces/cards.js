// cards.js: the pictures: one for every card, one for every part that can be bolted on. Each is one thing on black in the one light there is, made of the shapes and the paint of the board (fleet.js, ../her/slabs.js, palette.js),
// so whoever has seen the card knows the thing when it flies. It has to be told from all the others at sixty pixels: large, in one piece, and nothing beside it.
import * as T from 'three'
import { slabs } from '../her/slabs.js'
import { BAYS } from '../her/line.js'
import { U } from '../her/look.js'
import { body, boatOf, SUN } from './hulls.js'
import { Light } from './light.js'
import { INK } from './palette.js'
import { compiled } from './space.js'
import { BEHIND, metal, PICTURES, STANDS, things } from './things.js'

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
/** where the light stands, for whoever looks: over the left shoulder, so that the side one sees is lit. right, up, towards the eye */
const SHOULDER = [-0.50, 0.72, 0.48]
/** where in the picture the thing stands: its middle, and how wide and how high it may be, of the whole. Nothing lies over it any more (board/list.js): a picture is 8 to 5, a window cuts it round its middle: one leaves four fifths of its width, and the lowest one, on a phone, the middle half of its height */
const CARD = { at: [0.5, 0.5], wide: 0.76, high: 0.66 }

/** draw(id, w, h, later): a canvas with the picture on it, w by h points, or null; its `none`: nothing came of it, and it is not to be kept. later: a promise of it, and the page does not wait for the graphics card meanwhile. ids(): the pictures there are. above(list, w, h, upright): herself with her parts */
export function makeCards({ R, her }) {
  let set = null
  const stage = () => {
    const scene = new T.Scene(), sun = new T.DirectionalLight('#ffffff', 1), light = new Light({ glows: 60, streaks: 120, marks: 1, bits: 1 }), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000)
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0015; scene.add(sun, sun.target, light); return { scene, sun, light, cam }
  }
  /** The shaders of the pictures are made beside the page, before the first one is asked for: whoever draws without them holds the page up for as long as that takes. */
  async function ready() {
    set ??= stage(); const all = new T.Group(), lid = metal(slabs.shapes().lid), boat = body('corvette', boatOf('corvette')), many = [lid, ...boat.children].map((m) => new T.InstancedMesh(m.geometry, m.material, 1)); all.add(lid, boat, ...many, new T.Mesh(lid.geometry, new T.ShadowMaterial()), ...Object.values(BEHIND).map((m) => new T.Mesh(lid.geometry, m)))
    await beside(all); for (const m of many) m.dispose()
  }
  /** What this needs of the graphics card is made while the page goes on. */
  async function beside(all) { const { scene, cam } = set, rt = new T.WebGLRenderTarget(4, 4, { samples: 4 }), on = R.getRenderTarget(); scene.add(all); R.setRenderTarget(rt); const made = compiled(R, scene, cam); R.setRenderTarget(on); all.removeFromParent(); await made; rt.dispose() }
  /** An eye that stands near: what is close to it is large, and the edge of the picture may cut it off. view: { perspective: true, fov }, and where it stands: distance (1: all of it is seen) and target, from the middle of the thing; or eye and target, two points of the thing's own frame. at: where in the picture the target lies; top: what is up in it */
  function near({ fov = 36, distance = 1, target = [0, 0, 0], eye, at = [0.5, 0.5], top = [0, 1, 0] }, mid, way, size, w, h) {
    const c = new T.PerspectiveCamera(fov, w / h, 0.5, 4000), t = Math.tan(fov * PI / 360), to = V(...target); if (!eye) to.add(mid)
    c.up.set(...top); if (eye) c.position.set(...eye); else c.position.copy(to).addScaledVector(way, size / 2 / (t * Math.min(1, w / h)) / 0.88 * distance)
    c.setViewOffset(w, h, (0.5 - at[0]) * w, (0.5 - at[1]) * h, w, h); c.lookAt(to); c.updateMatrixWorld(true); return c
  }
  /** An eye far off: all of the thing is seen, and fills its room. ROOM: CARD, or how a thing stands on a lift; box: how far it reaches; far: and its flames */
  function whole(all, far, ROOM, box, mid, way, w, h) {
    const { cam } = set
    cam.position.copy(mid).addScaledVector(way, 2000); cam.lookAt(mid); cam.updateMatrixWorld(true); const see = new T.Box2(), p = V(), inv = cam.matrixWorldInverse.copy(cam.matrixWorld).invert()
    all.traverse((m) => { if (!m.isMesh || !m.visible) return; const q = m.geometry.attributes.position, n = m.isInstancedMesh ? m.count : 1, M = new T.Matrix4(); for (let j = 0; j < n; j++) { if (m.isInstancedMesh) m.getMatrixAt(j, M); for (let i = 0; i < q.count; i += 1) { p.fromBufferAttribute(q, i); if (m.isInstancedMesh) p.applyMatrix4(M); p.applyMatrix4(m.matrixWorld).applyMatrix4(inv); see.expandByPoint(p) } } })
    for (const q of far) see.expandByPoint(p.set(...q).applyMatrix4(inv)); const c = see.getCenter(new T.Vector2()), s = see.getSize(new T.Vector2()), { stands } = ROOM, foot = stands && p.set(mid.x, box.min.y, mid.z).applyMatrix4(inv).y
    const one = Math.max((ROOM.turns ? see.max.x - p.set(0, 0, 0).applyMatrix4(inv).x : 0) / (w * (1 - ROOM.at[0]) * 0.98), s.x / (w * ROOM.wide), stands ? (see.max.y - foot) / (h * stands * 0.97) : ROOM.high ? s.y / (h * ROOM.high) : 0, stands ? (foot - see.min.y) / (h * (1 - stands) * 0.97) : 0) // units to a point of the picture
    cam.left = (ROOM.turns ? p.set(0, 0, 0).applyMatrix4(inv).x : c.x) - ROOM.at[0] * w * one; cam.right = cam.left + w * one; cam.top = stands ? foot + stands * h * one : ROOM.top != null ? see.max.y + Math.max(ROOM.top, 1 - 0.78 * s.y / (h * one)) * h * one /* a short one looks out of its tube, and does not float over it */ : c.y + ROOM.at[1] * h * one; cam.bottom = cam.top - h * one; cam.updateProjectionMatrix(); return cam
  }
  const picture = (pic, w, h, ROOM, bare = false, later = false) => { // bare: nothing behind it, whatever the page has there is seen
    if (!pic) return null; const { scene, sun, light } = set ??= stage(), [round, up, f, view = {}] = pic, all = new T.Group(), a = things(all, light), { gone, far } = a, after = []; f(a)
    const shot = () => {
      scene.add(all)
      // it is looked at from there
      const [t, e] = [round, up].map((d) => d * PI / 180), way = V(Math.sin(t) * Math.cos(e), Math.sin(e), Math.cos(t) * Math.cos(e)), THERE = V(...(view.sun ?? SHOULDER)).applyAxisAngle(V(0, 1, 0), t).normalize(), box = new T.Box3().setFromObject(all, true), mid = box.getCenter(V()), size = box.getSize(V()).length(), eye = view.perspective ? near(view, mid, way, size, w, h) : whole(all, far, ROOM, box, mid, way, w, h)
      const wide = view.span ?? size, midst = view.span ? V(...view.target) : mid; sun.position.copy(midst).addScaledVector(THERE, wide * 2); sun.target.position.copy(midst); sun.target.updateMatrixWorld(); const sc = sun.shadow.camera; sc.left = sc.bottom = -wide * 0.6; sc.right = sc.top = wide * 0.6; sc.near = 0.1; sc.far = wide * 4; sc.updateProjectionMatrix(); sun.shadow.normalBias = wide * 0.002
      // the board has a sun of its own, and a clock: both are as they were when this is done
      const suns = [U.uSun.value.clone(), SUN.value.clone()], on = R.getRenderTarget(), auto = R.shadowMap.autoUpdate, was = R.getClearColor(new T.Color()), alpha = R.getClearAlpha(), rt = new T.WebGLRenderTarget(w, h, { samples: 4 }), bytes = new Uint8Array(w * h * 4)
      if (ROOM.stands) { const m = new T.Mesh(new T.PlaneGeometry(size * 6, size * 6), new T.ShadowMaterial({ opacity: 0.62 })); m.rotation.x = -PI / 2; m.position.set(mid.x, box.min.y - 0.02 * size, mid.z); m.receiveShadow = true; all.traverse((q) => { if (q.isMesh && q.visible) q.castShadow = true }); m.updateMatrixWorld(true); scene.add(m); after.push(() => { m.removeFromParent(); m.geometry.dispose() }) } // the floor it stands on is the lift's: here is only its shadow
      U.uSun.value.copy(THERE); SUN.value.copy(THERE); R.shadowMap.autoUpdate = true; light.begin(); a.shines(); light.end(0)
      R.setRenderTarget(rt); R.setClearColor(new T.Color().setStyle(bare ? '#000000' : view.sky ?? INK.space, T.LinearSRGBColorSpace), bare ? 0 : 1); R.clear(); R.render(scene, eye); const read = later ? R.readRenderTargetPixelsAsync(rt, 0, 0, w, h, bytes) : R.readRenderTargetPixels(rt, 0, 0, w, h, bytes); if (later) { const gl = R.getContext(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null) } // three leaves its buffer bound while it waits, and whatever was read at once meanwhile came out empty: a Frigate's deck stood bare for a whole game (the lead, 2026-12-23, letter 43)
      R.setRenderTarget(on); R.setClearColor(was, alpha); R.shadowMap.autoUpdate = auto; U.uSun.value.copy(suns[0]); SUN.value.copy(suns[1]); rt.dispose(); all.removeFromParent(); for (const q of after) q(); for (const q of gone) q.dispose(); all.traverse((m) => m.isInstancedMesh && m.dispose())
      const paint = () => { const cv = document.createElement('canvas'), ctx = cv.getContext('2d', { willReadFrequently: true }); cv.width = w; cv.height = h; const px = ctx.createImageData(w, h); for (let y = 0; y < h; y++) px.data.set(bytes.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); if (bare) for (let i = 0; i < px.data.length; i += 4) { const a = px.data[i + 3]; if (a && a < 255) for (let j = 0; j < 3; j++) px.data[i + j] = Math.min(255, px.data[i + j] * 255 / a) } ctx.putImageData(px, 0, 0); cv.none = !bytes.some(Boolean); return cv }; return later ? read.then(paint) : paint()
    }
    return later ? beside(all).then(shot) : shot()
  }
  const draw = (id, w, h, later) => picture(PICTURES[id], w, h, CARD, false, later)
  /** She herself from above, as she is now: list: her parts, [{ id, bay }]. Bow to the right, or upright: ahead. She fills the picture */
  const above = (list, w, h, upright = false) => {
    const turn = upright ? -PI / 2 : 0, cv = picture([0, 72, (a) => a.her({ parts: list, turn, ...(her?.()?.build && { build: her().build, arms: her().arms.filter((m) => m.off === null).map((m) => m.geometry) }) })], w, h, { at: [0.5, 0.5], wide: 0.98, high: 0.98 }, true)
    cv.bays = BAYS.map(({ x, s }) => { const p = V(x, 12, s * 36).applyAxisAngle(V(0, 1, 0), -turn).project(set.cam); return [(1 + p.x) / 2, (1 - p.y) / 2] }); return cv // where on the picture each bay lies, in parts of its width and height: her page puts names and presses there
  }
  /** The thing alone, as it stands on a lift, w by h points, or null. tube: it stands in one with its nose up, and the picture ends at the rim; else its foot stands so far down in the picture. turns: it stands on a round mount, left of the middle. up: from how high it is looked at. */
  const stand = (id, w, h, { up = 32, tube = false, foot = 0.6, wide = 0.8, turns = false } = {}, later = false) => { const q = STANDS[id]; return q ? picture([0, up, (a) => { a.turn(q[0]); q[1](a) }], w, h, { at: [turns ? 0.4 : 0.5], turns, wide, ...(tube ? { top: 0.03 } : { stands: foot }) }, true, later) : null }
  /** A small ship, a torpedo or a mine from above, bow to the right, as it is on the board: for a sign beside a number (../board/icons.js). name: its hull in fleet.js */
  const small = (name, his, w, h, later = false) => picture([0, 74, (a) => a.ship(name, { his, run: 0 })], w, h, { at: [0.5, 0.5], wide: 0.96, high: 0.96 }, true, later)
  return { draw, above, stand, small, ready, ids: () => Object.keys(PICTURES) }
}
