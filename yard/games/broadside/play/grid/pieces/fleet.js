// fleet.js: the small ships of both sides, what they send and what they lay. Each has one outline of its own that is read from above at thirty pixels, and the outline is its work.
// HERS ARE PALE AND HEAVY: broad, thick, cut out of slabs as she is. HIS AND THE FOES' ARE PLUM IRON WITH A DARK EDGE, and what looks up on them is lighter than anything of his great ship: long, narrow, thin. Nobody has to read which is which.
// They are spacecraft: no keel, no deck, no mast; an engine is a bell one looks into, and what is not needed is not there. Bow to +x, port -z, one unit twenty metres. hulls.js draws them, boats.js moves them, models.js has their names.
import { INK } from './palette.js'
const PI = Math.PI, both = (o) => [...o, ...o.slice().reverse().map(([x, z]) => [x, -z])]

/** the paint of both sides, in one place, so that another manner is one change. edge: the line round a ship, by which it stands off whatever it lies before */
export const PAINT = {
  ours: { side: INK.hersSide, deck: INK.hers, slab: INK.hersToo, dark: INK.herDark, mark: INK.hersMark, edge: INK.space },
  theirs: { side: '#776876', deck: '#c4b4c2', slab: '#a693a5', dark: INK.himDark, mark: '#f2e8f1', edge: '#0c0710' },
}

