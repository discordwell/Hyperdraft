// his.js: what he is built of. As long and as wide as she is, with his bays at the same places, and by other hands: long low narrow slabs laid beside each other with nothing between them, six bays that hang on them like buckles, black, and red where he opens.
// From above one tells him from her by the holes in him: she is one mass, he is a frame. In front three thick plates to a side, one behind the other, swept back; behind them nothing is covered, and at his stern his engines hang in the open.
import { barrel, bake, bell, cut, hue, KIND, rect, steps } from './build.js'
import { BAYS, HIS, MOUTH } from './line.js'

const DECK = 12, FLOOR = 1, BACK = 22, WIDE = 58
const O = { side: '#25282d', deck: '#363a41', slab: '#2d3136', edge: '#5b626b', red: '#58302b', deep: '#3a2020', dark: '#101216', steel: '#474d55' }
const GREAT = { long: 96, at: [-13, 0, 13], y: 7.5, r: 2.1, in: 42, out: 62 }

function hull(g) {
  // the spine: one low beam from end to end, and two long slabs on it with a slit between them
  hue(g, O.side).prism(cut(-150, 150, 17, 6), -16, 8, { bev: 0.6 })
  g.sides((s) => {
    for (const [a, b, y] of [[-146, -72, 12], [-70, 28, 13], [30, 146, 12]]) { hue(g, O.deck).prism(rect(a, b, s * 1.6, s * 15.5), 7.5, y, { bev: 0.6 }); hue(g, O.slab).prism(rect(a + 5, b - 5, s * 3.2, s * 11), y - 0.2, y + 2.4, { bev: 0.5 }) }
    hue(g, O.red).prism(rect(-138, 104, s * 12.2, s * 14.6), 11.5, 13.6, { bev: 0.4 }) // one long line of red down each side of it
    // and to each side of the spine a rail as long as he is, on which the bays hang
    hue(g, O.slab).prism(rect(-146, 118, s * 47, s * 54), -13, -5, { bev: 0.7 }); hue(g, O.edge).prism(rect(-146, 118, s * 53, s * 54.2), -5.2, -4.2, { bev: 0.2 })
    for (const x of [-63, 35]) { hue(g, O.side).prism(rect(x - 3.4, x + 3.4, s * 15, s * 48), -12, -6, { bev: 0.5 }); hue(g, O.slab).prism(rect(x - 14, x + 14, s * 16, s * 21), -8, 5, { bev: 0.6 }) }
  })
  hue(g, O.dark, KIND.hollow).prism(rect(-140, 140, -1.6, 1.6), 7, 8.3, { bev: 0 })
  for (const { x, s } of BAYS) {
    hue(g, O.side).prism(rect(x - MOUTH - 5, x + MOUTH + 5, s * 16, s * WIDE), -15, FLOOR, { bev: 0.8 }); hue(g, O.slab).prism(rect(x - MOUTH - 5, x + MOUTH + 5, s * 16, s * BACK), FLOOR, DECK, { bev: 0.6 })
    for (const e of [-1, 1]) {
      hue(g, O.slab).prism(rect(x + e * MOUTH, x + e * (MOUTH + 5.4), s * BACK, s * WIDE), -10, DECK - 1, { bev: 0.7 }); hue(g, O.red).prism(rect(x + e * (MOUTH + 0.6), x + e * (MOUTH + 4.6), s * (BACK + 2), s * (WIDE + 1.4)), DECK - 1.2, DECK + 1.2, { bev: 0.5 }) // the cheeks of a bay are red, so that one can count them
      hue(g, '#ffffff', KIND.lamp).box(x + e * (MOUTH - 0.9), FLOOR + 0.1, s * 40, 0.9, 0.7, 30, { bev: 0 })
    }
    hue(g, O.deep, KIND.floor).box(x, FLOOR, s * 40, 2 * MOUTH, 0.12, 35, { bev: 0 }); hue(g, O.red).prism(rect(x - MOUTH, x + MOUTH, s * (WIDE - 1), s * (WIDE + 1)), -9, -1, { bev: 0.5 })
  }
  // where he is steered from: long and flat, at the end of his spine and not in the middle
  steps(g, (d) => cut(-128 + d, -76 - d, 8 - d * 0.6, 3), 13.5, 19, O.deck, 2, 1.4); steps(g, (d) => cut(-122 + d, -92 - d, 5 - d * 0.5, 2), 19, 22.5, O.slab, 2, 1); hue(g, O.dark, KIND.hollow).box(-91.4, 19.6, 0, 1.2, 1.4, 7, { bev: 0 })
  bow(g); stern(g); small(g)
}
/** Three plates to a side, one behind the other, each as thick as a bay is wide and swept back from the slit between the two halves of his bow */
function bow(g) {
  for (const [i, [tip, end, z, t, y]] of [[180, 121, 55, 13, 9], [161, 117, 44, 11, 14], [143, 114, 33, 10, 18]].entries()) g.sides((s) => {
    const o = (d) => [[tip - 2 - d, s * (6 + d)], [tip - d, s * (11 + d)], [end + 3 - d, s * (z - d * 0.3)], [end - t + 6 + d, s * (z - d)], [end - t + 6 + d, s * (z - 9 + d)], [tip - t - 4 + d, s * (6 + d)]], p = s > 0 ? o : (d) => o(d).reverse()
    hue(g, O.side).prism(p(0), -18 + 3 * i, y - 4, { bev: 0.9 }); hue(g, i === 1 ? O.slab : O.deck, KIND.bare, 0.25).prism(p(1.6), y - 4.2, y, { bev: 0.9 })
  })
  hue(g, O.red).prism(cut(112, 158, 3.2, 2), 6, 15, { bev: 0.6 })
}
/** Nothing over it and nothing beside it: a thin frame, four engines, and what feeds them */
function stern(g) {
  hue(g, O.side).prism(rect(-172, -146, -4.4, 4.4), -9, 3, { bev: 0.6 }); for (const x of [-150, -164]) hue(g, O.slab).prism(rect(x - 1.8, x + 1.8, -44, 44), -7, -3, { bev: 0.4 })
  g.sides((s) => {
    bell(g, -181, -2, s * 15.5, 9.6, { long: 21, skin: O.steel }); bell(g, -174, -4, s * 38, 6.6, { long: 15, skin: O.steel })
    for (const [x, z, r, l] of [[-143, 15.5, 5.2, 15], [-147, 27, 3.8, 16], [-146, 38, 4.4, 14]]) hue(g, O.edge, KIND.bare, 0.4).spun(x - l / 2, -1, s * z, [[0, -r * 0.6], [r * 0.7, -r * 0.4], [r, 0], [r, l], [r * 0.7, l + r * 0.4], [0, l + r * 0.6]], 14)
    for (const z of [9, 22, 32]) hue(g, O.edge, KIND.bare, 0.2).pipe([[-140, 2, s * z], [-156, 3.5, s * z], [-164, 0, s * (z + 2)]], 0.9)
  })
}
/** what is no larger than a street of houses */
function small(g) {
  let n = 11; const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647 }, put = (x, y, z, k = 1) => hue(g, r() < 0.5 ? O.edge : O.slab).box(x, y - 0.1, z, k * (0.8 + 2.4 * r()), 0.4 + 0.8 * r(), k * (0.6 + 0.8 * r()), { bev: 0 })
  g.sides((s) => { for (let x = -142; x < 140; x += 2.3) { if (r() < 0.6) put(x, 14.4, s * (4 + 6 * r()), 0.8); if (r() < 0.45) put(x, -5, s * (48.5 + 3 * r()), 0.7) } for (const { x } of BAYS.slice(0, 3)) for (let q = -24; q < 25; q += 2.4) if (r() < 0.7) put(x + q, DECK, s * (17.5 + 3 * r()), 0.8) })
}
const great = (g) => { hue(g, O.slab).box(0, -5.6, -58, 36, 4, 18, { bev: 0.6 }); for (const x of GREAT.at) { hue(g, O.steel).box(x, -3, -62, 6, 5, 14, { bev: 0.5 }); barrel(g, x, 0, GREAT.r, GREAT.long, { gun: '#30353b', hoop: '#6a727b' }) } }
const lid = (g) => { for (let i = 0; i < 4; i++) { hue(g, i % 2 ? O.slab : O.deck).box((i - 1.5) * 11.1, -2.4, 17, 10.8, 2.8, 35, { bev: 0.5 }) } hue(g, O.deep).box(0, 0.2, 17, 36, 0.7, 3, { bev: 0.2 }) }
const gate = (g) => { for (let i = 0; i < 2; i++) hue(g, i ? O.slab : O.side).box((i - 0.5) * 22, -14, 0, 21.6, 14, 2.8, { bev: 0.5 }) }

let made = null
export const his = {
  side: HIS.side, shapes: () => (made ??= { hull: bake(hull), lid: bake(lid, 8), gate: bake(gate, 8), great: bake(great, 6, 0) }),
  deck: DECK, floor: FLOOR, back: BACK, lid: { y: DECK - 0.7, in: -20, shut: BACK - 0.5 }, gate: { z: WIDE - 2.4, down: -3, up: DECK - 1.2 }, besides: null, great: GREAT,
  muzzles: GREAT.at.map((x) => [x, GREAT.in + GREAT.out, GREAT.y, 0.8]),
  engines: [[-181, -2, -15.5, 9.6], [-181, -2, 15.5, 9.6], [-174, -4, -38, 6.6], [-174, -4, 38, 6.6]], jets: [[126, 2, 50], [-140, -2, 55]], lamp: '#7a3a30', burns: ['#ff5a48', '#ffd8cc']
}
