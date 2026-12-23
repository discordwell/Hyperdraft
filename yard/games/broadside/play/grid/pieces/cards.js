// cards.js: the pictures: one for every card, one for every part that can be bolted on. Each is one thing on black in the one light there is, made of the shapes and the paint of the board (fleet.js, ../her/slabs.js, palette.js),
// so whoever has seen the card knows the thing when it flies. It has to be told from all the others at sixty pixels: large, in one piece, and nothing beside it.
import * as T from 'three'
import { bake, barrel, hue, KIND, rect } from '../her/build.js'
import { ownU, U } from '../her/look.js'
import { slabs } from '../her/slabs.js'
import { BAYS } from '../her/line.js'
import { steel } from '../her/steel.js'
import { FIT, fitted } from '../her/fit.js'
import { hinge } from '../her/tube.js'
import { body, BOATS, boatOf, SUN } from './hulls.js'
import { Light } from './light.js'
import { INK } from './palette.js'

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), P = INK.her, B = INK.herToo, W = INK.herSide, D = INK.herDark, L = INK.hers
/** where the light stands, for whoever looks: over the left shoulder, so that the side one sees is lit. right, up, towards the eye */
const SHOULDER = [-0.50, 0.72, 0.48]
/** where in the picture the thing stands: its middle, and how wide and how high it may be, of the whole. Above it to the left lies the name, below it the words */
const CARD = { at: [0.57, 0.32], wide: 0.84, high: 0.52 }

// ---------------------------------------------------------------- shapes that only a picture has
/** a bay, seen from outside: a square hole with light in it, open to +z. n: so many, one over the other */
const bays = (n) => (g) => {
  const H = 17, top = n * H; hue(g, W).box(0, -4, 0, 48, 4, 30, { bev: 0.6 }); hue(g, P).box(0, top, 0, 48, 4, 30, { bev: 0.8 })
  for (let i = 0; i < n; i++) { const y = i * H; g.sides((s) => hue(g, i % 2 ? P : B).box(s * 21.5, y, 0, 5, H, 30, { bev: 0.5 })); if (i) hue(g, W).box(0, y - 1, 0, 38, 2, 30, { bev: 0.3 })
    hue(g, INK.lamp, KIND.bare).box(0, y + 1, -13, 38, H - 2, 1, { bev: 0 }); hue(g, INK.bay).box(0, y + 1, 0, 38, 0.3, 28, { bev: 0 }); hue(g, INK.lamp, KIND.lamp).box(0, y + H - 2.6, -11.8, 38, 1.4, 1.4, { bev: 0 }); g.sides((s) => hue(g, INK.lamp, KIND.lamp).box(s * 18.2, y + 1, 0, 1.4, 0.8, 28, { bev: 0 })) }
}
/** a turret with n barrels, muzzles to +x */
const turret = (n, r, L, wide = 24) => (g) => {
  hue(g, W).at(0, -5, 0, 0, () => g.lathe([[17, 0], [17, 5], [0, 5]], 10)); hue(g, B).prism([[-17, -wide / 2], [10, -wide / 2], [17, -wide / 2 + 6], [17, wide / 2 - 6], [10, wide / 2], [-17, wide / 2]], 0, 14, { bev: 0.9, taper: 2.4 }); hue(g, P).prism(rect(-13, 5, -wide / 2 + 4.5, wide / 2 - 4.5), 13.6, 16.4, { bev: 0.7 })
  for (let i = 0; i < n; i++) g.at(16 + L, 7, (i - (n - 1) / 2) * r * 3.1, PI / 2, () => barrel(g, 0, 0, r, L + 4, { gun: B, plain: true }))
}
/** a piece of her side with a hole torn in it, black and with its ribs bare, and a new plate that goes over it */
const mended = (g) => {
  for (const [a, b, y0, y1, c] of [[-56, -24, -26, 2, B], [-56, -28, 2, 26, P], [30, 56, -26, -2, P], [26, 56, -2, 26, B], [-24, 30, -26, -18, W], [-28, 26, 19, 26, P]]) hue(g, c).box((a + b) / 2, y0, 0, b - a - 1, y1 - y0 - 1, 9, { bev: 0.9 })
  hue(g, D, KIND.hollow).box(0, -19, -5, 60, 40, 1, { bev: 0 }); for (const x of [-15, -2, 11, 23]) hue(g, B).box(x, -19, -2.4, 2.6, 40, 3, { bev: 0.3 }); for (const y of [-9, 7]) hue(g, B).box(0, y, -1.6, 56, 2.4, 2.4, { bev: 0.3 })
  for (const [x, y, q, l] of [[-25, -8, 0.5, 11], [28, 11, PI + 0.5, 12], [31, -6, PI - 0.4, 14], [-8, -18, 1.3, 9], [8, -18, 1.8, 10], [21, -18, 1.4, 8]]) g.at(x, y, 4, [0.0, 0.35 * Math.sign(x), q], () => hue(g, B).box(l / 2 - 2, -2.6, 0, l, 5.2, 1.4, { bev: 0.5 })) // what is left of the old one, bent outward
  g.at(-9, 9, 19, [0.10, -0.12, 0.16], () => { hue(g, L).box(0, -12, 0, 36, 24, 3.4, { bev: 1.2 }); hue(g, P).box(0, -7.8, 2, 27, 15.6, 1.6, { bev: 0.6 }) })
}
const claw = (g) => {
  hue(g, B).spun(-16, 0, 0, [[0, -6], [6, -5], [7.5, 0], [7.5, 0], [5, 7], [0, 7]], 8); hue(g, W).spun(-22, 0, 0, [[2, -26], [2, 0]], 8)
  for (let i = 0; i < 3; i++) g.at(0, 0, 0, [i * 2 * PI / 3 + PI / 2, 0, 0], () => { hue(g, P).pipe([[-13, 4, 0], [-4, 15, 0], [9, 16.5, 0]], 2.8, 2.3, 6); hue(g, P).pipe([[8.6, 16.8, 0], [17, 11, 0], [19, 4.5, 0]], 2.4, 0.4, 6) })
}

