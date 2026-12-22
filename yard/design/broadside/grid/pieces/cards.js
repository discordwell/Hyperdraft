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
  /** where the eye stands, what it looks at, how wide it sees (up and down, in degrees), and how far the middle of that is moved up the card, 0 to 1 of its height: the words lie under it */
  eye(from, at, fov = 30, up = 0.16, roll = 0) { this.look = { from, at, fov, up, roll } }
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
  berg(x, y, z, s, seed = 1, cold = 0) { this.ice.add(new T.Matrix4().compose(this.w(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(seed * 1.3, seed * 2.1, seed * 0.7)), V(s, s, s)), 0, cold, 1) }
}

export const PICTURES = {
  /** a chain from her side, and a ship that comes along it broadside over the ice */
  winch(q) {
    q.eye([-70, 30, 112], [26, 4, 84], 32, 0.2)
    q.boat('icebreaker', { x: 34, z: 108, turn: -1.9, lean: 0.18, k: 1.35, run: 1 }); q.chain(q.hang([6, 15, 56], [30, 6, 92], 1), 0.55); q.glow([6, 15, 57], 9, GOLD, 0.8)
  },
  /** iron before her guns, and a cold shot that bursts on it */
  shutter(q) {
    q.eye([-52, 26, 150], [0, 12, 62], 25, 0.18); q.sit = { full: (g) => (g.x === 0 ? 0 : 1) }
    q.bar([0, 6.5, 66], [50, 19, 2]); for (let i = 0; i < 7; i++) q.bar([-24 + i * 8, 6.5, 67.4], [1.5, 20, 2]); for (const y of [-2.4, 15.6]) q.bar([0, y, 67.6], [52, 2.2, 3])
    const at = [4, 9, 70]; q.streak([70, 40, 170], at, 3, COLD.drive, 1, 0.1); q.glow(at, 9, '#ffffff', 1.4); q.glow(at, 34, COLD.lamp, 0.8, { core: 0 }); q.sparks(at, [0.1, 0.35, 0.8], 46, 46, COLD.lamp, 1.1, 3, 0.45)
  },
  /** one gun of hers */
  charge(q) { q.eye([-58, 22, 118], [14, 8, 86], 32, 0.18); q.sit = { shots: [{ x: 0, age: 0.5 }], mute: true }; q.bolt([0, 7.6, 86], [2, 7.6, 122], 3); q.glow([0, 7.6, 86], 20, GOLD, 1, { core: 0.3 }) },
}

/** makeCards(...).draw(id, w, h): a canvas with the picture on it, w by h points */
export function makeCards({ R, space, ship, her, board }) {
  const cam = new T.PerspectiveCamera(30, 1, 2, 6000), { scene, sun } = space, was = new T.Color(); let rt = null
  function draw(id, W, H, make = PICTURES[id]) {
    const p = her(), clock = ship.now?.() ?? 0; if (!p || !make) return null
    if (rt?.width !== W || rt?.height !== H) { rt?.dispose(); rt = new T.WebGLRenderTarget(W, H, { samples: 4, colorSpace: T.SRGBColorSpace, internalFormat: 'RGBA8' }); rt.isXRRenderTarget = true /* three then draws on it as on the page itself, with the same programs: nothing is made ready a second time */ }
    const floor = ship.ground?.(), solid = floor.material.depthWrite, below = floor.position.y, px = floor.onBeforeRender, shades = space.shades, vis = scene.children.map((o) => [o, o.visible]), rail = [sun.position.clone(), sun.target.position.clone()]
    return boats.alone(() => {
      const q = new Stage(p); make(q); const undo = ship.sit?.(p, q.sit), { from, at, fov, up, roll } = q.look
      try {
        cam.fov = fov; cam.aspect = W / H; cam.position.copy(q.w(...from)); cam.lookAt(q.w(...at)); cam.rotateZ(roll); cam.setViewOffset(W, H, 0, H * up, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true)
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
