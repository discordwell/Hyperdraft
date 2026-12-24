// models.js: what each piece is. ONE UNIT IS TWENTY METRES for all of them, a cell of the board is fifty units (one kilometre). Bow to +X, port -Z, starboard +Z, the middle on y = 0.
// Each kind is one sign seen from above: a bow like an anvil, a ball in a fork, two bars with light between, a claw, an arrow, a comb, a needle, a flock.
import * as T from 'three'
import { shape, many, HULL, HOLLOW, LAMP, ENGINE, BAND, CELL, METRE, clamp, lerp } from './shape.js'
const PI = Math.PI, H = PI / 2
/** THE NAMES. Whoever places a piece on the board says `kind` and `side` and nothing else; the names are those of cards.md and foes.md. The same name on the other side is another ship ('minelayer', 'torpedo', 'mine').
 *  hull: its shape in fleet.js. cells: how many of the board it fills, along and across. moods: what can be told to it besides its place, `scene.mood(id, { ... })`; what is left out stays as it is. */
export const NAMES = {
  you: {
    fighters: { hull: 'fighters' }, bombers: { hull: 'bombers', moods: ['load'] /* 0: it has dropped them */ }, drones: { hull: 'drones' }, leadFlight: { hull: 'leadFlight' }, guardFlight: { hull: 'guardFlight' },
    corvette: { hull: 'corvette' }, tug: { hull: 'tug' }, boardingBoat: { hull: 'boardingBoat' }, frigate: { hull: 'frigate' }, cannon: { hull: 'cannon' } /* a gun of hers that is out as a ship; the two others by which gun it is */, cannonLong: { hull: 'cannonLong' }, cannonClose: { hull: 'cannonClose' }, burglar: { hull: 'burglar' }, hauler: { hull: 'hauler' }, tender: { hull: 'tender' }, decoy: { hull: 'decoy' }, destroyer: { hull: 'destroyer' }, minelayer: { hull: 'minelayerOurs' },
    torpedo: { hull: 'torpedoOurs' }, slowTorpedo: { hull: 'slowTorpedo' }, smallTorpedo: { hull: 'smallTorpedo' } /* of a Spread */, slow: { hull: 'slowTorpedo' }, spread: { hull: 'smallTorpedo' } /* the cards, as they lie in a bay */, mine: { hull: 'mineOurs' }, ball: { hull: 'wreckingBall' } /* the card, and what hangs at her bow: ../her/ball.js */, claw: { hull: 'claw' } /* what a Grapple leaves on the other great ship: claw.js */,
  },
  them: {
    flight: { hull: 'flight' }, torpedoBoat: { hull: 'torpedoBoat' }, gunboat: { hull: 'gunboat' }, chaser: { hull: 'chaser' }, monitor: { hull: 'monitor' }, minelayer: { hull: 'minelayer' }, boarder: { hull: 'boarder' }, breaker: { hull: 'breaker' }, carrier: { hull: 'carrier' }, screen: { hull: 'screen' },
    torpedo: { hull: 'theirTorpedo' }, slowTorpedo: { hull: 'theirSlowTorpedo' }, smallTorpedo: { hull: 'theirSmallTorpedo' }, slow: { hull: 'theirSlowTorpedo' }, spread: { hull: 'theirSmallTorpedo' }, mine: { hull: 'theirMine' }, fort: { hull: 'fort', cells: [3, 3] },
  },
}
/** the hull of a piece by its name; a name nobody knows is null */
export const hullOf = (kind, side = 'them') => (NAMES[side]?.[kind] ?? NAMES.you[kind] ?? NAMES.them[kind])?.hull ?? null
/** true lengths and widths in metres. Rules, tables and sounds read them here */
export const METRES = {
  fighters: { long: 24, wide: 18, what: 'nine fly as one; each is as long as a railway carriage' }, torpedo: { long: 160, wide: 44, what: 'longer than a tower of thirty floors is high' }, tug: { long: 60, wide: 48 }, tugs: { long: 60, wide: 500, what: 'six, that push as one' },
  bomber: { long: 270, wide: 200, what: 'most of it is the bomb' }, corvette: { long: 300, wide: 300, what: 'its bow is a wall; the wings of it swing out' }, tow: { long: 330, wide: 230 }, rammer: { long: 350, wide: 270 }, layer: { long: 360, wide: 190 }, carrier: { long: 480, wide: 260 }, mines: { long: 36, wide: 36, what: 'twelve close a cell' },
  her: { long: 6900, wide: 2600, what: 'a plain block in her place' }, turret: { long: 900, wide: 380, what: 'the dome alone is 420' }, twin: { long: 900, wide: 800 }, hangar: { long: 900, wide: 900 }, claw: { long: 800, wide: 420 }, plating: { long: 940, wide: 100 }, thruster: { long: 900, wide: 500 }, anchor: { long: 520, wide: 440 },
  person: { long: 1.8 }, tower: { long: 120, what: 'thirty floors, lit' }, slice: { long: 1260, what: 'from her keel to her deck' },
}
export const COLS = 3, ROWS = 7, DECK = 18, KEEL = -45, FLIGHT = 9, FIELD = 12, LINKS = 46
/** the middle of a cell of her deck, in her own units: col 0 port, 1 middle, 2 starboard; row 0 at the bow */
export const cellAt = (col, row) => [((ROWS - 1) / 2 - row) * CELL, (col - 1) * (CELL - 3)]
const piece = (side) => { const p = new T.Group(); p.sway = new T.Group(); p.add(p.sway); p.them = side === 'them'; p.meshes = []; p.jets = []; p.lamps = []; return p }
const put = (p, key, f, { n = 1, at = [0, 0, 0], to = p.sway, size = 4 } = {}) => { const m = many(shape(key, f, size), n, p.them); m.position.set(...at); to.add(m); p.meshes.push(m); return m }
const knot = (p, x, y, z, to = p.sway) => { const g = new T.Group(); g.position.set(x, y, z); to.add(g); return g }
const both = (o) => [...o, ...o.slice().reverse().map(([x, z]) => [x, -z])], pad = (x0, x1, w, c = 0.6) => both([[x0, w - c], [x0 + c, w], [x1 - c, w], [x1, w - c]])
/** part of a ring in plan: a curved wall */
const arc = (cx, r, a0, a1, thick, n = 12) => { const q = Array.from({ length: n + 1 }, (_, i) => a0 + (a1 - a0) * i / n); return [...q.map((a) => [cx + Math.cos(a) * r, Math.sin(a) * r]), ...q.reverse().map((a) => [cx + Math.cos(a) * (r - thick), Math.sin(a) * (r - thick)])] }

