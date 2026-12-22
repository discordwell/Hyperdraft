// cards.js: the picture on a card. Each is its deed at the moment it is done: her side, her pipes, the ships, the ice and the chains of the board itself, in the board's own light, seen by an eye that has come near.
// They are drawn off the board once, one between two pictures of the fight, and kept as pictures: a turn costs nothing more. What stands on which card is PICTURES below, by the words of ../names.
import * as T from 'three'
import * as boats from './boats.js'
import { BERG, bergGeo, IRON, linkGeo, Many, PITCH, stuff } from './blows.js'
import { COLD, CRACK, FLOE, lerp, POOL, rnd, WARM } from './hulls.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), TAU = Math.PI * 2
const HOT = '#fff0d8', GOLD = '#ffb45e'

/** the stage of one picture. Every place on it is said from her: x ahead, y up, z to starboard, and the ice is at 0 */
class Stage {
  constructor(her) { this.her = her; this.also = []; this.sit = {}; this.eye([0, 60, 200], [0, 20, 60]); this.own = new T.Group(); this.links = new Many(linkGeo(), stuff(IRON), 200, 3); this.ice = new Many(bergGeo(), stuff(BERG), 120, 3); this.bars = new Many(new T.BoxGeometry(1, 1, 1), stuff(IRON), 240, 1); this.irons = []; this.own.add(this.links, this.ice, this.bars); this.after = [] }
  w(x, y, z) { const a = this.her.at0.turn, c = Math.cos(a), n = Math.sin(a); return V(this.her.at0.x + x * c - z * n, y, this.her.at0.z + x * n + z * c) }
  /** where the eye stands, what it looks at, how wide it sees (up and down, in degrees, for the whole card). What it looks at stands a little under the upper edge and right of the middle, by `up` of the height and
   *  `aside` of the width: the name lies on the corner to the left of it and the words lie below, so the deed has a window about three times as wide as high */
  eye(from, at, fov = 30, up = 0.28, aside = 0.1, roll = 0) { this.look = { from, at, fov, up, aside, roll } }
  boat(kind, { x, z, turn = 0, k = 1, y = 0, lean = 0, pitch = 0, ...dress }, seed = 1) { const p = boats.make(kind, { side: 'them', square: 50, seed }), w = this.w(x, y, z); p.k *= k; boats.pose(p, { x: w.x, y, z: w.z, turn: this.her.at0.turn + turn }); p.seed = 0; p.act = { t0: 0, len: Infinity, f: () => {} }; this.after.push(() => { p.position.set(w.x, y, w.z); p.rotation.y = -(this.her.at0.turn + turn); p.sway.rotation.set(lean, 0, pitch); p.scale.setScalar(p.k); p.visible = true; Object.assign(p, { going: dress.run ?? 0, run: dress.run ?? 0, dark: dress.dark ?? 0, warm: dress.warm ?? 0, gone: dress.gone ?? 0 }) }); this.own.add(p); return p }
  streak(a, b, w, c, k = 1, thin = 1) { this.also.push(({ light }) => light.streak(this.w(...a), this.w(...b), w, c, k, thin)) }
  glow(a, r, c, k = 1, o) { this.also.push(({ light }) => light.glow(this.w(...a), r, c, k, o)) }
  mark(x, z, l, w, a, kind, more, seed, c, k) { this.also.push(({ mark }) => { const q = this.w(x, 0, z); mark(q.x, q.z, l, w, this.her.at0.turn + a, kind, more, seed, c, k) }) }
  /** a chain along a line of places, one link after another */
  chain(pts, k = 1, cold = 0) {
    const l = pts.map((p) => this.w(...p)), M = new T.Matrix4(), X = V(), Y = V(), Z = V(), up = V(0, 1, 0), step = PITCH * k; let left = 0, i = 0
    for (let j = 0; j + 1 < l.length; j++) { const d = l[j + 1].clone().sub(l[j]), L = d.length(); X.copy(d).normalize(); Z.crossVectors(X, up).normalize(); Y.crossVectors(Z, X); let s = left; for (; s < L; s += step) { const r = (i++ & 1 ? Math.PI / 2 : 0) + 0.12 * Math.sin(i * 2.4), c = Math.cos(r), n = Math.sin(r), a = Y.clone().multiplyScalar(c).addScaledVector(Z, n), b = V().crossVectors(X, a); this.links.add(M.makeBasis(X, a, b).scale(V(k, k, k)).setPosition(l[j].clone().addScaledVector(X, s)), 0, cold, 1) } left = s - L }
  }
  /** iron, frosted like the chains: a bar w long, h high and d deep about its middle, turned by ry about the upright, then by rx and rz; or any other shape */
  put(many, [x, y, z], [w, h, d], [rx = 0, ry = 0, rz = 0] = [], cold = 0) { many.add(new T.Matrix4().compose(this.w(x, y, z), new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -this.her.at0.turn).multiply(new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))), V(w, h, d)), 0, cold, 1) }
  bar(at, size, turn, cold) { this.put(this.bars, at, size, turn, cold) }
  iron(geo, at, k = 1, turn = [], cold = 0) { const m = new Many(geo, stuff(IRON), 1, 1); this.irons.push(m); this.own.add(m); this.put(m, at, [k, k, k], turn, cold); m.end() }
  /** a shot: a hard bright head and the thread behind it */
  bolt(a, b, w, c = GOLD, head = 1) { this.streak(a, b, w, c, 1.1, 0.08); this.streak([0, 1, 2].map((i) => lerp(a[i], b[i], 0.62)), b, w * 0.5, HOT, 1, 0.1); this.glow(b, w * 3.4 * head, HOT, 0.9); this.glow(b, w * 9 * head, c, 0.7, { core: 0 }) }
  /** a curve that hangs between two places */
  hang(a, b, sag, n = 14) { return Array.from({ length: n + 1 }, (_, i) => { const q = i / n; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q) - sag * 4 * q * (1 - q), lerp(a[2], b[2], q)] }) }
  /** sparks thrown from a place, most of them along d */
  sparks(a, d, n, far, c = WARM.lamp, w = 1, seed = 1, one = 0.6) { for (let i = 0; i < n; i++) { const p = rnd(i, seed) * TAU, q = Math.acos(2 * rnd(i, seed + 1) - 1), v = V(Math.sin(q) * Math.cos(p) * (1 - one) + d[0] * one, Math.abs(Math.cos(q)) * (1 - one) + d[1] * one, Math.sin(q) * Math.sin(p) * (1 - one) + d[2] * one), r = far * (0.25 + 0.75 * rnd(i, seed + 2)), at = (s) => [a[0] + v.x * r * s, Math.max(0.5, a[1] + v.y * r * s - far * 0.22 * s * s), a[2] + v.z * r * s]; this.streak(at(0.66), at(1), w * (0.6 + 0.8 * rnd(i, seed + 3)), c, 0.5 + 0.6 * rnd(i, seed + 4), 0.2) } }
  plume(x, z, high, age = 0.5, much = 0.4, warm = true, seed = 3) { this.also.push(({ plumes }) => { const w = this.w(x, 0, z); plumes.stand([w.x, 0, w.z], high, age, much, seed, warm) }) }
  /** where something has struck: a heart, a halo, sparks */
  burst(at, size, warm = true, n = 40, d = [0, 0.4, 0.3], seed = 3) { const l = warm ? WARM : COLD; this.glow(at, size * 0.32, '#ffffff', 1.4); this.glow(at, size * 1.2, l.lamp, 0.8, { core: 0 }); this.sparks(at, d, n, size * 1.5, l.lamp, size * 0.035, seed, 0.45) }
  /** the way her two ends have come, painted behind them: n steps of three degrees */
  swung(n, c = GOLD, k = 1) { for (const end of [0, Math.PI]) for (const r of [184, 206, 228]) for (let i = 0; i < n; i++) { const a = end - 0.04 - i * 0.05, b = a - 0.05, d = 1 - i / n; this.streak([Math.cos(b) * r, 1, Math.sin(b) * r], [Math.cos(a) * r, 1, Math.sin(a) * r], 11 * d, c, 1.2 * d * k, 0.9) } }
  /** an anchor k times 29 units high, turned by r, its ring uppermost at 0 */
  anchor([x, y, z], k = 1, r = 0) {
    const c = Math.cos(r), n = Math.sin(r), b = (a, u, s, t = 0) => this.bar([x + k * (a * c - u * n), y + k * (a * n + u * c), z], s.map((v) => v * k), [0, 0, r + t], 0.2)
    b(0, 0, [2.6, 22, 2.6]); b(0, 8, [15, 2, 2]); for (let i = -4; i <= 4; i++) b(Math.sin(i * 0.24) * 13, 2 - Math.cos(i * 0.24) * 13, [3.6, 3, 3], i * 0.24); for (const s of [-1, 1]) b(s * 11.5, -2.5, [6, 6, 4], s * 0.78)
  }
  berg(x, y, z, s, seed = 1, cold = 0) { this.ice.add(new T.Matrix4().compose(this.w(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(seed * 1.3, seed * 2.1, seed * 0.7)), V(s, s, s)), 0, cold, 1) }
}

