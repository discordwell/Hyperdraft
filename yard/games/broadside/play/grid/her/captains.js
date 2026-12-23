// captains.js: the ships of the captains. All of them are his.js: deep red, one spine, six bays on a frame. What a captain does with his ship is the largest thing on it, so that one knows him by his mass before one has read his name:
// Headlong is all bow, Full Side all guns, the Interceptor a needle with a nest of small ones, Long Fuse a bundle of tubes, the Carrier one long open hangar.
import { barrel, bell, hue, KIND, mirror, plate, rect } from './build.js'
import { INK } from '../pieces/palette.js'
import { bow, bridge, built, frame, O, spine, stern } from './his.js'

/** what lies open between two bays: from, to */
const GAPS = [[-85, -41], [13, 57]], LIP = INK.himEdge
/** both sides of an outline that is written for starboard */
const both = (g, f) => g.sides((s) => f((l) => l.map(([x, z]) => [x, z * s]), s)), rim = (g, o, y, up = 0) => plate(g, o, y, LIP, { up, thick: 3, seam: 0, edge: 0.3, kind: KIND.rim })
/** a hole with light in it: a floor and lamps round it */
const nest = (g, a, b, z0, z1, y) => { const lo = Math.min(z0, z1), hi = Math.max(z0, z1); hue(g, '#6b4742', KIND.bare).prism(rect(a, b, lo, hi), y - 1, y, { bev: 0 }); for (const [p, q, r, t] of [[a, a + 1.5, lo, hi], [b - 1.5, b, lo, hi], [a, b, lo, lo + 1.5], [a, b, hi - 1.5, hi]]) hue(g, INK.lamp, KIND.lamp).prism(rect(p, q, r, t), y, y + 0.5, { bev: 0 }) }
/** a small ship that stands there, bow to a (0: ahead) */
const dart = (g, x, y, z, k, a = 0) => g.at(x, y, z, -a, () => hue(g, INK.foe).prism(mirror([[-5 * k, 4.2 * k], [-2.4 * k, 1.8 * k], [7 * k, 0.2]]), 0, 1.4, { bev: 0.3 }))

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
/** ALL GUNS: in every gap a turret as wide as a bay with four long barrels, and over them two more that shoot to both sides */
function fullside(g) {
  spine(g, 118); frame(g)
  both(g, (o, s) => {
    for (const [a, b] of GAPS) { const m = (a + b) / 2; hue(g, O.deck).prism(o([[a, 23], [b, 23], [b, 46], [b - 6, 52], [a + 6, 52], [a, 46]]), -6, 19, { bev: 1.2, taper: 1.8 }); for (const x of [-15, -5, 5, 15]) g.at(m + x, 11, s * 96, s > 0 ? 0 : Math.PI, () => barrel(g, 0, 0, 2.5, 48, { gun: O.red, plain: true })) }
    for (const x of [-63, 35]) for (const d of [-7, 7]) g.at(x + d, 26, s * 66, s > 0 ? 0 : Math.PI, () => barrel(g, 0, 0, 3.2, 56, { gun: O.red, plain: true }))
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
/** ONE LONG HANGAR: no gap and no spine, a flat deck from side to side, and down the middle of it a lit way as long as he is, open at the bow, with those who wait for their turn */
function carrier(g) {
  frame(g); hue(g, O.side).prism(rect(-150, 166, -21, 21), -16, 0, { bev: 0.5 }); nest(g, -122, 166, -14, 14, 15.5) // over the guns and the lids that lie drawn in under it
  for (let i = 0; i < 6; i++) dart(g, -96 + i * 45, 16, i % 2 ? 4.4 : -4.4, 2)
  both(g, (o) => {
    for (const [a, b, c] of [[-148, -63, O.deck], [-63, 35, O.slab], [35, 112, O.deck]]) plate(g, o([[a, 14.6], [b, 14.6], [b, 22.6], [a, 22.6]]), () => 20, c, { thick: 14, seam: 0.6 })
    for (const [a, b] of GAPS) plate(g, o([[a - 0.4, 22], [b + 0.4, 22], [b + 0.4, 57.6], [a - 0.4, 57.6]]), () => 12.6, O.slab, { thick: 18 })
    hue(g, O.side).prism(o([[166, 0], [166, 44], [150, 57], [112, 57], [112, 0]]), -18, 3, { bev: 0.5 }); hue(g, O.side).prism(o([[166, 0], [166, 15], [112, 15], [112, 0]]), 3, 14.4, { bev: 0 }); plate(g, o([[167, 14.6], [167, 45], [150, 58], [112, 58], [112, 14.6]]), () => 20, O.deck, { thick: 18 }); rim(g, o([[169, 14], [169, 46], [151, 60.4], [148, 58], [166, 44], [166, 14]]), () => 17)
  })
  plate(g, rect(-150, -123, -22, 22), () => 20, O.slab, { thick: 18 }); hue(g, O.slab).prism(rect(-146, -126, 6, 21), 19, 34, { bev: 1, taper: 1.6 }); stern(g)
}

/** by the ids of ../shadow/captains.mjs. Who is not here has his.js as it is */
export const CAPTAINS = { headlong: built(headlong, [[-186, -2, -20, 15], [-186, -2, 20, 15]]), fullside: built(fullside), interceptor: built(interceptor), fuse: built(fuse), carrier: built(carrier) }
