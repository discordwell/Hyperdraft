// his.js: what he is built of. As long and as wide as she is, with his bays at the same places, and by other hands: plum iron, a long low spine of four sloping planes, and six bays that hang on it like buckles.
// From above one tells him from her by the holes in him: she is one mass, he is a frame. In front two thick plates to a side, swept back; behind them nothing is covered, and at his stern his engines hang in the open.
import * as T from 'three'
import { barrel, bake, bell, cut, hue, inTint, joined, KIND, mirror, plate, rail, rect } from './build.js'
import { INK } from '../pieces/palette.js'
import { BAYS, HIS, MOUTH } from './line.js'
import { plated } from './bow.js'

export const DECK = 12, FLOOR = 1, BACK = 22, WIDE = 58
/** down from the slit along his middle */
const SLOPE = (x, z) => 17.4 - 0.27 * Math.abs(z)
export const O = { side: INK.himToo, deck: INK.him, slab: INK.himToo, edge: INK.him, pale: INK.foe, deep: INK.himDark, dark: INK.himDark, steel: INK.himToo }
/** The guns that lie loaded in a bay, thick enough to be counted. THERE IS NO OTHER BARREL ON ANY GREAT SHIP, hers or his: a barrel is a loaded gun (24 December 2026: the rows that never fire were taken for his guns, and the ones that did were not seen) */
const GREAT = { tail: 69, long: 100, at: [-13, 0, 13], y: 8.5, r: 4.0, in: 42, out: 68 }

