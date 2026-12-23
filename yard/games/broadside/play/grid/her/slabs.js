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
  hue(g, O.side).prism(part(-178, 176, 1.6), -26, FLOOR, { bev: 0.4 })
  g.sides((s) => { for (let x = -158; x < 114; x += 34) hue(g, O.slab).box(x + 17, -13, s * (WIDE - 1.4), 32.6, 9.5, 3.4, { bev: 0.7 }) })
  // the gun deck, where the bays are cut out of it: the middle, the stern, and between two bays a block with two trenches for guns
  hue(g, O.deck).prism(rect(-140, 110, -BACK, BACK), FLOOR, DECK, { bev: 0 })
  const block = (x0, x1, trenches, whole) => {
    const at = (a, b) => (whole ? [part(a, b)] : [rect(a, b, BACK - 1, WIDE), rect(a, b, -WIDE, 1 - BACK)]), low = GUN.y - GUN.r - 0.6
    for (const o of at(x0, x1)) hue(g, O.slab).prism(o, FLOOR, low, { bev: 0 })
    let from = x0; for (const [a, b] of [...trenches, [x1, x1]]) { if (a > from) for (const o of at(from, a)) hue(g, O.deck).prism(o, low, DECK, { bev: 0.8 }); if (b > a) g.sides((s) => hue(g, O.dark, KIND.hollow).prism(rect(a, b, s * (BACK - 1), s * (Math.min(side(a), side(b)) - 0.5)), low, low + 0.15, { bev: 0 })); from = b }
  }
  const pairs = (x) => [[x - 43.6, x - 26], [x + 26, x + 43.6]], [bow, mid, stern] = [84, -14, -112].map(pairs)
  block(-178, -134, [stern[0]], true); block(-90, -36, [stern[1], mid[0]]); block(8, 62, [mid[1], bow[0]]); block(106, 141, [bow[1]], true)
  // the jambs of the bays: a post on each side of the mouth, higher than the deck, and a sill
  for (const { x, s } of BAYS) {
    for (const e of [-1, 1]) hue(g, O.slab).prism([[x + e * MOUTH, s * 45], [x + e * (MOUTH + 3.4), s * 45], [x + e * (MOUTH + 3.4), s * (side(x + e * 25) + 1.8)], [x + e * MOUTH, s * (side(x + e * 22) + 1.8)]], -16, DECK + 4.4, { bev: 0.8 })
    hue(g, O.slab).box(x, -9, s * (WIDE - 0.6), 2 * MOUTH, 6, 3.6, { bev: 0.6 })
    // what one sees in an empty one: a bare floor, a slip down the middle of it, and work lamps along the foot of its walls
    hue(g, '#66727d', KIND.floor).box(x, FLOOR, s * 41, 2 * MOUTH, 0.12, 34, { bev: 0 })
    for (const e of [-1, 1]) { hue(g, '#ffffff', KIND.lamp).box(x + e * (MOUTH - 1.1), FLOOR + 0.1, s * 41, 1.1, 0.7, 31, { bev: 0 }); hue(g, O.slab).box(x + e * 6, FLOOR + 0.1, s * 41, 0.9, 0.5, 33, { bev: 0 }) }
    hue(g, '#ffffff', KIND.lamp).box(x, FLOOR + 0.1, s * (BACK + 1.1), 40, 0.7, 1.1, { bev: 0 })
  }
  // the steps above: slabs laid on slabs, each a little further in, none as long as she is
  for (const [a, b, w, y] of [[-160, -118, 22, 24], [-115, -62, 22, 25.5], [-59, 6, 22, 24.5], [9, 66, 22, 25.5], [69, 138, 21, 24]]) steps(g, (d) => cut(a + d, b - d, w - d, 5), DECK - 0.5, y, O.slab, 3, 1.7)
  for (const [a, b, w, y] of [[-150, -122, 13, 29], [-112, -40, 14, 32], [-37, 2, 12.5, 30], [13, 60, 13, 30.5], [74, 122, 11, 28]]) steps(g, (d) => cut(a + d, b - d, w - d, 4), 23, y, O.deck, 3, 1.5)
  // where she is steered from: a low block, thicker than it is high, and one slit across the front of it
  steps(g, (d) => cut(-94 + d, -58 - d, 8.5 - d * 0.6, 3), 31, 38, O.slab, 3, 1.4); hue(g, O.dark, KIND.hollow).prism(cut(-88, -63.2, 5.4, 2), 37.5, 39.2, { bev: 0 }); steps(g, (d) => cut(-90 + d, -62 - d, 6.4 - d * 0.6, 2.4), 39, 43, O.deck, 2, 1.4)
  // at her stern what drives her: four dark mouths, and nothing burns in them
  for (const z of [-27, -9.5, 9.5, 27]) { hue(g, O.slab).prism(rect(-181, -160, z - 7.4, z + 7.4), -12, 9, { bev: 1 }); hue(g, O.dark, KIND.hollow).box(-181.2, -9, z, 0.6, 14.5, 11.6, { bev: 0 }) }
  bow_(g); small(g)
}
/** The bow: thick plates one over the other, each with its edge forward, from a ridge down to both sides. It hangs over the ice, so that she comes down on it and breaks it with her weight */
function bow_(g) {
  const plate = [[142, 26], [151, 24.4], [159, 22.4], [166, 20], [173, 17], [179.5, 13.4]], low = (x) => 17 - 11 * Math.max(0, (x - 120) / 56) ** 1.3, back = (r, w) => r - 15 * Math.min(1, w / 50)
  for (let i = 0; i + 1 < plate.length; i++) {
    const [a, ha] = plate[i], [b, hb] = plate[i + 1], lift = 1.7, c = i % 2 ? O.slab : O.side
    g.sides((s) => {
      const edge = (r) => { let x = r; for (let n = 0; n < 9; n++) x = back(r, side(Math.min(175.9, x))); return Math.min(175.9, x) }, xa = edge(a), xb = edge(b), wa = side(xa) + 1, wb = Math.max(2, side(xb) + 1), A = [a, ha + lift, 0], B = [b, hb + lift, 0], C = [xb, low(xb) + lift, s * wb], D = [xa, low(xa) + lift, s * wa], down = (p, y) => [p[0], y, p[2]]
      hue(g, c, KIND.bare, 0.4 + 0.12 * i).face([A, B, C, D], [0.2, 1, s * 0.6]); hue(g, O.deck, KIND.bare, 1).face([B, C, down(C, C[1] - lift - 2.4), down(B, B[1] - lift - 2.4)], [1, 0.1, s * 0.4])
      hue(g, c, KIND.bare, 0.8).face([D, C, down(C, -4), down(D, -4)], [0.5, 0, s]); hue(g, O.side, KIND.bare, 0.6).face([down(D, -4), down(C, -4), [xb - 10, -26, s * Math.max(0.6, wb - 9)], [xa - 10, -26, s * (wa - 6)]], [0.5, -0.4, s])
    })
  }
  hue(g, O.deck, KIND.bare, 1).prism([[120, 2.2], [172, 1.4], [181, 0.6], [181, -0.6], [172, -1.4], [120, -2.2]], 6, 13, { bev: 0.5 }) // and the edge it all ends in
  for (let i = 0; i + 1 < plate.length; i++) { const [a, ha] = plate[i], [b, hb] = plate[i + 1]; g.sides((s) => hue(g, O.deck, KIND.bare, 1).face([[a, ha + 2.8, 0], [b, hb + 2.6, 0], [b, hb + 1.3, s * 1.9], [a, ha + 1.5, s * 1.9]], [0, 1, s * 0.5])) }
}
/** What is no larger than a street of houses: hatches, lockers, the ends of beams. Nobody looks at them, and by them one sees how large the rest is */
function small(g) {
  let n = 7; const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647 }, put = (x, y, z, k = 1) => hue(g, r() < 0.5 ? O.side : O.slab).box(x, y - 0.1, z, k * (0.7 + 1.8 * r()), 0.4 + 0.9 * r(), k * (0.7 + 1.1 * r()), { bev: 0 })
  g.sides((s) => {
    for (const [a, b, z, y] of [[-174, -158, 26, DECK], [-174, -158, 48, DECK], [-67, -59, 26, DECK], [-67, -59, 54.5, DECK], [31, 39, 26, DECK], [31, 39, 54.5, DECK], [-174, -168, 38, DECK]]) for (let x = a; x < b; x += 2.6) if (r() < 0.8) put(x, y, s * (z + 2.4 * (r() - 0.5)))
    for (const [a, b, z, y] of [[-146, -126, 8.4, 29], [-108, -96, 9.6, 32], [-56, -44, 9.6, 32], [-33, -2, 8, 30], [17, 56, 8.6, 30.5], [78, 118, 6.4, 28]]) for (let x = a; x < b; x += 1.9) if (r() < 0.72) put(x, y, s * (z - 6 * r() * r()), 0.8)
    for (let x = -156; x < 136; x += 3.1) if (r() < 0.6) put(x, DECK, s * (23.2 + 0.6 * r()), 0.7)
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
  engines: [-27, -9.5, 9.5, 27].map((z) => [-181, -2, z, 7]), jets: [[136, 6, 47], [-168, 6, 53]], lamp: '#dbf2ff', frost: 0.24, burns: ['#9fd0ff', '#f2faff']
}
