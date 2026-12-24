// slabs.js: what she is built of. Sixteen kilometres of steel in a few great planes: from the ridge along her middle they slope down to the rail on both sides, one pale and warm, the next blue and gray, with a dark seam between them; at the bow all of them run to a point.
// Three bays a side, each a square cut out of her that is open to the sky and to one side; and between two bays two turrets with long barrels.
// One unit is twenty metres, bow to +x, starboard +z. Everything that moves is a shape of its own: the lid and the gate of a bay, the two guns that are rolled into one, the barrels beside it.
import { INK } from '../pieces/palette.js'
import { barrel, bake, bell, hue, KIND, mirror, plate, rail as bars, rect } from './build.js'
import { plated } from './bow.js'
import { BAYS, HERS, MOUTH } from './line.js'

/** how high she is where a mark lies on her; the floor of a bay; how far in it goes; how wide she is, half */
const DECK = 18, FLOOR = 1, BACK = 24, WIDE = 58
const { LINE, side } = HERS, TIP = LINE.at(-1)[0], NECK = LINE.at(-2)[0]
/** the turrets beside a bay, from its middle: where each barrel lies, how long it is, where its muzzle stands and how far it is run out; and the two great ones that are rolled into the bay; tail: how far behind its muzzle one ends */
const GUN = { at: [-38.6, -31.6, 31.6, 38.6], long: 39, in: 65, out: 21, y: 20.5, r: 2.2 }, GREAT = { tail: 57, long: 84, at: [-9, 9], y: 12, r: 3.9, in: 40, out: 50 }
/** her paint: warm and pale, blue and gray, the walls under them, and what lies in the seams */
const O = { pale: INK.her, blue: INK.herToo, wall: INK.herSide, dark: INK.herDark }
/** a number that goes along a line of [x, value] */
const along = (l) => (x) => { const i = Math.max(1, l.findIndex(([a]) => a >= x)); const [a, b] = l.at(-1)[0] < x ? l.slice(-2) : [l[i - 1], l[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) }
/** THE SLOPE: the ridge, how wide it is, and the rail */
const ridge = along([[-160, 25], [-100, 30], [40, 30], [NECK, 25], [TIP, 2.5]]), flat = along([[-160, 9], [60, 9], [TIP, 0.2]]), rail = along([[-160, 13], [NECK, 12.5], [TIP, 1.5]])
const slope = (x, z) => { const a = flat(x), t = Math.max(0, (Math.abs(z) - a) / Math.max(1, side(Math.min(x, TIP)) - a)); return ridge(x) + (rail(x) - ridge(x)) * t }
/** its outline between two places along it, d further in */
const part = (a, b, d = 0) => mirror([[a, side(a) - d], ...LINE.filter(([x]) => x > a && x < b).map(([x, z]) => [x, z - d]), [b, Math.max(0.5, side(b) - d)]])

function hull(g) {
  // what lies under the planes: her walls, the middle of her, and a block between two bays
  hue(g, O.wall).prism(part(-158, TIP - 1, 1.2), -26, FLOOR, { bev: 0 }); hue(g, O.dark).prism(rect(-158, 112, -BACK, BACK), FLOOR, 18, { bev: 0 })
  for (const [a, b] of [[-158, -137], [-87, -39], [11, 59]]) for (const s of [-1, 1]) hue(g, O.wall).prism(rect(a, b, s * (BACK - 1), s * (WIDE - 1.2)), FLOOR, 9.5, { bev: 0 })
  hue(g, O.wall).prism(part(109, TIP - 3, 1.2), FLOOR, 1.5, { bev: 0 }); for (const [a, b, y] of [[109, 130, 9], [128, 150, 6], [148, 168, 3]]) hue(g, O.wall).prism(part(a, b, 1.4), 1, y, { bev: 0 })
  // the planes: to each side four of them, from the ridge down to the rail between two bays
  const lay = (o, c, q = {}) => g.sides((s) => plate(g, o.map(([x, z]) => [x, z * s]), slope, c, { thick: 5, ...q })), B = BACK + 0.4, E = WIDE + 0.4
  lay([[-158, 9], [-118, 9], [-106, B], [-137, B], [-137, E], [-158, E]], O.blue)
  lay([[-118, 9], [-6, 9], [-18, B], [-39, B], [-39, E], [-87, E], [-87, B], [-106, B]], O.pale)
  lay([[-6, 9], [66, 9], [78, B], [59, B], [59, E], [11, E], [11, B], [-18, B]], O.blue)
  const on = (x, d = 0.4) => [x, side(x) + d], in1 = (x, z) => [x, Math.max(z, flat(x))]
  lay([[66, 8.8], in1(118, 0), [140, 14], on(145, -2.2), on(NECK, -1.4), [109, E], [109, B], [78, B]], O.pale)
  // the bow: thicker than anything behind it, and along its edge she is bright
  lay([in1(114, 0), in1(TIP - 8, 0), on(TIP - 8, -3.2), on(141, -3.2), [136, 14]], O.blue, { up: 3.2, thick: 9 })
  lay([on(NECK - 1, 0.8), on(TIP - 0.6, 0.6), [TIP - 7, 0.4], on(NECK + 1, -2.2), [NECK - 1, WIDE - 2]], INK.herEdge, { up: 0.6, thick: 4, seam: 0, edge: 0.3, kind: KIND.rim })
  // along the ridge three long plates, and where she is steered from: the one thing that stands on her
  for (const [a, b, c] of [[-158, -70, O.pale], [-70, 28, O.blue], [28, 112, O.pale]]) plate(g, mirror([[a, 9.4], [b, flat(b) + 0.4]]), (x) => ridge(x), c, { up: 1.6, thick: 4 })
  const tower = (a, b, w, y0, y1, c, in1) => { hue(g, c).prism(mirror([[a, w], [b - w * 0.5, w], [b, w * 0.45]]), y0, y1, { bev: 0.9, taper: in1 }) }
  tower(-146, -84, 13, 27, 37, O.blue, 3); tower(-138, -98, 7.5, 36, 43, O.pale, 2.4); hue(g, INK.lamp, KIND.lamp).box(-101.4, 39.4, 0, 1.2, 1.3, 6, { bev: 0 })
  // the turrets
  for (const { x, s } of BAYS) for (const e of [-1, 1]) { const m = x + e * 35.1; const c = Math.abs(m - 35) < 30 || m < -140 ? O.pale : O.blue; hue(g, c).prism(rect(m - 8.6, m + 8.6, s * 25.5, s * 47.6), 12, 25.6, { bev: 0.9, taper: 1.6 }) }
  for (const { x, s } of BAYS) {
    // what one sees in an empty bay: a bare floor and work lamps along the foot of its walls; and a frame round its mouth
    hue(g, O.wall).box(x, -9, s * (WIDE - 0.6), 2 * MOUTH + 6, 6, 3.6, { bev: 0.6 }); for (const e of [-1, 1]) hue(g, O.wall).prism(rect(x + e * MOUTH, x + e * (MOUTH + 3), s * (BACK - 1), s * WIDE), FLOOR, 12, { bev: 0 })
    hue(g, INK.bay, KIND.floor).box(x, FLOOR, s * 41, 2 * MOUTH, 0.12, 34, { bev: 0 })
    hue(g, INK.bay, KIND.floor).box(x, FLOOR, s * (BACK + 0.3), 2 * MOUTH, 17, 0.6, { bev: 0 }) // its back wall is lit from below
    for (const e of [-1, 1]) hue(g, INK.lamp, KIND.lamp).box(x + e * (MOUTH - 1.3), FLOOR + 0.1, s * 41, 2.6, 0.7, 34, { bev: 0 })
    hue(g, INK.lamp, KIND.lamp).box(x, FLOOR + 0.1, s * (BACK + 1.6), 2 * MOUTH, 0.7, 2.6, { bev: 0 })
  }
  stern(g);
}
/** Behind there is no armour at all: her hull stops like a wall, and there hang four engines on a bare frame, as wide as a bay each, and what feeds them */
function stern(g) {
  hue(g, O.dark, KIND.hollow).prism(rect(-159, -157.5, -52, 52), -22, 12, { bev: 0 }); for (const y of [-14, 6]) hue(g, O.wall).box(-166, y, 0, 3, 3, 98, { bev: 0.4 })
  g.sides((s) => {
    for (const z of [13, 38]) bell(g, -186, -3, s * z, 10.8, { long: 21, skin: O.blue, inner: O.dark }); for (const z of [1.2, 25.6, 50]) hue(g, O.wall).prism(rect(-172, -156, s * z - 1.2, s * z + 1.2), -16, 8, { bev: 0.4 })
    for (const [z, r] of [[7, 3], [19, 3], [32, 3], [44, 3]]) hue(g, O.blue, KIND.bare, 0.3).pipe([[-157, 9, s * z], [-164, 10, s * z], [-170, 5, s * z]], r * 0.5)
  })
}
/** Her underside, built with its face up: ship.js turns it over and shows it only while she rolls. Under armor, for nobody looks there: broad dark plates from a spine down to her walls, no bay and no window, and four pods that hold her where she is */
const deep = along([[-160, 6], [-120, 13], [60, 13], [NECK, 9], [TIP, 1]]), fall = (x, z) => deep(x) * (1 - Math.max(0, Math.abs(z) - 8) / Math.max(1, side(Math.min(x, TIP)) - 8))
function under(g) {
  hue(g, O.dark).prism(part(-158, TIP - 1, 1.2), -2, 0, { bev: 0 }); const on = (x) => [x, Math.max(8.4, side(x) - 0.8)]
  for (const [i, [a, b]] of [[-158, -112], [-112, -52], [-52, 0], [0, 62], [62, NECK]].entries()) g.sides((s) => { const c = i % 2 ? O.blue : O.wall, d = i % 2 ? O.wall : O.blue; for (const [z0, z1, k] of [[8, 33, c], [33, 60, d]]) plate(g, [[a, z0], [b, z0], [b, Math.min(z1, on(b)[1])], [a, Math.min(z1, on(a)[1])]].map(([x, z]) => [x, z * s]), fall, k, { thick: 4 }) })
  g.sides((s) => plate(g, [[NECK, 8], [TIP - 12, 2], [TIP - 12, on(TIP - 12)[1]], on(NECK)].map(([x, z]) => [x, z * s]), fall, O.wall, { thick: 4 }))
  for (const [a, b, c] of [[-158, -74, O.blue], [-74, 30, O.pale], [30, NECK, O.blue]]) plate(g, mirror([[a, 6.6], [b, 6.6]]), deep, c, { up: 2.4, thick: 5 })
  for (const x of [-104, 88]) g.sides((s) => { hue(g, O.pale).prism(rect(x - 11, x + 11, s * 26, s * 42), 3, 11, { bev: 0.8, taper: 2.4 }); hue(g, INK.lamp, KIND.lamp).box(x, 11.2, s * 34, 9, 0.7, 2, { bev: 0 }) })
}
const besides = (g) => { for (const x of GUN.at) barrel(g, x, 0, GUN.r, GUN.long, { gun: O.blue, plain: true }) }
const great = (g) => { hue(g, O.wall).box(0, -9.5, -46, 34, 5.5, 22, { bev: 0.7 }); for (const x of GREAT.at) { hue(g, O.blue).box(x, -5, -50, 9, 6, 12, { bev: 0.6 }); barrel(g, x, 0, GREAT.r, GREAT.long, { gun: O.blue, plain: true }) } }
/** the lid of a bay, middle at 0, from its back to its mouth along +z; and the gate that stands in the mouth */
const lid = (g) => { for (let i = 0; i < 3; i++) hue(g, i === 1 ? O.wall : O.blue).box(0, -3, 6 + i * 11.6, 2 * MOUTH + 0.4, 3.2 + 0.5 * i, 11.3, { bev: 0.6 }) }
const gate = (g) => { for (let i = 0; i < 4; i++) hue(g, i % 2 ? O.blue : O.wall).box((i - 1.5) * 11, -20, 0, 10.8, 20, 3.4, { bev: 0.6 }) }

/** what ship.js needs to know of a build: its shapes; how high its deck is, its floor, how far in a bay goes; where what moves stands: a lid from under the deck to over the bay, a gate from below up into the mouth, guns drawn in and run out; its muzzles from the middle of a bay [x, out, up, how big]; its engines [x, y, z, r], and where on its sides it is pushed round [x, y, z] */
const built = (paint, more = () => {}, bow = { line: [[TIP - 0.5, 0], [NECK - 3, WIDE]] }, inks = {}) => { let made = null, below = null; const f = (what) => (g) => { g.paint = paint; what(g) }; return {
  side, under: () => (below ??= bake(f(under), 13, 1)), shapes: () => { if (made) return made; const all = bake(f((g) => { hull(g); more(g) }), 13, 1); return made = { hull: all, ...plated(all, bow, { slab: O.pale, edge: INK.herEdge, wall: O.wall, dark: O.dark, rib: O.wall, tube: { wide: 13.5, cheek: O.blue, ring: O.pale, leaf: O.wall, edge: INK.herEdge, dark: O.dark }, ...inks }), lid: bake(f(lid), 8), gate: bake(f(gate), 8), besides: bake(f(besides), 5, 0), great: bake(f(great), 6, 0), rail: bake(f((g) => bars(g, O.pale, O.wall)), 5, 1) } },
  deck: DECK, floor: FLOOR, back: BACK, lid: { y: DECK - 0.7, in: -14, shut: BACK - 0.5 }, gate: { z: WIDE - 2.4, down: -4, up: DECK - 1.2 }, besides: GUN, great: GREAT,
  muzzles: [...GREAT.at.map((x) => [x, GREAT.in + GREAT.out, GREAT.y, 1]), ...GUN.at.map((x) => [x, GUN.in + GUN.out, GUN.y, 0.7])],
  engines: [-38, -13, 13, 38].map((z) => [-186, -3, z, 10.8]), jets: [[124, -10, 48], [-150, -14, 59]], edge: INK.herEdge, burns: [INK.hersShot, INK.fire]
} }
export const slabs = built(null)
/** her own hull in his colors, with more on it: act3.js. paint: { color of hers: color of his } */
export const hersIn = (paint, more, { bow, inks, ...o }) => ({ ...built(paint, more, bow, inks), ...o })