/** the spine: one low beam from end to end, and on it long planes that slope down from the slit between them. to: how far forward they go */
export function spine(g, to = 132) {
  hue(g, O.side).prism(cut(-150, Math.min(150, to + 18), 21, 6), -16, 6, { bev: 0.6 }); const n = to > 90 ? 3 : 2, at = (i) => -147 + (to + 147) * i / n
  g.sides((s) => { for (let i = 0; i < n; i++) plate(g, [[at(i), s * 1.4], [at(i + 1), s * 1.4], [at(i + 1) - 14, s * 21], [at(i) - (i ? 14 : 0), s * 21]], SLOPE, i % 2 ? O.slab : O.deck, { thick: 6 }) })
  hue(g, O.dark, KIND.hollow).prism(rect(-140, to, -1.6, 1.6), 7, 8.3, { bev: 0 })
}
/** what every one of them has: a rail to each side of the spine, and his six bays on it like buckles. Half a ship has only some of them */
export function frame(g, { bays = BAYS, from = -146, to = 118, walls = [-63, 35] } = {}) {
  g.sides((s) => { hue(g, O.slab).prism(rect(from, to, s * 43, s * 56), -14, -4, { bev: 0.8 }); for (const x of walls) hue(g, O.side).prism(rect(x - 9, x + 9, s * 19, s * 45), -13, -6, { bev: 0.6 }) })
  for (const { x, s } of bays) {
    hue(g, O.side).prism(rect(x - MOUTH - 5, x + MOUTH + 5, s * 16, s * WIDE), -15, FLOOR, { bev: 0.8 }); hue(g, O.slab).prism(rect(x - MOUTH - 5, x + MOUTH + 5, s * 16, s * BACK), FLOOR, DECK, { bev: 0.6 })
    for (const e of [-1, 1]) {
      hue(g, O.slab).prism(rect(x + e * MOUTH, x + e * (MOUTH + 5.4), s * BACK, s * WIDE), -10, DECK - 1, { bev: 0.7 }); hue(g, O.pale).prism(rect(x + e * (MOUTH + 0.6), x + e * (MOUTH + 4.6), s * (BACK + 2), s * (WIDE + 1.4)), DECK - 1.2, DECK + 1.2, { bev: 0.5 }) // the cheeks of a bay are a tone lighter, so that one can count them
      hue(g, INK.lamp, KIND.lamp).box(x + e * (MOUTH - 1.3), FLOOR + 0.1, s * 40, 2.6, 0.7, 34, { bev: 0 })
    }
    hue(g, INK.himBay, KIND.floor).box(x, FLOOR, s * 40, 2 * MOUTH, 0.12, 35, { bev: 0 }); hue(g, INK.lamp, KIND.lamp).box(x, FLOOR + 0.1, s * (BACK + 1.6), 2 * MOUTH, 0.7, 2.6, { bev: 0 }); hue(g, O.pale).prism(rect(x - MOUTH, x + MOUTH, s * (WIDE - 1), s * (WIDE + 1)), -9, -1, { bev: 0.5 })
  }
}
/** where he is steered from: long and flat, at the end of his spine and not in the middle */
export function bridge(g, y = 13) {
  hue(g, O.slab).prism(mirror([[-130, 9], [-86, 9], [-76, 3.5]]), y, y + 7.5, { bev: 0.8, taper: 2.4 }); hue(g, O.deck).prism(mirror([[-124, 4.6], [-96, 4.6], [-90, 1.8]]), y + 7, y + 11, { bev: 0.7, taper: 1.2 })
}
const hull = (g) => { spine(g); frame(g); bridge(g); bow(g); stern(g) }
/** Two plates to a side, one behind the other, each as thick as a bay is wide and swept back from the slit between the two halves of his bow; and the edge of the first one is bright */
export function bow(g) {
  const down = (h, k) => (x, z) => h - k * Math.abs(z) - 0.03 * Math.max(0, x - 110)
  g.sides((s) => {
    const o = (l) => l.map(([x, z]) => [x, z * s]); hue(g, O.side).prism(o([[179, 5], [178, 14], [121, 55], [104, 55], [104, 5]]), -18, 2, { bev: 0.5 })
    plate(g, o([[179, 1.4], [179.4, 14], [118, 57], [103, 57], [150, 1.4]]), down(12, 0.12), O.deck, { thick: 11 })
    plate(g, o([[150, 1.4], [150, 6], [112, 46], [106, 46], [106, 20], [118, 1.4]]), down(20, 0.17), O.slab, { thick: 11 })
    plate(g, o([[180.4, 1.4], [180.4, 14.4], [118, 58], [116, 56], [178, 13]]), down(12.6, 0.12), INK.himEdge, { thick: 3, seam: 0, edge: 0.3, kind: KIND.rim })
  })
}
/** Nothing over it and nothing beside it: a thin frame, four engines, and what feeds them */
export function stern(g) {
  hue(g, O.side).prism(rect(-172, -146, -4.4, 4.4), -9, 3, { bev: 0.6 }); for (const x of [-150, -164]) hue(g, O.slab).prism(rect(x - 1.8, x + 1.8, -44, 44), -7, -3, { bev: 0.4 })
  g.sides((s) => {
    bell(g, -181, -2, s * 15.5, 9.6, { long: 21, skin: O.steel, inner: INK.himDark }); bell(g, -174, -4, s * 38, 6.6, { long: 15, skin: O.steel, inner: INK.himDark })
    for (const [x, z, r, l] of [[-143, 15.5, 5.2, 15], [-147, 27, 3.8, 16], [-146, 38, 4.4, 14]]) hue(g, O.edge, KIND.bare, 0.4).spun(x - l / 2, -1, s * z, [[0, -r * 0.6], [r * 0.7, -r * 0.4], [r, 0], [r, l], [r * 0.7, l + r * 0.4], [0, l + r * 0.6]], 14)
    for (const z of [9, 22, 32]) hue(g, O.edge, KIND.bare, 0.2).pipe([[-140, 2, s * z], [-156, 3.5, s * z], [-164, 0, s * (z + 2)]], 0.9)
  })
}
const great = (g) => { hue(g, O.slab).box(0, -5.6, -58, 36, 4, 18, { bev: 0.6 }); for (const x of GREAT.at) { hue(g, O.steel).box(x, -3, -62, 6, 5, 14, { bev: 0.5 }); barrel(g, x, 0, GREAT.r, GREAT.long, { gun: '#8c8290', hoop: '#443c49' }) } }
const lid = (g) => { for (let i = 0; i < 4; i++) { hue(g, i % 2 ? O.slab : O.deck).box((i - 1.5) * 11.1, -2.4, 17, 10.8, 2.8, 35, { bev: 0.5 }) } hue(g, O.deep).box(0, 0.2, 17, 36, 0.7, 3, { bev: 0.2 }) }
const gate = (g) => { for (let i = 0; i < 2; i++) hue(g, i ? O.slab : O.side).box((i - 0.5) * 22, -14, 0, 21.6, 14, 2.8, { bev: 0.5 }) }

