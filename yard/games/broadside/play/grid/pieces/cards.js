// cards.js: the pictures: one for every card, one for every part that can be bolted on. Each is one thing on black in the one light there is, made of the shapes and the paint of the board (fleet.js, ../her/slabs.js, palette.js),
// so whoever has seen the card knows the thing when it flies. It has to be told from all the others at sixty pixels: large, in one piece, and nothing beside it.
import * as T from 'three'
import { bake, barrel, bell, hue, KIND, mirror, plate, rect } from '../her/build.js'
import { ownU, U } from '../her/look.js'
import { slabs } from '../her/slabs.js'
import { BAYS } from '../her/line.js'
import { steel } from '../her/steel.js'
import { body, BOATS, boatOf, SUN } from './hulls.js'
import { Light } from './light.js'
import { INK } from './palette.js'

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), P = INK.her, B = INK.herToo, W = INK.herSide, D = INK.herDark
/** where the light stands, for whoever looks: over the left shoulder, so that the side one sees is lit. right, up, towards the eye */
const SHOULDER = [-0.50, 0.72, 0.48]
/** where in the picture the thing stands: its middle, and how wide and how high it may be, of the whole. Above it to the left lies the name, below it the words */
const ROOM = { at: [0.57, 0.32], wide: 0.84, high: 0.52 }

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
/** a tank: round, with a dome at each end */
const tank = (g, y, z, r, l, c) => { hue(g, c).spun(0, y, z, [[0, -l / 2 - r * 0.7], [r * 0.6, -l / 2 - r * 0.5], [r, -l / 2], [r, -l / 2], [r, l / 2], [r, l / 2], [r * 0.6, l / 2 + r * 0.5], [0, l / 2 + r * 0.7]], 14); for (const x of [-l * 0.3, l * 0.3]) hue(g, W).spun(x, y, z, [[r + 0.9, -1.3], [r + 0.9, 1.3]], 14) }
const claw = (g) => {
  hue(g, B).spun(-16, 0, 0, [[0, -6], [6, -5], [7.5, 0], [7.5, 0], [5, 7], [0, 7]], 8); hue(g, W).spun(-22, 0, 0, [[2, -26], [2, 0]], 8)
  for (let i = 0; i < 3; i++) g.at(0, 0, 0, [i * 2 * PI / 3 + PI / 2, 0, 0], () => { hue(g, P).pipe([[-13, 4, 0], [-4, 15, 0], [9, 16.5, 0]], 2.8, 2.3, 6); hue(g, P).pipe([[8.6, 16.8, 0], [17, 11, 0], [19, 4.5, 0]], 2.4, 0.4, 6) })
}