const OUT = [[-0.1, 0.35, 0.8], [0, 0.7, 0.3]] // which way sparks fly: off her side, and up
/** her own ships on their way: [x, z, turn] each, with the thread of light behind them */
const flight = (q, k, list, y = 0) => { for (const [x, z, turn, h = y] of list) { q.boat('fighter', { x, z, y: h, turn, k, run: 1 }); q.streak([x - Math.cos(turn) * 21 * k, h + 1.5, z - Math.sin(turn) * 21 * k], [x - 4, h + 1.5, z], 1.8, GOLD, 1, 0.1) } }

export const PICTURES = {
  // ------------------------------------------------ guns
  /** one gun of hers, and its shot along the ice */
  charge(q) { q.eye([-46, 26, 128], [12, 8, 93], 30); q.sit = { shots: [{ x: 0, age: 0.9 }], mute: true }; q.bolt([0, 7.6, 86], [24, 7.6, 100], 3); q.glow([0, 7.6, 86], 20, GOLD, 1, { core: 0.3 }) },
  /** all of her from above, and how she came round */
  hardOver(q) { q.eye([60, 470, 330], [0, 0, -10], 44); q.sit = { close: 0.4 }; q.swung(18) },
  /** her pipes brim full, the rest of her dark */
  heldBreath(q) {
    q.eye([-50, 78, 120], [2, 54, 52], 34); q.sit = { full: (g) => (g.x === 0 ? 1 : 0), house: 0.35, hush: 1 }
    for (const p of q.her.body?.pipes ?? []) if (p.main && p.s === 1 && Math.abs(p.x) < 25) { q.glow([p.x, 19 + p.H, p.z], 8, GOLD, 1, { core: 0.5 }); q.streak([p.x + 3, 34 + p.H, p.z - 6], [p.x, 19 + p.H, p.z], 3.4, GOLD, 0.6, 1.6) }
  },
  /** all is dark and burns, and one gun fires */
  grit(q) {
    q.eye([-20, 40, 210], [4, 16, 66], 38); q.sit = { full: (g) => (g.x === 0 ? 1 : 0), dark: [0, 1, 2, 3, 4, 5], house: 0, close: 0 }; q.bolt([0, 7, 84], [20, 7, 116], 4); q.glow([0, 7, 84], 36, GOLD, 1.1, { core: 0.4 })
    for (const x of [-52, 40]) q.plume(x, 60, 60, 0.5, 0.5, true, x + 60); for (const x of [-52, 40, 62]) q.glow([x, 10, 62], 14, '#ff5a2a', 0.9, { core: 0.2 })
  },
  // ------------------------------------------------ guards
  /** iron before her guns, and a cold shot that bursts on it */
  shutter(q) {
    q.eye([-52, 30, 156], [2, 8, 66], 26); q.sit = { full: (g) => (g.x === 0 ? 0 : 1) }
    q.bar([0, 6.5, 66], [50, 19, 2]); for (let i = 0; i < 7; i++) q.bar([-24 + i * 8, 6.5, 67.4], [1.5, 20, 2]); for (const y of [-2.4, 15.6]) q.bar([0, y, 67.6], [52, 2.2, 3])
    const at = [6, 8, 70]; q.streak([70, 40, 170], at, 3, COLD.drive, 1, 0.1); q.glow(at, 8, '#ffffff', 1.4); q.glow(at, 28, COLD.lamp, 0.8, { core: 0 }); q.sparks(at, OUT[0], 46, 42, COLD.lamp, 1.1, 3, 0.45)
  },
  /** iron doors stand open, and what comes out of them breaks the one that knocked */
  trapdoor(q) {
    q.eye([-50, 30, 146], [18, 7, 90], 31); q.sit = { full: (g) => (g.x === 0 ? 0 : 1) }; for (const s of [-1, 1]) q.bar([s * 15, 7, 70], [2, 17, 16], [0, s * 0.3, 0])
    q.glow([0, 7, 62], 26, '#ffcf90', 1.2, { core: 0.5 }); q.bolt([0, 7, 62], [32, 6, 102], 4); q.boat('chaser', { x: 38, z: 108, turn: 0.5, k: 1.7, warm: 1.2, lean: 0.4, dark: 1 }); q.burst([33, 7, 104], 18, true, 50, [0.4, 0.6, 0.5])
  },
  // ------------------------------------------------ small ships
  /** a Tug lies along her wall and takes the shot on its bow */
  tug(q) { q.eye([-20, 34, 190], [8, 6, 98], 30); q.boat('tug', { x: -2, z: 98, turn: 0.1, k: 1.7 }); q.streak([60, 34, 200], [22, 9, 106], 2.6, COLD.drive, 1, 0.1); q.burst([21, 8, 105], 9, false, 30, [0.5, 0.4, 0.5]) },
  /** a flight of them round a big foe */
  fighters(q) { q.eye([0, 60, 250], [10, 0, 144], 27); q.boat('freighter', { x: 14, z: 132, turn: 3.05, k: 0.9 }); flight(q, 1.6, [[-24, 150, -0.1], [2, 156, -0.05], [26, 152, 0.1], [50, 142, -0.9], [-38, 160, -0.2]]) },
  /** two with their loads, and one load that has come down */
  bombers(q) { q.eye([-10, 44, 230], [4, 6, 136], 28); q.boat('bombers', { x: -16, z: 142, turn: -0.15, k: 1.5, run: 1 }); q.boat('freighter', { x: 26, z: 118, turn: 2.9, k: 1.3, warm: 0.6 }); q.plume(20, 118, 40, 0.4, 0.5); q.burst([20, 8, 120], 14, true, 40, OUT[1]) },
  /** they all come home to her bow */
  rollCall(q) { q.eye([90, 120, 200], [196, 8, 40], 44, 0.34); q.glow([169, 52, 0], 50, GOLD, 1.2, { core: 0.25 }); q.boat('tug', { x: 214, z: 46, turn: -2.8, k: 1.7, run: 1 }); flight(q, 2.6, [[238, 12, 3.0], [186, 82, -2.4], [246, 60, -2.9], [222, 78, -2.7]]) },
  // ------------------------------------------------ what moves them
  /** a chain from her side, and the ship that has to come along with it */
  winch(q) { q.eye([10, 42, 240], [4, 9, 90], 28); q.boat('icebreaker', { x: 28, z: 108, turn: -2.6, lean: 0.2, k: 1.2, run: 1 }); q.chain(q.hang([-32, 18, 57], [9, 6, 100], 1), 0.8) },
  /** it runs away from her under the ice */
  torpedo(q) { q.eye([70, 30, 172], [12, 5, 118], 27); q.boat('torpedo', { x: 16, z: 124, turn: 0.8, k: 2.2, run: 1, y: 0.6 }); q.glow([24, 4, 134], 10, HOT, 0.8, { core: 0.4 }); q.streak([-14, 3, 86], [6, 2, 112], 3, GOLD, 0.8, 0.4) },
  anchor(q) { q.eye([0, 30, 200], [8, 9, 100], 28); q.anchor([14, 10, 104], 0.72, -1.15); q.chain(q.hang([-34, 26, 57], [7, 13, 103], 2), 0.6) },
  // ------------------------------------------------ parts of the ship
  /** two shots out over her bow */
  endGuns(q) { q.eye([310, 70, 110], [200, 6, 6], 32); for (const z of [-12, 12]) { q.glow([172, 8, z], 20, GOLD, 1, { core: 0.4 }); q.bolt([172, 8, z], [226, 7, z * 2], 4) } },
  /** one light through all of her, and out on both sides */
  crossPassage(q) { q.eye([-190, 240, 0], [-24, 10, 6], 50, 0.28, 0.06); q.streak([0, 60, -60], [0, 60, 60], 12, HOT, 1.4, 1); for (const s of [-1, 1]) { q.glow([0, 8, 84 * s], 34, GOLD, 1, { core: 0.4 }); q.bolt([0, 8, 84 * s], [0, 8, 130 * s], 8) } },
  /** a deck outside her wall with lamps along it, two that wait and three that go */
  flightDeck(q) {
    q.eye([10, 80, 210], [10, 10, 80], 34); q.bar([0, 17, 78], [60, 2.4, 40], [], 0.3); for (let i = 0; i < 7; i++) for (const z of [61, 95]) q.glow([-24 + i * 8, 19, z], 3, HOT, 1, { core: 0.5 })
    for (const [x, z] of [[-18, 86], [-14, 72]]) q.boat('fighter', { x, z, y: 19, turn: 0.1, k: 1.8 }); flight(q, 1.8, [[14, 78, 0.1, 21], [42, 90, 0.2, 15], [56, 74, 0.1, 17]])
  },
  /** two bellows between her pipes, and the warm air between them */
  bellows(q) { q.eye([-30, 60, 170], [4, 24, 70], 32); q.sit = { full: (g) => (g.x === 0 ? 1 : 0.2) }; for (const x of [-16, 16]) for (let i = 0; i < 9; i++) q.bar([x, 20 + i * 2.2, 66], [i % 2 ? 20 : 26, 1.6, i % 2 ? 12 : 18], [0, 0, 0.05 * i * Math.sign(x)]); q.glow([0, 24, 70], 26, GOLD, 0.9, { core: 0.2 }) },
  /** what drives her, seen from astern */
  secondEngine(q) { q.eye([-330, 90, 120], [-206, 2, 0], 36); for (const z of [-22, 22]) { q.glow([-178, 6, z], 30, '#ffcf90', 1.2, { core: 0.5 }); q.streak([-290, 2, z * 1.3], [-178, 6, z], 16, GOLD, 1, 0.3) } },
}