// ---------------------------------------------------------------- the pictures
/** id: [from where it is looked at: round it and up, in degrees, f(a)]. a.steel(shape, where), a.ship(name, where), a.her(where): put it there; a.flame, a.burst, a.line: what shines */
const PICTURES = {
  // ---- what can be bolted on: the very shape that stands on her then (../her/fit.js)
  ...Object.fromEntries(Object.entries({ gundeck: [26, 30], plates: [30, 38], rack: [30, 30], patrol: [24, 44], escort: [30, 40], rail: [30, 30], telegraph: [-38, 24], bowTugs: [30, 28], deck2: [28, 24], bunkers: [-32, 30], catapult: [-24, 30], ram: [38, 32], magazine: [-32, 32], crew: [30, 34], bulkheads: [34, 34] }).map(([id, [round, up]]) => [id, [round, up, (a) => a.fit(id)]])),
  // ---- what flies
  fighters: [-18, 52, (a) => a.ship('fighters', { run: 0.9 })], lead: [-18, 52, (a) => a.ship('leadFlight', { run: 0.9 })], bombers: [-18, 50, (a) => a.ship('bombers', { run: 0.6 })], drones: [-14, 52, (a) => a.ship('drones')], guard: [-14, 54, (a) => a.ship('guardFlight')],
  corvette: [-26, 46, (a) => a.ship('corvette', { run: 0.7 })], tug: [-26, 44, (a) => a.ship('tug', { run: 1 })], boat: [-24, 48, (a) => a.ship('boardingBoat', { run: 0.6 })], frigate: [-24, 42, (a) => a.ship('frigate', { run: 0.4 })], tender: [-20, 48, (a) => a.ship('tender', { run: 0.4 })], decoy: [-20, 48, (a) => a.ship('decoy')], destroyer: [-26, 44, (a) => a.ship('destroyer', { run: 0.6 })],
  layer: [-22, 46, (a) => { a.ship('minelayerOurs', { run: 0 }); a.ship('mineOurs', { at: [-17, 0, 0] }) }],
  // ---- what is sent
  torpedo: [-26, 36, (a) => a.ship('torpedoOurs', { run: 0.42 })], slow: [-26, 36, (a) => a.ship('slowTorpedo', { run: 0.3 })], mine: [20, 42, (a) => a.ship('mineOurs')],
  spread: [-20, 52, (a) => { for (const i of [-1, 0, 1]) a.ship('smallTorpedo', { at: [i ? -3 : 5, 0, i * 9], turn: i * 0.24, run: 0.4 }) }],
  gun: [-32, 32, (a) => { a.steel(turret(2, 2.7, 26)); for (const z of [-4.2, 4.2]) a.burst([47, 7, z], 19) }], long: [-30, 30, (a) => a.steel(turret(1, 3.6, 62, 20))],
  close: [30, 34, (a) => { a.steel(turret(4, 2.2, 9, 32)); a.burst([36, 7, 0], 30) }],
  grapple: [-20, 24, (a) => a.steel(claw)],
  // ---- what is ordered
  scramble: [30, 30, (a) => { a.steel(bays(1)); for (const [x, z] of [[-9, 34], [9, 26]]) a.ship('fighter', { at: [x, 7, z], turn: -PI / 2, k: 2, run: 1 }) }],
  aboard: [30, 30, (a) => { a.steel(bays(1)); a.ship('leader', { at: [0, 7, 26], turn: PI / 2, k: 1.9, run: 0.6 }) }],
  again: [-28, 40, (a) => { a.ship('corvette', { k: 2.6 }); for (const z of [-11, 11]) a.burst([30, 4, z], 24) }],
  rerun: [-26, 38, (a) => { a.ship('torpedoOurs', { at: [20, 0, 0], run: 0.2 }); a.ship('torpedoOurs', { at: [-22, 0, 0], run: 0.2 }) }],
  ahead: [-58, 24, (a) => { a.her({ run: 1 }); for (const [x, y, z, r] of slabs.engines) a.flame([x, y, z], [x - 130, y, z], r * 1.3) }],
  seal: [28, 26, (a) => { a.steel(bays(1)); a.steel((g) => { for (let i = 0; i < 4; i++) hue(g, P).box(0, 0.4 + i * 4.1, 15.4 + (i % 2) * 1.2, 38.6, 3.6, 2.4, { bev: 0.8 }) }) }],
  hold: [42, 26, (a) => { a.steel(turret(2, 4.2, 12, 30)); for (const z of [-6.5, 6.5]) a.burst([28.4, 7, z], 8) }],
  // ---- what stays when he is beaten: the crew of his yard, and it mends her
  hisCrew: [30, 22, (a) => { a.steel(mended); for (const [x, y] of [[-17, 3], [0, 6]]) a.ship('tug', { his: true, at: [x, y, 40], turn: -PI / 2, k: 1.5, run: 0.35 }); a.burst([-27, 20, 22], 17); a.burst([12, 22, 22], 17) }],
  over: [0, 58, (a) => { a.her({ turn: 0.62 }); const p = (t, r = 214) => [Math.cos(t) * r, 0, Math.sin(t) * r]; for (let i = 0; i < 7; i++) a.line(p(-0.42 + i * 0.125), p(-0.29 + i * 0.125), 13, INK.hersShot, 1); a.flame(p(0.40, 214), p(0.62, 212), 26) }],
}

