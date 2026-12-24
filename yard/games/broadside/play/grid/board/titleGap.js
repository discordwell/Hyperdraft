// titleGap.js: what the first page shows behind both ships, before anybody has read a word: the last gap in the ice, and he is shutting it. The wall runs from edge to edge of the picture, out of the plates of the map (gap.js, field) set upright, and stands in the space the ships are in. He lies along it with one of its plates before his bow and pushes that into the gap; she is on her way there, and the small ones follow her. (The lead, 2026-12-24.)
import * as T from 'three'
import { lerp, rnd, smooth } from '../pieces/hulls.js'
import { crumbled, field, haulers } from './gap.js'

const RIGHT = [-0.447, 0.894], AWAY = [0.894, 0.447] // to the right in the picture, and away from the eye (title.js, FROM and TO), as x and z of the world
const at = (right, away) => [RIGHT[0] * right + AWAY[0] * away, RIGHT[1] * right + AWAY[1] * away]
/** GAP: where the middle of the gap lies, to the right of her and beyond her; HALF: how far the wall stands from there on her side; SHUT: and on the other, where he has shut it already; TOP, LOW: how high the wall stands and how far down it goes; ENDS: how far it runs. */
const GAP = [-172, 440], HALF = 134, SHUT = 70, TOP = 74, LOW = 150, ENDS = [-900, 1000]
const ICE = { size: 96, thin: 1, apart: 0.56, thrown: 4, space: [4, 4], gone: [0, 0], large: 13, moves: 0.12, deep: 80 }
/** The plate he pushes, seen from the front: two pieces that hold together. Each point: along the wall, down, and whether a crack or nothing runs from there to the next (gap.js, lies). */
const PLATE = [[[-44, -76], [4, -92], [10, -22, 1], [-10, 40, 1], [-6, 118], [-40, 106], [-50, 20]], [[4, -92], [38, -78], [50, -10], [44, 66], [28, 122], [-6, 118, 1], [-10, 40, 1], [10, -22]]]
const HIS = { along: -306, before: 96 } // where he lies: along the wall from the gap, and before it
const EACH = 15, FIRST = 1.5, GOES = 3.6, PUSH = 130 // seconds from one push to the next; how long nothing moves before it, for the picture that stood here before the game did is of that; how long the plate goes; how far, and there it meets the wall
const BITS = 11, CHIPS = 26, SMALL = 32, FILE = [[-107, -100], [-150, -84], [-191, -69]] // crumbs in the gap; how many more the blow breaks off; how long a freighter is; where they are: ahead of her middle and to her side, in her wake, and on a phone beside the words, not under them, and none cut by the foot of the picture

