// cards.js: the picture on a card. Each is its deed at the moment it is done: her side, her pipes, the ships, the ice and the chains of the board itself, in the board's own light, seen by an eye that has come near.
// They are drawn off the board once, one between two pictures of the fight, and kept as pictures: a turn costs nothing more. What stands on which card is PICTURES below, by the words of ../names.
import * as T from 'three'
import * as boats from './boats.js'
import { BERG, bergGeo, IRON, linkGeo, Many, PITCH, stuff } from './blows.js'
import { body, COLD, CRACK, FLOE, lerp, POOL, rnd, WARM } from './hulls.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), TAU = Math.PI * 2
const HOT = '#fff0d8', GOLD = '#ffb45e'

/** the stage of one picture. Every place on it is said from her: x ahead, y up, z to starboard, and the ice is at 0 */
class Stage {
  constructor(her) { this.her = her; this.also = []; this.sit = {}; this.eye([0, 60, 200], [0, 20, 60]); this.own = new T.Group(); this.links = new Many(linkGeo(), stuff(IRON), 200, 3); this.ice = new Many(bergGeo(), stuff(BERG), 120, 3); this.bars = new Many(new T.BoxGeometry(1, 1, 1), stuff(IRON), 240, 1); this.irons = []; this.loose = []; this.own.add(this.links, this.ice, this.bars); this.after = [] }
  w(x, y, z) { const a = this.her.at0.turn, c = Math.cos(a), n = Math.sin(a); return V(this.her.at0.x + x * c - z * n, y, this.her.at0.z + x * n + z * c) }
  /** where the eye stands, what it looks at, how wide it sees (up and down, in degrees, for the whole card). What it looks at stands a little under the upper edge and right of the middle, by `up` of the height and
   *  `aside` of the width: the name lies on the corner to the left of it and the words lie below, so the deed has a window about three times as wide as high */
  eye(from, at, fov = 30, up = 0.28, aside = 0.1, roll = 0) { this.look = { from, at, fov, up, aside, roll } }
  boat(kind, { x, z, turn = 0, k = 1, y = 0, lean = 0, pitch = 0, ...dress }, seed = 1) { const p = boats.make(kind, { side: 'them', square: 50, seed }), w = this.w(x, y, z); p.k *= k; boats.pose(p, { x: w.x, y, z: w.z, turn: this.her.at0.turn + turn }); p.seed = 0; p.act = { t0: 0, len: Infinity, f: () => {} }; this.after.push(() => { p.position.set(w.x, y, w.z); p.rotation.y = -(this.her.at0.turn + turn); p.sway.rotation.set(lean, 0, pitch); p.scale.setScalar(p.k); p.visible = true; Object.assign(p, { going: dress.run ?? 0, run: dress.run ?? 0, dark: dress.dark ?? 0, warm: dress.warm ?? 0, gone: dress.gone ?? 0 }) }); this.own.add(p); return p }
  /** one of the small shapes of hulls.js by itself: a charge */
  thing(name, [x, y, z], k = 1, [rx = 0, ry = 0, rz = 0] = []) { const g = body(name); g.position.copy(this.w(x, y, z)); g.rotation.set(rx, ry - this.her.at0.turn, rz, 'YXZ'); g.scale.setScalar(k); this.loose.push(g); this.own.add(g); return g }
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
  /** a hook k times 20 units high, its eye uppermost at 0 */
  hook([x, y, z], k = 1, r = 0) {
    const c = Math.cos(r), n = Math.sin(r), b = (a, u, s, t) => this.bar([x + k * (a * c - u * n), y + k * (a * n + u * c), z], s.map((v) => v * k), [0, 0, r + t], 0.2)
    b(0, 9, [2.6, 10, 2.6], 0); for (let i = 0; i <= 11; i++) { const a = -0.2 + i * 0.36; b(5 - Math.cos(a) * 5, 4 - Math.sin(a) * 5, [2.8 - i * 0.08, 2.6, 2.6], -a + 1.57) }
  }
  /** a ring of light on the ice */
  ring(x, z, r, w, c, k = 1) { const n = 40; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 2) / n) * TAU; this.streak([x + Math.cos(a) * r, 1, z + Math.sin(a) * r], [x + Math.cos(b) * r, 1, z + Math.sin(b) * r], w, c, k * 0.7, 1) } }
  /** broken ice: n pieces from (x, z) on, over dx by dz, up to `high` */
  heap(n, x, z, dx, dz, high, s = 1.2) { for (let i = 0; i < n; i++) this.berg(x + ((i * 0.618) % 1) * dx, 1 + (i % 5) * high / 5, z + ((i * 0.38) % 1) * dz, s * (0.8 + (i % 3) * 0.35), i) }
  berg(x, y, z, s, seed = 1, cold = 0) { this.ice.add(new T.Matrix4().compose(this.w(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(seed * 1.3, seed * 2.1, seed * 0.7)), V(s, s, s)), 0, cold, 1) }
}

const OUT = [[-0.1, 0.35, 0.8], [0, 0.7, 0.3]] // which way sparks fly: off her side, and up
/** her own ships on their way: [x, z, turn] each, with the thread of light behind them */
const flight = (q, k, list, y = 0) => { for (const [x, z, turn, h = y] of list) { q.boat('fighter', { x, z, y: h, turn, k, run: 1 }); q.streak([x - Math.cos(turn) * 21 * k, h + 1.5, z - Math.sin(turn) * 21 * k], [x - 4, h + 1.5, z], 1.8, GOLD, 1, 0.1) } }

