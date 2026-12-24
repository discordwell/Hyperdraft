// act1.js: the ships of the nine captains of the first act. Each does one thing, and that is the largest thing on him.
import { bake, bell, hue, KIND, mirror, plate, rect } from './build.js'
import { INK } from '../pieces/palette.js'
import { bridge, built, frame, his, O, spine, stern } from './his.js'
import { BAYS } from './line.js'
import { cools, slides } from './last.js'
import { beak, both, dart, drum, GAPS, LIP, mine, nest, rim } from './parts.js'

/** ALL BOW: a wedge of three plates as high as a tower and as long as a third of him, and behind it hardly a ship */
function headlong(g) {
  spine(g, 60); frame(g)
  const down = (h, k, a) => (x, z) => h - k * Math.abs(z) - a * Math.max(0, x - 100)
  both(g, (o) => {
    hue(g, O.side).prism(o([[182, 0], [182, 32], [148, 71], [112, 71], [109, 58], [109, 0]]), -24, 4, { bev: 0.8 })
    plate(g, o([[183, 0.8], [183, 33], [148, 72.6], [111, 72.6], [111, 21], [26, 18], [18, 0.8]]), down(27, 0.20, 0.08), O.deck, { thick: 24, edge: 1.6 })
    plate(g, o([[170, 0.8], [170, 22], [142, 54], [118, 54], [106, 15], [70, 9], [64, 0.8]]), down(39, 0.24, 0.08), O.slab, { thick: 16, edge: 1.6 })
    plate(g, o([[156, 0.8], [156, 12], [138, 32], [126, 32], [116, 8], [112, 0.8]]), down(50, 0.26, 0.08), O.deck, { thick: 16, edge: 1.6 })
    rim(g, o([[186, 0], [186, 34.4], [149.4, 76], [109, 76], [109, 72], [147, 72], [182, 32], [182, 0]]), down(25, 0.20, 0.08))
  })
  hue(g, O.side).prism(rect(-176, -146, -24, 24), -9, 2, { bev: 0.8 }); g.sides((s) => bell(g, -186, -2, s * 20, 15, { long: 30, skin: O.steel, inner: INK.himDark }))
}
/** ALL GUNS: in every gap a magazine as wide as a bay, two long hatches on it, and over the walls between his bays two houses more. His barrels are where his guns are, in the bays */
function fullside(g) {
  spine(g, 118); frame(g)
  both(g, (o, s) => {
    for (const [a, b] of GAPS) { const m = (a + b) / 2; hue(g, O.deck).prism(o([[a, 23], [b, 23], [b, 46], [b - 6, 52], [a + 6, 52], [a, 46]]), -6, 19, { bev: 1.2, taper: 1.8 }); hue(g, O.slab).prism(o([[a + 7, 27], [b - 7, 27], [b - 7, 34], [a + 7, 34]]), 18, 24, { bev: 1, taper: 1 }); hue(g, O.slab).prism(o([[a + 7, 39], [b - 7, 39], [b - 7, 46], [a + 7, 46]]), 18, 24, { bev: 1, taper: 1 }) }
    hue(g, O.side).prism(o([[152, 0], [152, 34], [128, 57], [104, 57], [104, 0]]), -18, 4, { bev: 0.6 }); plate(g, o([[152.6, 0.8], [152.6, 35], [128, 58], [104, 58], [104, 0.8]]), (x, z) => 13 - 0.12 * Math.abs(z), O.slab, { thick: 9 }); rim(g, o([[154, 0], [154, 36], [128, 60], [126, 57], [151, 34], [151, 0]]), () => 9)
  })
  for (const x of [-63, 35]) hue(g, O.slab).prism([[x - 19, -11], [x - 13, -17], [x + 13, -17], [x + 19, -11], [x + 19, 11], [x + 13, 17], [x - 13, 17], [x - 19, 11]], 10, 32, { bev: 1.2, taper: 2.4 })
  bridge(g); stern(g)
}
/** A NEEDLE WITH A NEST: his bow is as thin as a blade, his stern swept back, and in the gaps between his bays stand the small ones, each in a lit hole of its own */
function interceptor(g) {
  spine(g, 126); frame(g)
  both(g, (o, s) => {
    for (const [a, b] of GAPS) { hue(g, O.slab).prism(o([[a, 22], [b, 22], [b, 57], [a, 57]]), -6, -1, { bev: 0.6 }); for (const [p, q] of [[a + 1, (a + b) / 2 - 1.4], [(a + b) / 2 + 1.4, b - 1]]) for (const [z0, z1] of [[23.5, 39], [41, 56]]) { nest(g, p, q, s * z0, s * z1, 0); dart(g, (p + q) / 2 - 1, 1, s * (z0 + z1) / 2, 1.15) } }
    hue(g, O.side).prism(o([[186, 0], [186, 1.6], [126, 17], [108, 40], [108, 0]]), -14, 2, { bev: 0.4 }); plate(g, o([[188, 0.6], [188, 1.8], [126, 18], [107, 42], [107, 0.6]]), (x, z) => 14 - 0.14 * Math.abs(z) - 0.10 * Math.max(0, x - 110), O.deck, { thick: 9 }); rim(g, o([[190, 0], [190, 2.6], [126.6, 20], [106, 46], [106, 41], [125, 16.6], [187, 1]]), (x, z) => 12 - 0.14 * Math.abs(z) - 0.10 * Math.max(0, x - 110))
    plate(g, o([[-136, 30], [-136, 57], [-190, 60], [-168, 30]]), (x, z) => 6 - 0.05 * Math.abs(z), O.slab, { thick: 7 }); rim(g, o([[-134, 56], [-134, 59.4], [-192, 62.4], [-188, 59]]), () => 3.6)
  })
  bridge(g); stern(g)
}
/** A BUNDLE OF TUBES: two that run from his stern to his bow, four more before his bays, and a torpedo looks out of every one of them */
function fuse(g) {
  hue(g, O.side).prism(rect(-150, 112, -21, 21), -16, 4, { bev: 0.6 }); frame(g); hue(g, O.side).prism(rect(106, 140, -56, 56), -17, -3, { bev: 0.8 })
  const tube = (z, from, to, y, r, c) => {
    hue(g, c).spun(0, y, z, [[0, from - 5], [r * 0.7, from - 3], [r, from + 3], [r, from + 3], [r, to], [r, to], [r * 0.80, to]], 16); hue(g, O.dark, KIND.hollow).spun(0, y, z, [[r * 0.80, to], [r * 0.80, to - 9], [0, to - 9]], 16); hue(g, LIP, KIND.rim).spun(0, y, z, [[r + 0.7, to - 3], [r + 0.7, to + 0.6], [r * 0.80, to + 0.6]], 16)
    hue(g, INK.foe).spun(0, y, z, [[r * 0.62, to - 9], [r * 0.62, to + 1], [r * 0.45, to + 5], [0, to + 7]], 12); for (let x = from + 26; x < to - 14; x += 44) hue(g, O.side).spun(x, y, z, [[r + 1.1, -2.4], [r + 1.1, 2.4]], 16)
  }
  g.sides((s) => { tube(s * 10.6, -146, 172, 9, 10, O.deck); tube(s * 32, 112, 164, 5, 10, O.slab); tube(s * 52, 112, 152, 2, 8.6, O.deck) })
  hue(g, O.slab).prism(mirror([[-130, 9], [-86, 9], [-76, 3.5]]), 16, 25, { bev: 0.8, taper: 2.4 }); stern(g)
}
/** A FLEET ON HIS BACK, and the end of the act: his bow is one broad lit deck with ten ships on it, a lit way runs from it down the middle of him, on every gap stands a bomber as large as a bay, and over his stern a tower. One has to get to him through all of that */
const EACH = [-1, 1], FLIGHTS = [...[0, 1, 2, 3, 4].map((i) => [-92 + i * 44, 16, 0, 2.2, 0]), ...[137, 157, 173].flatMap((x) => [-34, -12, 12, 34].filter((z) => x < 172 || Math.abs(z) < 20).map((z) => [x - 2, 16, z, 2.3, 0]))], BOMBERS = EACH.flatMap((s) => GAPS.map(([a, b]) => [(a + b) / 2 - 2, 13, s * 42, 3.7, s * Math.PI / 2]))
function carrier(g) {
  frame(g); hue(g, O.side).prism(rect(-150, 120, -21, 21), -16, 0, { bev: 0.5 }); nest(g, -116, 118, -14, 14, 15.5) // over the guns and the lids that lie drawn in under it
  hue(g, O.side).prism(mirror([[180, 48], [164, 66], [112, 66]]), -22, 8, { bev: 0.6 }); nest(g, 118, 181, -46, 46, 15.5)
  both(g, (o, s) => {
    for (const [a, b, c] of [[-148, -63, O.deck], [-63, 35, O.slab], [35, 112, O.deck]]) plate(g, o([[a, 14.6], [b, 14.6], [b, 22.6], [a, 22.6]]), () => 20, c, { thick: 14, seam: 0.6 })
    for (const [a, b] of GAPS) { plate(g, o([[a - 0.4, 22], [b + 0.4, 22], [b + 0.4, 62], [a - 0.4, 62]]), () => 12.6, O.slab, { thick: 18 }) }
    plate(g, o([[182, 46.6], [182, 52], [165, 68], [112, 68], [112, 46.6]]), () => 20, O.deck, { thick: 22 }); plate(g, o([[118.6, 14.6], [118.6, 46.6], [112, 46.6], [112, 14.6]]), () => 20, O.deck, { thick: 14, seam: 0 }); rim(g, o([[185, 46], [185, 53.4], [166.4, 71], [112, 71], [112, 67.6], [164.8, 67.6], [181.6, 51.6], [181.6, 46]]), () => 17)
  })
  plate(g, mirror([[-172, 22], [-117, 22]]), () => 20, O.slab, { thick: 18 }); hue(g, O.deck).prism(mirror([[-168, 16], [-128, 16], [-120, 9]]), 19, 36, { bev: 1, taper: 2 }); hue(g, O.slab).prism(mirror([[-160, 9], [-136, 9], [-130, 5]]), 35, 48, { bev: 1, taper: 1.6 }); hue(g, INK.lamp, KIND.lamp).box(-131.4, 40, 0, 1.4, 1.6, 9, { bev: 0 }); stern(g)
}
/** FOUR SHUT TOWERS: one to a gap, each as wide as a bay, with what he holds back in it. Before and behind he has nothing */
function heldfire(g) {
  spine(g, 118); frame(g); beak(g, [[162, 0], [162, 14], [144, 46], [128, 57], [112, 57]], { h: 12 })
  both(g, (o, s) => { for (const [a, b] of GAPS) { const m = (a + b) / 2; drum(g, m, -6, s * 37, 21.5, 27, O.deck); drum(g, m, 20, s * 37, 14, 7, O.slab); drum(g, m, 26, s * 37, 6, 3, O.side) } })
  bridge(g); stern(g)
}
/** SHUT: armor over all of him in thick steps, from the ridge to the rail, over his bow and over his engines, and nothing open but the six bays */
function sealed(g) {
  frame(g); const down = (h) => (x, z) => h - 0.16 * Math.abs(z)
  both(g, (o) => {
    for (const [a, b] of GAPS) { hue(g, O.side).prism(o([[a, 0], [b, 0], [b, 59], [a, 59]]), -16, 8, { bev: 0.5 }); plate(g, o([[a - 5, 0.8], [b + 5, 0.8], [b + 5, 15], [b - 1, 23], [b - 1, 60], [a + 1, 60], [a + 1, 23], [a - 5, 15]]), down(30), O.deck, { thick: 14, edge: 2 }); rim(g, o([[a + 1, 59.6], [b - 1, 59.6], [b - 1, 63], [a + 1, 63]]), down(29)) }
    for (const [a, b] of [[-146, -90], [-36, 8], [62, 112]]) { hue(g, O.side).prism(o([[a, 0], [b, 0], [b, 21], [a, 21]]), -16, 8, { bev: 0 }); plate(g, o([[a, 0.8], [b, 0.8], [b, 21], [a, 21]]), down(22), O.slab, { thick: 12, edge: 2 }) }
  })
  beak(g, [[172, 0], [172, 34], [154, 60], [109, 60]], { h: 24, thick: 22, low: -22 }); beak(g, [[158, 0], [158, 22], [146, 40], [109, 40]], { h: 35, thick: 14, low: 0, wall: 16, c: O.slab })
  g.at(0, 0, 0, Math.PI, () => beak(g, [[178, 0], [178, 30], [164, 60], [138, 60]], { h: 24, thick: 22, low: -10 })); g.sides((s) => { for (const z of [12, 34]) bell(g, -186, -4, s * z, 8, { long: 12, skin: O.steel, inner: INK.himDark }) })
}
/** DARK, AND A TRAP: he is painted black where the others are iron, his bow is two long jaws, and between them and in his gaps lie the mines */
function ambush(g) {
  g.paint = { [O.deck]: O.slab, [O.slab]: O.deep, [O.edge]: O.slab }; spine(g, 112); frame(g)
  both(g, (o, s) => {
    const l = [[112, 24], [132, 26], [156, 38], [190, 40], [188, 48], [154, 62], [112, 58]]; hue(g, O.slab).prism(o(l), -16, 0, { bev: 0.5 }); plate(g, o(l), (x, z) => 9 - 0.04 * Math.max(0, x - 120), O.deck, { thick: 8, edge: 1.6 })
    rim(g, o([[112, 20.6], [133, 22.6], [157, 34.6], [194, 37], [191, 50.4], [155, 65.4], [112, 61.4], [112, 58], [154, 62], [188, 48], [190, 40], [156, 38], [132, 26], [112, 24]]), (x) => 7 - 0.04 * Math.max(0, x - 120))
    for (const [a, b] of GAPS) { hue(g, O.slab).prism(o([[a, 22], [b, 22], [b, 57], [a, 57]]), -14, -6, { bev: 0.5 }); for (const [x, z] of [[a + 11, 32], [b - 11, 48]]) mine(g, x, 3, s * z, 8.4) }
  })
  for (const [x, z, r] of [[128, 0, 9.4], [154, -11, 9.4], [166, 12, 9.4]]) mine(g, x, -2, z, r); hue(g, O.edge).pipe([[110, -4, 0], [128, -2, 0], [154, -2, -11], [166, -2, 12]], 0.8)
  stern(g)
}