// ---------------------------------------------------------------- the pictures
/** id: [from where it is looked at: round it and up, in degrees, f(a)]. a.steel(shape, where), a.ship(name, where), a.her(where): put it there; a.flame, a.burst, a.line: what shines */
const PICTURES = {
  // ---- what can be bolted on
  deck2: [24, 20, (a) => { a.steel(bays(2)); for (const y of [2.2, 19.2]) a.ship('leader', { at: [0, y, 3], turn: -PI / 2, k: 2 }) }],
  bunkers: [32, 30, (a) => a.steel((g) => { tank(g, 0, -10.5, 9.5, 42, B); tank(g, 0, 10.5, 9.5, 42, B); tank(g, 17, 0, 9.5, 42, P); hue(g, D).box(0, -11, 0, 40, 4, 34, { bev: 0.6 }) })],
  catapult: [-24, 34, (a) => { a.steel((g) => { g.sides((s) => hue(g, P).box(-8, 0, s * 7, 62, 4, 3.4, { bev: 0.7 })); for (let i = 0; i < 6; i++) hue(g, i % 2 ? W : B).box(-35 + i * 10.6, -2.4, 0, 4.4, 2.6, 22, { bev: 0.4 }) }); a.ship('leader', { at: [31, 6, 0], k: 2.1, run: 0 }); a.flame([21, 7, 0], [-18, 6, 0], 4.4) }],
  ram: [38, 32, (a) => a.steel((g) => { hue(g, W).box(-26, -9, 0, 16, 18, 26, { bev: 0.9 }); g.sides((s) => { hue(g, B).spun(-8, 0, s * 8, [[4.6, -14], [4.6, 2], [4.6, 2], [3, 2], [3, 14]], 10) }); hue(g, B).prism(mirror([[4, 14], [8, 21], [15, 21]]), -13, 13, { bev: 1.2 }); hue(g, P).prism(mirror([[14.6, 23], [20, 23], [24, 17]]), -16, 16, { bev: 1.4 }) })],
  magazine: [-34, 40, (a) => { a.steel((g) => { for (const x of [-11, 9]) { hue(g, W).box(x, -9, 0, 4, 6, 44, { bev: 0.6 }); g.sides((s) => hue(g, P).box(x, -9, s * 20.6, 4, 15, 3, { bev: 0.6 })) } }); for (const z of [-12.6, 0, 12.6]) a.ship('slowTorpedo', { at: [0, 0, z], k: 2.4 }) }],
  crew: [28, 44, (a) => { a.steel((g) => { for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || z) hue(g, (x + z) % 2 ? B : W).box(x * 17, -3, z * 17, 16.2, 3, 16.2, { bev: 0.6 }); hue(g, D).box(0, -4, 0, 18, 1, 18, { bev: 0 }) }); a.steel((g) => hue(g, P).box(0, 0, 0, 16.4, 2.6, 16.4, { bev: 0.8 }), { at: [2, 5, -1], turn: [0.12, 0.2, -0.24] }); a.burst([-7.6, 3, 7.4], 16); for (const [x, y, z] of [[-14, 8, 14], [-17, 4, 6], [-6, 11, 15]]) a.line([-7.6, 3, 7.4], [x, y, z], 0.7) }],
  bowTugs: [24, 26, (a) => { a.steel((g) => { hue(g, B).prism([[-30, -14], [18, -14], [34, -2], [34, 0], [26, 6], [-30, 6]], -10, 8, { bev: 1 }); hue(g, P).prism([[-26, -11], [16, -11], [28, -2], [22, 3], [-26, 3]], 8, 11.6, { bev: 0.9 }); for (const x of [-18, 2]) g.at(x, -1, 15, PI / 2, () => bell(g, 0, 0, 0, 7.4, { long: 12, skin: P, inner: D })) }, { run: 1 }); for (const x of [-18, 2]) a.flame([x, -1, 15], [x, -1, 50], 6.6) }],
  telegraph: [22, 24, (a) => a.steel((g) => {
    hue(g, W).box(0, -18, 0, 50, 14, 30, { bev: 1 }); g.at(0, 0, 0, [PI / 2, 0, 0], () => { hue(g, B).lathe([[0, -9], [17, -9], [17, -9], [17, 9], [17, 9], [0, 9]], 28); hue(g, D, KIND.hollow).lathe([[17.2, -2], [17.2, 2]], 28) })
    for (const d of [152, 118, 84, 50]) g.at(0, 0, 0, [0, 0, d * PI / 180], () => hue(g, INK.lamp, KIND.lamp).box(17, -1.2, 6, 1, 2.4, 3.6, { bev: 0 }))
    g.at(0, 0, 0, [0, 0, 50 * PI / 180], () => { hue(g, P).box(23, -1.7, 0, 24, 3.4, 3.4, { bev: 0.4 }); g.at(36, 0, 0, [PI / 2, 0, 0], () => hue(g, P).lathe([[0, -11], [3.6, -11], [4.2, -9], [4.2, 9], [3.6, 11], [0, 11]], 12)) })
  })],
  // ---- what flies
  fighters: [-18, 52, (a) => a.ship('fighters', { run: 0.9 })], lead: [-18, 52, (a) => a.ship('leadFlight', { run: 0.9 })], bombers: [-18, 50, (a) => a.ship('bombers', { run: 0.6 })], drones: [-14, 52, (a) => a.ship('drones')], guard: [-14, 54, (a) => a.ship('guardFlight')],
  corvette: [-26, 46, (a) => a.ship('corvette', { run: 0.7 })], tug: [-26, 44, (a) => a.ship('tug', { run: 1 })], boat: [-24, 48, (a) => a.ship('boardingBoat', { run: 0.6 })], frigate: [-24, 42, (a) => a.ship('frigate', { run: 0.4 })], tender: [-20, 48, (a) => a.ship('tender', { run: 0.4 })], decoy: [-20, 48, (a) => a.ship('decoy')], destroyer: [-26, 44, (a) => a.ship('destroyer', { run: 0.6 })],
  layer: [-22, 46, (a) => { a.ship('minelayerOurs', { run: 0 }); a.ship('mineOurs', { at: [-17, 0, 0] }) }],
  // ---- what is sent
  torpedo: [-26, 36, (a) => a.ship('torpedoOurs', { run: 1.1 })], slow: [-26, 36, (a) => a.ship('slowTorpedo', { run: 0.5 })], mine: [20, 42, (a) => a.ship('mineOurs')],
  spread: [-20, 52, (a) => { for (const i of [-1, 0, 1]) a.ship('smallTorpedo', { at: [i ? 0 : 4, 0, i * 6], turn: i * 0.32, run: 0.9 }) }],
  gun: [-32, 32, (a) => { a.steel(turret(2, 2.7, 26)); for (const z of [-4.2, 4.2]) a.burst([47, 7, z], 19) }], long: [-30, 30, (a) => a.steel(turret(1, 3.6, 62, 20))],
  close: [30, 34, (a) => { a.steel(turret(4, 2.2, 9, 32)); a.burst([36, 7, 0], 30) }],
  grapple: [-20, 24, (a) => a.steel(claw)],
  // ---- what is ordered
  scramble: [30, 30, (a) => { a.steel(bays(1)); for (const [x, z] of [[-9, 34], [9, 26]]) a.ship('fighter', { at: [x, 7, z], turn: -PI / 2, k: 2, run: 1 }) }],
  aboard: [30, 30, (a) => { a.steel(bays(1)); a.ship('leader', { at: [0, 7, 26], turn: PI / 2, k: 1.9, run: 0.6 }) }],
  again: [-28, 40, (a) => { a.ship('corvette', { k: 2.6 }); for (const z of [-11, 11]) a.burst([30, 4, z], 24) }],
  rerun: [-26, 38, (a) => { a.ship('torpedoOurs', { at: [10, 0, 0], run: 0.8 }); a.ship('torpedoOurs', { at: [-16, 0, 0], run: 0.8 }) }],
  ahead: [-58, 24, (a) => { a.her({ run: 1 }); for (const [x, y, z, r] of slabs.engines) a.flame([x, y, z], [x - 130, y, z], r * 1.3) }],
  seal: [28, 26, (a) => { a.steel(bays(1)); a.steel((g) => { for (let i = 0; i < 4; i++) hue(g, P).box(0, 0.4 + i * 4.1, 15.4 + (i % 2) * 1.2, 38.6, 3.6, 2.4, { bev: 0.8 }) }) }],
  hold: [42, 26, (a) => { a.steel(turret(2, 4.2, 12, 30)); for (const z of [-6.5, 6.5]) a.burst([28.4, 7, z], 8) }],
  over: [0, 58, (a) => { a.her({ turn: 0.62 }); const p = (t, r = 214) => [Math.cos(t) * r, 0, Math.sin(t) * r]; for (let i = 0; i < 7; i++) a.line(p(-0.42 + i * 0.125), p(-0.29 + i * 0.125), 13, INK.hersShot, 1); a.flame(p(0.40, 214), p(0.62, 212), 26) }],
}