export const PICTURES = {
  // ------------------------------------------------ guns
  /** one gun of hers, and its shot along the ice */
  charge(q) { q.eye([-46, 26, 128], [12, 8, 93], 30); q.sit = { shots: [{ x: 0, age: 0.9 }], mute: true }; q.bolt([0, 7.6, 86], [24, 7.6, 100], 3); q.glow([0, 7.6, 86], 20, GOLD, 1, { core: 0.3 }) },
  /** two from one bay, side by side, and they come this way */
  doubleCharge(q) { q.eye([-8, 50, 200], [6, 7, 100], 28); q.sit = { shots: [{ x: 0, age: 0.9 }], mute: true }; for (const d of [-7, 9]) { q.glow([d, 7.6, 86], 13, GOLD, 1, { core: 0.4 }); q.bolt([d, 7.6, 86], [d * 1.7, 7.6, 118], 3, GOLD, 0.8) } },
  /** a small shot, and beside it the same again, larger */
  echo(q) { q.eye([-50, 60, 180], [14, 7, 104], 32); q.glow([-20, 7.6, 86], 12, GOLD, 1, { core: 0.5 }); q.bolt([-20, 7.6, 86], [-8, 7.6, 116], 1.6); q.glow([10, 7.6, 86], 24, GOLD, 1, { core: 0.5 }); q.bolt([10, 7.6, 86], [26, 7.6, 120], 4); for (const r of [11, 19, 28]) q.ring(26, 118, r, 1.4, GOLD, 1.1 - r * 0.02) },
  /** two shots that turn round each other */
  duet(q) {
    q.eye([-50, 40, 160], [18, 8, 100], 32)
    for (const s of [0, 1]) { const at = (u) => { const a = u * TAU * 1.25 + s * Math.PI, w = 7 * Math.sin(u * Math.PI) + 1; return [-14 + u * 66, 10 + Math.sin(a) * w, 88 + u * 22 + Math.cos(a) * w] }; for (let i = 0; i < 60; i++) q.streak(at(Math.max(0, i / 60 - 0.03)), at((i + 1) / 60), 2.2 + i * 0.025, s ? '#ff8a4a' : '#ffe0a0', 0.25 + i / 130, 0.95); q.glow(at(1), 9, HOT); q.glow(at(1), 26, GOLD, 0.7, { core: 0 }) }
  },
  /** one gun at five foes */
  scattershot(q) { q.eye([10, 90, 210], [8, 4, 106], 32); for (const [x, z] of [[-40, 112], [-16, 124], [10, 128], [36, 124], [58, 110]]) { q.boat('toll', { x, z, turn: 2.9 + x * 0.01, k: 1.3, warm: 0.8 }); q.bolt([10, 8, 82], [x, 4, z - 3], 1.8); q.burst([x, 4, z - 3], 6, true, 12, [0, 0.8, 0.3], x + 40) } q.glow([10, 8, 84], 20, GOLD, 1, { core: 0.4 }) },
  /** her whole side at once, one shot like the other */
  drill(q) { q.eye([-40, 130, 220], [10, 6, 104], 30); q.sit = { full: () => 1 }; for (let i = -7; i < 9; i++) q.bolt([i * 9.6, 7.6, 86], [i * 9.6, 7.6, 122], 2.2, GOLD, 0.8) },
  /** her whole side, one after the other, along all of her */
  longRoll(q) { q.eye([-120, 40, 170], [6, 8, 100], 32); q.sit = { full: () => 1 }; for (let i = -9; i < 11; i++) q.bolt([i * 9.6, 7.6, 86], [i * 9.6, 7.6, 118 + 8 * Math.sin(i)], 1.7, GOLD, 0.6) },
  /** a line of light from every bay, on both sides, to the one gun that fires */
  allHands(q) {
    q.eye([-30, 330, 250], [0, 0, 20], 42); q.sit = { full: () => 1 }; const to = [20, 40, 70]
    for (let x = -120; x <= 120; x += 30) for (const s of [-1, 1]) { const a = [x, 24, s * 58]; q.glow(a, 16, GOLD, 1, { core: 0.4 }); q.streak(a, to, 4, GOLD, 0.8, 0.7) } q.glow(to, 34, HOT, 1.2, { core: 0.5 }); q.bolt([20, 8, 86], [24, 8, 150], 9)
  },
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
  /** one gun is hit, and all beside it go off */
  alarmBell(q) { q.eye([-20, 90, 200], [12, 13, 100], 32); q.sit = { full: () => 1 }; q.streak([10, 90, 130], [6, 9, 87], 3, COLD.drive, 1.1, 0.15); q.burst([6, 9, 87], 13, false, 50, [0, 0.5, 0.8]); for (const x of [-34, -22, -10, 22, 34, 46, 58]) { q.glow([x, 7.6, 84], 10, GOLD, 0.9, { core: 0.4 }); q.bolt([x, 7.6, 86], [x, 7.6, 112], 2.2, GOLD, 0.7) } },
  /** a Shutter that was torn off is drawn up again on two chains, and people are at work along every edge of it */
  volunteers(q) {
    q.eye([-20, 40, 180], [10, 9, 68], 27); q.sit = { full: (g) => (g.x === 0 ? 0 : 1), dark: [2] }; for (const x of [-6, 26]) q.chain([[x, 34, 60], [x + 2, 14, 69]], 0.4)
    q.bar([10, 7, 69], [44, 15, 2], [0, 0, 0.16]); for (let i = 0; i < 6; i++) q.bar([-9 + i * 7.6, 7 + (i - 2.5) * 1.2, 70.4], [1.5, 16, 2], [0, 0, 0.16]); for (const [x, y] of [[-14, 6], [30, 6], [4, 3]]) q.glow([x, y, 66], 12, '#ff5a2a', 0.9, { core: 0 })
    for (const [n, x, w, y, z] of [[34, -34, 88, 19.5, 62], [14, -16, 50, 1, 74]]) for (let i = 0; i < n; i++) q.glow([x + w * ((i * 0.618) % 1), y + (i % 3) * 1.4, z + (i % 4) * 2.2], 1.8, '#fff0dc', 1.1, { core: 0.6 })
  },
  /** a cold shot comes in, and a warm one goes out beside it */
  returnFire(q) { q.eye([-50, 50, 180], [14, 14, 100], 32); q.sit = { full: () => 1 }; q.streak([110, 26, 120], [6, 9, 87], 3.4, COLD.drive, 1.2, 0.2); q.burst([6, 9, 87], 13, false, 40, [0, 0.5, 0.8]); q.glow([-10, 7, 86], 14, GOLD, 1, { core: 0.4 }); q.bolt([-10, 7, 86], [18, 7, 112], 3.4) },
  // ------------------------------------------------ small ships
  /** a Tug lies along her wall and takes the shot on its bow */
  tug(q) { q.eye([-20, 34, 190], [8, 6, 98], 30); q.boat('tug', { x: -4, z: 98, turn: 0.1, k: 1.7 }); q.streak([90, 24, 128], [12, 6, 100], 2.8, COLD.drive, 1.1, 0.2); q.burst([12, 6, 100], 12, false, 40, [0.7, 0.5, 0.3]) },
  /** a flight of them round a big foe */
  fighters(q) { q.eye([0, 60, 250], [10, 0, 144], 27); q.boat('freighter', { x: 14, z: 132, turn: 3.05, k: 0.9 }); flight(q, 1.6, [[-24, 150, -0.1], [2, 156, -0.05], [26, 152, 0.1], [50, 142, -0.9], [-38, 160, -0.2]]) },
  /** two with their loads, and one load that has come down */
  bombers(q) { q.eye([-10, 44, 230], [4, 6, 136], 28); q.boat('bombers', { x: -16, z: 142, turn: -0.15, k: 1.5, run: 1 }); q.boat('freighter', { x: 26, z: 118, turn: 2.9, k: 1.3, warm: 0.6 }); q.plume(20, 118, 40, 0.4, 0.5); q.burst([20, 8, 120], 14, true, 40, OUT[1]) },
  /** every small ship that is out comes back to one gun, and what each of them brings goes out of it in one shot */
  rollCall(q) {
    q.eye([-64, 130, 214], [-8, 4, 106], 41, 0.22, 0.1); q.sit = { full: (g) => (g.x === 0 ? 1 : 0.3) }; const to = [-20, 8, 88]
    for (const [x, z] of [[-60, 108], [-52, 130], [-24, 138], [8, 144]]) { const a = Math.atan2(to[2] - z, to[0] - x); q.boat('fighter', { x, z, turn: a, k: 1.6, run: 1 }); q.streak([x + Math.cos(a) * 8, 4, z + Math.sin(a) * 8], to, 5, GOLD, 0.9, 0.5) }
    q.glow(to, 26, HOT, 1.2, { core: 0.5 }); q.streak(to, [54, 9, 112], 20, GOLD, 0.9, 0.4); q.streak([-10, 8, 92], [54, 9, 112], 9, HOT, 1.1, 0.5); q.glow([54, 9, 112], 30, HOT, 1.1, { core: 0.4 })
  },
  /** her small ships side by side, before a gun that fires past them */
  escort(q) { q.eye([-60, 40, 200], [10, 5, 120], 30); q.boat('tug', { x: 14, z: 112, turn: -0.1, k: 1.4, run: 1 }); flight(q, 1.5, [[-14, 126, -0.1], [34, 128, -0.1]]); q.boat('torpedo', { x: 4, z: 140, turn: -0.1, k: 1.6, run: 1, y: 0.6 }); q.glow([-10, 7.6, 86], 16, GOLD, 1, { core: 0.5 }); q.bolt([-10, 7.6, 86], [44, 9, 100], 2.4) },
  /** a small ship sits on the back of a big one, and its smoke says where */
  spotter(q) { q.eye([-34, 70, 196], [12, 6, 122], 27); q.plume(26, 110, 44, 0.5, 0.55, true, 11); q.boat('freighter', { x: 14, z: 122, turn: 0.25, k: 2.1 }); q.boat('fighter', { x: 4, z: 120, y: 7, turn: 0.5, k: 1.3 }); q.glow([26, 9, 112], 12, GOLD, 1, { core: 0.3 }) },
  /** one small ship goes off by itself, and all the little ones turn to it. Nobody looks at her */
  beacon(q) { q.eye([-16, 64, 236], [8, 4, 124], 31); q.boat('tug', { x: 10, z: 136, turn: 0.35, k: 1.9, run: 1 }); for (const [x, z] of [[-34, 122], [-14, 108], [14, 104], [42, 110], [60, 128], [-30, 150]]) q.boat('toll', { x, z, turn: Math.atan2(136 - z, 10 - x), k: 1.15 }) },
  /** nobody is aboard: it runs into the side of a big one */
  emptyBoat(q) { q.eye([-46, 40, 196], [12, 6, 124], 27); q.boat('freighter', { x: 34, z: 118, turn: 1.9, k: 1.5, lean: 0.16 }); q.boat('tug', { x: 4, z: 128, turn: -0.22, k: 1.7, run: 1, dark: 1, pitch: 0.12 }); q.burst([22, 7, 124], 15, true, 46, [-0.3, 0.8, 0.3]); q.streak([-60, 2, 142], [-12, 2, 131], 4, COLD.lamp, 0.6, 0.5) },
  /** from every side at once, and all of them on one */
  allTogether(q) { q.eye([-10, 92, 236], [8, 4, 128], 31); q.boat('freighter', { x: 10, z: 128, turn: 2.8, k: 1.6, warm: 1, lean: 0.2 }); flight(q, 1.6, [[-32, 118, 0.25], [-24, 144, -0.45], [12, 158, -1.57], [48, 146, -2.6], [54, 120, 2.95]]); for (const [x, z] of [[-6, 124], [2, 136], [22, 134]]) q.burst([x + 2, 8, z - 4], 9, true, 18, OUT[1], x + 20) },
  /** all that can float leaves her side at once */
  boatsAway(q) { q.eye([-60, 100, 220], [8, 4, 116], 32); q.boat('tug', { x: 14, z: 116, turn: 0.9, k: 1.7, run: 1 }); flight(q, 1.7, [[-34, 116, 1.5], [-16, 134, 1.3], [38, 122, 0.8], [56, 106, 0.6], [40, 146, 0.95]]) },
  // ------------------------------------------------ what Full Side brings to the road
  /** a mast on her deck, and lines from it to every small ship that is out */
  signalMast(q) { q.eye([-110, 170, 220], [8, 100, 46], 38); q.bar([0, 66, 44], [3.6, 100, 3.6]); for (const [y, l] of [[78, 44], [94, 30], [107, 17]]) { q.bar([0, y, 44], [2.4, 2.4, l], [0, 0.9, 0]); for (const e of [-1, 1]) q.streak([0, y + 13, 44], [e * l * 0.39, y, 44 + e * l * 0.31], 0.8, '#cdd8ea', 0.6, 1) } for (const [x, z] of [[-90, 170], [40, 190], [110, 120]]) q.streak([0, 114, 44], [x, 5, z], 1.6, GOLD, 0.8, 0.8); q.glow([0, 115, 44], 10, HOT, 1.1, { core: 0.5 }) },
  /** what was shot out lies on two trestles, and they are at it already */
  workshop(q) { q.eye([-30, 60, 176], [6, 14, 84], 28); for (const x of [-14, 22]) q.bar([x, 6, 88], [2.4, 13, 15], [0, 0.2, 0]); q.bar([4, 14, 88], [52, 2.2, 18], [0, 0, 0.03]); for (let i = 0; i < 5; i++) q.bar([-16 + i * 10, 15.6, 88], [1.4, 1.6, 18]); for (const [x, z, n] of [[-6, 93, 46], [18, 86, 30]]) { q.glow([x, 17, z], 11, '#ffffff', 1.3, { core: 0.5 }); q.glow([x, 17, z], 30, GOLD, 0.7, { core: 0 }); q.sparks([x, 17, z], [0.3, 0.9, 0.5], n, 24, WARM.lamp, 0.9, x + 30, 0.5) } },
  /** five guns of a side, and in all five the same */
  allFive(q) { q.eye([-46, 104, 214], [6, 4, 100], 33); q.sit = { full: () => 1 }; for (let i = -2; i <= 2; i++) { q.glow([i * 22, 8, 86], 15, HOT, 1, { core: 0.5 }); q.streak([i * 22, 8, 86], [i * 22, 8, 122], 9, GOLD, 1, 0.45); q.streak([i * 22, 8, 98], [i * 22, 8, 122], 4, HOT, 1.1, 0.3); q.glow([i * 22, 8, 122], 13, HOT, 1, { core: 0.5 }) } },
  /** three are away, and one more goes after them */
  followOn(q) { q.eye([-60, 46, 176], [-8, 6, 100], 27, 0.17, 0.12); for (const [i, x] of [-22, 0, 22].entries()) q.bolt([x - 6, 7.6, 100], [x + 18 + i * 3, 7.6, 134 - i * 4], 2.6, GOLD, 0.7); q.glow([-26, 7.6, 86], 22, HOT, 1.1, { core: 0.5 }); q.bolt([-26, 7.6, 86], [-14, 7.6, 102], 5, GOLD, 0.8) },
  /** through one, through the next, and on */
  through(q) {
    q.eye([-60, 54, 190], [14, 7, 114], 30); q.boat('icebreaker', { x: 2, z: 104, turn: 1.75, k: 1.5, dark: 1, lean: 0.25, warm: 1 }); q.boat('icebreaker', { x: 36, z: 119, turn: 1.95, k: 1.5, dark: 1, lean: -0.2, warm: 1 })
    q.glow([-34, 8, 88], 16, GOLD, 1, { core: 0.5 }); q.bolt([-34, 8, 88], [74, 8, 136], 4.4, GOLD, 0.9); for (const [x, z] of [[4, 105], [38, 120]]) q.burst([x, 9, z], 10, true, 26, [0.7, 0.5, 0.3], x)
  },
  /** the guns still smoke, and the next load hangs before them on its chains already */
  quickHands(q) {
    q.eye([-44, 34, 160], [6, 13, 88], 28); q.sit = { full: () => 0.2 }; for (const x of [-20, 6, 32]) { q.plume(x - 9, 90, 18, 0.7, 0.22, true, x + 60); q.chain([[x, 44, 88], [x, 17, 91]], 0.3); for (const y of [9, 16.4]) q.bar([x, y, 91], [8, 1.4, 6]); for (const d of [-3.6, 3.6]) q.bar([x + d, 12.7, 91], [1.2, 7, 6]); q.glow([x, 12.7, 93], 6, HOT, 1.4, { core: 0.6 }); q.glow([x, 12.7, 94], 17, GOLD, 0.6, { core: 0 }) }
  },
  /** all of her behind one shot */
  wholeWeight(q) { q.eye([-70, 290, 270], [14, 0, 100], 38, 0.24, 0.12); q.sit = { full: () => 0.7 }; q.glow([4, 9, 84], 46, GOLD, 1.1, { core: 0.2 }); q.streak([4, 9, 80], [62, 9, 170], 72, GOLD, 0.8, 0.45); q.streak([8, 9, 88], [62, 9, 170], 36, HOT, 1.1, 0.45); q.glow([62, 9, 170], 62, HOT, 1, { core: 0.35 }) },
  /** it has been hit before, and more than once. Behind it a gun waits */
  oldPlate(q) {
    q.eye([-52, 30, 150], [4, 8, 66], 25); q.sit = { full: (g) => (g.x === 0 ? 0 : 1) }; q.bar([0, 6.5, 66], [50, 19, 2.4], [0, 0, 0.05]); for (const y of [-2.6, 15.6]) q.bar([0, y, 67.6], [52, 2.4, 3], [0, 0, 0.05]); for (const [x, r] of [[-20, 0.12], [22, -0.08]]) q.bar([x, 6.5, 67.8], [3, 19, 1.6], [0, 0, r])
    for (const [x, y, k] of [[-11, 10, 1], [3, 4, 1.3], [14, 11, 0.85]]) { q.iron(new T.TorusGeometry(4, 1.2, 5, 11), [x, y, 67.4], k, [0.2, 0.3, x], 0.05); q.glow([x, y, 67.2], 6.5 * k, '#ff7a30', 1.3, { core: 0.15 }); q.glow([x, y, 69], 14 * k, '#ff5a2a', 0.6, { core: 0 }) }
  },
  /** one gun is gone from the row, and it is there that the shot comes out */
  fillsTheGap(q) { q.eye([-44, 36, 156], [0, 8, 90], 27, 0.15, 0.12); q.sit = { full: (g) => (g.x === 0 ? 0 : 1), dark: [2] }; q.plume(-6, 74, 44, 0.5, 0.45, true, 8); for (const x of [-17, 9]) q.glow([x, 9, 84], 11, '#ff5a2a', 1, { core: 0.2 }); q.glow([-4, 8, 86], 17, HOT, 1.1, { core: 0.5 }); q.bolt([-4, 8, 86], [34, 8, 118], 4) },
  /** the shot that takes it is not yet over when it fires for all of them */
  lastWord(q) { q.eye([-50, 52, 178], [-6, 9, 92], 27, 0.17, 0.1); q.sit = { full: () => 0.1, house: 0.4, dark: [2, 3] }; q.streak([-60, 70, 170], [-14, 10, 88], 4, COLD.drive, 1.2, 0.2); q.burst([-14, 10, 88], 13, false, 60, [-0.2, 0.8, 0.4]); q.glow([-10, 9, 91], 18, HOT, 1.1, { core: 0.4 }); q.streak([-10, 9, 91], [44, 9, 120], 15, GOLD, 0.9, 0.4); q.bolt([-10, 9, 91], [44, 9, 120], 5) },
  /** three of hers burn, and the fourth counts them */
  reckoning(q) { q.eye([-90, 76, 214], [6, 8, 92], 30, 0.18, 0.12); q.sit = { full: (g) => (g.x === 0 ? 1 : 0), dark: [0, 1, 4, 5], house: 0.4 }; for (const x of [-52, -26, 60]) { q.plume(x, 72, 66, 0.5, 0.6, true, x + 90); q.glow([x, 11, 82], 15, '#ff5a2a', 1.1, { core: 0.2 }) } q.glow([4, 8, 88], 22, HOT, 1.2, { core: 0.5 }); q.streak([4, 8, 88], [40, 8, 134], 16, GOLD, 0.9, 0.4); q.bolt([4, 8, 88], [40, 8, 134], 5) },
  /** three have fired at her, and each has its answer already */
  everybodyPays(q) { q.eye([-20, 96, 232], [8, 6, 112], 33); q.sit = { full: () => 1 }; for (const [x, z, t] of [[-32, 126, -1.2], [10, 136, -1.6], [52, 124, -2]]) { q.boat('chaser', { x, z, turn: t, k: 1.7, warm: 1, lean: 0.35, dark: 1 }); q.streak([x + 6, 8, z - 6], [x * 0.8 + 8, 12, 80], 2.4, COLD.drive, 1, 0.3); q.glow([x * 0.8 - 6, 8, 86], 12, GOLD, 1, { core: 0.5 }); q.bolt([x * 0.8 - 6, 8, 86], [x - 2, 8, z - 5], 3.4, GOLD, 0.7); q.burst([x - 2, 8, z - 4], 11, true, 26, OUT[1], x + 60) } },
  // ------------------------------------------------ what moves them
  /** a chain from her side, and the ship that has to come along with it */
  winch(q) { q.eye([10, 42, 240], [4, 9, 90], 28); q.boat('icebreaker', { x: 28, z: 108, turn: -2.6, lean: 0.2, k: 1.2, run: 1 }); q.chain(q.hang([-32, 18, 57], [9, 6, 100], 1), 0.8) },
  /** it runs over the ice by itself, and a ship lies in its way */
  torpedo(q) { q.eye([-30, 34, 190], [14, 4, 124], 29); q.boat('torpedo', { x: 2, z: 128, turn: 0.1, k: 2.1, run: 1, y: 1.2 }); q.boat('freighter', { x: 46, z: 128, turn: 1.7, k: 1.1 }); q.streak([-60, 1.5, 122], [-10, 1.5, 126], 5, COLD.lamp, 0.7, 0.8); q.streak([-34, 2, 124], [-12, 2.5, 126], 3, GOLD, 1, 0.3) },
  anchor(q) { q.eye([0, 30, 200], [8, 9, 100], 28); q.anchor([14, 10, 104], 0.72, -1.15); q.chain(q.hang([-34, 26, 57], [7, 13, 103], 2), 0.6) },
  /** iron in the bow of a ship */
  hook(q) { q.eye([0, 36, 210], [12, 8, 100], 25); q.boat('chaser', { x: 36, z: 104, turn: 2.95, lean: 0.25, pitch: 0.12, y: 1, k: 1.7, dark: 1 }); q.hook([12, 7, 106], 0.75, 1.45); q.chain([[-40, 20, 57], [3, 9.8, 105]], 0.6) },
  /** wind and snow from her side, and a ship that has to go with it */
  gust(q) {
    q.eye([-20, 44, 220], [16, 8, 120], 30); q.boat('icebreaker', { x: 36, z: 126, turn: 1.2, lean: 0.35, k: 1.3 }); q.heap(14, 22, 112, 22, 24, 14, 0.8)
    for (let i = 0; i < 70; i++) { const a = Math.sin(i * 7.1), z = 100 + Math.sin(i * 3.7) * 24, x = -30 + ((i * 37) % 70), y = 10 + a * 8; q.streak([x - 22, y, z - 4], [x, y + a, z + 2], 0.8 + (i % 3) * 0.6, COLD.lamp, 0.35 + (i % 4) * 0.12, 0.6) }
  },
  /** one low note goes out over the ice, and who is on it stands askew and fast */
  deepNote(q) { q.eye([20, 150, 260], [14, 0, 130], 32); for (const r of [40, 56, 74, 94]) q.ring(0, 84, r, 3.2, COLD.lamp, 1.2 - r * 0.007); for (const [x, z, turn] of [[34, 130, 1.1], [-20, 146, 2.3], [62, 112, 0.4]]) q.boat('chaser', { x, z, turn, lean: 0.5, k: 1.4, dark: 0.6 }); q.heap(20, -30, 110, 110, 46, 1) },
  /** round and round again */
  longSwing(q) { q.eye([40, 560, 300], [20, 0, 0], 42); q.swung(42) },
  /** a ship is broken on her stem, and its two halves go up on either side */
  safeSwing(q) { q.eye([290, 90, 130], [188, 8, 14], 28); for (const s of [1, -1]) q.boat('freighter', { x: 192, z: 8 + s * 25, turn: s * 1.3, pitch: 0.55, y: 3, k: 1.4, dark: 0.2 }); q.burst([186, 8, 6], 12, true, 60, [0.8, 0.6, 0.1]) },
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
  /** iron on her stem, and what is left of the ice before it */
  ironBow(q) { q.eye([290, 40, 90], [180, 12, 14], 32); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) q.bar([170 - i, -1 + i * 5.4, s * 11], [34, 5, 2.4], [0, s * 0.62, 0]); q.bar([184, 7, 0], [4, 26, 4]); q.heap(16, 184, -26, 30, 60, 15) },
  /** the first shot is not yet gone when the next one leaves the same gun */
  crew(q) { q.eye([-46, 30, 150], [16, 8, 98], 30); q.glow([-4, 7.6, 86], 22, GOLD, 1.1, { core: 0.5 }); q.bolt([-4, 7.6, 86], [38, 7.6, 116], 3.2); q.bolt([-4, 7.6, 86], [12, 7.6, 97], 2.6) },
  /** a new Tug slides out of her stern */
  slipway(q) { q.eye([-300, 60, 110], [-196, 6, 14], 34); q.bar([-196, 5, 14], [50, 2, 26], [0, 0, 0.16]); q.glow([-176, 14, 14], 30, '#ffcf90', 1.1, { core: 0.4 }); q.boat('tug', { x: -204, z: 14, y: 5, turn: Math.PI, k: 1.7, pitch: -0.16, run: 1 }) },
  /** she pushes against her own way, and the ice heaps up before her */
  stand(q) { q.eye([300, 90, 130], [182, 8, 12], 36); q.heap(30, 186, -34, 22, 76, 14, 1.7); for (const z of [-20, 24]) { q.streak([246, 4, z * 1.6], [184, 7, z * 0.6], 14, GOLD, 1, 0.3); q.glow([184, 7, z * 0.6], 16, HOT) } },
  /** all of her goes sideways */
  over(q) { q.eye([60, 470, 330], [0, 0, 10], 44); q.sit = { close: 0.4 }; for (let i = -5; i <= 5; i++) { q.streak([i * 30, 1, -190], [i * 30, 1, -70], 8, GOLD, 0.9, 0.3); q.streak([i * 30, 1, 180], [i * 30, 1, 92], 5, GOLD, 0.5, 0.3) } },
  /** a jet out of the side of her bow */
  bowThruster(q) { q.eye([300, 80, 140], [168, 6, 50], 36); q.glow([150, 5, 46], 26, HOT, 1.2, { core: 0.5 }); q.streak([156, 3, 130], [150, 5, 46], 20, GOLD, 1.2, 0.35); q.sparks([152, 5, 60], [0, 0.3, 0.9], 40, 60, GOLD, 1.6, 4, 0.8) },
  /** one charge hangs ready in an iron frame over her deck */
  reserve(q) { q.eye([-20, 80, 150], [6, 50, 50], 30); for (const x of [-16, 28]) q.chain([[x, 86, 40], [x < 0 ? 2 : 10, 60, 52]], 0.55); for (const y of [45, 57]) q.bar([6, y, 53], [16, 2, 12]); for (const x of [-2, 14]) q.bar([x, 51, 53], [2, 13, 12]); q.glow([6, 51, 56], 12, HOT, 1.4, { core: 0.6 }); q.glow([6, 51, 56], 40, GOLD, 0.8, { core: 0 }) },
  /** three bars of light on the ice ahead of her: how far she goes */
  telegraph(q) { q.eye([60, 130, 190], [220, 0, 10], 34); for (const [i, x] of [204, 244, 284].entries()) { q.glow([x, 1, 0], 26, GOLD, 1.1 - i * 0.2, { core: 0.2 }); q.streak([x, 1, -26], [x, 1, 26], 6, HOT, 1.1 - i * 0.2, 1) } },
  /** two Tugs with lines to her bow */
  bowTugs(q) { q.eye([290, 60, 170], [200, 8, 40], 34); for (const [x, z] of [[214, 62], [234, 44]]) { q.boat('tug', { x, z, turn: 0.95, k: 1.6, run: 1 }); q.streak([170, 17, z * 0.3], [x - 8, 7, z - 10], 1.2, '#ffe0ae', 1, 1) } },
  /** two mouths where the others have one */
  breech(q) { q.eye([20, 24, 132], [6, 7, 86], 34); q.sit = { full: (g) => (g.x === 0 ? 1 : 0.2) }; for (const x of [-4.8, 4.8]) { q.glow([x, 7.6, 87], 9, GOLD, 0.9, { core: 0.4 }); q.bolt([x, 7.6, 87], [x - 3, 7, 103], 1.8, GOLD, 0.6) } },
  /** hooks on chains, from three places of her wall */
  grapnels(q) { q.eye([0, 44, 220], [8, 8, 100], 29); q.boat('freighter', { x: 14, z: 120, turn: 3.1, lean: 0.2, k: 1.3 }); for (const [a, b] of [[-36, -10], [-2, 14], [34, 36]]) { q.chain(q.hang([a, 19, 57], [b, 9, 114], 1), 0.5); q.hook([b, 5, 116], 0.5, 0.3) } },
}