/** A full lid over one bay. Its travel leaves the bay clear when it wakes, while the closed position covers the floor from seam to seam. */
function coldLid(g) {
  // A lid is a single slab, with a raised transverse bar. The broad underside
  // keeps the bay dark while it is shut and moves clear of the floor as it wakes.
  g.paint = { [O.deck]: O.deep }
  hue(g, O.deep).prism(rect(-31, 31, -19, 40), -3.4, 4.8, { bev: 1.1 })
  plate(g, rect(-28.5, 28.5, -16.5, 37.5), () => 6.1, O.slab, { thick: 8, edge: 1.8, seam: 2.2 })
  hue(g, O.deep).box(0, 9.4, 11, 59, 7, 8, { bev: 1.1 })
  // A single hard bar and its seam are the only things that catch the light
  // while a lid is shut. The lid itself stays the same near-black as the hull.
  hue(g, INK.himEdge).box(0, 10.0, 11, 45, 1.1, 2.2, { bev: 0.2 })
}

/** The closed ship has floor wells under the lids, and solid strips between them.
 * There are no open frame rails for the asleep picture to look through. */
function coldFrame(g) {
  // A broad, quiet keel closes the view between port and starboard bays.
  hue(g, O.side).prism(rect(-194, 190, -20, 20), 7, 15, { bev: 0.8 })
  plate(g, rect(-190, 186, -17, 17), () => 14.6, O.slab, { thick: 9, edge: 1.4, seam: 2 })
  for (const { x, s } of BAYS) {
    hue(g, INK.himBay, KIND.floor).box(x, 0.9, s * 47, 43, 0.22, 58, { bev: 0 })
    hue(g, O.deep).prism(rect(x - 27, x + 27, s * 19, s * 77), -12, 5, { bev: 0.7 })
  }
  for (const s of [-1, 1]) {
    for (const [a, b] of [[-194, -140], [-84, -42], [12, 62], [106, 190]]) {
      hue(g, O.side).prism(rect(a, b, s * 20, s * 78), -13, 9, { bev: 0.8 })
      plate(g, rect(a + 2, b - 2, s * 22, s * 76), () => 11.5, O.slab, { thick: 10, edge: 1.5, seam: 2 })
    }
    for (const x of [-63, 35]) hue(g, O.side).prism(rect(x - 7, x + 7, s * 19, s * 78), -13, 9, { bev: 0.6 })
  }
}