/** shapes(hue, paint of hers, paint of theirs): every shape is f(g). The shapes in `edge` belong to the outline of a ship */
export const shapes = (hue, O = PAINT.ours, E = PAINT.theirs) => {
  const edge = (g, f) => { const was = g.rim; g.rim = false; f(); g.rim = was }
  /** a slab; w: its outline is that of the ship */
  const slab = (g, o, y0, y1, c, bev = 0.25) => edge(g, () => hue(g, c, 0.12).prism(o, y0, y1, { bev }))
  /** the same to both sides of it */
  const pair = (g, o, y0, y1, c, bev = 0.25) => g.sides((s) => slab(g, o.map(([x, z]) => [x, z * s]), y0, y1, c, bev))
  /** a lighter plate on top, a little further in */
  const top = (g, o, y, c, k = 0.18) => hue(g, c, k).prism(o, y, y + 0.14, { bev: 0 })
  const drum = (g, x, y, z, r, h, c, shine = 0.12, seg = 16) => edge(g, () => hue(g, c, shine).at(x, y, z, 0, () => g.lathe([[r, 0], [r, h * 0.8], [r * 0.86, h], [0, h]], seg)))
  const bar = (g, a, b, r, c) => edge(g, () => hue(g, c, 0.08).pipe([a, b], r, r, 8))
  /** an engine: a case, and a bell behind it that is dark inside. What burns in it is a light: `jets` */
  const engine = (g, x, z, r, c, dark, y = 0.3, long = r * 2.2) => { edge(g, () => hue(g, c, 0.12).spun(x, y, z, [[r * 0.98, 0], [r, 0.3], [r * 0.66, long * 0.45], [r * 0.94, long * 0.5], [r * 0.94, long], [0, long]], 14)); hue(g, dark, 0).spun(x, y, z, [[0, r * 0.5], [r * 0.9, 0.02]], 14); hue(g, INK.fire, 1).spun(x, y, z, [[0, -r * 0.95], [r * 0.5, -r * 0.8], [r * 0.78, -r * 0.3], [r * 0.7, 0], [0, 0.1]], 12) }
  const tin = (g, x, y, z, s, c, h) => { drum(g, x, y, z, 1.05 * s, 0.8 * s, c, 0.2, 12); for (let i = 0; i < 6; i++) { const a = i * PI / 3; bar(g, [x + Math.cos(a) * 0.9 * s, y + 0.4 * s, z + Math.sin(a) * 0.9 * s], [x + Math.cos(a) * 1.7 * s, y + 0.4 * s, z + Math.sin(a) * 1.7 * s], 0.17 * s, h) } }
  /** a gun out of its bay: n barrels of radius r and length l before their house, which stands at `at`. Behind it and beside it what is left of its mounts, bent and cut off, no two alike. P: whose paint; only hers has engines strapped to it */
  const torn = (g, n, r, l, at = 0, P = O) => {
    const o = (list) => list.map(([x, z]) => [x + at, z]), w = Math.max(3.6, (n - 1) * r * 1.35 + r * 1.9)
    slab(g, o([[-8.6, -5], [-12.2, -6.8], [-11.2, -4.6], [-14.4, -3.2], [-10.8, -2.4], [-8.6, -1.4]]), -1, 0.6, P.side, 0.1); slab(g, o([[-8.6, 5], [-10.6, 6.3], [-10.4, 4.4], [-13.2, 4.8], [-11, 2.6], [-8.6, 1.8]]), -0.4, 0.9, P.side, 0.1); bar(g, [-8.6 + at, 0.8, -0.4], [-13.4 + at, 1.8, 0.9], 0.42, P.slab)
    slab(g, o(both([[-9, 0], [-9, w], [-7.6, w + 1.1], [-1.2, w + 1.1], [1, w - 0.6], [1, 0]])), -1.8, 3, P.slab, 0.45); top(g, o(both([[-8, 0], [-8, w - 0.6], [-7, w + 0.2], [-1.8, w + 0.2], [-0.2, w - 1], [-0.2, 0]])), 3, P.deck); hue(g, P.dark, 0).box(-3.4 + at, 3.2, 0, 1.6, 0.3, w * 1.5, { bev: 0 })
    for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * r * 2.7; edge(g, () => hue(g, P.deck, 0.16).spun(at, 1.4, z, [[r * 1.3, 0], [r * 1.3, l * 0.3], [r, l * 0.33], [r * 0.92, l * 0.8], [r * 1.28, l * 0.83], [r * 1.28, l], [r * 0.7, l]], 14)); hue(g, P.dark, 0).spun(at, 1.4, z, [[r * 1.36, l * 0.3], [r * 1.36, l * 0.36]], 14); hue(g, P.mark, 0.6).spun(at, 1.4, z, [[r * 1.34, l * 0.87], [r * 1.34, l * 0.94]], 14); hue(g, P.dark, 0).spun(at, 1.4, z, [[r * 0.72, l - 0.3], [0, l - 0.2]], 12) }
    if (P === O) for (const x of [-6.6, -3.6]) bar(g, [x + at, 0.2, -w - 3], [x + at, 0.2, w + 3], 0.5, P.dark); if (P === O) g.sides((s) => engine(g, -9.4 + at, s * (w + 3), 1.6, P.side, P.dark, 0.2, 6.6))
  }
  /** A torpedo, the most dangerous small thing there is, and it looks so: half of it is a warhead, long and drawn to a point and brighter than anything else of its side; the other half is engine, open behind over its whole width. r: half as wide as the body, l: how long. Hers has two stubs behind, his has none. (The lead, 2026-12-23: it has to be seen at once among his small craft.) */
  const lance = (g, r, l, { P = E, head = '#f9e6ec', neck = l * 0.07 } = {}) => {
    if (P === O) pair(g, [[-l * 0.43, r * 0.8], [-l * 0.43, r * 1.55], [-l * 0.25, r * 1.55], [-l * 0.13, r * 0.8]], -0.7, 0.9, P.side, 0.2)
    slab(g, both([[-l * 0.44, 0], [-l * 0.44, r * 0.86], [-l * 0.36, r], [neck - 1.3, r], [neck - 0.5, r * 0.8], [neck - 0.5, 0]]), -1.8, 2, P.slab, 0.6)
    slab(g, both([[-l * 0.40, 0], [-l * 0.40, r * 0.34], [neck - 2, r * 0.34], [neck - 2, 0]]), 2, 3.3, P.side, 0.3); slab(g, both([[neck - 1, 0], [neck - 1, r * 0.78], [neck + 0.6, r * 0.78], [neck + 0.6, 0]]), -1.5, 1.9, P.dark, 0)
    const a = neck, b = neck + l * 0.1, y = 2.9; if (P === O) { slab(g, both([[a, 0], [a, r * 0.95], [b, r * 1.12], [l * 0.5, 0.35]]), -1.6, 1.7, head, 0.5); slab(g, both([[a + 0.8, 0], [a + 0.8, r * 0.42], [b, r * 0.5], [l * 0.4, 0.2]]), 1.7, 2.7, P.slab, 0.15) }
    else edge(g, () => { for (const z of [-1, 1]) { const n = hue(g, head, 0.2), at = [[a, r * 0.95], [b, r * 1.12], [l * 0.5, 0.1]]; n.prism([[a, 0], ...at, [l * 0.5, 0]].map(([x, w]) => [x, w * z]), -1.6, 0.8, { bev: 0.1 }); n.prism([[a + 0.6, 0], [a + 0.6, r * 0.5], [b, r * 0.62], [l * 0.45, 0.1], [l * 0.45, 0]].map(([x, w]) => [x, w * z]), 0.8, y, { bev: 0.9 }) } })
    hue(g, P.dark, 0).box(-l * 0.45, 0, 0, l * 0.05, 2.6, r * 1.5, { bev: 0 }); hue(g, INK.fire, 1).box(-l * 0.475, 0.1, 0, 0.3, 1.5, r * 1.3, { bev: 0 })
  }, hers = (g, r, l, neck) => lance(g, r, l, { P: O, head: O.deck, neck })
  const arms = (g, P) => g.sides((s) => { const o = (l) => l.map(([x, z]) => [x, z * s]); slab(g, o([[-1, 3.6], [1.6, 3.2], [8.4, 12.3], [7.6, 15.6]]), -1, 1.5, P.side, 0.3); slab(g, o([[6.6, 12.2], [22, 12.2], [22, 8.6], [24.4, 8.2], [25.4, 13], [24, 15.4], [7.6, 15.6]]), -0.6, 2.2, P.slab, 0.45); drum(g, 7.8, 1.6, s * 13.8, 2.3, 1.6, P.side, 0.12, 8); hue(g, P.mark, 0.6).box(22.8, 2.3, s * 10.2, 1.6, 0.12, 2.4, { bev: 0 }) })
  const mark = (g, x, y, z, l, w, c = E.mark, k = 0.8) => hue(g, c, k).box(x, y, z, l, 0.12, w, { bev: 0 })
  const dart = (g, k, c, dark) => { slab(g, both([[-2.4 * k, 0.5 * k], [-4.2 * k, 3.4 * k], [-2.8 * k, 4.2 * k], [1.2 * k, 1.5 * k], [5.4 * k, 0.12]]), -0.5, 0.6, c, 0.15); hue(g, dark, 0).box(0.4 * k, 0.6, 0, 2.4 * k, 0.5, 0.9 * k, { bev: 0.05 }) }

  /** An arm of the Hauler, from the pin it turns on: out, along, and in to a pad that takes hold. s: which side; a: how far it stands open; x, z: where the pin is */
  const reach = (g, s, a = 0, x = 0, z = 0) => {
    const c = Math.cos(a), n = Math.sin(a), at = (u, v) => [x + u * c - v * n, s * (z + u * n + v * c)], o = (l) => l.map((q) => at(...q)), on = (u, v, y, r, h, k) => { const [X, Z] = at(u, v); drum(g, X, y, Z, r, h, k, 0.12, 10) }
    slab(g, o([[-1.8, -1], [-0.8, 2], [7.2, 6.2], [16.4, 5.2], [18, 2.8], [18.6, -0.8], [15.6, -1.2], [14.8, 1.8], [8, 2.6], [1.8, -1.6]]), -1, 1.7, O.slab, 0.4); slab(g, o([[0.6, 0.6], [7.4, 4.9], [15.4, 4], [15.9, 2.9], [7.9, 3.6], [1.6, -0.4]]), 1.7, 2.5, O.deck, 0.2); on(0, 0.3, 1.5, 2.1, 1.5, O.side); on(7.6, 4.3, 1.5, 1.7, 1.5, O.side); slab(g, o([[15.4, -0.6], [18.2, -0.2], [18, 1.4], [15.6, 1]]), 1.7, 2.1, O.mark, 0)
  }
  /** an arm of the claw, from the pin it turns on: out, along, and in again to a point */
  const talon = (g, s) => { const o = (l) => l.map(([x, z]) => [x, z * s]); slab(g, o([[-2.6, -1.4], [-2, 3], [4.6, 9.4], [16, 11.4], [24.4, 7.6], [29.4, -3.6], [22.4, 3], [15.4, 5.8], [8, 4.4], [2.4, -1.8]]), -1.4, 2.6, O.slab, 0.5); slab(g, o([[-0.6, 2.4], [5, 8], [15.8, 9.8], [23.2, 6.6], [27, 0.6], [21.4, 5], [15.2, 7.6], [7.2, 6]]), 2.6, 3.5, O.deck, 0.3); drum(g, 0, 2.4, 0, 3, 1.7, O.side, 0.2, 10); drum(g, 15.8, 2.6, s * 8.6, 2.2, 1.6, O.side, 0.2, 8) }

  return {
    // ------------------------------------------------ hers
    /** one of a flight: an arrowhead with a notch behind */
    fighter(g) { dart(g, 1, O.deck, O.dark) },
    /** the one the others follow: half as large again, with two fins */
    leader(g) { dart(g, 1.6, O.deck, O.dark); mark(g, -2.6, 0.7, 0, 3.4, 1, O.mark); g.sides((s) => hue(g, O.slab, 0.1).box(-4.6, 0.6, s * 4.8, 2.6, 1.6, 0.4, { bev: 0 })) },
    /** a fighter that looks outward: it pushes a plate before it as wide as itself */
    guard(g) { slab(g, both([[-3.4, 1], [-3, 1.9], [1.4, 1.3]]), -0.4, 0.8, O.slab, 0.15); slab(g, both([[0.8, 0], [1, 3.4], [2.2, 3.8], [3.2, 2.2], [3.6, 0]]), -0.8, 1.4, O.deck, 0.2) },
    /** nobody sits in it: a cross with a drum at each end */
    drone(g) { for (const a of [PI / 4, -PI / 4]) bar(g, [-Math.cos(a) * 2.7, 0.2, -Math.sin(a) * 2.7], [Math.cos(a) * 2.7, 0.2, Math.sin(a) * 2.7], 0.42, O.slab); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; drum(g, Math.cos(a) * 2.7, -0.3, Math.sin(a) * 2.7, 1.25, 0.9, O.deck, 0.2, 10) } },
    /** two arms and what hangs between them. The load is a piece of its own: `bomb` */
    bomber(g) { pair(g, [[-5, 2.4], [-4.6, 4.2], [3, 4.2], [5.4, 3], [5, 2.2], [2, 2.7]], -0.7, 1.1, O.deck); slab(g, both([[-5.6, 0], [-5.6, 2.8], [-3, 2.8], [-3, 0]]), -0.5, 1.4, O.slab); engine(g, -6.6, 1.6, 1, O.side, O.dark); engine(g, -6.6, -1.6, 1, O.side, O.dark) },
    bomb(g) { edge(g, () => hue(g, O.dark, 0.05).ball(0.6, 0.4, 0, 2.3, 16, 8)); hue(g, O.mark, 0.9).at(0.6, 2.5, 0, 0, () => g.lathe([[1, 0], [0, 0.3]], 12)) },
    /** its bow is a plate, wider than it is long, and it keeps that between them and what is behind it */
    corvette(g) {
      slab(g, both([[-7, 0], [-7, 2.6], [-5.6, 3.4], [4, 3.4], [4, 0]]), -1.2, 1.7, O.side, 0.35); top(g, both([[-6.2, 0], [-6.2, 2.3], [3.4, 2.7], [3.4, 0]]), 1.7, O.deck); slab(g, [[2.6, -9.6], [5, -10], [8.6, -6], [10, 0], [8.6, 6], [5, 10], [2.6, 9.6], [5, 5], [5.8, 0], [5, -5]], -2.4, 4.2, O.slab, 0.5); top(g, [[4.4, -8.8], [5.2, -8.7], [8, -5.2], [9.2, 0], [8, 5.2], [5.2, 8.7], [4.4, 8.8], [6.7, 5], [7.6, 0], [6.7, -5]], 4.2, O.deck, 0.3)
      g.sides((s) => { engine(g, -10, s * 2.1, 1.7, O.slab, O.dark, 0.2); bar(g, [0, 1.4, s * 3], [5, 1.4, s * 6.6], 0.5, O.dark) }); hue(g, O.dark, 0).box(-2, 1.8, 0, 2.2, 0.7, 2.6, { bev: 0.1 })
    },
    /** two engines and a plate to push with: the engines are most of it */
    tug(g) {
      g.sides((s) => { engine(g, -8, s * 3.5, 2.9, O.deck, O.dark, 0.4, 11); hue(g, O.mark, 0.5).spun(-8, 0.4, s * 3.5, [[2.8, 7.4], [2.8, 8.4]], 14) }); slab(g, both([[-4, 0], [-4, 2], [4.6, 2.4], [4.6, 0]]), -1, 1.8, O.side); slab(g, both([[4, 0], [4, 7], [5.2, 7.6], [6.8, 7], [6.8, 0]]), -2, 3, O.slab, 0.4); hue(g, O.dark, 0).box(1.6, 1.9, 0, 2, 0.9, 2.4, { bev: 0.1 })
    },
    /** squat, two great engines and a winch, and two arms before it as long as itself: they close on whatever it takes along (hauler.js) */
    hauler(g) { this.haulerHull(g); for (const s of [1, -1]) reach(g, s, 0.3, 0, 5.8) },
    haulerHull(g) {
      slab(g, both([[-9.4, 0], [-9.4, 5], [-7.8, 7], [0.8, 7], [2.4, 4.6], [2.4, 0]]), -1.6, 2.2, O.side, 0.45); top(g, both([[-8.4, 0], [-8.4, 4.4], [-7.2, 6], [0.2, 6], [1.4, 4.2], [1.4, 0]]), 2.2, O.deck); drum(g, -1.2, 2.2, 0, 2.7, 1.5, O.slab, 0.14, 16); hue(g, O.dark, 0).box(-1.2, 3.75, 0, 3.4, 0.12, 0.8, { bev: 0 })
      g.sides((s) => { engine(g, -9.2, s * 3.6, 2.4, O.slab, O.dark, 0.3, 7); bar(g, [-0.6, 2.6, s * 1.6], [0.2, 2.2, s * 5.4], 0.4, O.dark) })
    },
    haulerArm(g) { reach(g, 1) }, haulerArmToo(g) { reach(g, -1) },
    /** a room with two jaws before it, open: they close on what they board */
    boardingBoat(g) {
      slab(g, both([[-8, 0], [-8, 3.6], [-6.6, 4.8], [0.6, 4.8], [2.4, 3.4], [2.4, 0]]), -1.4, 2.2, O.side, 0.4); top(g, both([[-7, 0], [-7, 3.2], [-6.2, 3.9], [0.2, 3.9], [1.4, 3], [1.4, 0]]), 2.2, O.deck); pair(g, [[-0.6, 4.2], [0.6, 6.4], [5, 7.4], [10, 5.4], [11.6, 1.8], [10.2, 2], [8.4, 4.2], [4.8, 4.9], [1.8, 3]], -0.9, 1.6, O.slab, 0.3); g.sides((s) => { engine(g, -10.4, s * 2.4, 1.5, O.slab, O.dark, 0.3); mark(g, 10.7, 1.6, s * 3, 1, 1.4, O.mark) }); for (let i = 0; i < 4; i++) hue(g, O.dark, 0).box(-5.4 + i * 1.8, 2.35, 0, 0.8, 0.12, 5.2, { bev: 0 })
    },
    /** what it holds a bay shut with: two arms that go round the frame, over the lid, and close on it. Drawn only while it holds (boats.js, grips) */
    clamps: (g) => arms(g, O),
    /** The hook that holds a great ship (claw.js): a block with a drum in it, a beam that goes in over the plates, and two arms, each a piece of its own, that come round from the sides and end in a point. Behind it the eye for its cable */
    claw(g) {
      pair(g, [[-16, 1.5], [-16, 3.4], [-6, 5], [-6, 1.5]], -0.8, 1.8, O.side, 0.3); bar(g, [-13.6, 0.6, -3.2], [-13.6, 0.6, 3.2], 1, O.dark); slab(g, both([[-8.5, 0], [-8.5, 5.4], [-6, 8.2], [4, 8.2], [8, 4.6], [8, 0]]), -1.8, 2.4, O.side, 0.5); top(g, both([[-7.4, 0], [-7.4, 4.8], [-5.4, 7], [3.4, 7], [6.6, 4], [6.6, 0]]), 2.4, O.slab)
      drum(g, -2, 2.6, 0, 4.2, 1.8, O.side, 0.2, 12); hue(g, O.dark, 0).at(-2, 4.5, 0, 0, () => g.lathe([[2.5, 0], [0, 0.1]], 12)); slab(g, both([[3, 0], [3, 2.7], [17, 2.7], [25, 1.9], [33, 0.1]]), 2.6, 5.4, O.deck, 0.5); slab(g, both([[5, 0], [5, 0.7], [16, 0.7], [16, 0]]), 5.4, 5.9, O.dark, 0); g.sides((s) => bar(g, [-1, 2.8, s * 5.4], [9, 3.4, s * 9.6], 0.8, O.dark))
    },
    talon: (g) => talon(g, 1), talonToo: (g) => talon(g, -1),
    /** the drum its cable runs from, on the hull of whoever holds */
    spool(g) { slab(g, both([[-8, 0], [-8, 6.6], [-5, 8.4], [5, 8.4], [8, 6], [8, 0]]), -1.4, 0.8, O.side, 0.4); g.sides((s) => slab(g, [[-5.6, s * 4.4], [-5.6, s * 6.4], [6.4, s * 6.4], [9.4, s * 5], [9.4, s * 4.4]], 0.8, 4.8, O.deck, 0.4)); edge(g, () => hue(g, O.slab, 0.1).pipe([[0, 2.8, -4.4], [0, 2.8, 4.4]], 3.6, 3.6, 10)); for (const z of [-2.6, 0, 2.6]) hue(g, O.dark, 0).box(0, 6.35, z, 4.6, 0.14, 0.7, { bev: 0 }) },
    /** One of her own guns, torn out of its bay with half of its mounts, and two small engines strapped to it (Loose Cannon): the barrels are most of it, as on its card. */
    cannon: (g) => torn(g, 2, 1.7, 15), cannonLong: (g) => torn(g, 1, 2, 21, -3), cannonClose: (g) => torn(g, 4, 1.25, 8.5, 3),
    /** One of his, as a Burglar drags it off */
    hisGun: (g) => torn(g, 2, 1.7, 15, 0, E), hisGunLong: (g) => torn(g, 1, 2, 21, -3, E), hisGunClose: (g) => torn(g, 4, 1.25, 8.5, 3, E),
    /** slim and low, with two fins laid back, and before it on a long neck a horseshoe that takes hold of what it steals */
    burglar(g) {
      slab(g, both([[-11, 0], [-11, 1.7], [-8, 2.7], [1, 2], [4.6, 0.9], [4.6, 0]]), -1, 1.3, O.side, 0.35); top(g, both([[-9.6, 0], [-9.6, 1], [-7.4, 1.6], [0, 1.1], [3, 0.4], [3, 0]]), 1.3, O.slab); pair(g, [[-5.4, 2.2], [-12.6, 6.6], [-15, 6.4], [-10.6, 1.8]], -0.3, 0.6, O.side, 0.12); engine(g, -13, 0, 1.7, O.slab, O.dark, 0.2)
      bar(g, [3, 0.5, 0], [9.6, 0.5, 0], 0.62, O.slab); const U = (r) => Array.from({ length: 9 }, (_, i) => { const a = PI / 2 + i * PI / 8; return [12.6 + Math.cos(a) * r, Math.sin(a) * r] }), arms = (r) => [[16.4, r], ...U(r), [16.4, -r]]; slab(g, [...arms(4.9), ...arms(2.7).reverse()], -0.9, 1.9, O.deck, 0.3); g.sides((s) => mark(g, 15.6, 1.95, s * 3.8, 1.8, 2.2, O.mark, 1))
    },
    /** a block that nobody pushes away, two turrets side by side, and their barrels far out before it */
    frigate(g) {
      slab(g, both([[-10.6, 0], [-10.6, 4.4], [-9, 6.4], [4.6, 6.4], [8, 4], [8, 0]]), -1.8, 2, O.side, 0.45); top(g, both([[-9.6, 0], [-9.6, 4], [-8.4, 5.4], [4.2, 5.4], [7, 3.4], [7, 0]]), 2, O.deck); slab(g, both([[-9, 0], [-9, 2], [-3.4, 2.2], [-3.4, 0]]), 2, 4, O.slab, 0.3)
      g.sides((s) => { drum(g, 1.4, 2.1, s * 3.2, 2.7, 1.7, O.slab, 0.2, 8); for (const d of [-0.85, 0.85]) bar(g, [2.6, 3.1, s * 3.2 + d], [14.4, 3.1, s * 3.2 + d], 0.5, O.side); engine(g, -13.6, s * 3.6, 2.2, O.slab, O.dark, 0.2) })
    },
    /** a ring, and whoever is hurt lies in it. Four arms reach in */
    tender(g) {
      const ring = (r0, r1, y0, y1, c, bev) => { const n = 20, p = (r, i) => [Math.cos(i / n * 2 * PI) * r + 1, Math.sin(i / n * 2 * PI) * r]; for (let i = 0; i < n; i++) edge(g, () => hue(g, c, 0.14).prism([p(r0, i), p(r1, i), p(r1, i + 1), p(r0, i + 1)], y0, y1, { bev })) }
      ring(7.4, 10.6, -1.2, 1.4, O.side, 0); ring(8, 10, 1.4, 1.6, O.deck, 0); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; slab(g, [[8, -0.9], [3, -0.35], [3, 0.35], [8, 0.9]].map(([r, w]) => [1 + Math.cos(a) * r - Math.sin(a) * w, Math.sin(a) * r + Math.cos(a) * w]), 0.4, 1.9, O.slab, 0.1); drum(g, 1 + Math.cos(a) * 9, 1.4, Math.sin(a) * 9, 1.7, 1.2, O.slab, 0.16, 12) }
      slab(g, both([[-13, 0], [-13, 3], [-8, 4.4], [-7.6, 0]]), -1.2, 2.2, O.slab, 0.35); g.sides((s) => engine(g, -15, s * 1.8, 1.4, O.side, O.dark, 0.3))
    },
    /** As large as a frigate and blown up of thin sheet: ribs across a spine, a skin that hangs slack from rib to rib, and at the stern the ribs stand bare. No engine, nothing inside. (The lead, 2026-12-23: its hollow outline was taken for a real ship. Every second sheet is as dark as the space behind it: with all of them lit, one on a phone took his for a Corvette.) */
    decoy(g) {
      const ribs = [[-12, 5.2], [-8, 6.4], [-4, 6.6], [0.4, 6], [4.8, 4.4], [8.8, 2.2]], tip = [12.6, 0.15], up = 3.4, all = [...ribs, tip], sheet = (s, a, b, c) => { const n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])], l = Math.hypot(...n) * Math.sign(n[1] || 1), N = n.map((v) => v / l); if (n[1] > 0) g.tri(a, b, c, N); else g.tri(a, c, b, N) }
      bar(g, [-13.4, up, 0], [tip[0], 0.6, 0], 0.42, O.mark); for (const [x, w] of ribs) g.sides((s) => bar(g, [x, up * (x > 4 ? 0.7 : 1), 0], [x, 0.2, s * w], 0.42, O.mark)); g.sides((s) => bar(g, [ribs[0][0], 0.2, s * ribs[0][1]], [ribs[2][0], 0.2, s * ribs[2][1]], 0.3, O.mark))
      edge(g, () => { for (const s of [-1, 1]) for (let i = 2; i < all.length - 1; i++) { const [x0, w0] = all[i], [x1, w1] = all[i + 1], h = (x) => up * (x > 12 ? 0.18 : x > 4 ? 0.7 : 1) - 0.2, a = [x0, h(x0), 0], b = [x1, h(x1), 0], c = [x1, 0.1, s * w1], d = [x0, 0.1, s * w0], m = [(x0 + x1) / 2, 0.7, s * (w0 + w1) * 0.36]; hue(g, i % 2 ? O.dark : O.side, 0); sheet(s, a, b, m); sheet(s, a, m, d); sheet(s, b, c, m) } })
    },
    /** the longest of hers: a spine, and a torpedo beside it to each side, held off from it */
    destroyer(g) {
      slab(g, both([[-11, 0], [-11, 2], [-9.6, 2.9], [3, 2.6], [13.6, 0.5], [13.6, 0]]), -1.3, 1.7, O.side, 0.35); top(g, both([[-10, 0], [-10, 1.8], [-9, 2.2], [2.8, 1.9], [12, 0.3], [12, 0]]), 1.7, O.deck); slab(g, both([[-7.6, 0], [-7.6, 1.6], [-2.6, 1.6], [-1.4, 0]]), 1.7, 3.6, O.slab); engine(g, -14.4, 0, 2.4, O.slab, O.dark, 0.2)
      g.sides((s) => { for (const x of [-5, 1]) slab(g, [[x - 0.9, s * 2], [x + 0.9, s * 2], [x + 0.9, s * 5.4], [x - 0.9, s * 5.4]], 0, 0.8, O.dark, 0.1); edge(g, () => { hue(g, O.slab, 0.12).spun(-1.4, 0.6, s * 5.8, [[0, -7.6], [1.35, -7.2], [1.35, 5.4]], 12); hue(g, O.mark, 0.9).spun(-1.4, 0.6, s * 5.8, [[1.35, 5.4], [1.1, 7.2], [0, 8.2]], 12) }) })
    },
    /** a block with a rail to each side of it, and the mines sit on the rails */
    minelayerOurs(g) { slab(g, both([[-2.4, 0], [-2.4, 3.8], [6, 3.8], [10.6, 2], [10.6, 0]]), -1.3, 1.9, O.side, 0.4); top(g, both([[-1.6, 0], [-1.6, 3], [5.8, 3], [9.6, 1.5], [9.6, 0]]), 1.9, O.deck); engine(g, -5.4, 0, 2.2, O.slab, O.dark, 0.3); g.sides((s) => { bar(g, [4, 0.2, s * 3.8], [2, 0.2, s * 6.2], 0.6, O.slab); bar(g, [3.4, 0.2, s * 6.2], [-11, 0.2, s * 6.2], 0.5, O.slab); for (let i = 0; i < 4; i++) tin(g, -9.6 + i * 4, 0.6, s * 6.2, 1.35, O.deck, O.dark) }) },
    torpedoOurs: (g) => hers(g, 4.2, 27),
    slowTorpedo: (g) => hers(g, 6.4, 27, -1.6),
    smallTorpedo: (g) => hers(g, 2.7, 17),
    /** An iron mass, as large as a small ship: round, forged in flats, two straps over it and a girdle about it, and an eye behind where the chain is made fast (../her/ball.js) */
    wreckingBall(g) {
      const R = 11, at = (k, r = R) => [Math.cos(k) * r, Math.sin(k) * r]
      hue(g, O.side, 0.06).at(0, 0, 0, PI / 14, () => g.lathe([[0, -R], ...[-1.1, -0.75, -0.36, 0, 0.36, 0.75, 1.1].map((k) => at(k)), [0, R]], 14)) // not in the outline: that is as wide below as at the girdle, and lay over its lower half
      edge(g, () => hue(g, O.slab, 0.12).lathe([[R * 0.98, -2.1], [R * 1.1, -1.7], [R * 1.1, 1.7], [R * 0.98, 2.1]], 28))
      for (const a of [PI / 4, -PI / 4]) hue(g, O.slab, 0.14).at(0, 0, 0, a, () => g.pipe(Array.from({ length: 13 }, (_, i) => { const k = PI * i / 12, [x, y] = at(k, R * 1.015); return [x, y, 0] }), 1.15, 1.15, 5))
      hue(g, O.slab, 0.14).at(0, R - 0.5, 0, 0, () => g.lathe([[3, 0], [2.8, 1.05], [0, 1.05]], 8)) /* flat where the straps cross: with a knob there it was a pot with its lid on (the owner, 2026-12-24: no teakettles) */; for (let i = 0; i < 12; i++) { const a = (i + 0.5) * PI / 6; hue(g, O.deck, 0.25).box(Math.cos(a) * R * 1.1, 0, Math.sin(a) * R * 1.1, 1.5, 1.5, 1.5, { bev: 0.3 }) }
      slab(g, [[-R - 5, -2.6], [-R + 1, -3.4], [-R + 1, 3.4], [-R - 5, 2.6]], -1.6, 1.6, O.deck, 0.5); hue(g, O.dark, 0).box(-R - 3, 1.7, 0, 1.8, 0.3, 2.4, { bev: 0 })
    },
    mineOurs(g) { tin(g, 0, -0.8, 0, 2.6, O.slab, O.deck); hue(g, O.mark, 1.2).at(0, 1.35, 0, 0, () => g.lathe([[1.4, 0], [1.1, 0.5], [0, 0.8]], 12)) },

    // ------------------------------------------------ theirs
    /** one of five: a splinter that flies */
    needle(g) { slab(g, both([[-3.6, 0.3], [-3, 1.9], [-1.2, 0.8], [4.8, 0.05]]), -0.3, 0.5, E.deck, 0.1); mark(g, -1.2, 0.5, 0, 3.4, 0.5) },
    /** two torpedoes as long as itself, and a bar that holds them apart */
    torpedoBoat(g) { slab(g, both([[-7, 0], [-7, 1.7], [-2, 2], [4, 0.9], [4, 0]]), -0.8, 1.5, E.side); top(g, both([[-6.4, 0], [-6.4, 1.1], [-2, 1.4], [3, 0.5], [3, 0]]), 1.5, E.deck); engine(g, -9.4, 0, 1.6, E.slab, E.dark); g.sides((s) => { slab(g, [[-4.4, s * 1.4], [-1.6, s * 1.4], [-0.8, s * 4.6], [-3.2, s * 4.6]], 0, 0.8, E.slab, 0.1); edge(g, () => { hue(g, E.slab, 0.1).spun(0, 0.5, s * 5.2, [[0, -10], [1.25, -9.6], [1.25, 6.4]], 12); hue(g, E.mark, 0.8).spun(0, 0.5, s * 5.2, [[1.25, 6.4], [1.05, 8.8], [0, 10.6]], 12) }) }) },
    /** a lozenge, and a turret on it that looks to the side: it comes alongside to use it. The turret is a piece of its own: `broadside` */
    gunboat(g) { slab(g, both([[-12, 1], [-9, 3.6], [0, 4.6], [8, 2.6], [13, 0.1]]), -1, 1.1, E.side, 0.3); top(g, both([[-11, 0.8], [-8.6, 2.6], [0, 3.6], [7.4, 2], [11, 0.1]]), 1.1, E.deck); g.sides((s) => engine(g, -13.6, s * 2, 1.3, E.slab, E.dark)); mark(g, 9, 1.3, 0, 3.4, 0.7) },
    broadside(g) { drum(g, 0, 0, 0, 3, 1.6, E.deck, 0.2, 8); for (const z of [-1.1, 1.1]) { bar(g, [2, 1, z], [10.4, 1, z], 0.55, E.slab); hue(g, E.mark, 0.9).pipe([[10.2, 1, z], [11, 1, z]], 0.7, 0.7, 8) } mark(g, 0, 1.65, 0, 2.6, 0.8) },
    /** all speed: a needle, two wings laid back, four engines in a row */
    chaser(g) { slab(g, both([[-9, 0], [-9, 1.3], [0, 1.6], [15, 0.1]]), -0.7, 1.1, E.side); top(g, both([[-8, 0], [-8, 0.8], [0, 1], [11, 0.1]]), 1.1, E.deck); pair(g, [[-1, 1.2], [-9.4, 8.4], [-12.2, 8], [-8.6, 1.2]], -0.2, 0.6, E.deck, 0.12); for (const z of [-4.6, -1.6, 1.6, 4.6]) engine(g, -13, z, 1.3, E.slab, E.dark, 0.3, 3.6); mark(g, 3, 1.25, 0, 6, 0.6) },
    /** two rails with nothing between them, as long as it is, and a block at the end of them that feeds them */
    monitor(g) { slab(g, both([[-13, 0], [-13, 4.2], [-11, 5.4], [-5, 5], [-3.4, 2.6], [-3.4, 0]]), -1.2, 2, E.side, 0.35); top(g, both([[-12, 0], [-12, 3.6], [-10.6, 4.4], [-5.4, 4], [-4.4, 2.2], [-4.4, 0]]), 2, E.deck); pair(g, [[-4, 0.9], [-4, 2.5], [14.4, 2.2], [14.4, 0.9]], 0, 1.7, E.slab, 0.15); for (const x of [0, 4.6, 9.2]) slab(g, both([[x, 0], [x, 3], [x + 1.4, 3], [x + 1.4, 0]]), -0.6, 0.2, E.side, 0.1); g.sides((s) => { engine(g, -15.4, s * 2.6, 1.5, E.slab, E.dark); mark(g, 13.4, 1.75, s * 1.55, 1.8, 1.2, E.mark, 1) }); mark(g, -8, 2.2, 0, 4.4, 1) },
    /** a head, and behind it on one string the mines it lays */
    minelayer(g) { slab(g, both([[2.4, 0], [2.4, 2.6], [5, 3.8], [9, 3], [13, 0.4], [13, 0]]), -1, 1.4, E.side, 0.3); top(g, both([[3.2, 0], [3.2, 2], [5.2, 2.9], [8.8, 2.2], [11.6, 0.3], [11.6, 0]]), 1.4, E.deck); bar(g, [3, 0.2, 0], [-13, 0.2, 0], 0.5, E.slab); for (let i = 0; i < 4; i++) tin(g, -12 + i * 4.2, 0, 0, 1.4, E.mark, E.slab); g.sides((s) => engine(g, 0.6, s * 2.4, 1.1, E.slab, E.dark)) },
    /** two hooks before its bow */
    foeClamps: (g) => arms(g, E),
    boarder(g) { slab(g, both([[-10, 0], [-10, 1.6], [-7, 2.8], [3, 2.2], [3, 0]]), -0.9, 1.4, E.side); top(g, both([[-9, 0], [-9, 1.2], [-6.8, 2], [2.4, 1.6], [2.4, 0]]), 1.4, E.deck); pair(g, [[0, 1.8], [2, 4.6], [8, 5.6], [12.4, 3], [13, 0.9], [11.4, 1.2], [10.6, 2.6], [7.4, 4], [3.4, 3.2], [2.4, 1.6]], 0, 1.1, E.deck, 0.15); engine(g, -12.4, 0, 1.7, E.slab, E.dark); g.sides((s) => mark(g, 12.2, 1.1, s * 1.9, 1, 1.6)) },
    /** an axe: the heaviest thing they have, and all of the weight is in the bow */
    breaker(g) { slab(g, both([[-13, 0], [-13, 2.2], [3, 2.4], [3, 0]]), -1.2, 1.6, E.side, 0.3); slab(g, both([[1.6, 0], [1.6, 3], [6, 8.8], [9.4, 9.4], [12.6, 5.4], [13.8, 0]]), -1.8, 2.6, E.side, 0.5); top(g, both([[3, 0], [3, 2.6], [6.6, 7.4], [8.6, 7.8], [10.4, 4.8], [11.2, 0]]), 2.6, E.deck); mark(g, 7, 2.75, 0, 1.2, 10); g.sides((s) => engine(g, -15.6, s * 1.8, 1.6, E.slab, E.dark)) },
    /** a long box with a slot to each side for every one that it sends */
    carrier(g) { slab(g, both([[-17, 0], [-17, 3], [15, 3], [18.6, 1.6], [18.6, 0]]), -1.4, 2, E.side, 0.35); top(g, both([[-16, 0], [-16, 2.2], [14.6, 2.2], [17.4, 1.2], [17.4, 0]]), 2, E.deck); g.sides((s) => { for (let i = 0; i < 6; i++) slab(g, [[-15 + i * 5, s * 2.6], [-12.8 + i * 5, s * 2.6], [-12.8 + i * 5, s * 6.8], [-15 + i * 5, s * 6.8]], -0.8, 1.2, E.slab, 0.12); engine(g, -19.6, s * 1.7, 1.5, E.slab, E.dark) }); for (let i = 0; i < 5; i++) mark(g, -12.4 + i * 5.6, 2.2, 0, 2.8, 0.7) },
    /** a plate that lies across the way, and a small ship behind it that carries it */
    screen(g) { for (const [i, z] of [[0, 0], [1, -7.6], [2, 7.6]]) slab(g, [[4 - (i ? 2.2 : 0), z - 4.1], [7 - (i ? 2.2 : 0), z - 4.1], [7 - (i ? 2.2 : 0), z + 4.1], [4 - (i ? 2.2 : 0), z + 4.1]], -3, 4, E.deck, 0.3); slab(g, both([[-9, 0], [-9, 1.6], [-7, 2.6], [1, 1.8], [1, 0]]), -0.9, 1.4, E.side); g.sides((s) => { bar(g, [-3, 0.4, s * 1.4], [2.6, 0.4, s * 7.6], 0.5, E.slab); mark(g, 3.4, 4.05, s * 7.6, 0.9, 7) }); bar(g, [0, 0.4, 0], [5, 0.4, 0], 0.6, E.slab); mark(g, 5.5, 4.05, 0, 0.9, 7.4); engine(g, -11.4, 0, 1.7, E.slab, E.dark) },
    theirTorpedo: (g) => lance(g, 4.4, 27), theirSlowTorpedo: (g) => lance(g, 6.6, 27, { neck: -1.6 }), theirSmallTorpedo: (g) => lance(g, 2.8, 17),
    theirMine(g) { tin(g, 0, -0.8, 0, 2.5, E.slab, E.deck); hue(g, E.mark, 1.3).at(0, 1.2, 0, 0, () => g.lathe([[1.4, 0], [1, 0.5], [0, 0.8]], 10)) },
    /** the Fort comes later: until then a block as large as it will be */
    fort(g) { slab(g, both([[-60, 40], [-44, 62], [44, 62], [60, 40]]), -2, 9, E.side, 2); slab(g, both([[-46, 30], [-34, 46], [34, 46], [46, 30]]), 9, 16, E.slab, 2); for (const [x, z] of [[0, 46], [-38, -24], [38, -24]]) { drum(g, x, 16, z, 11, 7, E.slab, 0.2, 8); hue(g, E.mark, 1).at(x, 23, z, 0, () => g.lathe([[5, 0], [4, 0.3]], 16)) } },
  }
}

