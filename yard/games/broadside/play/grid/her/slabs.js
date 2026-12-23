// slabs.js: what she is built of. Sixteen kilometres of armour in heavy steps, no window, no mast, no fin; a wedge for a bow; three bays a side, each a hollow in her armour that is open to the sky and to the ice; and her guns, as long as streets, that lie across her between the bays and are run out over the ice.
// One unit is twenty metres, bow to +x, starboard +z, the ice at -20. Everything that moves is a shape of its own: the lid and the gate of a bay, the two guns that are rolled into one, the four beside it.
import { PAINT } from '../pieces/fleet.js'
import { barrel, bake, bell, cut, hue, KIND, mirror, rect, steps } from './build.js'
import { BAYS, HERS, MOUTH } from './line.js'

/** the deck her guns lie on; the floor of a bay; how far in it goes; how wide she is, half */
const DECK = 18, FLOOR = 1, BACK = 24, WIDE = 58, { LINE, side } = HERS
/** the four guns beside a bay, from its middle; how long a gun is, where its muzzle stands when it is drawn in and how far it is run out; and the two great ones that are rolled into the bay */
const GUN = { at: [-40.2, -34.8, -29.4, 29.4, 34.8, 40.2], long: 70, in: 56, out: 29, y: 14.8, r: 2.0 }, GREAT = { long: 84, at: [-9, 9], y: 12, r: 3.9, in: 40, out: 50 }
/** her own paint: older and darker than that of the small ships, so that they stand out before her */
const O = { side: '#67727b', deck: '#939ea5', slab: '#7d8890', dark: PAINT.ours.dark }
/** her outline between two places along her, d further in; whole, from one side to the other */
const part = (a, b, d = 0) => mirror([[a, side(a) - d], ...LINE.filter(([x]) => x > a && x < b).map(([x, z]) => [x, z - d]), [b, side(b) - d]])