// ---------------------------------------------------------------- the nine of Her Shadow's road (23 December)
Object.assign(PICTURES, {
  /** it lies on the ice with its lamp lit, and somebody is about to stop on it */
  mine(q) { q.eye([-34, 30, 176], [-1, 1, 124], 27); q.boat('mineOurs', { x: -4, z: 128, k: 1.6 }); q.glow([-4, 5, 128], 10, WARM.lamp, 0.8, { core: 0.2 }); q.boat('toll', { x: 24, z: 117, turn: 2.8, k: 1.6, run: 0.6 }) },
  /** it has fired, and cold water is run over it before the steam can rise: it goes down white and hangs from the barrel as ice */
  coldWater(q) {
    q.eye([-30, 30, 124], [5, 12, 84], 27); q.sit = { shots: [{ x: 0, age: 1.4 }], mute: true, house: 0.45 }; const fall = (x, z) => { for (let i = 0; i < 3; i++) { const o = (i - 1) * 0.8, at = (u) => [x + o * (1 + u), lerp(19.2, 9.2, u * u), z + 1 - 3 * (1 - u) ** 0.8]; for (let k = 0; k < 6; k++) q.streak(at(k / 6), at((k + 1) / 6), 0.8 + 0.12 * k, k % 2 ? '#5f93c4' : '#86b4de', 0.42, 1); q.streak([x + o * 2, 5.6, z + 0.6], [x + o * 2.2, 0.4, z + 1.6], 0.45, '#7fb0de', 0.40, 1) } q.bar([x, 19.6, z - 3.4], [2.2, 1.4, 5]); q.sparks([x, 9.6, z], [0, 0.7, 0.3], 9, 6, '#dff1ff', 0.4, x + 30, 0.4); q.glow([x, 0.8, z + 1.6], 5, '#9fd0ff', 0.35, { core: 0 }) }
    q.bar([6, 20.4, 74], [70, 2, 2]); for (const [x, z] of [[-9.6, 80], [0, 80], [9.6, 80], [19.2, 80]]) { fall(x, z); for (let i = 0; i < 7; i++) q.put(q.ice, [x + (i - 3) * 0.75, 4.9 - 0.5 * ((i * 3) % 4), z - 7 + ((i * 5) % 7) * 2], [0.42, 1.5 + ((i * 3) % 4) * 0.55, 0.42], [0, i, 0]); for (let i = 0; i < 5; i++) q.put(q.ice, [x + 0.3 * (i % 2), 9.6, z - 8 + i * 3], [1.5, 0.45, 1.7], [0, i, 0]) }
  },
  /** iron lids lie over her guns as if nobody were behind them. Whoever comes to look sees the light at their edges too late */
  closedLids(q) {
    q.eye([-46, 26, 140], [8, 9, 74], 25); q.sit = { full: () => 0 }; for (let i = -3; i < 7; i++) for (const row of [0, 1]) { const x = i * 9.6 + row * 4.8, y = row ? 1.4 : 7.8, open = i === 1 && !row; q.bar([x, y, 71.4 + (open ? 1.6 : 0)], [8.2, 5.3, 1.1], open ? [-0.5, 0, 0] : [0, 0, 0]); q.bar([x, y + 2.9, 71.6], [8.4, 0.7, 1.7]); if (open) { q.glow([x, y - 1.6, 72], 9, GOLD, 1.1, { core: 0.3 }); q.streak([x - 3.6, y - 2.5, 73], [x + 3.6, y - 2.5, 73], 1.5, HOT, 1.2, 1) } else q.streak([x - 3.4, y - 2.8, 72.2], [x + 3.4, y - 2.8, 72.2], 0.55, GOLD, 0.9, 1) }
    q.boat('toll', { x: 30, z: 92, turn: 3.75, k: 1.1, run: 0.5 })
  },
  /** those who should sleep and those who have the watch, on one deck: two crowds, and they meet at the guns */
  bothWatches(q) {
    q.eye([-14, 50, 128], [8, 25, 62], 25); q.sit = { full: () => 0, house: 0.4 }; for (const [n, from, to] of [[44, -34, 4], [44, 54, 14]]) for (let i = 0; i < n; i++) { const u = ((i * 0.618) % 1) ** 0.7, x = lerp(from, to, u), z = 57.5 + 7 * rnd(i, n + from), h = 3.2 + 0.7 * rnd(i, 9); q.bar([x, 18 + h / 2, z], [1.15, h, 0.9], [0, rnd(i, 3) * 3, 0]); q.streak([x, 18.4 + h, z], [x, 19.6 + h, z], 1.3, from < 0 ? '#c99a74' : '#8fa6bd', 0.7, 1) }
    for (const x of [-36, 56]) { q.bar([x, 24, 61], [2, 13, 10]); q.glow([x + (x < 0 ? 3 : -3), 22, 63], 14, WARM.lamp, 0.9, { core: 0.2 }) }
  },
  /** a Tug with charges on its deck. Somebody has just hit it, and it comes back to him at once */
  powderTug(q) {
    q.eye([-22, 40, 196], [14, 7, 106], 29); q.boat('tug', { x: -6, z: 104, turn: 0.08, k: 2 }); for (const [x, y, z] of [[-14, 3.6, 101.4], [-14, 3.6, 105.2], [-18.4, 3.6, 101], [-18.4, 3.6, 104.8], [-16.2, 6.4, 103]]) q.thing('charge', [x, y, z], 1.15, [0, Math.PI / 2 - 0.08, 0])
    q.streak([44, 13, 110], [10, 7, 106], 1.6, COLD.drive, 1, 0.3); q.burst([5, 7, 106], 9, true, 30, [0.8, 0.5, 0.3]); q.bolt([5, 7, 106], [46, 6, 114], 4); q.boat('toll', { x: 57, z: 114, turn: 3.0, k: 1.5, warm: 0.8, lean: -0.2 }); q.burst([46, 6, 115], 12, true, 40, [-0.4, 0.8, 0.4])
  },
  /** one beside every bay, on both her sides, and all of them put out at once */
  everyBoat(q) {
    q.eye([-60, 250, 270], [-4, 0, 50], 38); q.sit = { full: () => 0.3 }; for (const x of [-92, -40, 12, 64, 112]) for (const s of [-1, 1]) { const z = s * (96 - 0.0011 * (x + 20) ** 2); q.boat('tug', { x, z, turn: s * (1.15 - x * 0.004), k: 2.3, run: 1 }); q.streak([x - 6, 1, z - s * 34], [x - 1, 1, z - s * 14], 6, GOLD, 0.7, 0.4) }
  },
  /** a shot flat over open water: nothing is before the hull there, and it goes in where the water stands */
  waterline(q) {
    q.eye([-40, 26, 168], [12, 3, 116], 28); for (const [x, z, l, w, s] of [[10, 118, 74, 27, 3], [46, 122, 48, 24, 21], [-20, 112, 40, 20, 14]]) q.mark(x, z, l, w, 0.06, FLOE, 0, s, '#a9c4e6', 1); q.boat('freighter', { x: 26, z: 116, turn: 2.75, k: 1.45, lean: -0.16, warm: 0.5 }); q.streak([-64, 2.2, 112], [16, 1.6, 121], 3, GOLD, 1.2, 0.1); q.streak([-20, 2, 117], [16, 1.6, 121], 1.6, HOT, 1.2, 0.1)
    for (const [x, z, k] of [[-34, 114.6, 1], [-14, 117, 0.8], [2, 119, 0.6]]) { q.sparks([x, 1, z], [0, 1, 0.1], 14, 11 * k, '#dff1ff', 0.8, x + 50, 0.8); q.glow([x, 1, z], 6 * k, '#cfe8ff', 0.6, { core: 0 }) } q.burst([17, 1.8, 121], 12, true, 40, [-0.2, 0.9, 0.5])
  },
  /** all of her comes round, and in the middle of it one gun goes off */
  overAndFire(q) { q.eye([-10, 330, 350], [30, 0, 72], 36); q.sit = { close: 0.4, shots: [{ x: 50, age: 0.5 }], mute: true }; q.swung(14, GOLD, 0.9); q.glow([50, 8, 84], 34, HOT, 1.3, { core: 0.4 }); q.bolt([50, 8, 84], [72, 8, 190], 13, GOLD, 0.9) },
  /** the ice has come up round them and holds them where they are. Nothing on them is lit */
  hardFrost(q) {
    q.eye([-30, 44, 210], [10, 4, 124], 29); for (const [kind, x, z, turn, k] of [['freighter', 12, 126, 2.9, 1.35], ['toll', -36, 116, 2.5, 1.35], ['chaser', 62, 108, 3.35, 1.3]]) {
      const p = q.boat(kind, { x, z, turn, k, lean: 0.12 * Math.sign(x + 1), dark: 0.8 }); p.hull.dress({ uSnow: 0.30 }); const L = p.it.long * p.k * 0.5, W = p.it.wide * p.k * 0.5, c = Math.cos(turn), n = Math.sin(turn); q.mark(x, z, L * 2.1, L * 1.5, turn, CRACK, 0.25, x + 80, '#dcecff', 1)
      for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, u = (((i * 0.618) % 1) * 2 - 1) * L * 1.02, v = s * (W * (u > L * 0.6 ? 0.5 : 1) + 1.5 + 1.2 * rnd(i, x)), a = 0.7 + 1.5 * rnd(i, x + 3) ** 2; q.put(q.ice, [x + u * c - v * n, 0.8 + a * 0.5, z + u * n + v * c], [a * 0.9, a * 1.7, a * 0.5], [0.5 * s, turn, 0.5 * (rnd(i, 8) - 0.5)], 0.12) }
    }
  },
})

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
        R.setRenderTarget(null); q.own.removeFromParent(); for (const m of [q.links, q.ice, q.bars, ...q.irons]) { m.geometry.dispose(); m.material.dispose() } for (const g of q.loose) for (const m of g.skins) m.dispose(); floor.position.y = below; floor.material.depthWrite = solid; floor.onBeforeRender = px; space.shades = shades; sun.position.copy(rail[0]); sun.target.position.copy(rail[1]); undo?.(); for (const [o, v] of vis) o.visible = v
      }
    })
  }
  return { draw, ids: () => Object.keys(PICTURES) }
}
