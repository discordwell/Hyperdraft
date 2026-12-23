// fleet.js: the small ships of both sides, what they send and what they lay. Each looks like its work, from above, at the size of a cell on a phone.
// HERS ARE PALE AND HEAVY: broad, thick, cut out of slabs as she is. THEIRS ARE DARK, LONG, NARROW AND LOW: they are built to lie in a crack. Nobody has to read which is which.
// Bow to +x, port -z, one unit twenty metres, the ice at y = 0. hulls.js draws them, ../pieces/boats.js moves them, models.js has their names.
const PI = Math.PI, both = (o) => [...o, ...o.slice().reverse().map(([x, z]) => [x, -z])]

/** the paint of both sides, in one place, so that another manner is one change */
export const PAINT = {
  ours: { side: '#aab4bd', deck: '#e4e9ec', slab: '#c6ced5', dark: '#3a444f', mark: '#f2b92e' },
  theirs: { side: '#0d131b', deck: '#1c2632', slab: '#2b3846', dark: '#05080c', mark: '#3fa9ff' },
}
const { ours: O, theirs: E } = PAINT

/** shapes(hue): every shape is f(g). The shapes in `edge` belong to the outline of a ship, so that it stands off whatever it lies on */
export const shapes = (hue) => {
  const edge = (g, f) => { const was = g.rim; g.rim = false; f(); g.rim = was }
  const slab = (g, o, y0, y1, c, bev = 0.25) => hue(g, c, 0.12).prism(both(o), y0, y1, { bev })
  const drum = (g, x, y, z, r, h, c, shine = 0.12, seg = 16) => hue(g, c, shine).at(x, y, z, 0, () => g.lathe([[r, 0], [r, h * 0.8], [r * 0.86, h], [0, h]], seg))
  const barrel = (g, a, b, r, c = O.dark) => { hue(g, c, 0.05).pipe([a, b], r, r * 0.9, 8) }
  /** a hull of hers: a wall of a side, a deck a little inside it */
  const ours = (g, o, top) => { edge(g, () => slab(g, o, -1.2, top, O.side, 0.35)); hue(g, O.deck, 0.18).prism(both(o.map(([x, z]) => [x * 0.95, Math.max(0, z - 0.45)])), top, top + 0.12, { bev: 0 }) }
  /** a hull of theirs: a splinter */
  const theirs = (g, long, beam, bow = 0.5, stern = 0.35, top = 0.9) => { const o = [[-long / 2, beam * 0.12], [-long * (0.5 - stern * 0.5), beam * 0.42], [-long * 0.08, beam / 2], [long * (0.5 - bow * 0.55), beam * 0.36], [long / 2, 0.05]]; edge(g, () => slab(g, o, -0.9, top, E.side, 0.2)); hue(g, E.deck, 0.15).prism(both(o.map(([x, z]) => [x * 0.96, Math.max(0, z - 0.25)])), top, top + 0.08, { bev: 0 }); return o }
  const mark = (g, x, y, z, l, w, c = E.mark, k = 1.1) => hue(g, c, k).box(x, y, z, l, 0.1, w, { bev: 0 })
  /** a small tower of theirs, laid back */
  const fin = (g, x, y, l, h, w) => hue(g, E.slab, 0.15).prism(both([[x - l / 2, w * 0.4], [x - l * 0.1, w / 2], [x + l / 2, w * 0.12]]), y, y + h, { bev: 0.08 })
  const tin = (g, x, y, z, s = 1, c = O.side, h = O.dark) => { drum(g, x, y, z, 1.05 * s, 0.8 * s, c, 0.2, 12); for (let i = 0; i < 6; i++) { const a = i * PI / 3; hue(g, h, 0).pipe([[x + Math.cos(a) * 0.9 * s, y + 0.4 * s, z + Math.sin(a) * 0.9 * s], [x + Math.cos(a) * 1.5 * s, y + 0.4 * s, z + Math.sin(a) * 1.5 * s]], 0.14 * s, 0.14 * s, 4) } }
  const fish = (g, r, l, side, nose, ring) => { edge(g, () => hue(g, side, 0.2).spun(0, 0, 0, [[0, -l / 2], [r * 0.55, -l / 2], [r, -l * 0.36], [r, l * 0.2]], 12)); hue(g, nose, 0.9).spun(0, 0, 0, [[r, l * 0.2], [r, l * 0.3], [r * 0.8, l * 0.42], [0.05, l / 2]], 12); hue(g, ring, 0.4).spun(0, 0, 0, [[r * 1.06, -l * 0.1], [r * 1.06, 0]], 12); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; edge(g, () => hue(g, side, 0.1).pipe([[-l * 0.42, 0, 0], [-l * 0.5, Math.sin(a) * r * 1.7, Math.cos(a) * r * 1.7]], 0.2, 0.16, 4)) } }

  return {
    // ------------------------------------------------ hers
    /** one of a swarm: a dart with two short wings */
    fighter(g) { edge(g, () => slab(g, [[-2.2, 1.7], [-1.2, 2], [0.4, 0.75], [2.9, 0.08]], -0.35, 0.4, O.deck, 0.12)); hue(g, O.dark, 0).box(-0.2, 0.4, 0, 1.5, 0.4, 0.6, { bev: 0.05 }) },
    /** the one the others follow: twice as large, two fins */
    leader(g) { edge(g, () => slab(g, [[-4.2, 2.6], [-3, 3.6], [0.4, 1.5], [5, 0.1]], -0.5, 0.7, O.deck, 0.2)); hue(g, O.mark, 0.6).prism(both([[-3, 0.5], [2.4, 0.5], [4, 0.05]]), 0.7, 0.95, { bev: 0 }); g.sides((s) => hue(g, O.slab, 0.1).box(-3, 0.6, s * 2.6, 1.8, 1.2, 0.25, { bev: 0 })) },
    /** a fighter that looks outward: a dart with a round shield before it */
    guard(g) { edge(g, () => slab(g, [[-1.8, 0.9], [0.8, 0.9], [1.4, 2.2], [2.3, 2], [2.6, 0.2]], -0.4, 0.6, O.deck, 0.12)); hue(g, O.mark, 0.6).box(1.9, 0.6, 0, 0.4, 0.15, 3.4, { bev: 0 }) },
    /** nobody sits in it: a cross with a drum at each end */
    drone(g) { edge(g, () => { hue(g, O.dark, 0.1).box(0, 0, 0, 3.2, 0.35, 0.5, { bev: 0 }).box(0, 0, 0, 0.5, 0.35, 3.2, { bev: 0 }); for (const [x, z] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) drum(g, x, -0.1, z, 0.75, 0.6, O.deck, 0.2, 10) }) },
    /** two booms and what hangs between them. The load is a piece of its own: `bomb` */
    bomber(g) { edge(g, () => { g.sides((s) => slab2(g, [[-4.6, 1.9], [-4.2, 3], [2.8, 3.2], [4.6, 2.5], [4.4, 1.9]], s, -0.5, 0.9, O.deck)); hue(g, O.slab, 0.12).box(-3.4, -0.3, 0, 2, 1.1, 4.2, { bev: 0.1 }) }); hue(g, O.dark, 0).box(-3.4, 0.8, 0, 1, 0.5, 1.4, { bev: 0.05 }) },
    bomb(g) { edge(g, () => hue(g, O.dark, 0.05).ball(0.9, 0.5, 0, 2.05, 16, 8)); hue(g, O.mark, 0.8).at(0.9, 2.3, 0, 0, () => g.lathe([[0.95, 0], [0.6, 0.3], [0, 0.35]], 12)) },
    /** its bow is a wall, wider than it is long, and it keeps that between them and what is behind it */
    corvette(g) {
      ours(g, [[-9.5, 2.6], [-8.6, 3.2], [2.2, 3.4], [4.4, 5]], 1.5); edge(g, () => hue(g, O.slab, 0.14).prism([[3.6, -8.6], [5.4, -8.8], [8.2, -5], [9, 0], [8.2, 5], [5.4, 8.8], [3.6, 8.6], [5.6, 4.6], [6, 0], [5.6, -4.6]], -1.2, 4.4, { bev: 0.4 })); hue(g, O.mark, 0.5).prism([[6.6, -5], [7.3, -4.9], [8, 0], [7.3, 4.9], [6.6, 5], [7.2, 0]], 4.4, 4.55, { bev: 0 })
      hue(g, O.slab, 0.15).box(-4.6, 1.6, 0, 5, 1.6, 3.8, { bev: 0.2 }); hue(g, O.dark, 0).box(-3, 3.2, 0, 1.6, 0.6, 2.4, { bev: 0.1 }); g.sides((s) => barrel(g, [0, 2.4, s * 2], [4, 2.8, s * 2.2], 0.32))
    },
    /** a nose and an engine */
    tug(g) {
      edge(g, () => { slab(g, [[-6.4, 3.2], [-5.6, 3.9], [2.6, 3.4], [4, 2.8]], -1.2, 1.6, O.side, 0.3); hue(g, O.dark, 0.05).prism([[3.2, -4.2], [4.8, -4.4], [6.4, -2.6], [6.9, 0], [6.4, 2.6], [4.8, 4.4], [3.2, 4.2], [4.2, 0]], -0.9, 2.5, { bev: 0.3 }) })
      g.sides((s) => { hue(g, O.deck, 0.2).spun(-3.2, 2.1, s * 1.75, [[0, -3.6], [1.35, -3.4], [1.5, -1], [1.5, 2.4], [1.1, 3.2], [0, 3.3]], 12); hue(g, O.mark, 0.6).spun(-3.2, 2.1, s * 1.75, [[1.56, -0.4], [1.56, 0.4]], 12) }); hue(g, O.dark, 0).box(1.8, 1.6, 0, 1.5, 1.7, 2, { bev: 0.1 })
    },
    /** open from end to end, sledges in two rows, and at the bow two jaws that hold on to what it lies against */
    boardingBoat(g) {
      edge(g, () => { g.sides((s) => slab2(g, [[-7.6, 2], [-7.4, 3.4], [5, 3.4], [8.6, 2.6], [9.4, 1.3], [7.6, 1.6], [4.6, 2]], s, -1.1, 2, O.side)); hue(g, O.slab, 0.1).box(-7, -1.1, 0, 1.4, 3.6, 6, { bev: 0.2 }) }); hue(g, O.dark, 0).box(-1.2, -0.5, 0, 11.6, 0.6, 4, { bev: 0 })
      for (let i = 0; i < 6; i++) g.sides((s) => hue(g, i % 2 ? O.mark : O.deck, 0.5).box(-5.2 + i * 1.75, 0.1, s * 1, 1.1, 0.7, 1, { bev: 0.05 }))
    },
    /** two turrets as large as houses on a hull that nobody pushes away */
    frigate(g) {
      ours(g, [[-13.4, 3.4], [-12, 4.6], [6, 4.8], [11.6, 2.8], [13.6, 0.4]], 1.8); hue(g, O.slab, 0.15).box(-1.6, 1.9, 0, 6.4, 1.5, 6, { bev: 0.25 }).box(-1.8, 3.4, 0, 3.8, 1.3, 3.6, { bev: 0.2 }); hue(g, O.dark, 0).box(0.5, 4.7, 0, 0.8, 0.5, 2.8, { bev: 0.05 })
      for (const [x, d] of [[5.6, 1], [-8.4, -1]]) { drum(g, x, 1.9, 0, 2.7, 1.9, O.deck, 0.2, 8); edge(g, () => g.sides((s) => barrel(g, [x + d * 1.4, 3.1, s * 0.95], [x + d * 7.6, 3.5, s * 0.95], 0.42))) } hue(g, O.mark, 0.5).box(10.4, 1.9, 0, 1, 0.12, 4.4, { bev: 0 })
    },
    /** three round tanks in a row on a broad raft, and an arm to each side */
    tender(g) {
      ours(g, [[-10, 5], [-9, 5.8], [8, 5.8], [10, 4.4]], 1.2); for (let i = 0; i < 3; i++) { drum(g, -6 + i * 5.6, 1.3, 0, 2.6, 2, O.slab, 0.16, 18); hue(g, O.mark, 0.6).at(-6 + i * 5.6, 3.32, 0, 0, () => g.lathe([[1.5, 0], [0.9, 0.05]], 16)) }
      edge(g, () => g.sides((s) => { barrel(g, [2.6, 2, s * 4.4], [6, 3.4, s * 9.2], 0.4, O.dark); barrel(g, [-7, 2, s * 4.4], [-4, 3.4, s * 9.2], 0.4, O.dark) }))
    },
    /** a frame and nothing in it, as long as a frigate, with a mirror for every eye */
    decoy(g) {
      edge(g, () => { const o = [[-12.4, 3], [-10.6, 4.4], [6, 4.4], [12.6, 0.3]]; g.sides((s) => o.slice(1).forEach(([x, z], i) => barrel(g, [o[i][0], 0.7, o[i][1] * s], [x, 0.7, z * s], 0.42, O.deck))); barrel(g, [-12.4, 0.7, -3], [-12.4, 0.7, 3], 0.42, O.deck); for (const x of [-5.4, 1.2]) barrel(g, [x, 0.7, -4.4], [x, 0.7, 4.4], 0.3, O.deck); hue(g, O.slab, 0.1).box(-9, -0.8, 0, 3, 1.8, 2.6, { bev: 0.15 }) })
      for (const x of [-5.4, 1.2, 6.6]) hue(g, O.mark, 1.4).at(x, 1, 0, 0, () => g.lathe([[1.1, 0], [0, 1.7]], 4))
    },
    /** the longest of hers: two torpedoes lie along its deck and look ahead */
    destroyer(g) {
      ours(g, [[-14.6, 2.4], [-13.4, 3.4], [4, 3.6], [11, 1.9], [15, 0.15]], 1.6); hue(g, O.slab, 0.15).box(-7, 1.7, 0, 6.6, 1.5, 4.2, { bev: 0.25 }).box(-7.6, 3.2, 0, 3.4, 1.2, 2.6, { bev: 0.15 }); drum(g, -12, 1.7, 0, 1.5, 1.3, O.deck, 0.2, 8); edge(g, () => barrel(g, [-12.6, 2.5, 0], [-16.6, 2.8, 0], 0.32))
      g.sides((s) => { hue(g, O.dark, 0.05).spun(1.6, 2.5, s * 1.25, [[0, -4.6], [0.85, -4.6], [0.85, 4.2], [0.7, 5], [0, 5]], 10); hue(g, O.mark, 0.9).spun(1.6, 2.5, s * 1.25, [[0.72, 4.6], [0.5, 5.9], [0, 6.2]], 10) })
    },
    /** open at the stern, and what it lays stands ready in two rows */
    minelayerOurs(g) { ours(g, [[-10.4, 4.6], [5, 4.4], [9, 2.6], [10.4, 0.4]], 1.2); hue(g, O.slab, 0.15).box(4.2, 1.3, 0, 3, 2, 5, { bev: 0.25 }); hue(g, O.dark, 0).box(5.2, 3.3, 0, 0.8, 0.5, 3.6, { bev: 0.05 }).box(-5, 1.3, 0, 11.4, 0.1, 6.6, { bev: 0 }); g.sides((s) => { for (let i = 0; i < 4; i++) tin(g, -9 + i * 3, 1.4, s * 1.75, 1, O.mark, O.dark) }) },
    torpedoOurs: (g) => fish(g, 1.15, 14, O.side, O.mark, O.dark),
    slowTorpedo: (g) => { fish(g, 2.3, 15, O.side, O.mark, O.dark) },
    smallTorpedo: (g) => fish(g, 0.8, 9, O.side, O.mark, O.dark),
    mineOurs(g) { edge(g, () => tin(g, 0, -0.5, 0, 2.3, O.slab, O.deck)); hue(g, O.mark, 1.2).at(0, 1.35, 0, 0, () => g.lathe([[1.2, 0], [1, 0.5], [0, 0.8]], 12)) },

    // ------------------------------------------------ theirs
    /** one of five: a splinter that flies */
    needle(g) { edge(g, () => slab(g, [[-2.8, 0.35], [-1.6, 1.15], [-0.6, 0.45], [3.8, 0.05]], -0.25, 0.35, E.side, 0.08)); mark(g, -0.4, 0.36, 0, 2.4, 0.34) },
    /** what it sends hangs outside on both sides, and it is hardly more than that */
    torpedoBoat(g) { theirs(g, 22, 2.4, 0.5, 0.3); fin(g, -4, 0.95, 4, 1.1, 1.3); edge(g, () => g.sides((s) => hue(g, E.slab, 0.1).spun(1, 0.9, s * 1.75, [[0, -4.6], [0.55, -4.4], [0.55, 3]], 8))); g.sides((s) => hue(g, E.mark, 1.2).spun(1, 0.9, s * 1.75, [[0.55, 3], [0.5, 4], [0, 4.9]], 8)) },
    /** its guns look over its side, for it comes alongside to use them. The turret is a piece of its own: `broadside` */
    gunboat(g) { theirs(g, 25, 3.6, 0.42, 0.3, 1.1); fin(g, -6.4, 1.15, 5, 1.3, 1.8); hue(g, E.slab, 0.1).box(8, 1.1, 0, 3, 0.3, 1.2, { bev: 0.05 }) },
    broadside(g) { drum(g, 0, 0, 0, 1.75, 1.3, E.slab, 0.2, 8); edge(g, () => { for (const z of [-0.7, 0.7]) barrel(g, [1, 0.8, z], [6.6, 1, z], 0.36, E.side) }); for (const z of [-0.7, 0.7]) hue(g, E.mark, 1.2).pipe([[6.4, 1, z], [7.1, 1.02, z]], 0.42, 0.42, 8) },
    /** all speed: a needle with four drives in a row at its stern */
    chaser(g) { theirs(g, 28, 2, 0.6, 0.2, 0.8); fin(g, -5, 0.85, 7, 0.9, 1.1); edge(g, () => { for (const s of [-1, 1]) { hue(g, E.side, 0.1).prism([[-13.4, s * 0.4], [-13.6, s * 3.3], [-11.2, s * 3], [-7.4, s * 0.7]], -0.2, 0.5, { bev: 0.08 }); for (const z of [1.3, 2.7]) hue(g, E.slab, 0.1).spun(-12.6, 0.5, s * z, [[0, -1.6], [0.6, -1.5], [0.6, 1.4], [0, 1.6]], 8) } }); barrel(g, [6, 1.2, 0], [11, 1.3, 0], 0.26, E.slab); mark(g, 3, 0.9, 0, 5, 0.4) },
    /** one gun, half as long as itself, and nothing else on it */
    monitor(g) { theirs(g, 24, 4.6, 0.3, 0.3, 1); drum(g, -3.4, 1.05, 0, 2.5, 1.8, E.slab, 0.16, 8); edge(g, () => { barrel(g, [-1.6, 2.2, 0], [12.4, 2.6, 0], 0.85, E.slab); barrel(g, [12.2, 2.6, 0], [14.4, 2.66, 0], 1.15, E.side) }); hue(g, E.mark, 1.2).pipe([[14.3, 2.66, 0], [14.7, 2.67, 0]], 0.95, 0.95, 10); hue(g, E.mark, 0.9).box(-3.4, 2.9, 0, 2.2, 0.12, 0.5, { bev: 0 }) },
    minelayer(g) { theirs(g, 26, 3, 0.4, 0.1); fin(g, 5, 0.95, 4, 1.2, 1.7); for (let i = 0; i < 6; i++) tin(g, -11 + i * 2.5, 0.95, 0, 0.78, E.mark, E.slab) },
    /** two hooks before its bow */
    boarder(g) { theirs(g, 18, 2.6, 0.35, 0.3); fin(g, -3.4, 0.95, 4, 0.9, 1.4); edge(g, () => g.sides((s) => { barrel(g, [5.4, 0.9, s * 0.8], [9.4, 0.9, s * 3], 0.45, E.slab); barrel(g, [9.4, 0.9, s * 3], [12.6, 0.9, s * 2.6], 0.42, E.slab); barrel(g, [12.6, 0.9, s * 2.6], [13, 0.9, s * 0.9], 0.36, E.slab); mark(g, 12.8, 1.2, s * 1.7, 0.7, 1.5) })) },
    /** an axe: the heaviest thing they have, and all of the weight is in the bow */
    breaker(g) { edge(g, () => { slab(g, [[-15, 1.5], [-13, 2.6], [2, 2.8], [5, 4.6], [12, 5.4], [15.6, 3.8], [16.4, 0]], -1.2, 1.5, E.side, 0.35); slab(g, [[4.6, 3.6], [11.6, 4.5], [15, 3], [15.6, 0]], 1.5, 3, E.slab, 0.4) }); hue(g, E.mark, 1).prism([[14, -3.6], [15.2, -3], [15.9, 0], [15.2, 3], [14, 3.6], [15, 0]], 3, 3.12, { bev: 0 }); fin(g, -6, 1.55, 6, 1.5, 2.4); for (let i = 0; i < 3; i++) hue(g, E.dark, 0).box(-2 + i * 2, 1.5, 0, 1, 0.25, 3.8, { bev: 0 }) },
    /** a deck and nothing on it but what it sends */
    carrier(g) { edge(g, () => slab(g, [[-20, 3], [-19, 4], [14, 4], [20, 2.4]], -1.2, 1.9, E.side, 0.3)); hue(g, E.deck, 0.2).prism(both([[-19.4, 3.5], [13.8, 3.5], [19.4, 2]]), 1.9, 2, { bev: 0 }); for (let i = 0; i < 9; i++) mark(g, -16 + i * 4, 2.02, 0, 2.2, 0.35); for (let i = 0; i < 4; i++) hue(g, E.dark, 0).box(-14 + i * 6.4, 1.98, -2, 4, 0.1, 1.6, { bev: 0 }); edge(g, () => hue(g, E.slab, 0.15).prism([[-6, 3.2], [2, 3.2], [1, 4.8], [-5, 4.8]], 1.9, 4.6, { bev: 0.2 })) },
    /** a wall on a keel. It lies across the way and shows its flat side */
    screen(g) { theirs(g, 26, 1.8, 0.3, 0.3, 0.5); edge(g, () => { hue(g, E.slab, 0.2).box(0, 0.4, 0, 21, 5.4, 0.8, { bev: 0.15 }); for (const x of [-7, 0, 7]) g.sides((s) => barrel(g, [x, 3.6, s * 0.3], [x, 0.2, s * 2.6], 0.3, E.side)) }); hue(g, E.mark, 1).box(0, 5.8, 0, 20, 0.14, 0.4, { bev: 0 }) },
    theirTorpedo: (g) => fish(g, 0.75, 12, E.slab, '#ffffff', E.mark),
    theirMine(g) { edge(g, () => tin(g, 0, -0.5, 0, 2.1, E.side, E.slab)); hue(g, E.mark, 1.4).at(0, 1.2, 0, 0, () => g.lathe([[1.1, 0], [0.9, 0.5], [0, 0.8]], 10)) },
    /** the Fort and the Other One come later: until then a block each, as large as they will be */
    fort(g) { edge(g, () => { slab(g, [[-60, 40], [-44, 62], [44, 62], [60, 40]], -2, 9, E.side, 2); slab(g, [[-46, 30], [-34, 46], [34, 46], [46, 30]], 9, 16, E.slab, 2) }); for (const [x, z] of [[0, 46], [-38, -24], [38, -24]]) { drum(g, x, 16, z, 11, 7, E.slab, 0.2, 8); hue(g, E.mark, 1).at(x, 23, z, 0, () => g.lathe([[5, 0], [4, 0.3]], 16)) } },
    otherOne(g) { edge(g, () => { slab(g, [[-172, 34], [-160, 56], [90, 56], [174, 3]], -8, 18, E.side, 3); slab(g, [[-150, 24], [-140, 40], [70, 40], [140, 5]], 18, 30, E.slab, 3) }); for (let i = 0; i < 3; i++) g.sides((s) => hue(g, E.mark, 1).box(-90 + i * 90, 18.2, s * 50, 40, 0.4, 5, { bev: 0 })) },
  }
  function slab2(g, o, s, y0, y1, c, bev = 0.2) { hue(g, c, 0.12).prism(o.map(([x, z]) => [x, z * s]), y0, y1, { bev }) }
}