/** What each is, as BOATS of hulls.js has it: how long and wide in units of its own, its engines [x, z, r], its lamps [x, y, z, size, blink].
 *  charged: its lamps burn while it is loaded (boats.js, counts).
 *  swarm: it is so many of one shape, each at a place of its own: { of, at: [[x, z]...], high, loose: how far each strays, ring: they go round }. load: what it carries, shown until it is spent. turns: a turret that looks at what it aims at, and where it stands. still: it goes nowhere by itself. marks: where on it stand the lights that say how many hits it takes, [x, z] each, how high, and how large; whoever is gone with one hit has none */
export const fleet = ({ OURS, THEIRS }) => {
  const h = (long, wide, jets = [], more = {}) => ({ long, wide, light: OURS, lamps: [], jets, ours: true, ...more }), t = (long, wide, jets = [], more = {}) => ({ long, wide, light: THEIRS, lamps: [], jets, ...more }), two = (x, z, r) => [[x, -z, r], [x, z, r]], his = (r, l) => [[-l * 0.47, 0, r]]
  return {
    fighters: h(27, 25, [], { swarm: { of: 'fighter', at: [[8, 0], [0, -8.4], [-0.6, 8.6], [-9, -1.2]], high: 5, loose: 1.1, burns: [-3.4, 1.5] } }),
    leadFlight: h(27, 27, [], { swarm: { of: 'fighter', lead: 'leader', at: [[5, 0], [-6, -9], [-6, 9]], high: 5, loose: 0.5, burns: [-3.6, 1.7] } }),
    guardFlight: h(26, 26, [], { swarm: { of: 'guard', at: Array.from({ length: 5 }, (_, i) => [Math.cos(i * PI / 2.5) * 9, Math.sin(i * PI / 2.5) * 9]), high: 5, loose: 0, ring: 0.35, burns: [-3.6, 1.1] } }),
    drones: h(25, 25, [], { swarm: { of: 'drone', at: [[6.6, 6.6], [6.6, -6.6], [-6.6, 6.6], [-6.6, -6.6]], high: 4, loose: 0.3, burns: [0, 0] } }),
    bombers: h(27, 27, [], { load: true, swarm: { of: 'bomber', load: 'bomb', at: [[7, 0], [-6, -8.6], [-6, 8.6]], high: 4, loose: 0.4, burns: [-6.8, 2] } }),
    corvette: h(20, 20, two(-10, 2.1, 1.7), { marks: { at: [[-4.8, -1.35], [-4.8, 1.35]], y: 2, size: [2.8, 1.8] } }), tug: h(16, 15.2, two(-8, 3.5, 2.9)), boardingBoat: h(22, 14.8, two(-10.4, 2.4, 1.5)), frigate: h(28, 12.8, two(-13.6, 3.6, 2.2), { marks: { at: [[-7.7, -1.1], [-7.7, 1.1], [-4.9, -1.1], [-4.9, 1.1]], y: 4.3, size: [2.1, 1.6] } }), ...Object.fromEntries([['cannon', 0, 8.5, 15, [-2.3, 2.3]], ['cannonLong', -3, 6.8, 18, [0]], ['cannonClose', 3, 10.4, 11.5, [-5, -1.7, 1.7, 5]]].map(([id, x, z, end, at]) => [id, h(30, 20, two(-9.4 + x, z, 1.6), { charged: true, lamps: at.map((q) => [end + 0.4, 1.4, q, 1.5, 0]), marks: { at: [[-6.6 + x, -1.5], [-6.6 + x, 1.5]], y: 3.2, size: [1.4, 2] } })])), burglar: h(32, 13, [[-13, 0, 1.7]]), hauler: h(31, 29, two(-9.4, 3.6, 2.4), { marks: { at: [[-6, -1.5], [-6, 1.5]], y: 2.5, size: [2.4, 2] } }), tender: h(27, 21, two(-15, 1.8, 1.4), { marks: { at: [[-10.4, -1.5], [-10.4, 1.5]], y: 2.5, size: [2.8, 2] } }), claw: h(36, 34, []), decoy: h(27, 13.4, [], { lamps: [[-13.4, 3.6, 0, 1.3, 2], [12.6, 1, 0, 1.3, 3.1]], marks: { at: [[-3.6, 0], [-0.2, 0], [3.2, 0]], y: 3.9, size: [2.4, 1.6] } }), destroyer: h(28, 14.4, [[-14.4, 0, 2.4]], { marks: { at: [[-6.6, 0], [-4.5, 0], [-2.4, 0]], y: 3.9, size: [1.6, 2.3] } }), minelayerOurs: h(24, 17, [[-5.4, 0, 2.2]]),
    torpedoOurs: h(27, 13, his(4.2, 27), { burns: 0.6 }), slowTorpedo: h(27, 19.8, two(-12.7, 3.4, 3.3), { burns: 0.5, marks: { at: [[-9, 0], [-5.4, 0]], y: 3.4, size: [1.9, 9.2] } }), smallTorpedo: h(17, 8.4, his(2.7, 17), { burns: 0.6 }), wreckingBall: h(24, 24, [], { still: true }), mineOurs: h(9, 9, [], { still: true, lamps: [[0, 2.4, 0, 1.5, 2.2]] }),
    flight: t(27, 23, [], { swarm: { of: 'needle', at: [[9, 0], [2, -5], [2, 5], [-6, -9.6], [-6, 9.6]], high: 4, loose: 0.3, burns: [-3.6, 1.2] } }),
    torpedoBoat: t(21, 13, [[-9.4, 0, 1.6]]), gunboat: t(26, 9.2, two(-13.6, 2, 1.3), { turns: { of: 'broadside', at: [-1, 1.2, 0], side: true } }), chaser: t(28, 16.8, [-4.6, -1.6, 1.6, 4.6].map((z) => [-13, z, 1.3])), monitor: t(30, 10.8, two(-15.4, 2.6, 1.5)), minelayer: t(27, 7.6, two(0.6, 2.4, 1.1)), boarder: t(26, 11.2, [[-12.4, 0, 1.7]]), breaker: t(30, 18.8, two(-15.6, 1.8, 1.6)), carrier: t(38, 13.6, two(-19.6, 1.7, 1.5)), screen: t(19, 23.4, [[-11.4, 0, 1.7]]),
    hisGun: t(30, 12), hisGunLong: t(32, 10), hisGunClose: t(25, 16),
    theirTorpedo: t(27, 9.9, his(4.4, 27), { burns: 0.6 }), theirSlowTorpedo: t(27, 15.2, two(-12.7, 3.5, 3.4), { burns: 0.5, marks: { at: [[-9, 0], [-5.4, 0]], y: 3.4, size: [1.9, 9.4] } }), theirSmallTorpedo: t(17, 6.3, his(2.8, 17), { burns: 0.6 }), // `burns`: how hard its engines burn while it waits
    theirMine: t(8.6, 8.6, [], { still: true, lamps: [[0, 2.2, 0, 1.4, 2.6]] }), fort: t(120, 124, [], { still: true, big: true }),
  }
}
