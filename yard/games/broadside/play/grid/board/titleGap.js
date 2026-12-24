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
const EACH = 13, FIRST = 4, PUSH = 16 // seconds from one push to the next, and how long nothing moves before it, for the picture that stood here before the game did is of that; how far the plate goes home in one
const BITS = 11, SMALL = 32, FILE = [[-107, -100], [-150, -84], [-191, -69]] // crumbs in the gap; how long a freighter is; where they are: ahead of her middle and to her side, in her wake, and on a phone beside the words, not under them, and none cut by the foot of the picture

/** her, him: both great ships; ship: poses them. */
export function titleGap({ her, him, ship, calm }) {
  const g = new T.Group(), uSeen = { value: 1 }, { x, z, turn } = her.at0, wall = new T.Group(), [gx, gz] = at(...GAP)
  // the frame of the wall: x along it to the right, y toward the eye, z down
  const X = new T.Vector3(RIGHT[0], 0, RIGHT[1]), Y = new T.Vector3(-AWAY[0], 0, -AWAY[1]), Z = new T.Vector3(0, -1, 0); wall.matrixAutoUpdate = false; wall.matrix.makeBasis(X, Y, Z).setPosition(x + gx, 0, z + gz)
  const top = (a) => -TOP - 26 * Math.sin(a * 0.011 + 0.6) - 18 * Math.sin(a * 0.031), ice = field('title', { act: 0, stands: true, ice: ICE, box: [ENDS[0] - 200, ENDS[1] + 200, -330, LOW + 260], inside: (a, d, i) => a > ENDS[0] && a < ENDS[1] && (a > HALF + ICE.size * (0.36 + 0.16 * rnd(i, 7)) || a < -SHUT) && d > top(a) && d < LOW + 50 * rnd(i, 8) }, uSeen); ice.lane([])
  const plate = field('', { act: 0, stands: true, light: 0.26, ice: { ...ICE, deep: 104 }, all: PLATE.map((q, i) => ({ x: 0, z: 0, i: 3, mx: i ? 22 : -24, mz: 10, at: q.map(([a, d, crack = 0]) => [a, d, crack]) })) }, uSeen); plate.lane([]); wall.add(ice.m, plate.m)
  const { ships, lamps, puts } = haulers(FILE.length, SMALL, uSeen, false), c = Math.cos(turn), n = Math.sin(turn), bits = crumbled(BITS, uSeen), M = new T.Object3D(); wall.add(bits); g.add(wall, ships, lamps)
  let t = 0
  /** How far he has pushed at this second, 0 to 1: home against the ice, and then slowly back, for it gives. */
  const push = (s) => smooth(FIRST, FIRST + 4, s) * (1 - smooth(FIRST + 5.5, EACH, s))
  function stand() {
    const s = calm ? 0 : t % EACH, k = push(s), go = PUSH * k, burn = calm ? 0.4 : 0.35 + 0.65 * smooth(FIRST - 0.3, FIRST + 0.6, s) * (1 - smooth(FIRST + 3.8, FIRST + 5.2, s)), a = HIS.along + go
    ship.pose(him, { x: x + gx + X.x * a + Y.x * HIS.before, z: z + gz + X.z * a + Y.z * HIS.before, turn: Math.atan2(X.z, X.x), burn })
    plate.m.position.set(a + 208 + 56, HIS.before - 14, 0)
    for (let i = 0; i < BITS; i++) { const out = rnd(i, 21), sway = calm ? 0 : 5 * Math.sin(t * 0.13 + i * 1.7) - 5 * Math.sin(i * 1.7); M.position.set(a + 318 + 66 * out + 9 * k * out + sway * 0.5, HIS.before - 30 - 60 * rnd(i, 22), lerp(-70, 150, rnd(i, 23)) + sway); M.rotation.set(rnd(i, 24) * 6 + (calm ? 0 : t * 0.05), rnd(i, 25) * 6, 0); M.scale.setScalar(2.4 + 6 * rnd(i, 26) ** 2); M.updateMatrix(); bits.setMatrixAt(i, M.matrix) } bits.instanceMatrix.needsUpdate = true
    puts(FILE.map(([on, side], i) => { const f = on + (calm ? 0 : 7 * Math.sin(t * 0.21 - i * 0.8) + 7 * Math.sin(i * 0.8)); return [x + f * c - side * n, -18, z + f * n + side * c, turn, 0.8, 1] }))
  }
  return { g, frame(dt) { if (!calm) t += dt; stand() }, leave() { g.removeFromParent(); g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }) } }
}