// ---------------------------------------------------------------- the small ships
const dart = (g) => { g.spun(0, 0, 0, [[0.08, -0.42], [0.14, -0.2], [0.13, 0.25], [0.03, 0.68]], 8); g.sides((s) => { g.pipe([[0.15, 0, 0], [-0.25, 0, s * 0.4]], 0.05, 0.04, 5); g.spun(-0.25, 0, s * 0.42, [[0.07, -0.3], [0.09, 0], [0.02, 0.45]], 6); g.is(ENGINE).box(-0.58, -0.05, s * 0.42, 0.06, 0.1, 0.1).is(HULL) }); g.is(ENGINE).box(-0.44, -0.07, 0, 0.06, 0.14, 0.14); g.is(LAMP).box(0.3, 0.08, 0, 0.16, 0.05, 0.1) }
function fighters(side) {
  const p = piece(side), m = put(p, 'fighter', dart, { n: FLIGHT, size: 0.5 })
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), S = new T.Vector3()
  p.where = Array.from({ length: FLIGHT }, () => ({ p: new T.Vector3(), yaw: 0, k: 1 }))
  p.places = [[8, 0], [4.2, -4], [4.2, 4], [0.4, -8], [0.4, 8], [0.6, 0], [-3.4, -4], [-3.4, 4], [-7, 0]]
  p.at = (i, x, y, z, yaw, roll, k = 1) => { const w = p.where[i]; w.p.set(x, y, z); w.yaw = yaw; w.k = k; m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(roll, -yaw, 0)), S.setScalar(k))); m.instanceMatrix.needsUpdate = true }
  return p
}
function corvette(side) {
  const p = piece(side), cx = -7
  put(p, 'corvette', (g) => {
    g.is(HULL, 0.5).prism(both([[-7, 1.6], [-6.4, 2.3], [1.5, 2.7], [5.6, 1.7]]), -1.9, 1.7, { bev: 0.3, bb: 0.5, both: true }); g.is(HULL, 0.75).prism(pad(-5.2, 1.6, 1.4, 0.4), 1.7, 3, { bev: 0.12 }).prism(pad(-3, 0.2, 0.9, 0.3), 3, 4.4, { bev: 0.12 }); g.is(HULL).bar([-1.4, 4.4, 0], [-1.4, 6.2, 0], 0.08)
    g.is(HULL, 0.12).prism(arc(cx, 14.6, -0.52, 0.52, 1.5), -3.6, 3.8, { bev: 0.25, bb: 0.25, both: true }); g.is(BAND).prism(arc(cx, 13.9, -0.44, 0.44, 0.3), 3.8, 3.95, { bev: 0 }); g.is(HULL); for (const a of [-0.42, -0.21, 0, 0.21, 0.42]) g.at(cx, 0, 0, -a, () => { g.box(13.7, -3, 0, 1.6, 6, 0.35).box(14.7, -2.2, 0, 0.5, 5, 0.5) })
    g.sides((s) => { g.is(HULL).pipe([[1, 0, s * 2], [4.6, 0, s * 5.4]], 0.5, 0.4, 6); g.is(HULL).at(-2.4, 0.2, s * 2.7, 0, () => g.lathe([[1.1, -0.6], [1.1, 0.5], [0.7, 1], [0, 1]], 12)); for (const d of [-0.35, 0.35]) g.pipe([[-2.4 + d, 0.4, s * 3], [-2.4 + d, 0.4, s * 5.4]], 0.17, 0.14, 6); g.bell(-7, -0.1, s * 1.15, 1.05, 1.1) })
  })
  p.wings = [-1, 1].map((s) => { const k = knot(p, cx, 0, 0); put(p, 'wing' + s, (g) => { g.is(HULL, 0.12).prism(arc(0, 13.05, s < 0 ? -0.5 : 0.06, s < 0 ? -0.06 : 0.5, 0.9, 8), -2.9, 3, { bev: 0.2, bb: 0.2, both: true }); g.is(BAND).prism(arc(0, 12.8, s < 0 ? -0.46 : 0.1, s < 0 ? -0.1 : 0.46, 0.4, 8), 3, 3.12, { bev: 0 }) }, { to: k }); return k })
  p.open = (k) => p.wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * 0.43 * k }); p.jets = [[-8, -0.1, -1.15, 1], [-8, -0.1, 1.15, 1]]; p.lamps = [[-1.4, 6.3, 0, 1.1]]; p.guns = [-1, 1].map((s) => [-2.4, 0.4, s * 5.4]); return p
}
export const BALL = 3.3
/** the bomb: a ball with horns, as everybody has seen one */
const load = (g) => { g.is(BAND).ball(0, 0, 0, BALL, 26, 12); g.is(HULL).lathe([[BALL * 0.52, BALL * 0.86], [BALL * 0.42, BALL * 0.94], [0, BALL * 1.02]], 20); const horn = (a, b) => { const d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; g.is(HULL).pipe([d.map((v) => v * BALL * 0.96), d.map((v) => v * (BALL + 0.95))], 0.42, 0.3, 8); g.ball(...d.map((v) => v * (BALL + 1)), 0.42, 8, 5) }; for (let i = 0; i < 6; i++) horn(i * PI / 3 + PI / 6, 0.12); for (let i = 0; i < 4; i++) horn(i * H, 0.86); g.is(LAMP).ball(0, BALL, 0, 0.4, 8, 4); g.is(HOLLOW).lathe([[BALL * 1.004, -0.12], [BALL * 1.012, 0], [BALL * 1.004, 0.12]], 26) }
function bomber(side) {
  const p = piece(side)
  put(p, 'bomber', (g) => {
    g.is(HULL, 0.45).prism(both([[-7, 2.4], [-6.4, 3.4], [-3.6, 3.6], [-2.4, 2.6], [-2, 1.2]]), -1.2, 1.1, { bev: 0.3, bb: 0.4, both: true }); g.is(HULL, 0.7).prism(pad(-6.2, -3.6, 1.4, 0.35), 1.1, 2.4, { bev: 0.12 }).prism(pad(-5.8, -4.3, 0.8, 0.2), 2.4, 3.4, { bev: 0.1 })
    g.sides((s) => { g.is(HULL).pipe([[-3.6, 0, s * 2.6], [-2, -0.2, s * 4.4], [1.4, -0.5, s * 4.9], [4.6, -0.4, s * 4.6], [6.4, 0, s * 3.8]], 0.62, 0.34, 8); g.pipe([[1.6, -0.5, s * 4.9], [1.9, -0.4, s * 3.3]], 0.3, 0.26, 6); g.is(HULL); for (const z of [1.05, 2.9]) g.bell(-7, 0, s * z, 0.85, 1.1) })
  })
  p.ball = put(p, 'load', load, { at: [2.2, 0, 0], size: 3 }); p.load = (k) => { p.ball.visible = k > 0.02; p.ball.scale.setScalar(Math.max(0.02, k)) }
  p.jets = [-2.9, -1.05, 1.05, 2.9].map((z) => [-8, 0, z, 0.85]); p.lamps = [[-5, 3.6, 0, 1.1]]; return p
}
export const heavy = (side) => { const p = piece(side); put(p, 'load', load, { size: 3 }); return p }
function carrier(side) {
  const p = piece(side); p.halves = [-1, 1].map((s) => {
    const k = knot(p, 0, 0, 0); put(p, 'half' + s, (g) => {
      const O = [[-12, 2.2], [-12, 5.8], [-10.8, 6.5], [9, 6.5], [12, 4.6], [12, 2.6], [11, 1.5], [-11, 1.5]].map(([x, z]) => [x, s * z]); g.is(HULL, 0.55).prism(O, -2.6, 2.4, { bev: 0.35, bb: 0.6, both: true }); g.is(HULL, 0.3).prism([[-10, 3], [-10, 5.4], [7, 5.4], [9, 4.4], [9, 3]].map(([x, z]) => [x, s * z]), 2.4, 3.2, { bev: 0.15 }); g.is(BAND).prism([[-9, 3.8], [-9, 4.6], [7.4, 4.6], [7.4, 3.8]].map(([x, z]) => [x, s * z]), 3.2, 3.32, { bev: 0 })
      for (let i = 0; i < 8; i++) for (const y of [-1.5, 0.5]) { g.is(HOLLOW).box(-8.6 + i * 2.45, y, s * 1.5, 1.9, 1.3, 0.12); g.is(LAMP).box(-8.6 + i * 2.45, y + 1.12, s * 1.42, 1.7, 0.12, 0.1) }
      if (s > 0) { g.is(HULL, 0.8).prism([[-7, 3.4], [-7, 5.2], [-3.4, 5.2], [-3.4, 3.4]], 3.2, 5.4, { bev: 0.15 }).prism([[-6.4, 3.8], [-6.4, 4.8], [-4.4, 4.8], [-4.4, 3.8]], 5.4, 6.6, { bev: 0.1 }); g.is(HULL).bar([-5.4, 6.6, 4.3], [-5.4, 8.4, 4.3], 0.08) }
      g.is(HULL); g.bell(-12, -0.1, s * 3, 1.05, 1.2); g.bell(-12, -0.1, s * 5.2, 1.05, 1.2)
    }, { to: k }); return k })
  put(p, 'yoke', (g) => { g.is(HULL).box(-9.6, -1.1, 0, 2.4, 1.6, 8.4).box(8, -2.1, 0, 0.8, 0.6, 7).is(HOLLOW).box(-9.6, 0.5, 0, 1.6, 0.06, 2) })
  const n = 12; p.inside = put(p, 'fighter', dart, { n, size: 0.5 }); const M = new T.Matrix4(); for (let i = 0; i < n; i++) p.inside.setMatrixAt(i, M.makeScale(1.25, 1.25, 1.25).setPosition(-7 + Math.floor(i / 2) * 2.6, 0.6, i % 2 ? 0.55 : -0.55))
  p.load = (k) => { p.inside.visible = k > 0.5 }; p.open = (k) => { p.halves[0].position.z = -2.4 * k; p.halves[1].position.z = 2.4 * k; p.wide = k }; p.jets = [-5.2, -3, 3, 5.2].map((z) => [-13, -0.1, z, 1]); p.lamps = [[-5.4, 8.5, 4.3, 1.2]]; return p
}
/** two arms and a thumb that close round a thing; k: size */
const claws = (p, k, at, to = p.sway) => { const c = knot(p, ...at, to), arm = (g, s) => { g.is(HULL).pipe([[0, 0, 0], [1.1, 0, s * 2.6], [3, 0, s * 3.7], [4.9, 0, s * 3.4], [6, 0, s * 2]].map((q) => q.map((v) => v * k)), 0.8 * k, 0.34 * k, 8); g.ball(1.1 * k, 0, s * 2.6 * k, 0.95 * k, 12, 6).ball(4.9 * k, 0, s * 3.4 * k, 0.7 * k, 12, 6); g.is(BAND).prism([[5.6, 2.9], [6.5, 1.9], [5.5, 0.5], [5.3, 1.9]].map(([x, z]) => [x * k, s * z * k]), -0.32 * k, 0.32 * k, { bev: 0.08 * k, both: true }); }
  const l = [-1, 1].map((s) => put(p, `arm${s}-${k}`, (g) => arm(g, s), { to: c, size: 4 * k })); put(p, `palm${k}`, (g) => { g.is(HULL).ball(0, 0, 0, 1.05 * k, 14, 8); g.is(LAMP).ball(0.8 * k, 0, 0, 0.42 * k, 10, 6) }, { to: c, size: 4 * k }); c.shut = (q) => l.forEach((m, i) => { m.rotation.y = (i ? 1 : -1) * (0.34 * q - 0.12) }); c.shut(0); return c }