/** her, him: both great ships; ship: poses them. */
export function titleGap({ her, him, ship, calm }) {
  const g = new T.Group(), uSeen = { value: 1 }, { x, z, turn } = her.at0, wall = new T.Group(), [gx, gz] = at(...GAP)
  // the frame of the wall: x along it to the right, y toward the eye, z down
  const X = new T.Vector3(RIGHT[0], 0, RIGHT[1]), Y = new T.Vector3(-AWAY[0], 0, -AWAY[1]), Z = new T.Vector3(0, -1, 0); wall.matrixAutoUpdate = false; wall.matrix.makeBasis(X, Y, Z).setPosition(x + gx, 0, z + gz)
  const top = (a) => -TOP - 26 * Math.sin(a * 0.011 + 0.6) - 18 * Math.sin(a * 0.031), ice = field('title', { act: 0, stands: true, ice: ICE, box: [ENDS[0] - 200, ENDS[1] + 200, -330, LOW + 260], inside: (a, d, i) => a > ENDS[0] && a < ENDS[1] && (a > HALF + ICE.size * (0.36 + 0.16 * rnd(i, 7)) || a < -SHUT) && d > top(a) && d < LOW + 50 * rnd(i, 8) }, uSeen); ice.lane([])
  const plate = field('', { act: 0, stands: true, light: 0.26, ice: { ...ICE, deep: 104 }, all: PLATE.map((q, i) => ({ x: 0, z: 0, i: 3, mx: i ? 22 : -24, mz: 10, at: q.map(([a, d, crack = 0]) => [a, d, crack]) })) }, uSeen); plate.lane([]); wall.add(ice.m, plate.m)
  const { ships, lamps, puts } = haulers(FILE.length, SMALL, uSeen, false), c = Math.cos(turn), n = Math.sin(turn), bits = crumbled(BITS + CHIPS, uSeen), M = new T.Object3D(); wall.add(bits); g.add(wall, ships, lamps)
  let t = 0
  /** How far he has pushed at this second, 0 to 1: slow to go and not to be stopped, home against the ice with a jolt, and long afterwards back, for it gives. */
  const HOME = FIRST + GOES, since = (s) => Math.max(0, s - HOME), push = (s) => s < HOME ? Math.max(0, (s - FIRST) / GOES) ** 2.2 : (1 - 0.035 * Math.sin(Math.min(1, since(s) / 0.7) * Math.PI)) * (1 - smooth(HOME + 2.6, EACH - 0.6, s))
  /** What the blow breaks: out of the gap at once, slower and slower; and how much of it is still there. */
  const flies = (s) => 1 - Math.exp(-1.5 * since(s)), there = (s) => 1 - smooth(HOME + 1.6, HOME + 3.8, s) + smooth(EACH - 2.4, EACH - 0.4, s)
  function stand() {
    const s = calm ? 0 : t % EACH, k = push(s), go = PUSH * k, burn = calm ? 0.4 : 0.35 + 0.65 * smooth(FIRST - 0.3, FIRST + 0.6, s) * (1 - smooth(HOME + 0.5, HOME + 1.8, s)), a = HIS.along + go
    ship.pose(him, { x: x + gx + X.x * a + Y.x * HIS.before, z: z + gz + X.z * a + Y.z * HIS.before, turn: Math.atan2(X.z, X.x), burn })
    plate.m.position.set(a + 208 + 56, HIS.before - 14, 0)
    ice.m.position.x = calm ? 0 : 3.4 * Math.exp(-3.2 * since(s)) * Math.sin(since(s) * 15) // the wall takes the blow
    const f = calm || s > EACH - 2.4 ? 0 : flies(s), left = calm ? 1 : there(s), new_ = f > 0 ? left : 0; for (let i = 0; i < BITS + CHIPS; i++) {
      const out = rnd(i, 21), sway = calm ? 0 : 5 * Math.sin(t * 0.13 + i * 1.7) - 5 * Math.sin(i * 1.7), lies = HIS.along + 318 + 66 * out, swept = f > 0 ? HIS.along + PUSH + 320 : a + 320 + 12 * out
      M.position.set(Math.max(lies, swept) + sway * 0.5 + f * 150 * (rnd(i, 31) - 0.62), HIS.before - 30 - 60 * rnd(i, 22) + f * 210 * (0.2 + rnd(i, 32)), lerp(-70, 150, rnd(i, 23)) + sway + f * 240 * (rnd(i, 33) - 0.55))
      M.rotation.set(rnd(i, 24) * 6 + (calm ? 0 : t * 0.05) + f * 9 * (rnd(i, 34) - 0.5), rnd(i, 25) * 6 + f * 7 * (rnd(i, 35) - 0.5), 0); M.scale.setScalar(Math.max(1e-3, (i < BITS ? left : new_) * (2.4 + 6 * rnd(i, 26) ** 2) * (1 + 0.5 * f))); M.updateMatrix(); bits.setMatrixAt(i, M.matrix)
    } bits.instanceMatrix.needsUpdate = true
    puts(FILE.map(([on, side], i) => { const f = on + (calm ? 0 : 7 * Math.sin(t * 0.21 - i * 0.8) + 7 * Math.sin(i * 0.8)); return [x + f * c - side * n, -18, z + f * n + side * c, turn, 0.8, 1] }))
  }
  return { g, frame(dt) { if (!calm) t += dt; stand() }, leave() { g.removeFromParent(); g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }) } }
}