/** What each is, as BOATS of hulls.js has it: how long and wide in units of its own, its lamps [x, y, z, size, blink], its screws [x, z, size], its lane [long, wide].
 *  swarm: it is so many of one shape, each at a place of its own: { of, at: [[x, z]...], high, loose: how far each strays, ring: they go round }. load: what it carries, shown until it is spent. turns: a turret that looks at what it aims at, and where it stands */
export const fleet = ({ OURS, THEIRS }) => {
  const h = (long, wide, wake, more = {}) => ({ long, wide, light: OURS, lamps: [], jets: [[-long / 2, 0, 0.8]], wake: wake && [wake, wide * 0.42], ours: true, ...more }), t = (long, wide, wake, more = {}) => ({ long, wide, light: THEIRS, lamps: [[-long * 0.2, 2.2, 0, 0.5]], jets: [[-long / 2, 0, 0.7]], wake: wake && [wake, wide * 0.5], ...more })
  return {
    fighters: h(24, 20, 0, { jets: [], swarm: { of: 'fighter', at: [[9, 1], [4, -6.5], [3, 5.5], [-1.5, -0.5], [-5, -8], [-6.5, 7.5], [-10, -2.5]], high: 5, loose: 1.7 } }),
    leadFlight: h(24, 20, 0, { jets: [], swarm: { of: 'fighter', lead: 'leader', at: [[7, 0], [0, -5.5], [0, 5.5], [-6, -10], [-6, 10]], high: 5, loose: 0.6 } }),
    guardFlight: h(22, 22, 0, { jets: [], swarm: { of: 'guard', at: Array.from({ length: 6 }, (_, i) => [Math.cos(i * PI / 3) * 9.5, Math.sin(i * PI / 3) * 9.5]), high: 5, loose: 0, ring: 0.35 } }),
    drones: h(22, 14, 0, { jets: [], swarm: { of: 'drone', at: [-6, 6].flatMap((x) => [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]].map(([a, b]) => [x + a * 1.1, b * 1.1])), high: 4, loose: 0 } }),
    bombers: h(22, 22, 0, { jets: [], load: true, swarm: { of: 'bomber', load: 'bomb', at: [[6, 0], [-5, -8], [-5, 8]], high: 4, loose: 0.5 } }),
    corvette: h(18.5, 17.6, 40), tug: h(13.4, 8.8, 30, { jets: [[-7, -1.8, 1.1], [-7, 1.8, 1.1]] }), boardingBoat: h(17, 6.8, 34), frigate: h(28, 9.6, 50), tender: h(20, 11.6, 34), decoy: h(26, 9, 0, { jets: [], lamps: [[-5.4, 2.6, 0, 1.4, 2], [1.2, 2.6, 0, 1.4, 2.6], [6.6, 2.6, 0, 1.4, 3.1]] }), destroyer: h(30, 7.2, 60), minelayerOurs: h(21, 9.2, 40),
    torpedoOurs: h(14, 2.6, 90, { wake: [90, 1.3] }), slowTorpedo: h(15, 4.8, 60, { wake: [60, 2.4] }), smallTorpedo: h(9, 1.8, 70, { wake: [70, 0.9] }), mineOurs: h(7, 7, 0, { jets: [], still: true, lamps: [[0, 2.4, 0, 1.5, 2.2]] }),
    flight: t(20, 14, 0, { jets: [], lamps: [], swarm: { of: 'needle', at: [[8, 0], [2.5, -4], [2.5, 4], [-3, -8], [-3, 8]], high: 4, loose: 0.3 } }),
    torpedoBoat: t(22, 4.6, 44), gunboat: t(25, 3.6, 46, { turns: { of: 'broadside', at: [1.6, 1.2, 0], side: true } }), chaser: t(28, 6.6, 90, { jets: [[-14, -2.7, 0.7], [-14, -1.3, 0.7], [-14, 1.3, 0.7], [-14, 2.7, 0.7]] }), monitor: t(26, 4.6, 40), minelayer: t(26, 3, 44), boarder: t(22, 6, 44), breaker: t(31, 10.8, 40, { breaks: true, wake: [50, 5] }), carrier: t(40, 9.6, 60), screen: t(26, 5.2, 34),
    theirTorpedo: t(12, 1.5, 86, { wake: [86, 1], lamps: [[5.6, 0.4, 0, 1.1]] }), theirMine: t(6.4, 6.4, 0, { jets: [], still: true, lamps: [[0, 2.2, 0, 1.4, 2.6]] }), fort: t(120, 124, 0, { jets: [], still: true, big: true, lamps: [] }), otherOne: t(346, 112, 0, { big: true, lamps: [] }),
  }
}