// ---------------------------------------------------------------- the things as they stand on her lifts, in the hand (../board/lift.js)
const UP = [0, PI / 2, PI / 2] // nose up, in a tube, its back to whoever looks
/** id: [turned so, f(a)]: the same thing as on its card, with nothing that burns. What stands in a tube stands on its tail. Orders have none */
const STANDS = {
  ...Object.fromEntries(Object.entries({ fighters: 'fighters', lead: 'leadFlight', bombers: 'bombers', drones: 'drones', guard: 'guardFlight', corvette: 'corvette', tug: 'tug', boat: 'boardingBoat', frigate: 'frigate', tender: 'tender', destroyer: 'destroyer' }).map(([id, name]) => [id, [20, (a) => a.ship(name)]])),
  layer: [20, (a) => { a.ship('minelayerOurs'); a.ship('mineOurs', { at: [-17, 0, 0] }) }],
  torpedo: [0, (a) => a.ship('torpedoOurs', { turn: UP })], slow: [0, (a) => a.ship('slowTorpedo', { turn: UP })], mine: [20, (a) => a.ship('mineOurs')], decoy: [0, (a) => a.ship('decoy', { turn: UP })], spread: [0, (a) => { for (const i of [-1, 0, 1]) a.ship('smallTorpedo', { at: [i * 9, i ? -3 : 0, 0], turn: UP }) }],
  gun: [28, (a) => a.steel(turret(2, 2.7, 26))], long: [24, (a) => a.steel(turret(1, 3.6, 62, 20))], close: [28, (a) => a.steel(turret(4, 2.2, 9, 32))],
}