function tow(side) {
  const p = piece(side)
  put(p, 'tow', (g) => {
    g.is(HULL, 0.55).prism(both([[-8, 1.3], [-7.2, 2.2], [-2.6, 2.2], [-1, 1.1]]), -1.6, 1.6, { bev: 0.3, bb: 0.4, both: true }); g.is(HULL, 0.75).prism(pad(-6.8, -3.6, 1.3, 0.3), 1.6, 3.2, { bev: 0.12 }); g.is(HULL).bar([-5.4, 3.2, 0], [-5.4, 5.2, 0], 0.08)
    g.sides((s) => { g.is(HULL).pipe([[-1.4, 0, s * 0.8], [3, 0, s * 0.45]], 0.2, 0.18, 6); g.pipe([[-5, 0, s * 2], [-5, 0, s * 4.6]], 0.42, 0.36, 6) }); for (let i = 0; i < 5; i++) g.bar([-1 + i * 0.9, 0, -0.75 + i * 0.06], [-0.4 + i * 0.9, 0, 0.75 - i * 0.06], 0.1)
  })
  p.claw = claws(p, 1, [3.4, 0, 0]); p.rest = [3.4, 0, 0]; p.pods = [-1, 1].map((s) => { const k = knot(p, -5, 0, s * 5.1); put(p, 'pod', (g) => { g.is(HULL).spun(0, 0, 0, [[0, 2.7], [0.6, 2.5], [1.1, 1.4], [1.15, -1.4], [0.9, -2]].reverse(), 14); g.is(BAND).spun(0, 0, 0, [[1.1, 0.4], [1.2, 0.45], [1.2, 1.05], [1.1, 1.1]], 14); g.bell(-2, 0, 0, 1.15, 1.2) }, { to: k }); return k })
  /** 0: it flies ahead; 1: its engines have swung round and it pulls back */
  p.swing = (k) => { p.pods.forEach((q, i) => { q.rotation.y = (i ? 1 : -1) * PI * k }); p.jets = [-1, 1].map((s) => [-5 - Math.cos(PI * k) * 3.2, 0, s * 5.1, 1.1, Math.cos(PI * k)]) }; p.swing(0); p.lamps = [[-5.4, 5.3, 0, 1.1]]; return p
}
function rammer(side) {
  const p = piece(side)
  put(p, 'rammer', (g) => {
    const cut = (r) => Array.from({ length: 6 }, (_, i) => [Math.cos(i * PI / 3 + PI / 6) * r * 0.86, Math.sin(i * PI / 3 + PI / 6) * r]), along = (x0, x1, r, o) => g.at(0, 0, 0, [0, 0, -H], () => g.prism(cut(r), x0, x1, { bev: 0, both: true, ...o })); g.is(HULL); along(1.2, 2, 2, { taper: -0.7 }); along(2, 4.6, 2.7, { taper: 0.15 }); along(4.6, 6.7, 2.52, { taper: 1.05 }); g.is(BAND); along(6.7, 8.5, 1.36, { taper: 1.08 }); g.is(HULL); along(4.3, 4.75, 2.78, {}); g.is(BAND); g.sides((s) => g.box(3.1, 2.3, s * 0.62, 1.7, 0.12, 0.3)); g.is(HULL)
    g.is(HULL, 0.5).spun(0, 0, 0, [[1.2, -5.4], [1.25, -2], [0.95, 1.2]], 14); g.is(HULL, 0.85).prism(pad(-4.2, -1.4, 0.75, 0.2), 1, 2.1, { bev: 0.1 })
    g.sides((s) => { g.is(HULL).prism([[2.2, 0.8], [-4.6, 5.8], [-6.6, 5.8], [-1.8, 0.8]].map(([x, z]) => [x, s * z]), -0.45, 0.45, { bev: 0.15, bb: 0.15, both: true }); g.spun(-5.2, 0, s * 5.8, [[0.95, -2.2], [1.1, -0.6], [0.95, 1.6], [0.3, 3]], 14); g.bell(-7.2, 0, s * 5.8, 1.25, 1.4) }); g.bell(-5.4, 0, 0, 1.55, 1.7)
  })
  p.jets = [[-8.6, 0, -5.8, 1.2], [-7.1, 0, 0, 1.5], [-8.6, 0, 5.8, 1.2]]; p.lamps = [[-2.6, 2.5, 0, 1.1]]; return p
}
const mine = (g, k = 1) => { g.is(BAND).ball(0, 0, 0, 0.5 * k, 12, 6); g.is(HULL); for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]]) g.pipe([d.map((v) => v * 0.4 * k), d.map((v) => v * 0.9 * k)], 0.12 * k, 0.04 * k, 5); }
const RACK = Array.from({ length: 12 }, (_, i) => [-6.9 + Math.floor(i / 2) * 2.05, 0, i % 2 ? 3.2 : -3.2])
function layer(side) {
  const p = piece(side)
  put(p, 'layer', (g) => {
    g.is(HULL).box(-1.6, -0.6, 0, 12.8, 1.2, 1.3); g.is(HULL, 0.75).prism(both([[4.4, 1.2], [5, 1.9], [7.4, 1.9], [9, 0.9]]), -1.3, 1.4, { bev: 0.25, bb: 0.3, both: true }).prism(pad(5, 7.2, 1, 0.25), 1.4, 2.7, { bev: 0.12 }); g.is(HULL).bar([6, 2.7, 0], [6, 4.4, 0], 0.08); g.is(BAND).box(-1.8, 0.6, 0, 10.4, 0.12, 0.5)
    for (let i = 0; i < 6; i++) { g.is(HULL).box(-6.9 + i * 2.05, -0.2, 0, 0.45, 0.4, 8.6) } g.sides((s) => g.box(-1.75, -0.22, s * 4.4, 11.2, 0.44, 0.35)); g.is(HULL).box(-8.2, -1, 0, 1.2, 2, 4.2); g.sides((s) => g.bell(-8.8, 0, s * 1.2, 0.95, 1.1))
  })
  p.eggs = put(p, 'egg', (g) => mine(g, 1.6), { n: 12, size: 1.5 }); const M = new T.Matrix4(), show = (n) => { for (let i = 0; i < 12; i++) p.eggs.setMatrixAt(i, M.makeScale(...Array(3).fill(i < n ? 1 : 0.001)).setPosition(...RACK[i])); p.eggs.instanceMatrix.needsUpdate = true }; show(12); p.rack = show
  p.jets = [[-9.9, 0, -1.2, 0.95], [-9.9, 0, 1.2, 0.95]]; p.lamps = [[6, 4.5, 0, 1.1]]; return p
}
/** twelve that hang over one cell; k: how far they have come out of one point */
function mines(side) {
  const p = piece(side), m = put(p, 'mine', (g) => mine(g), { n: FIELD, size: 1.2 }), M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), Y = new T.Vector3(0.3, 1, 0.2).normalize()
  p.spots = Array.from({ length: FIELD }, (_, i) => { const c = i % 4, r = Math.floor(i / 4), j = (q) => Math.sin(i * 12.9 + q * 4.7) * 2.2; return [(c - 1.5) * 11 + (r % 2 ? 2.6 : -2.6) + j(1), j(2) * 1.8, (r - 1) * 13 + j(3)] }); p.spread = 1
  /** f(i) = [x, y, z, size] of each */
  p.scatter = (f) => { for (let i = 0; i < FIELD; i++) { const [x, y, z, k] = f(i); m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, i), S.setScalar(k))) } m.instanceMatrix.needsUpdate = true }
  p.spin = (t) => { for (let i = 0; i < FIELD; i++) m.setMatrixAt(i, M.compose(P.set(...p.spots[i]), Q.setFromAxisAngle(Y, t * 0.5 + i), S.setScalar(1))); m.instanceMatrix.needsUpdate = true }; return p
}
function torpedo(side) {
  const p = piece(side)
  put(p, 'torpedo', (g) => { g.is(HULL).spun(0, 0, 0, [[0.42, -3.6], [0.62, -3], [0.62, 2.4], [0.5, 3.4], [0.2, 3.9]], 14); g.is(BAND).spun(0, 0, 0, [[0.6, 1.2], [0.69, 1.25], [0.69, 2.1], [0.6, 2.15]], 14); g.is(LAMP).ball(3.85, 0, 0, 0.24, 8, 5); g.is(HULL); for (const a of [0.785, 2.356, 3.927, 5.498]) g.at(0, 0, 0, [a, 0, 0], () => g.prism([[-3.7, 0.5], [-3.7, 1.15], [-3, 1.15], [-1.9, 0.5]], -0.06, 0.06, { bev: 0.02, both: true })); g.bell(-3.6, 0, 0, 0.5, 0.6) }, { size: 1.5 })
  p.jets = [[-4.2, 0, 0, 0.6]]; p.lamps = [[4, 0, 0, 1.6]]; return p
}
const pusher = (g) => {
    g.is(HULL, 0.4).prism(both([[-1.1, 0.62], [-0.8, 0.86], [0.7, 0.86], [1.1, 0.66]]), -0.5, 0.35, { bev: 0.1, bb: 0.18, both: true }); g.is(HOLLOW).prism(arc(-0.6, 2.05, -0.62, 0.62, 0.3, 8), -0.62, 0.5, { bev: 0.08, bb: 0.08, both: true }); g.is(BAND).prism(arc(-0.6, 1.8, -0.5, 0.5, 0.12, 8), 0.5, 0.54, { bev: 0 })
    g.is(HULL, 0.95).prism(pad(-0.5, 0.45, 0.4, 0.12), 0.35, 0.8, { bev: 0.04 }).prism(pad(-0.2, 0.4, 0.3, 0.1), 0.8, 1.05, { bev: 0.03 }); g.is(HULL).bar([-0.25, 1, 0], [-0.25, 1.55, 0], 0.025); g.sides((s) => { g.is(HULL).pipe([[-0.6, 0, s * 0.8], [-0.6, 0, s * 1.05]], 0.12, 0.12, 6); g.spun(-0.55, 0, s * 1.1, [[0.2, -0.5], [0.24, 0], [0.12, 0.42]], 10); g.bell(-1.05, 0, s * 1.1, 0.24, 0.26); g.rail([[-1, s * 0.78], [0.7, s * 0.78]], 0.35, 0.06, 0.12) }); g.bell(-1.1, -0.05, 0, 0.5, 0.55)
  }
