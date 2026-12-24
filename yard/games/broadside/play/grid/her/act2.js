// act2.js: the ships of the seven captains of the second act. Each does two things that work together, and both are seen on him from far off.
import { bell, hue, KIND, mirror, plate, rect } from './build.js'
import { INK } from '../pieces/palette.js'
import { bridge, built, frame, O, spine, stern } from './his.js'
import { goesOff, parts } from './last.js'
import { beak, both, dart, GAPS, gun, LIP, mine, nest, pod, rim } from './parts.js'
import { BAYS } from './line.js'

/** WHAT HE LEAVES BEHIND HIM: mines in every gap, a row of them down his back, and at his stern two long racks from which they fall. His bow is round and small, for he always goes away */
function belt(g) {
  hue(g, O.side).prism(rect(-150, 116, -21, 21), -16, 2, { bev: 0.6 }); frame(g); beak(g, [[156, 0], [156, 24], [146, 44], [130, 57], [112, 57]], { h: 14, k: 0.1 })
  both(g, (o, s) => {
    for (const [a, b] of GAPS) { hue(g, O.side).prism(o([[a, 22], [b, 22], [b, 57], [a, 57]]), -14, -6, { bev: 0.5 }); for (const [x, z] of [[a + 11, 33], [b - 12, 47]]) mine(g, x, 4, s * z, 10.4) }
    plate(g, o([[112, 12], [112, 21], [-146, 21], [-146, 12]]), () => 12, O.deck, { thick: 12 })
    for (const z of [22, 46]) hue(g, O.slab).prism(o([[-194, z - 1.6], [-140, z - 1.6], [-140, z + 1.6], [-194, z + 1.6]]), -6, 6, { bev: 0.5 }); rim(g, o([[-196, 20], [-190, 20], [-190, 48], [-196, 48]]), () => 7); for (const x of [-177, -149]) mine(g, x, 4, s * 34, 9.6)
    bell(g, -166, -5, s * 10, 7.6, { long: 14, skin: O.steel, inner: INK.himDark })
  })
  for (let i = 0; i < 6; i++) mine(g, -122 + i * 43, 8, 0, 10.4)
}
/** HE CARRIES HIS GUARD: a ship as long as a bay is fast in every gap and one to each side of his bow, paler than he is, and his own bow is only a post between them */
function escort(g) {
  spine(g, 126); frame(g); beak(g, [[178, 0], [178, 6], [150, 16], [112, 18]], { h: 16 })
  const ship = (x, z, k) => { const at = (l) => mirror(l).map(([a, b]) => [x + a * k, z + b * k]); hue(g, INK.himEdge).prism(at([[-19, 8], [-12, 12], [2, 9], [24, 0.6]]), 6, 13, { bev: 1, taper: 1.6 }); hue(g, O.slab).prism(at([[-17, 3.6], [0, 3], [12, 0.6]]), 12, 19, { bev: 0.8, taper: 1 }); for (const e of [-1, 1]) bell(g, x - 22 * k, 8, z + e * 4.4 * k, 3.4 * k, { long: 6, skin: O.steel, inner: INK.himDark }) }
  g.sides((s) => { for (const [a, b] of GAPS) { hue(g, O.side).prism(rect(a, b, s * 22, s * 57), -14, 2, { bev: 0.5 }); ship((a + b) / 2, s * 41, 0.98) } hue(g, O.side).prism(rect(110, 152, s * 16, s * 60), -14, 0, { bev: 0.6 }); for (const x of [118, 144]) hue(g, O.red).prism(rect(x - 1.6, x + 1.6, s * 16, s * 62), 0, 4, { bev: 0.5 }); ship(140, s * 41, 1.34) })
  bridge(g); stern(g)
}
/** EIGHT SPACES FAR: four guns so long that they lie across all of him, two to each side, in two towers on his spine. Before and behind he is thin and has none */
function range(g) {
  spine(g, 118); frame(g); beak(g, [[186, 0], [186, 3], [126, 26], [112, 46]], { h: 13 })
  for (const [a, b] of GAPS) { const m = (a + b) / 2; hue(g, O.side).prism(rect(m - 16, m + 16, -30, 30), -4, 18, { bev: 0.8 }); hue(g, O.deck).prism(mirror([[m - 21, 14], [m - 15, 21], [m + 15, 21], [m + 21, 14]]), 16, 27, { bev: 1, taper: 1.6 }); g.sides((s) => { gun(g, m + s * 9.6, 32, s * 118, 5, 172); hue(g, O.slab).prism(rect(m + s * 9.6 - 8, m + s * 9.6 + 8, -14, 14), 24, 40, { bev: 1, taper: 2 }) }) }
  bridge(g); stern(g)
}
/** A JAW: two arms reach out before him and bend toward each other, with teeth, and in every gap lie two pods with jaws of their own */
function boarder(g) {
  spine(g, 120); frame(g)
  both(g, (o, s) => {
    const l = [[106, 22], [120, 24], [136, 42], [156, 43], [172, 30], [180, 12], [191, 14], [186, 40], [166, 62], [138, 68], [106, 60]]; hue(g, O.slab).prism(o(l), -18, 2, { bev: 0.6 }); plate(g, o(l), (x, z) => 15 - 0.05 * Math.max(0, x - 120), O.deck, { thick: 14, edge: 1.8 })
    rim(g, o([[182, 9], [194.6, 11.6], [189.6, 41.6], [167.6, 65.6], [138, 71.4], [106, 63.4], [106, 60], [138, 68], [166, 62], [186, 40], [191, 14], [180, 12]]), (x) => 13 - 0.05 * Math.max(0, x - 120))
    for (const [x, z, d] of [[145, 43, 13], [158, 41, 12], [168, 33, 10]]) hue(g, INK.himEdge).prism(o([[x - 5, z], [x + 5, z], [x + 1, z - d]]), 3, 11, { bev: 0.4 })
    for (const [a, b] of GAPS) { hue(g, O.side).prism(o([[a, 22], [b, 22], [b, 57], [a, 57]]), -14, -2, { bev: 0.5 }); for (const x of [a + 11.5, b - 11.5]) pod(g, x, 0, s * 40, 1.55, s * Math.PI / 2) }
  })
  bridge(g); stern(g)
}
/** THROUGH HIM: three broad lit ways, two that go across him from side to side where others have a spine, and one out of his bow; on each of them some come and some go */
function inout(g) {
  frame(g); for (const [a, b] of [[-146, -87], [-39, 11], [59, 114]]) { hue(g, O.side).prism(rect(a, b, -21, 21), -16, 6, { bev: 0.5 }); both(g, (o) => plate(g, o([[a, 0.8], [b, 0.8], [b, 21], [a, 21]]), (x, z) => 24 - 0.24 * Math.abs(z), a > 0 ? O.slab : O.deck, { thick: 14 })) }
  for (const [a, b] of GAPS) { const m = (a + b) / 2; hue(g, O.side).prism(rect(a, b, -60, 60), -14, 2, { bev: 0.5 }); nest(g, a + 1, b - 1, -61, 61, 4); hue(g, INK.lamp, KIND.lamp).prism(rect(m - 0.8, m + 0.8, -59, 59), 4, 4.6, { bev: 0 }); for (const z of [-42, 0, 42]) { dart(g, m - 10.5, 5, z - 4, 2.5, Math.PI / 2); dart(g, m + 10.5, 5, z + 4, 2.5, -Math.PI / 2) } }
  both(g, (o) => { const l = [[112, 24], [172, 24], [178, 34], [156, 58], [112, 58]]; hue(g, O.side).prism(o(l), -18, 2, { bev: 0.6 }); plate(g, o(l), (x, z) => 17 - 0.12 * Math.abs(z), O.deck, { thick: 14 }); rim(g, o([[174, 22], [181.6, 34], [157.4, 61.4], [112, 61.4], [112, 58], [156, 58], [178, 34], [172, 24]]), (x, z) => 15 - 0.12 * Math.abs(z)) })
  hue(g, O.side).prism(rect(112, 168, -24, 24), -16, 2, { bev: 0.4 }); nest(g, 113, 170, -23, 23, 4); hue(g, INK.lamp, KIND.lamp).prism(rect(114, 169, -0.8, 0.8), 4, 4.6, { bev: 0 }); for (const x of [128, 152]) { dart(g, x, 5, 11, 2.5); dart(g, x + 6, 5, -11, 2.5, Math.PI) }
  bridge(g, 21); stern(g)
}
/** ALL FORWARD, AND NOTHING BEHIND: three heads one behind the other, each with barbs, the first as wide as he is; then a bare shaft, and one engine that nobody guards */
function spearhead(g) {
  hue(g, O.side).prism(rect(-150, 120, -12, 12), -12, 4, { bev: 0.6 }); frame(g)
  const head = (x, w, long, h, c) => beak(g, [[x, 0], [x - long * 0.5, w * 0.42], [x - long, w], [x - long - 13, w - 3], [x - long * 0.74, 0.8]], { h, k: 0.2, thick: 12, low: -6, wall: 0, c, back: x - long * 0.74 })
  head(188, 64, 66, 24, O.deck); head(96, 21, 52, 21, O.slab); head(34, 21, 52, 21, O.deck); head(-28, 21, 52, 21, O.slab)
  hue(g, O.slab).prism(mirror([[-150, 8], [-96, 8], [-84, 3]]), 4, 15, { bev: 0.8, taper: 2 }); g.sides((s) => hue(g, O.side).prism(rect(-160, -146, s * 4, s * 30), -9, 1, { bev: 0.6 })); bell(g, -188, -2, 0, 21, { long: 34, skin: O.steel, inner: INK.himDark })
}
/** EVERYTHING AT ONCE, and the end of the act: he is one rack. Cells in rows, a red point in each of them, in every gap, down his back and over all of his bow, which is a block with no nose at all */
/** the cells of one rack: where each point stands, and how thick it is */
const cells = ([a, b, z0, z1, y, h, nx, nz]) => { const lo = Math.min(z0, z1), dx = (b - a) / nx, dz = Math.abs(z1 - z0) / nz, r = Math.min(dx, dz) * 0.40; return Array.from({ length: nx * nz }, (_, i) => [a + dx * (Math.floor(i / nz) + 0.5), y + h + 0.3, lo + dz * (i % nz + 0.5), r]) }
const RACKS = [...[-1, 1].flatMap((s) => GAPS.map(([a, b]) => [a + 0.5, b - 0.5, s * 23, s * 60, -12, 26, 3, 3, O.deck])), [-116, 108, -20, 20, 6, 15, 12, 2, O.slab], [113, 176, -50, 50, 6, 22, 4, 6, O.deck]]
function salvo(g) {
  hue(g, O.side).prism(rect(-150, 116, -21, 21), -16, 8, { bev: 0.6 }); frame(g)
  for (const [a, b, z0, z1, y, h, nx, nz, c] of RACKS) { hue(g, c).prism(rect(a, b, Math.min(z0, z1), Math.max(z0, z1)), y, y + h, { bev: 1.2 }); for (const [x, top, z, r] of cells([a, b, z0, z1, y, h, nx, nz])) hue(g, INK.himDark, KIND.hollow).prism(rect(x - r, x + r, z - r, z + r), top - 0.3, top, { bev: 0 }) }
  hue(g, O.side).prism([[112, -62], [168, -62], [180, -50], [180, 50], [168, 62], [112, 62]], -24, 6, { bev: 1 }); both(g, (o) => { plate(g, o([[112, 50.6], [172, 50.6], [172, 58], [167, 64], [112, 64]]), () => 22, O.slab, { thick: 18 }); rim(g, o([[177, 0], [184, 0], [184, 52], [169.4, 67.4], [112, 67.4], [112, 64], [167.4, 64], [177, 54]]), () => 20) })
  hue(g, O.slab).prism(mirror([[-150, 20], [-122, 20]]), 6, 24, { bev: 1 }); hue(g, O.deck).prism(mirror([[-146, 11], [-126, 11], [-120, 6]]), 23, 38, { bev: 1, taper: 2 }); stern(g); g.sides((s) => bell(g, -184, 8, s * 27, 9, { long: 18, skin: O.steel, inner: INK.himDark }))
}