/** draw(id, w, h): a canvas with the picture on it, w by h points, or null. ids(): the pictures there are */
export function makeCards({ R }) {
  let set = null
  const stage = () => {
    const scene = new T.Scene(), sun = new T.DirectionalLight('#ffffff', 1), light = new Light({ glows: 60, streaks: 120, marks: 1, bits: 1 }), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000)
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0015; scene.add(sun, sun.target, light); return { scene, sun, light, cam }
  }
  const draw = (id, w, h) => {
    const pic = PICTURES[id]; if (!pic) return null; const { scene, sun, light, cam } = set ??= stage(), [round, up, f] = pic, all = new T.Group(), gone = [], shine = [], far = []; scene.add(all) // far: how far its flames go
    const put = (o, { at = [0, 0, 0], turn = 0, k = 1 } = {}) => { o.position.set(...at); o.rotation.set(...(Array.isArray(turn) ? turn : [0, -turn, 0])); o.scale.setScalar(k); all.add(o); o.updateMatrixWorld(true); return o }
    const metal = (geo, run = 0) => { const own = ownU(); own.uRun.value = run; const m = new T.Mesh(geo, steel(own, slabs)); m.castShadow = m.receiveShadow = true; gone.push(m.material); return m }
    const a = {
      steel(shape, o = {}) { const geo = bake(shape, 6, 1.2); gone.push(geo); return put(metal(geo, o.run), o) },
      ship(name, o = {}) {
        const it = BOATS[name] ? boatOf(name) : { ...boatOf('corvette'), jets: [], swarm: null }, b = put(body(name, it), o), { run = 0 } = o; b.fly?.(0, run, 1); gone.push(...b.skins); for (const m of b.children) if (!m.renderOrder) m.visible = false // the dark line round it is for the board: here it stands before nothing
        const jet = (X, Y, Z, r, q = 0) => { const m = (x, z) => b.localToWorld(V(X + x * Math.cos(q) - z * Math.sin(q), Y, Z + x * Math.sin(q) + z * Math.cos(q))); far.push(m(-r * (1 + 5 * run), 0).toArray()); shine.push(() => { const s = b.scale.x; light.streak(m(-r * (1 + 8 * run), 0), m(0, 0), r * 1.5 * s, INK.hersShot, 1, 0.05); light.streak(m(-r * (1 + 4 * run), 0), m(0, 0), r * 0.8 * s, INK.fire, 1, 0.1) }) }
        if (run) { if (it.swarm?.burns[1]) for (const [X, Y, Z, q] of b.where) jet(X + it.swarm.burns[0] * Math.cos(q), Y, Z + it.swarm.burns[0] * Math.sin(q), it.swarm.burns[1], q); for (const [X, Z, r] of it.jets) jet(X, 0.3, Z, r); if (!BOATS[name]) jet(-3.4, 0, 0, 1.6) }
        return b
      },
      /** all of her, with her turrets */
      her(o = {}) { const g = new T.Group(), s = slabs.shapes(); g.add(metal(s.hull, o.run)); for (const { x, s: side } of BAYS) { const b = metal(s.besides); b.position.set(x, slabs.besides.y, side * slabs.besides.in); if (side < 0) b.rotation.y = PI; g.add(b) } return put(g, o) },
      flame(from, to, r) { far.push(to); shine.push(() => { const p = V(...from), q = V(...to); light.streak(q, p, r * 1.6, INK.hersShot, 1, 0.03); light.streak(p.clone().lerp(q, 0.55), p, r, INK.fire, 1, 0.06) }) },
      burst(p, size, color = INK.fire) { if (size >= 16) far.push([p[0] + size * 0.4, p[1], p[2]]); shine.push(() => light.glow(V(...p), size, color)) },
      line(from, to, w, color = INK.fire, thin = 0.1) { shine.push(() => light.streak(V(...from), V(...to), w, color, 1, thin)) },
    }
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
    U.uSun.value.copy(THERE); SUN.value.copy(THERE); R.shadowMap.autoUpdate = true; light.begin(); for (const q of shine) q(); light.end(0)
    R.setRenderTarget(rt); R.setClearColor(new T.Color().setStyle(INK.space, T.LinearSRGBColorSpace), 1); R.clear(); R.render(scene, cam); R.readRenderTargetPixels(rt, 0, 0, w, h, bytes)
    R.setRenderTarget(on); R.setClearColor(was, alpha); R.shadowMap.autoUpdate = auto; U.uSun.value.copy(suns[0]); SUN.value.copy(suns[1]); rt.dispose(); all.removeFromParent(); for (const q of gone) q.dispose(); all.traverse((m) => m.isInstancedMesh && m.dispose())
    const cv = document.createElement('canvas'), ctx = cv.getContext('2d'); cv.width = w; cv.height = h; const px = ctx.createImageData(w, h); for (let y = 0; y < h; y++) px.data.set(bytes.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); ctx.putImageData(px, 0, 0); return cv
  }
  return { draw, ids: () => Object.keys(PICTURES) }
}