const ENGINES = [[-181, -2, -15.5, 9.6], [-181, -2, 15.5, 9.6], [-174, -4, -38, 6.6], [-174, -4, 38, 6.6]]
let same = null // what moves is the same on all of them, but for one that is painted in her colors
const INKS = { slab: INK.foe, edge: INK.himEdge, wall: O.side, dark: INK.himDark, rib: O.side, tube: { wide: 10.5, cheek: O.slab, ring: O.pale, leaf: O.deep, edge: INK.himEdge, dark: INK.himDark } }, DIM = { ...INKS, slab: O.slab, edge: O.deep, wall: O.deep, rib: INK.himDark, dark: INK.space, tube: { ...INKS.tube, edge: O.deep } }, COLD_DIM = { ...DIM, slab: O.deep, tube: { ...DIM.tube, cheek: O.deep } }
/** a hull with what lies loose on it, as one shape; and the same without it, for the hour when it leaves him */
const carries = (bare, sets) => { const loose = sets.map(({ shape, at }) => ({ shape: bake(shape, 8, 1), at })), O = new T.Object3D(); return { loose: { bare, sets: loose }, hull: joined([bare, ...loose.flatMap(({ shape, at }) => at.filter((q) => q[5] == null /* whoever is out is not on him */).map(([x, y, z, k, turn = 0]) => { O.position.set(x, y, z); O.rotation.set(0, -turn, 0); O.scale.setScalar(k); O.updateMatrix(); return shape.clone().applyMatrix4(O.matrix) }))]) } }
/** a ship of his side: its hull, where its engines are, if they are others, and where the plates of its bow lie (bow.js; dim: he is painted black) */
/** last: how he goes under, if it is not as everybody does (last.js) */
export const built = (hull, engines = ENGINES, bow = { line: [[180, 0], [180, 14], [120, 57]] }, last = null, special = {}) => { let made = null; return {
  last,
  side: HIS.side, shapes: () => { if (made && !inTint()) return made; const all = bake(hull, 13, 1.3); const plated1 = plated(all, bow, bow.cold ? COLD_DIM : bow.dim ? DIM : INKS); const moves = () => ({ lid: bake(lid, 8), gate: bake(gate, 8), great: bake(great, 6, 0), rail: bake((g) => rail(g, INK.himEdge, O.slab), 5, 1) }), common = inTint() ? moves() : same ??= moves(), all1 = { ...plated1, ...common, ...(special.lid ? { lid: bake(special.lid, 8, 1) } : {}), ...(last?.cargo && carries(plated1.hull, last.cargo.sets)) }; if (!inTint()) made = all1; return all1 },
  deck: DECK, floor: FLOOR, back: BACK, lid: { y: DECK - 0.7, in: -20, shut: BACK - 0.5 }, gate: { z: WIDE - 2.4, down: -3, up: DECK - 1.2 }, besides: null, great: GREAT,
  muzzles: GREAT.at.map((x) => [x, GREAT.in + GREAT.out, GREAT.y, 0.8]),
  engines, jets: [[126, 2, 50], [-140, -2, 55]], edge: INK.himEdge, burns: [INK.foe, INK.fire]
} }
export const his = built(hull)