/** ARMOR ALL AROUND, who holds the end of the act as well: a belt of it closes round all of him, over his bow and over his engines, as thick behind as before, and nothing stands on it. Asleep, with his six lids shut, he is one dark block */
function coldstart(g) {
  // The shell is the darkest iron there is, and still lighter than space: he was black on black, and nobody saw where he ends (24 December 2026).
  // The bay floors keep their own color so the shader can lift them toward the lamp as a lid clears.
  g.paint = { [O.deck]: '#4c3f4a', [O.side]: '#382d37', [O.pale]: '#382d37', [INK.lamp]: O.deep }; coldFrame(g)
  const belt = [[190, 0], [184, 30], [160, 60], [118, 77], [-142, 77], [-178, 58], [-194, 28], [-194, 0]], down = (x, z) => 11 - 0.05 * Math.abs(z)
  both(g, (o) => {
    hue(g, O.side).prism(o(belt), -21, -11, { bev: 1 })
    for (const [a, b] of GAPS) { hue(g, O.side).prism(o([[a, 22], [b, 22], [b, 76], [a, 76]]), -12, 7, { bev: 0.6 }); plate(g, o([[a - 1, 21], [b + 1, 21], [b + 1, 77], [a - 1, 77]]), down, O.deck, { thick: 12, edge: 2 }) }
    plate(g, o([[190, 0.8], [184, 30], [160, 60], [118, 77], [110, 77], [110, 0.8]]), (x, z) => 17 - 0.08 * Math.abs(z), O.deck, { thick: 26, edge: 2 }); plate(g, o([[176, 0.8], [171, 25], [150, 50], [114, 62], [110, 62], [110, 0.8]]), (x, z) => 25 - 0.10 * Math.abs(z), O.slab, { thick: 14, edge: 2 })
    plate(g, o([[-139, 0.8], [-139, 77], [-142, 77], [-178, 58], [-194, 28], [-194, 0.8]]), (x, z) => 17 - 0.08 * Math.abs(z), O.deck, { thick: 26, edge: 2 }); plate(g, o([[-139, 0.8], [-139, 62], [-168, 48], [-181, 23], [-181, 0.8]]), (x, z) => 25 - 0.10 * Math.abs(z), O.slab, { thick: 14, edge: 2 })
  })
}