/** draw(id, w, h): a canvas with the picture on it, w by h points, or null. ids(): the pictures there are. above(list, w, h, upright): herself with her parts */
export function makeCards({ R }) {
  let set = null
  const stage = () => {
    const scene = new T.Scene(), sun = new T.DirectionalLight('#ffffff', 1), light = new Light({ glows: 60, streaks: 120, marks: 1, bits: 1 }), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000)
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0015; scene.add(sun, sun.target, light); return { scene, sun, light, cam }
  }
  // What a picture is made of goes when it is done, but no material of it: with the last one of its kind three.js throws the shader away, and the next card made it anew (50 ms and more for every picture, 2026-12-23).
  const metal = (geo, run = 0) => { const own = ownU(); own.uRun.value = run; const m = new T.Mesh(geo, steel(own, slabs)); m.castShadow = m.receiveShadow = true; return m }
  /** The shaders of the pictures are made beside the page, before the first one is asked for: whoever draws without them holds the page up for as long as that takes. */
  async function ready() {
    const { scene, cam } = set ??= stage(), all = new T.Group(), rt = new T.WebGLRenderTarget(4, 4, { samples: 4 }), on = R.getRenderTarget(); all.add(metal(slabs.shapes().lid), body('corvette', boatOf('corvette'))); scene.add(all)
    R.setRenderTarget(rt); const made = R.compileAsync(scene, cam); R.setRenderTarget(on); await made; all.removeFromParent(); rt.dispose()
  }
  const picture = (pic, w, h, ROOM) => {
    if (!pic) return null; const { scene, sun, light, cam } = set ??= stage(), [round, up, f] = pic, all = new T.Group(), after = [], gone = [], shine = [], far = []; scene.add(all) // far: how far its flames go
    const put = (o, { at = [0, 0, 0], turn = 0, k = 1 } = {}) => { o.position.set(...at); o.rotation.set(...(Array.isArray(turn) ? turn : [0, -turn, 0])); o.scale.setScalar(k); all.add(o); o.updateMatrixWorld(true); return o }
    const a = {
      turn(deg) { all.rotation.y = deg * PI / 180 },
      steel(shape, o = {}) { const geo = bake(shape, 6, 1.2); gone.push(geo); return put(metal(geo, o.run), o) },
      /** a part, with what burns of it, and whoever is out in a fight stands in it */
      fit(id) { const { make, engines = [], jets = [] } = FIT[id]; a.steel((g) => { g.card = g.home = true; make(g) }, { run: 1 }); for (const [x, y, z, r] of engines) a.flame([x, y, z], [x - 44, y, z], r); for (const [x, y, z, r] of jets) a.flame([x, y, z], [x, y, z + 40], r) },
      ship(name, o = {}) {
        const it = BOATS[name] ? boatOf(name, o.his ? 'them' : 'you') : { ...boatOf('corvette'), jets: [], swarm: null }, b = put(body(name, it), o), { run = 0 } = o; b.fly?.(0, run, 1); for (const m of b.children) if (!m.renderOrder) m.visible = false // the dark line round it is for the board: here it stands before nothing
        const jet = (X, Y, Z, r, q = 0) => { const m = (x, z) => b.localToWorld(V(X + x * Math.cos(q) - z * Math.sin(q), Y, Z + x * Math.sin(q) + z * Math.cos(q))); far.push(m(-r * (1 + 5 * run), 0).toArray()); shine.push(() => { const s = b.scale.x; light.streak(m(-r * (1 + 8 * run), 0), m(0, 0), r * 1.5 * s, o.his ? INK.foeShot : INK.hersShot, 1, 0.05); light.streak(m(-r * (1 + 4 * run), 0), m(0, 0), r * 0.8 * s, INK.fire, 1, 0.1) }) }
        if (run) { if (it.swarm?.burns[1]) for (const [X, Y, Z, q] of b.where) jet(X + it.swarm.burns[0] * Math.cos(q), Y, Z + it.swarm.burns[0] * Math.sin(q), it.swarm.burns[1], q); for (const [X, Z, r] of it.jets) jet(X, 0.3, Z, r); if (!BOATS[name]) jet(-3.4, 0, 0, 1.6) }
        return b
      },
      /** all of her, with her turrets */
      her(o = {}) { const g = new T.Group(), s = slabs.shapes(), hull = o.parts?.length ? fitted(s.hull, o.parts, true) : s.hull; if (hull !== s.hull) gone.push(hull); g.add(metal(hull, o.run)); for (const { x, s: side } of BAYS) { const b = metal(s.besides); b.position.set(x, slabs.besides.y, side * slabs.besides.in); if (side < 0) b.rotation.y = PI; g.add(b) } for (const [i, side] of [1, -1].entries()) { const b = metal(s[`leaf${i}`]); b.position.set(...hinge(s.mouth, side)); if (side < 0) b.rotation.y = PI; g.add(b) } for (let i = 0; i < 4; i++) if (i % 3 === 0 || !o.parts?.some((q) => q.id === 'ram')) g.add(metal(s[`slab${i}`])); return put(g, o) }, // a picture of her has a whole bow
      flame(from, to, r) { far.push(to); shine.push(() => { const p = V(...from), q = V(...to); light.streak(q, p, r * 1.6, INK.hersShot, 1, 0.03); light.streak(p.clone().lerp(q, 0.55), p, r, INK.fire, 1, 0.06) }) },
      burst(p, size, color = INK.fire) { if (size >= 16) far.push([p[0] + size * 0.4, p[1], p[2]]); shine.push(() => light.glow(V(...p), size, color)) },
      line(from, to, w, color = INK.fire, thin = 0.1) { shine.push(() => light.streak(V(...from), V(...to), w, color, 1, thin)) },
    }
    f(a)
    // it is looked at from there, and it fills its room
    const [t, e] = [round, up].map((d) => d * PI / 180), way = V(Math.sin(t) * Math.cos(e), Math.sin(e), Math.cos(t) * Math.cos(e)), THERE = V(...SHOULDER).applyAxisAngle(V(0, 1, 0), t).normalize(), box = new T.Box3().setFromObject(all, true), mid = box.getCenter(V()), size = box.getSize(V()).length()
    cam.position.copy(mid).addScaledVector(way, 2000); cam.lookAt(mid); cam.updateMatrixWorld(true); const see = new T.Box2(), p = V(), inv = cam.matrixWorldInverse.copy(cam.matrixWorld).invert()
    all.traverse((m) => { if (!m.isMesh || !m.visible) return; const q = m.geometry.attributes.position, n = m.isInstancedMesh ? m.count : 1, M = new T.Matrix4(); for (let j = 0; j < n; j++) { if (m.isInstancedMesh) m.getMatrixAt(j, M); for (let i = 0; i < q.count; i += 1) { p.fromBufferAttribute(q, i); if (m.isInstancedMesh) p.applyMatrix4(M); p.applyMatrix4(m.matrixWorld).applyMatrix4(inv); see.expandByPoint(p) } } })
    for (const q of far) see.expandByPoint(p.set(...q).applyMatrix4(inv)); const c = see.getCenter(new T.Vector2()), s = see.getSize(new T.Vector2()), { stands } = ROOM, foot = stands && p.set(mid.x, box.min.y, mid.z).applyMatrix4(inv).y
    const one = Math.max((ROOM.turns ? see.max.x - p.set(0, 0, 0).applyMatrix4(inv).x : 0) / (w * (1 - ROOM.at[0]) * 0.98), s.x / (w * ROOM.wide), stands ? (see.max.y - foot) / (h * stands * 0.97) : ROOM.high ? s.y / (h * ROOM.high) : 0, stands ? (foot - see.min.y) / (h * (1 - stands) * 0.97) : 0) // units to a point of the picture
    cam.left = (ROOM.turns ? p.set(0, 0, 0).applyMatrix4(inv).x : c.x) - ROOM.at[0] * w * one; cam.right = cam.left + w * one; cam.top = stands ? foot + stands * h * one : ROOM.top != null ? see.max.y + Math.max(ROOM.top, 1 - 0.78 * s.y / (h * one)) * h * one /* a short one looks out of its tube, and does not float over it */ : c.y + ROOM.at[1] * h * one; cam.bottom = cam.top - h * one; cam.updateProjectionMatrix()
    sun.position.copy(mid).addScaledVector(THERE, size * 2); sun.target.position.copy(mid); sun.target.updateMatrixWorld(); const sc = sun.shadow.camera; sc.left = sc.bottom = -size * 0.6; sc.right = sc.top = size * 0.6; sc.near = 0.1; sc.far = size * 4; sc.updateProjectionMatrix(); sun.shadow.normalBias = size * 0.002
    if (stands) { const m = new T.Mesh(new T.PlaneGeometry(size * 6, size * 6), new T.ShadowMaterial({ opacity: 0.62 })); m.rotation.x = -PI / 2; m.position.set(mid.x, box.min.y - 0.02 * size, mid.z); m.receiveShadow = true; all.traverse((q) => { if (q.isMesh && q.visible) q.castShadow = true }); m.updateMatrixWorld(true); scene.add(m); after.push(() => { m.removeFromParent(); m.geometry.dispose() }) } // the floor it stands on is the lift's: here is only its shadow
    // the board has a sun of its own, and a clock: both are as they were when this is done
    const suns = [U.uSun.value.clone(), SUN.value.clone()], on = R.getRenderTarget(), auto = R.shadowMap.autoUpdate, was = R.getClearColor(new T.Color()), alpha = R.getClearAlpha(), rt = new T.WebGLRenderTarget(w, h, { samples: 4 }), bytes = new Uint8Array(w * h * 4)
    U.uSun.value.copy(THERE); SUN.value.copy(THERE); R.shadowMap.autoUpdate = true; light.begin(); for (const q of shine) q(); light.end(0)
    R.setRenderTarget(rt); R.setClearColor(new T.Color().setStyle(INK.space, T.LinearSRGBColorSpace), ROOM.bare ? 0 : 1); if (ROOM.bare) R.setClearColor(0, 0); R.clear(); R.render(scene, cam); R.readRenderTargetPixels(rt, 0, 0, w, h, bytes)
    R.setRenderTarget(on); R.setClearColor(was, alpha); R.shadowMap.autoUpdate = auto; U.uSun.value.copy(suns[0]); SUN.value.copy(suns[1]); rt.dispose(); all.removeFromParent(); for (const q of after) q(); for (const q of gone) q.dispose(); all.traverse((m) => m.isInstancedMesh && m.dispose())
    const cv = document.createElement('canvas'), ctx = cv.getContext('2d'); cv.width = w; cv.height = h; const px = ctx.createImageData(w, h); for (let y = 0; y < h; y++) px.data.set(bytes.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); if (ROOM.bare) for (let i = 0, d = px.data; i < d.length; i += 4) { const k = Math.max(d[i + 3], d[i], d[i + 1], d[i + 2]); if (k && k < 255) for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * 255 / k; d[i + 3] = k } /* its edges were mixed with nothing */ ctx.putImageData(px, 0, 0); return cv
  }
  const draw = (id, w, h) => picture(PICTURES[id], w, h, CARD)
  /** She herself from above, as she is now: list: her parts, [{ id, bay }]. Bow to the right, or upright: ahead. She fills the picture */
  const above = (list, w, h, upright = false) => {
    const turn = upright ? -PI / 2 : 0, cv = picture([0, 72, (a) => a.her({ parts: list, turn })], w, h, { at: [0.5, 0.5], wide: 0.98, high: 0.98 })
    cv.bays = BAYS.map(({ x, s }) => { const p = V(x, 12, s * 36).applyAxisAngle(V(0, 1, 0), -turn).project(set.cam); return [(1 + p.x) / 2, (1 - p.y) / 2] }); return cv // where on the picture each bay lies, in parts of its width and height: her page puts names and presses there
  }
  /** The thing alone, as it stands on a lift, w by h points, or null. tube: it stands in one with its nose up, and the picture ends at the rim; else its foot stands so far down in the picture. turns: it stands on a round mount, left of the middle. up: from how high it is looked at. */
  const stand = (id, w, h, { up = 32, tube = false, foot = 0.6, wide = 0.8, turns = false } = {}) => { const q = STANDS[id]; return q ? picture([0, up, (a) => { a.turn(q[0]); q[1](a) }], w, h, { at: [turns ? 0.4 : 0.5], turns, wide, bare: true, ...(tube ? { top: 0.03 } : { stands: foot }) }) : null }
  return { draw, above, stand, ready, ids: () => Object.keys(PICTURES) }
}