function tug(side) { const p = piece(side); put(p, 'tug', pusher, { size: 0.9 }); p.jets = [[-1.5, 0, -1.1, 0.25], [-1.6, -0.05, 0, 0.5], [-1.5, 0, 1.1, 0.25]]; p.lamps = [[-0.25, 1.6, 0, 0.5]]; return p }
/** six that go in a shallow wedge and lean in one line. k: how much of a line */
function tugs(side) {
  const p = piece(side), m = put(p, 'tug', pusher, { n: 6, size: 0.9 }), M = new T.Matrix4(); p.jets = []; p.lamps = []
  p.line = (k) => { p.spots = [0, 1, 2, 3, 4, 5].map((i) => { const z = (i - 2.5) * 4.4; return [-Math.abs(i - 2.5) * 1.5 * (1 - k), 0, z] }); p.spots.forEach((s, i) => { m.setMatrixAt(i, M.makeTranslation(...s)); p.jets[i] = [s[0] - 1.6, -0.05, s[2], 0.6]; p.lamps[i] = [s[0] - 0.25, 1.6, s[2], 0.8] }); m.instanceMatrix.needsUpdate = true }; p.line(0); return p
}

// ---------------------------------------------------------------- she: a plain block in her place, and what is bolted on her
const HULLED = both([[-172, 50], [-164, 64], [110, 64], [150, 50], [173, 22]])
function her(side) {
  const p = piece(side); put(p, 'her', (g) => { g.is(HULL, 0.22).prism(HULLED, -20, DECK, { bev: 2, bb: 0, both: true }); g.is(HOLLOW).prism(HULLED.map(([x, z]) => [x * 0.99, z * 0.975]), -24, -20, { bev: 0 }); g.is(HULL, 0.3).prism(HULLED.map(([x, z]) => [x * 0.985, z * 0.97]), KEEL, -24, { bev: 0, bb: 9, both: true }); g.is(BAND); g.sides((s) => g.box(-20, DECK, s * 61.4, 250, 0.4, 0.8)); g.is(HULL); for (const z of [-34, 0, 34]) g.bell(-166, -12, z, 14, 14) }, { size: 40 })
  p.jets = [-34, 0, 34].map((z) => [-181, -12, z, 13]); p.lamps = [[173, DECK + 1, 0, 5], [-172, DECK + 1, 0, 5]]; return p
}
const base = (g, r, y = 1.6) => { g.is(HULL).lathe([[r, 0], [r, y - 0.4], [r - 0.4, y], [0, y]], 40); g.is(HOLLOW).lathe([[r - 1.4, y], [r - 1.4, y + 0.05], [0, y + 0.05]], 36); g.is(HULL) }
const gun = (g, len, r) => { g.is(HULL).spun(0, 0, 0, [[r * 1.45, 0], [r * 1.45, len * 0.2], [r * 1.15, len * 0.23], [r * 1.1, len * 0.52], [r * 0.9, len * 0.54], [r * 0.82, len * 0.94], [r * 1.05, len * 0.95], [r * 1.05, len]], 16); g.is(HOLLOW).spun(0, 0, 0, [[r * 0.66, len], [r * 0.6, len + 0.02], [0, len + 0.02]].slice(1), 14); g.is(HULL) }
function guns(side, spec) { const p = piece(side); spec.base(p); p.top = knot(p, 0, spec.y, 0); p.barrels = spec.at.map(([x, y, z]) => { const m = put(p, `gun${spec.len}`, (g) => gun(g, spec.len, spec.r), { at: [x, y, z], to: p.top }); m.home = x; return m }); p.muzzles = spec.at.map(([x, y, z]) => [x + spec.len, y, z]); p.aim = (a, kick = 0) => { p.top.rotation.y = -a; p.barrels.forEach((m, j) => { m.position.x = m.home - (Array.isArray(kick) ? kick[j] ?? 0 : kick) * spec.len * 0.2 }) }; p.part = true; return p }
const turret = (side) => guns(side, { y: 1.6, len: 25, r: 1.25, at: [-3.9, 0, 3.9].map((z) => [8, 4.4, z]), base: (p) => { put(p, 'ring', (g) => base(g, 12.6)); p.house = (top) => put(p, 'dome', (g) => { // a dome with a slot in it, as over a great telescope
  const R = 10.5, n = 12, d = (q) => [Math.cos(q) * R, 3 + Math.sin(q) * 7.6]; g.is(HULL, 0.8).lathe([[R + 0.5, 0], [R + 0.5, 2.6]], 40); g.is(HULL).lathe([[R + 0.5, 2.6], [R + 0.7, 2.7], [R + 0.7, 3], [R, 3]], 40); g.is(HULL, 0.16).lathe(Array.from({ length: n + 1 }, (_, i) => d(i / n * 1.42)), 40); for (const q of [0.42, 0.86]) { const [r, y] = d(q); g.is(LAMP).lathe([[r + 0.05, y + 0.12], [r + 0.05, y + 0.3]], 40); g.is(HULL).lathe([[r - 0.2, y - 0.25], [r + 0.5, y - 0.2], [r + 0.5, y], [r - 0.3, y + 0.05]], 40) } g.lathe([[1.6, 10.4], [1.6, 11.6], [1.2, 12], [0, 12]], 16); g.is(LAMP).lathe([[1.63, 10.9], [1.63, 11.2]], 16)
  g.is(HULL); for (let i = 0; i < 12; i++) { const a = i * PI / 6 + PI / 12; if (Math.cos(a) > 0.75) continue; g.pipe(Array.from({ length: 7 }, (_, j) => { const [r, y] = d(j / 6 * 1.4); return [Math.cos(a) * r, y, Math.sin(a) * r] }), 0.24, 0.2, 5) }
  g.is(HULL).box(7.2, 2.4, 0, 6.6, 5, 13.2, { bev: 0.5 }); g.is(HOLLOW).box(10.6, 3, 0, 0.2, 3.4, 11.8); g.is(BAND); g.sides((s) => g.box(7.2, 7.4, s * 5.6, 5, 0.14, 0.36)) }, { to: top, size: 7 }) } })