function hull(g) {
  // the hull itself, up to the floor of the bays; a belt of heavier plates stands a little out from it, in pieces, so that one sees it is laid on
  hue(g, O.side).prism(part(-158, 150, 1.6), -26, FLOOR, { bev: 0.4 })
  g.sides((s) => { for (let x = -156; x < 114; x += 34) hue(g, O.slab).box(x + 17, -13, s * (WIDE - 1.4), 32.6, 9.5, 3.4, { bev: 0.7 }) })
  // the gun deck, where the bays are cut out of it: the middle, and between two bays a block with two trenches for guns
  hue(g, O.deck).prism(rect(-140, 110, -BACK, BACK), FLOOR, DECK, { bev: 0 })
  const block = (x0, x1, trenches, whole) => {
    const at = (a, b) => (whole ? [part(a, b)] : [rect(a, b, BACK - 1, WIDE), rect(a, b, -WIDE, 1 - BACK)]), low = GUN.y - GUN.r - 0.6
    for (const o of at(x0, x1)) hue(g, O.slab).prism(o, FLOOR, low, { bev: 0 })
    let from = x0; for (const [a, b] of [...trenches, [x1, x1]]) { if (a > from) for (const o of at(from, a)) hue(g, O.deck).prism(o, low, DECK, { bev: 0.8 }); if (b > a) g.sides((s) => hue(g, O.dark, KIND.hollow).prism(rect(a, b, s * (BACK - 1), s * (Math.min(side(a), side(b)) - 0.5)), low, low + 0.15, { bev: 0 })); from = b }
  }
  const pairs = (x) => [[x - 43.6, x - 26], [x + 26, x + 43.6]], [fore, mid, aft] = [84, -14, -112].map(pairs)
  block(-158, -134, [aft[0]], true); block(-90, -36, [aft[1], mid[0]]); block(8, 62, [mid[1], fore[0]]); block(106, 131, [fore[1]], true)
  // the jambs of the bays: a post on each side of the mouth, higher than the deck, and a sill
  for (const { x, s } of BAYS) {
    for (const e of [-1, 1]) hue(g, O.slab).prism([[x + e * MOUTH, s * 45], [x + e * (MOUTH + 3.4), s * 45], [x + e * (MOUTH + 3.4), s * (side(x + e * 25) + 1.8)], [x + e * MOUTH, s * (side(x + e * 22) + 1.8)]], -16, DECK + 4.4, { bev: 0.8 })
    hue(g, O.slab).box(x, -9, s * (WIDE - 0.6), 2 * MOUTH, 6, 3.6, { bev: 0.6 })
    // what one sees in an empty one: a bare floor, a slip down the middle of it, and work lamps along the foot of its walls
    hue(g, '#66727d', KIND.floor).box(x, FLOOR, s * 41, 2 * MOUTH, 0.12, 34, { bev: 0 })
    for (const e of [-1, 1]) { hue(g, '#ffffff', KIND.lamp).box(x + e * (MOUTH - 1.1), FLOOR + 0.1, s * 41, 1.1, 0.7, 31, { bev: 0 }); hue(g, O.slab).box(x + e * 6, FLOOR + 0.1, s * 41, 0.9, 0.5, 33, { bev: 0 }) }
    hue(g, '#ffffff', KIND.lamp).box(x, FLOOR + 0.1, s * (BACK + 1.1), 40, 0.7, 1.1, { bev: 0 })
  }
  // along the middle of her one long slab, and on it three heavy blocks, none like another; where she is steered from is the last and highest of them, with one slit across its front
  steps(g, (d) => cut(-153 + d, 121 - d, 22.5 - d, 5), DECK - 0.5, 23, O.slab, 2, 1.7)
  for (const [a, b, w, y] of [[-148, -70, 18, 31], [-60, 36, 17, 27.5], [46, 115, 19, 30]]) steps(g, (d) => cut(a + d, b - d, w - d, 5), 22.5, y, O.deck, 2, 2)
  steps(g, (d) => cut(-28 + d, 14 - d, 11 - d, 4), 27, 32, O.slab, 2, 1.6); steps(g, (d) => cut(-138 + d, -84 - d, 11.5 - d, 4), 30.5, 40, O.slab, 3, 1.6); hue(g, O.dark, KIND.hollow).prism(cut(-128, -89.4, 6.6, 2), 39.5, 41.2, { bev: 0 }); steps(g, (d) => cut(-131 + d, -88 - d, 8 - d * 0.6, 2.4), 41, 45, O.deck, 2, 1.4)
  bow(g); stern(g); small(g)
}
/** The bow: a blunt wedge with a flat face. Four plates lie on each other there, each as thick as a tower is high, and each ends a little behind the one under it: nowhere else is she armoured like that */
function bow(g) {
  const N = [0.5118, 0.8591] // out of her side there
  /** one layer: d: how far it lies back from the one at the bottom; face: where its flat front is; n plates to a side, and one across the front */
  const layer = (d, face, y0, y1, c, n) => {
    const on = (x) => [x, (N[0] * 128 + N[1] * 58 - d - N[0] * x) / N[1]], w = on(face)[1]
    hue(g, O.dark).prism(mirror([[112, 20], [128, on(128)[1] - 1.5], [face - 2, w - 1.5]]), y0, y1 - 1.6, { bev: 0 }) // what the plates are laid on, seen between them
    for (let i = 0; i < n; i++) { const x0 = 128 + (face - 128) * i / n + (i ? 0.7 : 0), x1 = 128 + (face - 128) * (i + 1) / n - 0.7, l = [on(x0), on(x1), [x1, 13], [x0, 13]]; g.sides((s) => hue(g, c).prism(l.map(([x, z]) => [x, z * s]), y0, y1, { bev: 1.1 })); hue(g, c).prism(rect(x0, x1, -12.2, 12.2), y0, y1 + 0.8, { bev: 1.1 }) }
  }
  layer(0, 174, -27, -3, O.side, 2); layer(7, 166, -3, 11, O.slab, 2); layer(17, 155, 11, 23, O.deck, 2)
}
/** Behind there is no armour at all: her hull stops like a wall, and there hang four engines on a bare frame, as wide as a bay each, and what feeds them */
function stern(g) {
  hue(g, O.dark, KIND.hollow).prism(rect(-159, -157.5, -52, 52), -22, 14, { bev: 0 }); for (const y of [-14, 6]) hue(g, O.side).box(-166, y, 0, 3, 3, 98, { bev: 0.4 })
  g.sides((s) => {
    for (const z of [13, 38]) bell(g, -186, -3, s * z, 10.8, { long: 21, skin: '#59636b' }); for (const z of [1.2, 25.6, 50]) hue(g, O.side).prism(rect(-172, -156, s * z - 1.2, s * z + 1.2), -16, 8, { bev: 0.4 })
    for (const [z, r] of [[7, 3], [19, 3], [32, 3], [44, 3]]) hue(g, O.slab, KIND.bare, 0.3).pipe([[-157, 9, s * z], [-164, 10, s * z], [-170, 5, s * z]], r * 0.5)
  })
}
/** What is no larger than a street of houses: hatches, lockers, the ends of beams. Nobody looks at them, and by them one sees how large the rest is */
function small(g) {
  let n = 7; const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647 }, put = (x, y, z, k = 1) => hue(g, r() < 0.5 ? O.side : O.slab).box(x, y - 0.1, z, k * (0.7 + 1.8 * r()), 0.4 + 0.9 * r(), k * (0.7 + 1.1 * r()), { bev: 0 })
  g.sides((s) => {
    for (const [a, b, z, y] of [[-67, -59, 26, DECK], [-67, -59, 54.5, DECK], [31, 39, 26, DECK], [31, 39, 54.5, DECK]]) for (let x = a; x < b; x += 2.6) if (r() < 0.8) put(x, y, s * (z + 2.4 * (r() - 0.5)))
    for (const [a, b, z, y] of [[-82, -73, 14, 31], [-56, -31, 13, 27.5], [17, 33, 13, 27.5], [50, 111, 14.6, 30]]) for (let x = a; x < b; x += 1.9) if (r() < 0.72) put(x, y, s * (z - 6 * r() * r()), 0.8)
    for (let x = -154; x < 114; x += 3.1) if (r() < 0.6) put(x, DECK, s * (23.4 + 0.6 * r()), 0.7)
  })
}
const besides = (g) => { for (const x of GUN.at) barrel(g, x, 0, GUN.r, GUN.long) }
const great = (g) => { hue(g, O.side).box(0, -9.5, -46, 34, 5.5, 22, { bev: 0.7 }); for (const x of GREAT.at) { hue(g, O.slab).box(x, -5, -50, 9, 6, 12, { bev: 0.6 }); barrel(g, x, 0, GREAT.r, GREAT.long) } }
/** the lid of a bay, middle at 0, from its back to its mouth along +z; and the gate that stands in the mouth */
const lid = (g) => { for (let i = 0; i < 3; i++) hue(g, i === 1 ? O.slab : O.deck).box(0, -3, 6 + i * 11.6, 2 * MOUTH + 0.4, 3.2 + 0.5 * i, 11.3, { bev: 0.6 }) }
const gate = (g) => { for (let i = 0; i < 4; i++) hue(g, i % 2 ? O.slab : O.side).box((i - 1.5) * 11, -20, 0, 10.8, 20, 3.4, { bev: 0.6 }) }

