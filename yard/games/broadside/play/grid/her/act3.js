// act3.js: the ships of the six captains of the third act. Their decks are whole, and so are they: each is heavier than she is, with nothing open where the others have gaps. The last one is she.
import { barrel, bell, hue, KIND, mirror, plate, rect } from './build.js'
import { INK } from '../pieces/palette.js'
import { bridge, built, frame, O, spine } from './his.js'
import { beak, both, dart, drum, GAPS, gun, LIP, mine, nest, rim } from './parts.js'
import { fails, sinks } from './last.js'
import { hersIn } from './slabs.js'

const engine = (g, x, z, r, y = -2, long = r * 1.9) => bell(g, x, y, z, r, { long, skin: O.steel, inner: INK.himDark })
/** a block that fills a gap, from the spine to the rail */
const fill = (g, a, b, s, top, c = O.slab) => { hue(g, O.side).prism(rect(a - 1, b + 1, s * 20, s * 60), -17, top - 6, { bev: 0.6 }); plate(g, rect(a - 1, b + 1, s * 20, s * 61), () => top, c, { thick: 9, edge: 1.6 }) }

/** EVERYTHING TWICE: two ships side by side in one frame, each with a bow, a ridge, a bridge and an engine of its own, and between them a lit cleft from end to end. On every gap stand two bombers */
function twice(g) {
  hue(g, O.side).prism(rect(-150, 118, -22, 22), -16, 4, { bev: 0.6 }); frame(g); hue(g, O.side).prism(rect(-150, 112, -4, 4), 4, 20, { bev: 0 }); nest(g, -84, 118, -4, 4, 21)
  g.sides((s) => {
    const mid = s * 32; g.at(0, 0, mid, 0, () => { beak(g, [[190, 0], [190, 2], [146, 22], [112, 27]], { h: 25, k: 0.3, thick: 16, low: -20 }); beak(g, [[164, 0], [164, 1], [138, 13], [112, 16]], { h: 34, k: 0.3, thick: 12, low: 4, wall: 14, c: O.slab }) })
    for (const [i, [a, b]] of [[-152, -60], [-60, 32], [32, 118]].entries()) for (const [z0, z1] of [[13, 4.4], [13, 22]]) plate(g, [[a, s * z0], [b, s * z0], [b, s * z1], [a, s * z1]], (x, z) => 26 - 0.9 * Math.abs(Math.abs(z) - 13), i % 2 ? O.slab : O.deck, { thick: 16 })
    for (const [a, b] of GAPS) { fill(g, a, b, s, 13); for (const x of [a + 11, b - 11]) dart(g, x, 13.4, s * 42, 2.3, s * Math.PI / 2, INK.himEdge) }
    g.at(0, 0, s * 13, 0, () => { hue(g, O.slab).prism(mirror([[-140, 8], [-98, 8], [-86, 3]]), 24, 36, { bev: 0.8, taper: 2.4 }); hue(g, O.deck).prism(mirror([[-132, 4.6], [-106, 4.6], [-100, 2]]), 35, 43, { bev: 0.8, taper: 1.2 }) })
    hue(g, O.side).prism(rect(-170, -146, s * 12, s * 52), -14, 8, { bev: 0.8 }); engine(g, -188, s * 32, 16, -3, 26); engine(g, -180, s * 11, 6)
  })
}
/** HE STANDS: a square with a heavy tower on each of its corners, whose guns look out over them; two more in the middle; no bow, no stern, walls between his bays, and hardly an engine */
function deadstop(g) {
  frame(g); hue(g, O.side).prism(rect(-168, 168, -24, 24), -20, 12, { bev: 1 }); both(g, (o) => { for (const [a, b, c] of [[-150, -52, O.deck], [-52, 24, O.slab], [24, 116, O.deck]]) plate(g, o([[a, 0.8], [b, 0.8], [b, 22], [a, 22]]), () => 20, c, { thick: 12, edge: 1.6 }) })
  for (const e of [-1, 1]) { const m = 7, x0 = e > 0 ? 112 : -152, x1 = e > 0 ? 170 : -186; hue(g, O.side).prism(rect(x0, x1, -66, 66), -26, 4, { bev: 1 }); plate(g, rect(x0, x1, -26, 26), () => 24, O.slab, { thick: 26, edge: 2 })
    g.sides((s) => { const x = (x0 + x1) / 2 + e * 2; plate(g, rect(x0, x1, s * 26, s * 68), () => 18, O.deck, { thick: 26, edge: 2 }); plate(g, rect(e > 0 ? x1 : x1 - 3.4, e > 0 ? x1 + 3.4 : x1, s * 0, s * 71), () => 15, LIP, { thick: 5, seam: 0, edge: 0.3, kind: KIND.rim }); plate(g, rect(x0, x1, s * 68, s * 71.4), () => 15, LIP, { thick: 5, seam: 0, edge: 0.3, kind: KIND.rim })
      drum(g, x, 16, s * 46, 19, 15, O.slab); for (const d of [-7.4, 7.4]) gun(g, x + d, 25, s * 104, 4, 58); drum(g, x, 30, s * 42, 10, 6, O.deck) }) }
  for (const [a, b] of GAPS) { const x = (a + b) / 2; g.sides((s) => { fill(g, a, b, s, 17); rim(g, rect(a, b, s * 60, s * 64), () => 14) }); drum(g, x, 18, 0, 26, 17, O.slab); g.sides((s) => { for (const d of [-9, 9]) gun(g, x + d, 28, s * 100, 5, 84) }); drum(g, x, 34, 0, 13, 7, O.deck) }
  g.sides((s) => { for (const z of [14, 40]) engine(g, -191, s * z, 6, -8, 8) })
}
/** ROUND BEHIND HER: two blades, one that sweeps forward from his port side and one that sweeps back from his starboard side, so that all of him seems to turn; and on each a row of engines that push him round */
function blindside(g) {
  spine(g, 124); frame(g)
  for (const e of [1, -1]) {
    const X = (x) => (e > 0 ? x : -140 - (x - 108) * 0.62) /* behind his last bay there is less room */, o = (l) => l.map(([x, z]) => [X(x), e * z]), y = (x) => 21 - 0.10 * Math.max(0, Math.abs(x) - 120)
    const l = [[108, -61], [140, -68], [172, -52], [189, -20], [192, 16], [184, 48], [176, 22], [164, -6], [144, -24], [124, -26], [108, -22]]
    hue(g, O.side).prism(o(l), -20, 4, { bev: 0.6 }); plate(g, o(l), y, O.deck, { thick: 18, edge: 2 }); rim(g, [...o([[108, -64.6], [141, -71.8], [175, -54.6], [192.6, -21], [195.6, 17], [185, 54]]), ...o(l.slice(0, 6)).reverse()], (x) => y(x) - 2)
    plate(g, o([[110, -52], [138, -58], [162, -44], [176, -18], [178, 4], [160, -20], [140, -36], [110, -36]]), (x) => y(x) + 8, O.slab, { thick: 9, edge: 1.6 })
    for (const x of [120, 134, 148]) g.at(X(x), 0, e * -66, e * -Math.PI / 2, () => bell(g, -9, -8, 0, 7, { long: 13, skin: O.steel, inner: INK.himDark }))
    const at = X(125), [a, b] = [X(110), X(140)].sort((p, q) => p - q); hue(g, O.side).prism(rect(a + 1, b - 1, e * 18, e * 60), -18, 6, { bev: 0.6 }); plate(g, rect(a, b, e * 17, e * 61), () => 13, O.slab, { thick: 10, edge: 1.6 }); for (const d of [-7, 7]) gun(g, at + d, 19, e * 100, 4, 56); drum(g, at, 12, e * 40, 14, 12, O.deck)
  }
  g.sides((s) => { for (const [a, b] of GAPS) { fill(g, a, b, s, 12); for (const x of [a + 12, b - 12]) gun(g, x, 17, s * 92, 4, 62) } })
}
/** ONCE, AND GONE: half of him is engine, three as large as a bay with their tanks before them; the rest is a blade, with a row of guns swept back along each side */
function onepass(g) {
  spine(g, 126); frame(g); beak(g, [[194, 0], [194, 1.4], [150, 13], [126, 34], [112, 40]], { h: 25, k: 0.34, a: 0.06, thick: 16, low: -16 })
  for (const [z, y] of [[-42, -4], [0, 4], [42, -4]]) { engine(g, -196, z, 20, y, 30); hue(g, O.deck, KIND.bare, 0.4).spun(-166, y, z, [[0, -4], [13, -3], [17, 3], [17, 14], [12, 19], [0, 20]], 16); hue(g, LIP, KIND.rim).spun(-154, y, z, [[17.6, -1.4], [18.6, 0], [17.6, 1.4]], 16) }
  both(g, (o, s) => {
    for (const [a, b] of GAPS) { fill(g, a, b, s, 8); for (const x of [a + 6, a + 20, a + 34]) { plate(g, o([[x + 8, 21], [x + 1, 21], [x - 11, 68], [x - 6, 68]]), (q, z) => 24 - 0.16 * Math.abs(z), O.deck, { thick: 12, edge: 1.2 }); rim(g, o([[x + 10.6, 21], [x + 8, 21], [x - 6, 68], [x - 3.4, 68]]), (q, z) => 23 - 0.16 * Math.abs(z)) } }
    plate(g, o([[-88, 15], [-146, 15], [-172, 21], [-150, 21], [-90, 21]]), () => 21, O.slab, { thick: 10 }); plate(g, o([[128, 32], [126, 56], [108, 78], [112, 40]]), () => 9, O.slab, { thick: 8 }); rim(g, o([[131, 32], [129, 57.6], [106, 82], [108, 78], [126, 56], [128, 32]]), () => 8)
  })
  hue(g, O.slab).prism(mirror([[-140, 11], [-70, 9], [-40, 1]]), 15, 30, { bev: 0.8, taper: 3 })
}
/** HE TAKES THE ROOM AWAY: before him a wall wider than he is, pushed on four beams, its two ends bent forward; and behind it, gap after gap, mines and those who push */
function closing(g) {
  spine(g, 126); frame(g)
  both(g, (o, s) => {
    const l = [[154, 0.6], [154, 34], [164, 56], [190, 70], [186, 77], [156, 66], [140, 40], [140, 0.6]]; hue(g, O.side).prism(o(l), -26, 14, { bev: 0.8 }); plate(g, o(l), () => 28, O.deck, { thick: 18, edge: 2 }); rim(g, o([[157.6, 0], [157.6, 33], [166.6, 53.6], [194, 68.4], [190, 70], [164, 56], [154, 34], [154, 0]]), () => 25)
    for (const z of [16, 48]) { hue(g, O.slab).prism(o([[106, z - 5], [146, z - 5], [146, z + 5], [106, z + 5]]), -12, 6, { bev: 0.8 }); hue(g, O.red).prism(o([[118, z - 6.4], [124, z - 6.4], [124, z + 6.4], [118, z + 6.4]]), -10, 9, { bev: 0.6 }) }
    const [[a, b], [c, d]] = GAPS; fill(g, a, b, s, 4); fill(g, c, d, s, 4); for (const [x, z] of [[a + 11, 33], [b - 11, 48]]) mine(g, x, 13, s * z, 10.4)
    for (const x of [c + 11, d - 11]) g.at(x, 5, s * 40, -s * Math.PI / 2, () => { hue(g, INK.himEdge).prism(rect(11, 16, -9.4, 9.4), 0, 13, { bev: 0.8 }); hue(g, O.red).prism(rect(-14, 11, -6.4, 6.4), 0, 9, { bev: 0.8 }); hue(g, O.deck).prism(rect(-8, 4, -3.6, 3.6), 9, 14, { bev: 0.6 }) })
    hue(g, O.side).prism(o([[-172, 8], [-146, 8], [-146, 56], [-172, 50]]), -14, 6, { bev: 0.8 }); plate(g, o([[-172, 8], [-146, 8], [-146, 58], [-172, 52]]), () => 14, O.slab, { thick: 10 }); for (const [z, r] of [[14, 9], [38, 12]]) engine(g, -189, s * z, r)
  })
  bridge(g, 17); hue(g, O.slab).prism(mirror([[60, 14], [112, 14], [120, 8]]), 14, 26, { bev: 1, taper: 2 })
}
/** what she could have had, all of it at once: a ram over her bow, a rail along her ridge, torpedoes on both sides of it, tugs at her shoulders, a second row of guns, tanks and two more engines, and a tower twice as high */
function more(g) {
  const L = INK.himEdge
  g.sides((s) => { const o = (l) => l.map(([x, z]) => [x, z * s]), y = (x, z) => 34 - 0.24 * Math.abs(z) - 0.22 * (x - 118), l = [[196, 0.8], [195, 8], [150, 54], [132, 66], [122, 62], [128, 40], [116, 0.8]]
    plate(g, o(l), y, O.deck, { thick: 16, edge: 2 }); plate(g, o([[200, 0], [199, 9.6], [152, 58], [132, 71], [132, 66], [150, 54], [195, 8], [196, 0]]), (x, z) => y(x, z) - 2, L, { thick: 7, seam: 0, edge: 0.3, kind: KIND.rim }); plate(g, o([[176, 0.8], [172, 7], [146, 34], [134, 38], [126, 0.8]]), (x, z) => y(x, z) + 8, O.slab, { thick: 10, edge: 1.6 })
    for (const x of [-52, 14]) { hue(g, O.slab).spun(x, 32, s * 14.6, [[0, -4], [4.4, -2], [5.6, 4], [5.6, 46]], 12); hue(g, L).spun(x + 46, 32, s * 14.6, [[5, 0], [4.4, 6], [0, 13]], 12) }
    for (const [m, big] of [[-63, 1], [35, 1]]) { drum(g, m, 24, s * 37, 17, 12, O.slab); for (const d of [-7, 0, 7]) g.at(m + d, 31, s * 92, s > 0 ? 0 : Math.PI, () => barrel(g, 0, 0, 3.2, 52, { gun: O.red, plain: true })); drum(g, m, 35, s * 34, 9, 5 * big, O.deck) }
    hue(g, O.red).ball(-150, 14, s * 47, 11, 12, 6); hue(g, O.red).ball(-150, 14, s * 24, 11, 12, 6); bell(g, -188, 16, s * 26, 9, { long: 20, skin: O.steel, inner: INK.himDark })
    g.at(124, 2, s * 70, 0, () => { hue(g, O.red).prism(rect(-10, 10, -5, 5), -5, 5, { bev: 1 }); bell(g, -11, 0, 0, 4.4, { long: 8, skin: O.steel, inner: INK.himDark }) })
  })
  nest(g, -72, 112, -6, 6, 34.4); for (const x of [-40, 10, 60]) dart(g, x, 35, 0, 1.3)
  hue(g, O.deck).prism(mirror([[-136, 10], [-100, 10], [-90, 5]]), 42, 56, { bev: 1, taper: 2.4 }); hue(g, O.slab).prism(mirror([[-128, 5.4], [-108, 5.4], [-102, 2.4]]), 55, 66, { bev: 0.9, taper: 1.4 }); hue(g, INK.lamp, KIND.lamp).box(-95, 48, 0, 1.6, 2, 9, { bev: 0 }); hue(g, L).prism(rect(-117, -113, -22, 22), 60, 63, { bev: 0.4 })
}
/** HE HOLDS ON: her ship again, gone dark, and with a claw at each of his four corners, dug in; no engine of his is lit. Where her bow is he has a round mouth, ring in ring, and that is where everything falls */
function clings(g) {
  const L = INK.himEdge, claw = [[112, 36], [134, 36], [148, 60], [172, 71], [192, 66], [203, 46], [202, 72], [184, 88], [150, 85], [122, 66]] /* no further out than a gun: beside him lies whoever is beside him */, inner = [[120, 43], [131, 43], [145, 65], [171, 77], [186, 76], [182, 82], [152, 79], [128, 62]]
  for (const [m, d, k] of [[1, 0, 1], [-1, -29, 0.92]]) both(g, (o, s) => {
    const at = (l) => o(l.map(([x, z]) => [m * (112 + (x - 112) * k) + d, z])); hue(g, INK.himToo).prism(at(claw), -20, 8, { bev: 1 }); plate(g, at(claw), () => 24, INK.himToo, { thick: 16, edge: 2 }); plate(g, at(inner), () => 30, INK.himDark, { thick: 7, edge: 1.2 })
    rim(g, at([[203, 46], [206, 48], [205.4, 73.6], [185.4, 91], [149, 88], [150, 85], [184, 88], [202, 72]]), () => 23)
  })
  for (const [r, h, c] of [[46, 14, L], [42, 15, INK.himDark], [31, 19, L], [28, 20, INK.himDark], [17, 24, L], [14, 25, INK.space]]) drum(g, 146, 14, 0, r, h, c)
  for (const x of [-63, 35]) { drum(g, x, 24, 0, 17, 12, INK.himToo); drum(g, x, 35, 0, 12, 2, L); drum(g, x, 36, 0, 9.6, 2, INK.himDark) }
}
const DARK = { [INK.her]: INK.himToo, [INK.herToo]: INK.himDark, [INK.herSide]: INK.himDark, [INK.herDark]: INK.space, [INK.herEdge]: INK.himEdge, [INK.bay]: INK.himBay }
const RED = { [INK.her]: INK.foe, [INK.herToo]: INK.himToo, [INK.herSide]: INK.himToo, [INK.herDark]: INK.himDark, [INK.herEdge]: INK.himEdge, [INK.bay]: INK.himBay }