const twin = (side) => guns(side, { y: 1.6, len: 30, r: 0.95, at: [-13, -9.8, 9.8, 13].map((z) => [2, 3.2, z]), base: (p) => { put(p, 'plate', (g) => base(g, 21)); p.house = (top) => put(p, 'twins', (g) => { g.sides((s) => { g.at(0, 0, s * 11.4, 0, () => { g.is(HULL, 0.3).prism(pad(-9, 5, 4.4, 1.2), 0, 5.6, { bev: 0.4, taper: 0.5 }); g.is(BAND).box(-2.4, 5.6, 0, 7, 0.16, 0.9) }) }); g.is(HULL, 0.7).prism(pad(-11, -3, 4, 1), 0, 8, { bev: 0.3, taper: 0.3 }); g.is(HULL).box(-4, 0, 0, 6, 2.4, 14) }, { to: top, size: 7 }) } })
const armed = (f) => (side) => { const p = f(side); p.house(p.top); return p }
function hangar(side) {
  const p = piece(side); p.part = true
  put(p, 'hangar', (g) => {
    g.is(HULL, 0.35); g.sides((s) => g.prism([[-20, 13], [-20, 21], [15, 21], [19, 18], [19, 13]].map(([x, z]) => [x, s * z]), 0, 11, { bev: 0.5, taper: 0.4 })); g.prism([[-20, -13.2], [-20, 13.2], [-14, 13.2], [-14, -13.2]], 0, 11, { bev: 0.5 }); g.is(HULL).prism([[-15, -14], [-15, 14], [6, 14], [6, -14]], 8.6, 11, { bev: 0.3, both: true }); g.is(HOLLOW).box(3, 0, 0, 33, 0.12, 26)
    for (let i = 0; i < 4; i++) { g.is(LAMP).box(-12 + i * 6, 8.3, 0, 1, 0.3, 22) } for (let i = 0; i < 6; i++) g.sides((s) => g.is(LAMP).box(4 + i * 3.4, 0.12, s * 9, 1.2, 0.18, 0.5)); g.is(BAND).box(5.2, 11, 0, 1.2, 0.2, 26); g.is(HULL, 0.85).prism(pad(-19, -13, 5, 1), 11, 14.5, { bev: 0.2 })
  }, { size: 7 })
  p.doors = [-1, 1].map((s) => { const m = put(p, 'door', (g) => { g.is(HULL).box(0, 0, 0, 1.2, 8.6, 13); g.is(HOLLOW); for (const y of [2, 4.2, 6.4]) g.box(0.6, y, 0, 0.12, 0.3, 11.6) }, { at: [6.4, 0, s * 6.6], size: 5 }); m.s = s; return m })
  p.load = (k) => { p.inside.visible = k > 0.5 }; p.open = (k) => p.doors.forEach((d) => { d.position.z = d.s * (6.6 + 12.4 * k); d.visible = k < 0.98 }); p.inside = put(p, 'fighter', dart, { n: 9, size: 0.5 }); const M = new T.Matrix4(); for (let i = 0; i < 9; i++) p.inside.setMatrixAt(i, M.makeScale(1.5, 1.5, 1.5).setPosition(-9 + Math.floor(i / 3) * 5, 1, (i % 3 - 1) * 6.4)); return p
}
function claw(side) {
  const p = piece(side); p.part = true
  put(p, 'davit', (g) => { base(g, 11, 2); g.is(HULL, 0.5).prism(both([[-14, 4], [-12, 6], [2, 6], [5, 3.4]]), 1.6, 8, { bev: 0.4, taper: 0.6 }); g.is(HULL).at(-5, 9.4, 0, [H, 0, 0], () => g.lathe([[0, -4.6], [2.9, -4.6], [2.9, -4], [2.2, -4], [2.2, 4], [2.9, 4], [2.9, 4.6], [0, 4.6]], 20)); g.sides((s) => g.pipe([[3, 4, s * 2.6], [13, 5.6, s * 1.2]], 0.8, 0.6, 8)); g.is(BAND).box(-1.6, 8, 0, 3, 0.16, 6) }, { size: 7 })
  p.claw = claws(p, 2.2, [14.5, 5.6, 0]); p.rest = [14.5, 5.6, 0]; return p
}
function plating(side) {
  const p = piece(side); p.part = true; p.slabs = [-1, 0, 1].map((s) => put(p, 'slab', (g) => { g.is(HULL).at(0, 0, 0, [0, 0, 0.09], () => { g.box(0, -32, 0, 3.6, 41, 17.4, { bev: 0.8 }); g.is(HOLLOW); for (const y of [-26, -12, 2]) for (const z of [-6, 6]) g.at(1.8, y, z, [0, 0, -H], () => g.lathe([[0.9, 0], [0.9, 0.25], [0, 0.25]], 10)); g.is(BAND).box(1.9, 6.4, 0, 0.2, 1, 13) }) }, { at: [18.6 + (s ? 0 : 2.6), 0, s * 15.6], size: 8 })); return p
}
function thruster(side) {
  const p = piece(side); p.part = true
  put(p, 'thruster', (g) => { g.is(HULL, 0.35).prism(both([[-14, 9], [-11, 12], [9, 21], [15, 21]]), -14, 7, { bev: 0.8, taper: 1.2 }); g.is(BAND).box(4, 7, 0, 1.2, 0.2, 30); g.is(HULL, 0.8).prism(pad(-10, -3, 4, 1), 7, 11, { bev: 0.3 }); for (const z of [-14, 0, 14]) { g.at(15, -4, z, PI, () => { g.is(HULL).spun(0, 0, 0, [[6.4, -7.5], [4.6, 0]], 20); g.spun(0, 0, 0, [[0, -2.2], [5, -2.4]], 20); g.is(HOLLOW).spun(0, 0, 0, [[4.4, -0.5], [6.1, -7.5]], 20, 0); g.spun(0, 0, 0, [[0, -3.2], [4.4, -3.4]], 18) }) } }, { size: 8 })
  p.nozzles = [-14, 0, 14].map((z) => [23, -4, z]); return p
}
function anchor(side) {
  const p = piece(side); p.part = true
  put(p, 'winch', (g) => { base(g, 13, 2); g.is(HULL).at(-2, 9, 0, [H, 0, 0], () => g.lathe([[0, -9], [7.6, -9], [7.6, -7.6], [5, -7.6], [5, 7.6], [7.6, 7.6], [7.6, 9], [0, 9]], 24)); g.sides((s) => g.is(HULL, 0.3).prism([[-7, 9.4], [-7, 12.4], [6, 12.4], [6, 9.4]].map(([x, z]) => [x, s * z]), 1.6, 12, { bev: 0.4 })); g.is(BAND); g.sides((s) => g.box(-0.5, 12, s * 10.9, 9, 0.16, 1)) }, { size: 7 })
  p.fluke = knot(p, 20, 6, 0); put(p, 'anchor', (g) => { g.is(HULL).spun(0, 0, 0, [[0.6, -13], [1.6, -11.5], [1.6, 4], [3.6, 6], [3.6, 9.5], [1.2, 12], [0, 12.4]], 16); g.is(BAND).spun(0, 0, 0, [[1.6, -6], [2.1, -5.8], [2.1, -3.6], [1.6, -3.4]], 16); g.is(LAMP).spun(0, 0, 0, [[3.5, 7.2], [3.75, 7.4], [3.75, 8.2], [3.5, 8.4]], 18) }, { to: p.fluke, size: 5 })
  p.arms = [0, 1, 2, 3].map((i) => { const a = knot(p, 8, 0, 0, p.fluke), b = knot(p, 0, 0, 0, a); a.rotation.x = i * H + PI / 4; put(p, 'fluke', (g) => { g.is(HULL).pipe([[0, 2.6, 0], [-1.6, 6, 0], [-5.4, 9.4, 0]], 1.3, 0.9, 8); g.prism([[-9.6, 0], [-5.4, -2.3], [-4, 0], [-5.4, 2.3]], 8.9, 10.1, { bev: 0.3, both: true }) }, { to: b, size: 5 }); return b })
  p.chain = put(p, 'link', (g) => { const q = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * 2 * PI; return [Math.cos(a) * 1.5 + Math.sign(Math.cos(a)) * 0.7, 0, Math.sin(a) * 1.15] }); g.is(HULL).pipe(q, 0.42, 0.42, 6) }, { n: LINKS, size: 3 }); p.chain.count = 0; p.spread = (k) => p.arms.forEach((a) => { a.rotation.z = 0.5 - 0.95 * k }); p.spread(0); return p
}