/** THE RAKE, who holds the end of the act as well: a harvester. His hull is a plain long block with a hopper on it and a blunt mouth; what he is are his two arms (`arm`), each longer than he is wide */
function rake(g) {
  g.paint = { [O.deck]: O.slab, [O.slab]: O.deep, [O.side]: O.slab, [O.pale]: O.deep, [INK.lamp]: O.deep, [INK.himBay]: O.deep, [INK.himWay]: O.deep }; spine(g, 112); frame(g)
  hue(g, O.side).prism(rect(-145, 112, -25, 25), -13, 8, { bev: 1.2 })
  plate(g, rect(-139, 108, -21, 21), () => 13, O.slab, { thick: 13, edge: 1.8 })
  beak(g, [[170, 0], [170, 44], [150, 60], [109, 60]], { h: 18, thick: 20, low: -20 })
  for (const [a, b] of GAPS) { hue(g, O.side).prism(rect(a - 3, b + 3, -58, 58), -14, 14, { bev: 0.8 }); hue(g, O.slab).prism(rect(a, b, -52, 52), 14, 34, { bev: 1.2, taper: 6 }); hue(g, O.deep).prism(rect(a + 9, b - 9, -40, 40), 33, 35, { bev: 0.4 }) } // the hoppers, full of ice once
  both(g, (o) => { for (const z of [10, 26, 42]) { hue(g, O.pale).prism(o([[166, z - 5], [186, z - 3], [186, z + 3], [166, z + 5]]), -14, 4, { bev: 0.8 }) } })
  g.sides((s) => { hue(g, O.side).box(112, 8, s * 45, 28, 18, 30, { bev: 2 }); hue(g, O.deep).box(118, 18, s * 47, 18, 4, 22, { bev: 1 }) })
  bridge(g); stern(g)
}
/** One arm, s to its side: a boom out of his middle, and on it a frame as long as two bays with a toothed drum before it. It lies over all that is told as under it (../shadow/ends/rake.mjs): two bays from his bow on and three spaces out */
const arm = (s) => (g) => {
  const o = (l) => l.map(([x, z]) => [x, z * s]), bar = (a, b, z0, z1, y0, y1, c, q = { bev: 0.8 }) => hue(g, c).prism(o(rect(a, b, z0, z1)), y0, y1, q)
  bar(11, 36, 38, 200, 34, 56, O.slab, { bev: 2.2 }); bar(15, 31, 44, 196, 56, 65, O.deck, { bev: 1.2 }); bar(2, 44, 30, 66, 24, 52, O.side, { bev: 2.4 }) // the heavy boom and its shoulder. Every bar lies between two rows of spaces, so that one sees who is under it
  for (const z of [66, 198]) bar(-70, 152, z - 6, z + 6, 34, 50, O.deck, { bev: 1.4 }); bar(-73, -61, 58, 202, 34, 50, O.deck, { bev: 1.4 }); for (const z of [108, 152]) bar(-67, 148, z - 3, z + 3, 32, 43, O.slab, { bev: 1 })
  g.at(153, 30, s * 176, [0, 0, s * Math.PI / 2], () => {
    hue(g, O.side).lathe([[0, 0], [27, 0], [30, 5], [30, 38], [27, 44], [0, 44]], 16)
    hue(g, O.deep).lathe([[0, 4], [25, 4], [25, 40], [0, 40]], 16)
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, x = Math.cos(a) * 30, z = Math.sin(a) * 30
      g.at(x, 22, z, [0, -a, 0], () => hue(g, O.pale).box(0, 0, 0, 8, 48, 5, { bev: 0.6 }))
    }
  }) // a thick toothed drum at the end
  rim(g, o([[-70, 200], [152, 200], [152, 205], [-70, 205]]), () => 43)
}