/** by the ids of ../shadow/captains.mjs */
export const ACT3 = {
  twice: built(twice, [[-188, -3, -32, 16], [-188, -3, 32, 16]], { line: [[146, 5], [192, 32], [146, 61]] }), deadstop: built(deadstop, [[-191, -8, -40, 6], [-191, -8, -14, 6], [-191, -8, 14, 6], [-191, -8, 40, 6]], { line: [[173, 0], [173, 70]], wide: 20 }), blindside: built(blindside, [], { all: [[126, -70], [144, -71], [176, -54], [192, -22], [195, 16], [185, 52]] }),
  onepass: built(onepass, [[-196, -4, -42, 20], [-196, 4, 0, 20], [-196, -4, 42, 20]], { line: [[197, 0], [197, 3], [151, 17], [129, 38], [114, 70]] }), closing: built(closing, [[-189, -2, -38, 12], [-189, -2, -14, 9], [-189, -2, 14, 9], [-189, -2, 38, 12]], { line: [[157, 0], [157, 34], [170, 58], [194, 72]], wide: 13 }),
  other: hersIn(RED, more, { bow: { line: [[200, 0], [199, 10], [150, 62], [140, 68]] }, inks: { slab: INK.foe, edge: INK.himEdge, wall: INK.himToo, dark: INK.himDark, rib: INK.himToo, tube: { wide: 10.5, cheek: INK.himToo, ring: INK.foe, leaf: INK.himDark, edge: INK.himEdge, dark: INK.himDark } }, edge: INK.himEdge, burns: [INK.foe, INK.fire], last: fails }),
  fall: hersIn(DARK, clings, { inks: { slab: INK.foe, edge: INK.himEdge, wall: INK.himDark, dark: INK.space, rib: INK.himDark, tube: { wide: 10.5, cheek: INK.himDark, ring: INK.himToo, leaf: INK.himDark, edge: INK.himEdge, dark: INK.space } }, edge: INK.himEdge, burns: [INK.foe, INK.fire], engines: [], last: sinks })
}