// ---------------------------------------------------------------- what everybody knows the size of
function person() { const p = piece('you'); put(p, 'person', (g) => { const m = METRE; g.is(HOLLOW); g.sides((s) => g.pipe([[0, 0, s * 0.1 * m], [0, 0.85 * m, s * 0.09 * m]], 0.075 * m, 0.09 * m, 6)); g.is(BAND).pipe([[0, 0.82 * m, 0], [0, 1.45 * m, 0]], 0.17 * m, 0.2 * m, 8); g.sides((s) => g.pipe([[0, 1.4 * m, s * 0.24 * m], [0.05 * m, 0.8 * m, s * 0.27 * m]], 0.06 * m, 0.05 * m, 5)); g.is(HULL).ball(0, 1.65 * m, 0, 0.13 * m, 10, 6) }, { size: 0.05 }); return p }
function tower() { const p = piece('you'); put(p, 'tower', (g) => { g.is(HULL, 0.8).box(0, 0, 0, 1.6, 6, 1.2, { bev: 0.03 }); g.is(HULL).box(0, 6, 0, 0.7, 0.3, 0.6); g.bar([0.2, 6.2, 0], [0.2, 7, 0], 0.02) }, { size: 1.2 }); p.lamps = [[0.2, 7.05, 0, 0.3]]; return p }
const SIDE = [[0, 2], [3, 8], [9, 12.4], [20, 14.6], [23, 14], [23, 8.5], [26, 8.5], [26, 13.4], [31, 15.4], [40, 16], [50, 14.8], [58, 12], [63, 9]], skin = (y) => { const i = Math.max(1, SIDE.findIndex((q) => q[0] >= y && q !== SIDE[0])), [a, b] = [SIDE[i - 1], SIDE[i]]; return lerp(a[1], b[1], clamp((y - a[0]) / Math.max(0.001, b[0] - a[0]))) }
/** cut out of her as one cuts a cake: her skin in front, and on the cut every deck from keel to roof, with halls four decks high */
function slice() {
  const p = piece('you'), L = 60; put(p, 'slice', (g) => {
    g.is(HULL, 0.42).at(0, 0, 0, [0, 0, -H], () => g.prism([...SIDE, [63, -16], [0, -16]].map(([y, z]) => [-y, z]), -L / 2, L / 2, { bev: 0, both: true, top: { r: 1 / 8, m: 0 } })); g.is(HOLLOW).at(-L / 2 - 0.02, 0, 0, [0, 0, -H], () => g.flat([...SIDE, [63, -16], [0, -16]].map(([y, z]) => [-y, z]), -0.02, g.K, -1))
    const r = (i, k) => { const s = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return s - Math.floor(s) }, X = -L / 2 - 0.1; let i = 0; for (let y = 1; y < 62; y += 1.5) { g.is(HULL).box(X, y - 0.14, (skin(y) - 17.2) / 2, 0.3, 0.14, skin(y) + 14.8); let z = skin(y + 0.7) - 0.9; while (z > -15.4) { i++; const w = 0.7 + 3.4 * r(i, 1) ** 2, on = r(i, 2) < 0.62; if (on && z - w > -15.6) { g.is(LAMP).box(X, y + 0.92 + 0.1 * r(i, 3), z - w / 2, 0.1, 0.16 + 0.12 * r(i, 4), w * 0.8) } g.is(HULL).box(X, y, z - w - 0.06, 0.24, 1.36, 0.12); z -= w + 0.12 } }
    for (const [y, z, h, w] of [[8.5, 3, 6, 9], [29.5, 1, 7.5, 13], [47.5, -2, 6, 10]]) { g.is(HOLLOW).box(X - 0.12, y, z, 0.2, h, w); g.is(HULL).box(X - 0.2, y - 0.2, z, 0.4, 0.3, w + 0.6).box(X - 0.2, y + h, z, 0.4, 0.3, w + 0.6); g.is(LAMP); for (let q = 0; q < 7; q++) g.box(X - 0.24, y + h - 0.7, z - w / 2 + (q + 0.5) * w / 7, 0.06, 0.3, w / 7 * 0.5) }
    g.is(LAMP).box(0, 25.7, 9.4, L, 0.22, 0.3); for (const y of [16, 35.4, 54]) { const z = skin(y); g.is(HULL).box(0, y - 0.3, z + 0.15, L, 0.3, 1).is(LAMP).box(0, y + 0.5, z + 0.03, L, 0.12, 0.1) } g.is(HULL).box(0, 63, 8.2, L, 0.5, 0.5); g.is(BAND).box(0, 59.7, skin(59.7) + 0.12, L, 0.36, 0.14)
    for (let k = 0; k < 7; k++) { const x = -L / 2 + 6 + k * 8, z = skin(42); g.at(x, 42, z - 0.5, [H, 0, 0], () => { g.is(HULL).lathe([[3.1, 0], [3.1, 1], [2.7, 1.3], [2.5, 1.1]], 32); g.is(LAMP).lathe([[2.5, 1.02], [2.36, 0.98]], 32); g.is(HOLLOW).lathe([[2.36, 0.9], [0, 0.7]], 32); g.is(HULL); for (let q = 0; q < 8; q++) g.at(0, 0, 0, q * PI / 4, () => g.prism([[0.5, -0.06], [2.4, -0.06], [2.4, 0.06], [0.5, 0.06]], 0.8, 1.1, { bev: 0 })) }) }
    for (let k = 0; k < 90; k++) { const h = 0.3 + 2.2 * r(k, 11) ** 3, w = 0.8 + 2.2 * r(k, 12), dp = 0.8 + 1.6 * r(k, 13), x = -L / 2 + 2 + Math.floor(r(k, 14) * 15) * 4, z = 5.5 - Math.floor(r(k, 15) * 6) * 3.9; g.is(HULL, 0.7).box(x, 63, z, w, h, dp, { bev: 0.05 }) } }, { size: 14 }); return p }

export const MODELS = { fighters, corvette, bomber, carrier, tow, rammer, layer, torpedo, tug, tugs, mines, her, turret: armed(turret), twin: armed(twin), hangar, claw, plating, thruster, anchor, person, tower, slice }
export { T, clamp, lerp }