/** by the ids of ../shadow/captains.mjs */
const coldstartBuild = built(coldstart, [], { line: [[190, 0], [184, 30], [160, 60]], dim: true, cold: true }, cools, { lid: coldLid })
coldstartBuild.lid = { y: 11.3, in: -50, shut: 24 }
coldstartBuild.cold = true
// Asleep he is seen by his edges, a step under those of the others.
coldstartBuild.edge = O.pale
// The ordinary frame is kept ready for the instant the last lid opens. It is
// deliberately outside `shapes()` so ship.js does not draw it as a moving part.
coldstartBuild.awake = his.shapes().hull
export const ACT1 = { rake: { ...built(rake, undefined, { line: [[171, 0], [171, 45], [150, 62]] }, cools), arms: () => [-1, 1].map((s) => bake(arm(s), 13, 1.3)) }, headlong: built(headlong, [[-186, -2, -20, 15], [-186, -2, 20, 15]], { line: [[186, 0], [186, 35], [152, 75]] }), fullside: built(fullside, undefined, { line: [[153, 0], [153, 36], [130, 58]] }), interceptor: built(interceptor, undefined, { line: [[190, 0], [138, 20], [122, 22], [114, 36]] }), fuse: built(fuse, undefined, { line: [[182, 0], [181, 20], [171, 42], [160, 62]] }), carrier: built(carrier, undefined, { line: [[182, 0], [182, 50], [166, 70]], wide: 14 }, slides({ shape: (g) => dart(g, 0, 0, 0, 1), at: [...FLIGHTS, ...[0, 1, 2, 3, 4].map((n) => [0, 0, 0, 2.9, 0, n])] }, { shape: (g) => dart(g, 0, 0, 0, 1, 0, O.pale), at: BOMBERS })), heldfire: built(heldfire, undefined, { line: [[164, 0], [164, 14], [146, 46], [130, 59]] }), sealed: built(sealed, undefined, { line: [[176, 0], [176, 34], [157, 62]] }), ambush: built(ambush, undefined, { line: [[194, 37], [191, 48], [155, 65], [112, 60]], dim: true }), coldstart: coldstartBuild }