let made = null
/** what ship.js needs to know of a build: its shapes; how high its deck is, its floor, how far in a bay goes; where what moves stands: a lid from under the deck to over the bay, a gate from below up into the mouth, guns drawn in and run out; its muzzles from the middle of a bay [x, out, up, how big]; its engines [x, y, z, r], and where on its sides it is pushed round [x, y, z] */
export const slabs = {
  side, shapes: () => (made ??= { hull: bake(hull), lid: bake(lid, 8), gate: bake(gate, 8), besides: bake(besides, 5, 0), great: bake(great, 6, 0) }),
  deck: DECK, floor: FLOOR, back: BACK, lid: { y: DECK - 0.7, in: -14, shut: BACK - 0.5 }, gate: { z: WIDE - 2.4, down: -4, up: DECK - 1.2 }, besides: GUN, great: GREAT,
  muzzles: [...GREAT.at.map((x) => [x, GREAT.in + GREAT.out, GREAT.y, 1]), ...GUN.at.map((x) => [x, GUN.in + GUN.out, GUN.y, 0.7])],
  engines: [-38, -13, 13, 38].map((z) => [-186, -3, z, 10.8]), jets: [[140, -12, 57], [-150, -18, 59]], lamp: '#dbf2ff', frost: 0.08, burns: ['#a8c4dc', '#f4f9ff']
}