/** ONE CABLE: a drum as wide as his back lies in the middle of him, with the cable wound on it, and one more in a fork at his bow and at his stern over which it runs. Dark, and without any other thing on him */
function onecable(g) {
  // Lamps are quiet here so the cable is the only bright thing on his hull.
  g.paint = { [O.deck]: O.slab, [O.slab]: O.deep, [O.edge]: O.slab, [INK.lamp]: O.deep, [INK.himBay]: O.deep }
  spine(g, 112); frame(g)
  const reel = (x, y, r, h) => g.at(x, y, 0, 0, () => {
    hue(g, O.side).lathe([[0, 0], [r + 4, 0], [r + 4, 3], [r + 2, 5], [r + 2, h - 5], [r + 4, h - 3], [r + 4, h], [0, h]], 24)
    hue(g, O.slab).lathe([[0, 2], [r, 2], [r, 5], [r * 0.82, 6], [r * 0.82, h - 6], [r, h - 5], [r, h - 2], [0, h - 2]], 24)
    // Broad pale rings are the cable already wound onto the drum.
    for (let i = 0; i < 7; i++) { const q = 6 + i * 4.2; hue(g, INK.herEdge).lathe([[r + 1.4, q], [r + 3.7, q + 0.7], [r + 3.7, q + 1.5], [r + 1.4, q + 2.1]], 24) }
    hue(g, INK.herEdge).lathe([[0, h], [r * 0.28, h], [r * 0.23, h + 4], [0, h + 4]], 16)
  })
  both(g, (o) => {
    const l = [[110, 18], [150, 20], [186, 20], [192, 30], [180, 48], [146, 62], [110, 62]]; hue(g, O.side).prism(o(l), -18, 0, { bev: 0.6 }); plate(g, o(l), (x) => 14 - 0.05 * Math.max(0, x - 120), O.deck, { thick: 14, edge: 1.8 })
    rim(g, o([[186, 16.4], [195.6, 29], [182, 50.6], [147, 65.4], [110, 65.4], [110, 62], [146, 62], [180, 48], [192, 30], [186, 20]]), (x) => 12 - 0.05 * Math.max(0, x - 120))
    for (const [a, b] of GAPS) { hue(g, O.side).prism(o([[a, 22], [b, 22], [b, 57], [a, 57]]), -14, -2, { bev: 0.5 }); hue(g, O.slab).prism(o([[(a + b) / 2 - 5, 22], [(a + b) / 2 + 5, 22], [(a + b) / 2 + 3, 60], [(a + b) / 2 - 3, 60]]), -4, 12, { bev: 0.8 }) }
    for (const { x, s } of BAYS) {
      hue(g, O.side).box(x - 21, 8, s * 40, 4.4, 8, 43, { bev: 0.7 })
      hue(g, O.side).box(x + 21, 8, s * 40, 4.4, 8, 43, { bev: 0.7 })
      hue(g, O.deck).box(x, 8, s * 21.8, 38, 7, 4.2, { bev: 0.6 })
      hue(g, O.deck).box(x, 8, s * 58, 38, 7, 4.2, { bev: 0.6 })
    }
  })
  // The main drum is wider than the body's rear and has a visible spiral of cable.
  reel(0, 8, 32, 38)
  g.at(0, 8, 0, () => { const spiral = []; for (let i = 0; i <= 34; i++) { const a = i / 34 * Math.PI * 4.4 - 0.4; spiral.push([Math.cos(a) * 37, 5 + i * 0.95, Math.sin(a) * 37]) } hue(g, INK.herEdge).pipe(spiral, 0.95, 0.95, 8) })
  // A single thin lead leaves the drum over the bow toward the ship it holds.
  hue(g, INK.herEdge).pipe([[24, 42, 0], [86, 28, 0], [150, 18, 0], [188, 10, 0]], 1.15, 0.85, 8)
  stern(g); g.sides((s) => bell(g, -184, 8, s * 27, 9, { long: 18, skin: O.steel, inner: INK.himDark }))
}

/** by the ids of ../shadow/captains.mjs */
export const ACT2 = { belt: built(belt, undefined, { line: [[159, 0], [159, 24], [144, 48], [130, 60], [116, 60]] }), escort: built(escort, undefined, { line: [[181, 0], [181, 7], [152, 19], [114, 21]], wide: 14 }), range: built(range, undefined, { line: [[189, 0], [189, 4], [128, 29], [114, 48]] }), boarder: built(boarder, undefined, { line: [[194, 12], [189, 42], [168, 63], [138, 71], [110, 63]] }), inout: built(inout, undefined, { line: [[178, 27], [182, 36], [158, 62], [114, 62]] }), spearhead: built(spearhead, [[-188, -2, 0, 21]], { line: [[190, 0], [122, 66]] }), salvo: built(salvo, undefined, { line: [[184, 0], [184, 46], [170, 67]], wide: 13 }, goesOff({ shape: (g) => hue(g, INK.himEdge).lathe([[0, 0], [0.80, 0], [0.74, 0.45], [0.4, 1.2], [0, 1.65]], 10), at: RACKS.flatMap(cells) })), onecable: built(onecable, undefined, { line: [[194, 18], [194, 30], [182, 50], [146, 65]], dim: true }, parts) }