/** makeCards(...).draw(id, w, h): a canvas with the picture on it, w by h points */
export function makeCards({ R, space, ship, her, board }) {
  const cam = new T.PerspectiveCamera(30, 1, 2, 6000), { scene, sun } = space, was = new T.Color(); let rt = null
  function draw(id, W, H, make = PICTURES[id]) {
    const p = her(), clock = ship.now?.() ?? 0; if (!p || !make || !ship.sit) return null // another ship than the one of ../organ cannot be posed: then the cards stay plain
    if (rt?.width !== W || rt?.height !== H) { rt?.dispose(); rt = new T.WebGLRenderTarget(W, H, { samples: 4, colorSpace: T.SRGBColorSpace, internalFormat: 'RGBA8' }); rt.isXRRenderTarget = true /* three then draws on it as on the page itself, with the same programs: nothing is made ready a second time */ }
    const floor = ship.ground?.(), solid = floor.material.depthWrite, below = floor.position.y, px = floor.onBeforeRender, shades = space.shades, vis = scene.children.map((o) => [o, o.visible]), rail = [sun.position.clone(), sun.target.position.clone()]
    return boats.alone(() => {
      const q = new Stage(p); make(q); const undo = ship.sit?.(p, q.sit), { from, at, fov, up, aside, roll } = q.look
      try {
        cam.fov = fov; cam.aspect = W / H; cam.position.copy(q.w(...from)); cam.lookAt(q.w(...at)); cam.rotateZ(roll); cam.setViewOffset(W, H, -W * aside, H * up, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true)
        scene.add(q.own); space.shades = () => {}; ship.frame(cam, clock)
        floor.position.y = 0; floor.material.depthWrite = false; floor.updateMatrixWorld(); floor.onBeforeRender = () => { ship.points?.(cam.projectionMatrix.elements[5] * H / 2) }
        boats.frame(cam, clock, p, null, (kit) => { for (const f of q.after) f(); for (const f of q.also) f(kit) }); q.links.end(); q.ice.end(); q.bars.end()
        for (const o of board()) o.visible = false; for (const o of scene.children) if (o !== q.own && o !== p && o !== floor && ((o.name === 'spout' && !q.spouts) || o.kind || (o.isGroup && !o.glows))) o.visible = false
        R.setRenderTarget(rt); R.getClearColor(was); const wasA = R.getClearAlpha(); R.setClearColor('#0a1430', 1); R.clear(); R.setClearColor(was, wasA); R.render(scene, cam); const raw = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, raw)
        const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; const d = g.createImageData(W, H); for (let y = 0; y < H; y++) d.data.set(raw.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255; g.putImageData(d, 0, 0); return c
      } finally {
        R.setRenderTarget(null); q.own.removeFromParent(); for (const m of [q.links, q.ice, q.bars, ...q.irons]) { m.geometry.dispose(); m.material.dispose() } floor.position.y = below; floor.material.depthWrite = solid; floor.onBeforeRender = px; space.shades = shades; sun.position.copy(rail[0]); sun.target.position.copy(rail[1]); undo?.(); for (const [o, v] of vis) o.visible = v
      }
    })
  }
  return { draw, ids: () => Object.keys(PICTURES) }
}
