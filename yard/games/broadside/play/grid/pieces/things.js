// things.js: whatever a card, a part or a place shows, as a thing one can walk round: made of the shapes and the paint of the board (fleet.js, ../her/slabs.js, palette.js). cards.js takes a picture of one alone; places.js stands them where she has stopped.
import * as T from 'three'
import { bake, barrel, hue, KIND, rect } from '../her/build.js'
import { ownU } from '../her/look.js'
import { slabs } from '../her/slabs.js'
import { steel } from '../her/steel.js'
import { FIT, fitted } from '../her/fit.js'
import { hinge } from '../her/tube.js'
import { body, BOATS, boatOf } from './hulls.js'
import { INK } from './palette.js'
import { SHAPES } from './scrap.js'

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), P = INK.her, B = INK.herToo, W = INK.herSide, D = INK.herDark, L = INK.hers
// ---------------------------------------------------------------- shapes that only a picture has
/** a bay, seen from outside: a square hole with light in it, open to +z. n: so many, one over the other */
export const bays = (n) => (g) => {
  const H = 17, top = n * H; hue(g, W).box(0, -4, 0, 48, 4, 30, { bev: 0.6 }); hue(g, P).box(0, top, 0, 48, 4, 30, { bev: 0.8 })
  for (let i = 0; i < n; i++) { const y = i * H; g.sides((s) => hue(g, i % 2 ? P : B).box(s * 21.5, y, 0, 5, H, 30, { bev: 0.5 })); if (i) hue(g, W).box(0, y - 1, 0, 38, 2, 30, { bev: 0.3 })
    hue(g, INK.lamp, KIND.bare).box(0, y + 1, -13, 38, H - 2, 1, { bev: 0 }); hue(g, INK.bay).box(0, y + 1, 0, 38, 0.3, 28, { bev: 0 }); hue(g, INK.lamp, KIND.lamp).box(0, y + H - 2.6, -11.8, 38, 1.4, 1.4, { bev: 0 }); g.sides((s) => hue(g, INK.lamp, KIND.lamp).box(s * 18.2, y + 1, 0, 1.4, 0.8, 28, { bev: 0 })) }
}
/** a turret with n barrels, muzzles to +x */
const turret = (n, r, L, wide = 24) => (g) => {
  hue(g, W).at(0, -5, 0, 0, () => g.lathe([[17, 0], [17, 5], [0, 5]], 10)); hue(g, B).prism([[-17, -wide / 2], [10, -wide / 2], [17, -wide / 2 + 6], [17, wide / 2 - 6], [10, wide / 2], [-17, wide / 2]], 0, 14, { bev: 0.9, taper: 2.4 }); hue(g, P).prism(rect(-13, 5, -wide / 2 + 4.5, wide / 2 - 4.5), 13.6, 16.4, { bev: 0.7 })
  for (let i = 0; i < n; i++) g.at(16 + L, 7, (i - (n - 1) / 2) * r * 3.1, PI / 2, () => barrel(g, 0, 0, r, L + 4, { gun: B, plain: true }))
}
/** a piece of her side with a hole torn in it, black and with its ribs bare, and a new plate that goes over it */
const mended = (g) => {
  for (const [a, b, y0, y1, c] of [[-56, -24, -26, 2, B], [-56, -28, 2, 26, P], [30, 56, -26, -2, P], [26, 56, -2, 26, B], [-24, 30, -26, -18, W], [-28, 26, 19, 26, P]]) hue(g, c).box((a + b) / 2, y0, 0, b - a - 1, y1 - y0 - 1, 9, { bev: 0.9 })
  hue(g, D, KIND.hollow).box(0, -19, -5, 60, 40, 1, { bev: 0 }); for (const x of [-15, -2, 11, 23]) hue(g, B).box(x, -19, -2.4, 2.6, 40, 3, { bev: 0.3 }); for (const y of [-9, 7]) hue(g, B).box(0, y, -1.6, 56, 2.4, 2.4, { bev: 0.3 })
  for (const [x, y, q, l] of [[-25, -8, 0.5, 11], [28, 11, PI + 0.5, 12], [31, -6, PI - 0.4, 14], [-8, -18, 1.3, 9], [8, -18, 1.8, 10], [21, -18, 1.4, 8]]) g.at(x, y, 4, [0.0, 0.35 * Math.sign(x), q], () => hue(g, B).box(l / 2 - 2, -2.6, 0, l, 5.2, 1.4, { bev: 0.5 })) // what is left of the old one, bent outward
  g.at(-9, 9, 19, [0.10, -0.12, 0.16], () => { hue(g, L).box(0, -12, 0, 36, 24, 3.4, { bev: 1.2 }); hue(g, P).box(0, -7.8, 2, 27, 15.6, 1.6, { bev: 0.6 }) })
}
/** One of his bays, that somebody holds: it sticks out of his side toward -x, open, with its floor lit; and his side, as far as one sees it. From above */
const hisBay = (g) => {
  hue(g, INK.himToo).box(44, -16, 0, 28, 14, 200, { bev: 0.8 }); hue(g, INK.him).prism([[36, -100], [84, -100], [84, -34], [36, -26]], -3, 6, { bev: 1 }); hue(g, INK.him).prism([[36, 24], [84, 32], [84, 100], [36, 100]], -3, 6, { bev: 1 }); hue(g, INK.himToo).prism([[40, -25], [84, -33], [84, 31], [40, 23]], -3, 4, { bev: 1 })
  hue(g, INK.himToo).box(24.5, -12, 0, 25, 9, 17, { bev: 0.6 }); hue(g, INK.himBay, KIND.bare).box(24, -3, 0, 22, 0.2, 13, { bev: 0 }); for (const s of [-1, 1]) { hue(g, INK.foe).box(24.5, -3, s * 7, 25, 4.6, 2.8, { bev: 0.5 }); hue(g, INK.lamp, KIND.lamp).box(24, -2.7, s * 5.1, 20, 0.5, 0.7, { bev: 0 }) } hue(g, INK.foe).box(35.6, -3, 0, 3, 4.6, 17, { bev: 0.5 })
}
/** The bow of a great ship of his, from before it: it comes on over whoever looks, plate over plate to one edge (Hauler) */
const prow = (g) => {
  const wedge = (x, w, y0, y1, c) => hue(g, c).prism([[x, -7], [x, 7], [x + w * 0.55, w], [x + 260, w * 1.1], [x + 260, -w * 1.1], [x + w * 0.55, -w]], y0, y1, { bev: 1.6 })
  wedge(66, 130, 27, 80, INK.himToo); wedge(52, 150, -2, 25, INK.him); wedge(70, 138, -22, -4, INK.himToo); hue(g, INK.foe).box(51, 3, 0, 3, 16, 11, { bev: 0.8 })
  g.sides((s) => { for (let i = 0; i < 4; i++) hue(g, INK.lamp, KIND.lamp).box(63.5 + i * 11, 10, s * (22 + i * 19), 3, 2.4, 7, { bev: 0 }) })
}
/** A wall of his plates with one bay in it, open to +z and lit, and nothing stands in it any more (Burglar) */
const robbed = (g) => {
  for (const [x0, x1, y0, y1, z, c] of [[-120, -25, -40, 6, 0, INK.himToo], [-120, -25, 8, 60, 3, INK.him], [25, 74, -40, 18, 3, INK.him], [76, 130, -40, 30, 0, INK.himToo], [25, 130, 32, 60, 1, INK.himToo], [-23, 23, 24, 60, 4, INK.him], [-23, 23, -40, -7, 2, INK.him]]) hue(g, c).box((x0 + x1) / 2, y0, -12 + z, x1 - x0, y1 - y0, 24, { bev: 1.2 })
  hue(g, INK.lamp, KIND.bare).box(0, -7, -40, 47, 31, 1, { bev: 0 }); hue(g, INK.himBay, KIND.bare).box(0, -6.6, -18, 46, 0.4, 46, { bev: 0 }); g.sides((s) => { hue(g, INK.foe).box(s * 23.4, -7, -16, 3, 32, 48, { bev: 0.6 }); hue(g, INK.lamp, KIND.lamp).box(s * 21, -5.8, -16, 1.4, 0.8, 42, { bev: 0 }) }); hue(g, INK.foe).box(0, 23, -16, 50, 3, 48, { bev: 0.6 })
}
/** a bomb as one sees it from under it: a fat pale drop, nose to +x, with a blue band and four fins */
const bomb = (g) => { hue(g, L).spun(0, 0, 0, [[0, -7], [1.9, -6.6], [3.6, -2], [4, 1], [3.4, 4], [1.8, 6.4], [0, 7]], 10); hue(g, INK.hersMark, KIND.bare).spun(0, 0, 0, [[4.15, 0], [4.15, 2]], 10); for (let i = 0; i < 4; i++) g.at(0, 0, 0, [PI / 4 + i * PI / 2, 0, 0], () => hue(g, INK.hersToo).box(-6, 0, 0, 5, 5, 0.8, { bev: 0.2 })) }
/** a hole that was shot in her side, for whoever lies in it and looks out, toward +z: four plates of torn skin */
const wound = (g) => {
  g.at(0, 0, 0, [-PI / 2, 0, 0], () => { for (const [c, o] of [
    [W, [[90, 5], [17, 4], [20, 9], [11, 10], [5, 16], [-4, 11], [-6, 90], [90, 90]]], [B, [[-4.6, 11], [-12, 15], [-15, 7], [-24, 5], [-19, 0], [-90, -1], [-90, 90], [-6, 90]]],
    [W, [[-90, -1.6], [-19, -0.6], [-23, -7], [-13, -9], [-9, -16], [1, -11], [2, -90], [-90, -90]]], [B, [[1.6, -11], [9, -15], [14, -8], [23, -5], [17, 3.4], [90, 4.4], [90, -90], [2.6, -90]]]]) hue(g, c).prism(o, 0, 3, { bev: 0.5 }) })
}
/** a length of his side, from above: he fills all that lies below it */
const hisSide = (g) => hue(g, INK.him).prism([[-110, 4], [110, 4], [110, 56], [-110, 56]], -24, -14, { bev: 1.4 })
/** a length of his side, lying flat, with a long tear along x: hot at its lips, his frames bare in it, and what is left of the plates there bent up */
const rent = (g) => {
  const mid = [[-104, 2], [-82, -5], [-66, 6], [-47, -8], [-30, 5], [-9, -9], [9, 6], [27, -6], [45, 8], [64, -4], [84, 5], [104, -2]], lip = (s, more = 0) => mid.map(([x, z]) => [x, z + s * (15 * (1 - (x / 104) ** 2) + more)])
  hue(g, INK.him).prism([...lip(-1), [104, -90], [-104, -90]], -6, 0, { bev: 0.8 }); hue(g, INK.himToo).prism([[-104, 90], [104, 90], ...lip(1).reverse()], -6, 0, { bev: 0.8 })
  hue(g, INK.told, KIND.bare).prism([...lip(-1, 1), ...lip(1, 1).reverse()], -9, -8, { bev: 0 }); hue(g, INK.space, KIND.bare).prism([...lip(-1, -3.4), ...lip(1, -3.4).reverse()].filter(([x]) => Math.abs(x) < 90), -8, -7.4, { bev: 0 })
  for (const [x, q] of [[-58, 0.1], [-24, -0.12], [14, 0.06], [52, -0.1]]) g.at(x, -7, 0, [0, q, 0], () => hue(g, INK.himDark ?? D).box(0, 0, 0, 4, 3, 34, { bev: 0.3 }))
  for (const [x, z, q, l, w] of [[-70, -4, -1, 13, 13], [-38, -18, -0.7, 17, 15], [-2, -23, -0.9, 14, 12], [33, -17, -0.6, 18, 14], [66, -10, -1, 11, 10], [-52, 16, 0.8, 13, 12], [-16, 14, 0.6, 18, 15], [20, 18, 1, 13, 11], [54, 16, 0.7, 16, 13]]) g.at(x, -1, z, [q, 0.15 * Math.sin(x), 0], () => hue(g, INK.him).prism([[-w / 2, 0], [w / 2, 0], [w * 0.36, Math.sign(-q) * -l], [-w * 0.1, Math.sign(-q) * -l * 0.72], [-w * 0.42, Math.sign(-q) * -l * 0.9]].map(([u, v]) => [u, -v]), -0.8, 0.8, { bev: 0.4 }))
}
/** a bay from inside: one stands at its back wall, and its mouth is open toward +z */
const within = (g) => {
  const X = 27, H = 26, Z = 40; hue(g, INK.bay).box(0, -1, 0, 2 * X, 1, 2 * Z, { bev: 0 }); hue(g, D).box(0, H, 0, 2 * X, 1, 2 * Z, { bev: 0 }); for (const s of [-1, 1]) { hue(g, W).box(s * X, 0, 0, 1, H, 2 * Z, { bev: 0 }); hue(g, P).box(s * (X - 1.4), 0, Z, 5, H, 4, { bev: 0.6 }); hue(g, INK.lamp, KIND.lamp).box(s * (X - 3), 0.1, -2, 1, 0.6, 2 * Z - 8, { bev: 0 }); for (const z of [-20, 0, 20]) hue(g, B).box(s * (X - 1), 0, z, 2, H, 4, { bev: 0.4 }) }
  hue(g, P).box(0, H - 3, Z, 2 * X, 4, 4, { bev: 0.6 }); hue(g, P).box(0, -2.4, Z, 2 * X, 2.6, 4, { bev: 0.6 })
}
/** her underside, which nobody sees on the board: it is made with its keel up and hung under her turned over */
const belly = (g) => {
  hue(g, W).prism([[-182, -50], [-158, -57], [122, -57], [184, -4], [184, 4], [122, 57], [-158, 57], [-182, 50]], 12, 20, { bev: 1.2 }); for (const x of [-130, -84, -38, 8, 54, 100]) hue(g, B).box(x, 20, 0, 9, 5, 104, { bev: 1 })
  hue(g, B).box(-20, 20, 0, 290, 10, 16, { bev: 1.4 }); g.sides((s) => hue(g, P).box(-24, 20, s * 46, 262, 4, 6, { bev: 0.8 }))
}
const claw = (g) => {
  hue(g, B).spun(-16, 0, 0, [[0, -6], [6, -5], [7.5, 0], [7.5, 0], [5, 7], [0, 7]], 8); hue(g, W).spun(-22, 0, 0, [[2, -26], [2, 0]], 8)
  for (let i = 0; i < 3; i++) g.at(0, 0, 0, [i * 2 * PI / 3 + PI / 2, 0, 0], () => { hue(g, P).pipe([[-13, 4, 0], [-4, 15, 0], [9, 16.5, 0]], 2.8, 2.3, 6); hue(g, P).pipe([[8.6, 16.8, 0], [17, 11, 0], [19, 4.5, 0]], 2.4, 0.4, 6) })
}

// ---------------------------------------------------------------- the pictures
/** he from above and behind, as much of him as a picture of his way needs: bow to +x */
const himAbove = (g) => {
  hue(g, INK.himToo).prism([[-104, -25], [62, -25], [100, -11], [100, 11], [62, 25], [-104, 25]], -9, 11, { bev: 1.4 }); hue(g, INK.him).prism([[-96, -13], [58, -13], [86, -5], [86, 5], [58, 13], [-96, 13]], 2, 11, { bev: 1.2 }); hue(g, INK.foe).box(-40, 13, 0, 46, 7, 12, { bev: 1 })
  for (const x of [-66, -16, 34]) g.sides((s) => { hue(g, INK.lamp, KIND.lamp).box(x, 2.3, s * 20, 26, 0.6, 7, { bev: 0 }); hue(g, INK.foe).box(x - 16, 2, s * 20, 4, 5, 9, { bev: 0.5 }) }); for (const z of [-15, 0, 15]) hue(g, INK.himToo).box(-112, -6, z, 16, 11, 10, { bev: 1 })
}
/** the outline of a place ahead of him that he can go to; named: with him in it already */
const outline = (named) => (g) => {
  const [a, b, w, d] = [80, 224, 36, named ? 8 : 5]; hue(g, named ? INK.lamp : INK.himEdge, named ? KIND.lamp : undefined); for (const z of [-w, w]) g.box((a + b) / 2, -12, z, b - a + d, 1.5, d, { bev: 0 }); for (const x of [a, b]) g.box(x, -12, 0, d, 1.5, 2 * w + d, { bev: 0 })
  if (named) g.prism([[a + 14, -w + 13], [b - 44, -w + 13], [b - 14, -7], [b - 14, 7], [b - 44, w - 13], [a + 14, w - 13]], -12, 1.5, { bev: 0 })
}
/** Every thing by itself, in one plain view: so it hangs on the claw over a wreck and stands where she has stopped (../board/alongside.js, places.js), and so it is on its card where that has no picture of its own below. id: [from where it is looked at: round it and up, in degrees, f(a)]. a.steel(shape, where), a.ship(name, where), a.her(where): put it there; a.flame, a.burst, a.line: what shines */
export const PLAIN = {
  // ---- what can be bolted on: the very shape that stands on her then (../her/fit.js)
  ...Object.fromEntries(Object.entries({ gundeck: [26, 30], plates: [30, 38], rack: [30, 30], patrol: [24, 44], escort: [30, 40], arm: [30, 34], watch: [30, 30], spotter: [30, 28], slept: [30, 30], rail: [30, 30], telegraph: [-38, 24], bowTugs: [30, 28], deck2: [28, 24], bunkers: [-32, 30], catapult: [-24, 30], ram: [38, 32], magazine: [-32, 32], crew: [30, 34], bulkheads: [34, 34] }).map(([id, [round, up]]) => [id, [round, up, (a) => a.fit(id)]])),
  // ---- what flies
  fighters: [-18, 52, (a) => a.ship('fighters', { run: 0.9 })], lead: [-18, 52, (a) => a.ship('leadFlight', { run: 0.9 })], bombers: [-18, 50, (a) => a.ship('bombers', { run: 0.6 })], drones: [-14, 52, (a) => a.ship('drones')], guard: [-14, 54, (a) => a.ship('guardFlight')],
  corvette: [-26, 46, (a) => a.ship('corvette', { run: 0.7 })], tug: [-26, 44, (a) => a.ship('tug', { run: 1 })], boat: [-24, 48, (a) => a.ship('boardingBoat', { run: 0.6 })], frigate: [-24, 42, (a) => a.ship('frigate', { run: 0.4 })], tender: [-20, 48, (a) => a.ship('tender', { run: 0.4 })], decoy: [-20, 48, (a) => a.ship('decoy')], destroyer: [-26, 44, (a) => a.ship('destroyer', { run: 0.6 })],
  hauler: [-24, 46, (a) => a.ship('hauler', { run: 0.5 })],
  layer: [-22, 46, (a) => { a.ship('minelayerOurs', { run: 0 }); a.ship('mineOurs', { at: [-17, 0, 0] }) }],
  // ---- what is sent
  torpedo: [-26, 36, (a) => a.ship('torpedoOurs', { run: 0.42 })], slow: [-26, 36, (a) => a.ship('slowTorpedo', { run: 0.3 })], mine: [20, 42, (a) => a.ship('mineOurs')], ball: [-26, 34, (a) => a.ship('wreckingBall', { turn: [0, 0, -PI / 2] })],
  spread: [-20, 52, (a) => { for (const i of [-1, 0, 1]) a.ship('smallTorpedo', { at: [i ? -3 : 5, 0, i * 9], turn: i * 0.24, run: 0.4 }) }],
  gun: [-32, 32, (a) => { a.steel(turret(2, 2.7, 26)); for (const z of [-4.2, 4.2]) a.burst([47, 7, z], 19) }], long: [-30, 30, (a) => a.steel(turret(1, 3.6, 62, 20))],
  close: [30, 34, (a) => { a.steel(turret(4, 2.2, 9, 32)); a.burst([36, 7, 0], 30) }],
  grapple: [-20, 24, (a) => a.steel(claw)],
  // ---- what is ordered
  scramble: [30, 30, (a) => { a.steel(bays(1)); for (const [x, z] of [[-9, 34], [9, 26]]) a.ship('fighter', { at: [x, 7, z], turn: -PI / 2, k: 2, run: 1 }) }],
  aboard: [30, 30, (a) => { a.steel(bays(1)); a.ship('leader', { at: [0, 7, 26], turn: PI / 2, k: 1.9, run: 0.6 }) }],
  again: [-28, 40, (a) => { a.ship('corvette', { k: 2.6 }); for (const z of [-11, 11]) a.burst([30, 4, z], 24) }],
  scuttle: [-28, 44, (a) => { a.ship('corvette', { at: [-14, 0, 0], run: 0.4 }); for (const [i, x, y, z, k, ...turn] of [[0, 26, 6, -15, 0.42, 0.5, 0.7, 0.3], [1, 32, 13, 9, 0.36, 0.2, 2.1, 0.6], [2, 15, 18, -3, 0.3, 1.1, 0.4, 0.9], [3, 44, 5, -2, 0.28, 0.7, -0.5, 0.3], [1, 9, 4, 22, 0.24, 0.9, 1.4, 0.2]]) a.steel(SHAPES[i], { at: [x, y, z], turn, k }); a.burst([12, 9, 0], 30) }], // the ship itself goes to pieces
  rerun: [-26, 38, (a) => { a.ship('torpedoOurs', { at: [20, 0, 0], run: 0.2 }); a.ship('torpedoOurs', { at: [-22, 0, 0], run: 0.2 }) }],
  ahead: [-58, 24, (a) => { a.her({ run: 1 }); for (const [x, y, z, r] of slabs.engines) a.flame([x, y, z], [x - 130, y, z], r * 1.3) }],
  seal: [28, 26, (a) => { a.steel(bays(1)); a.steel((g) => { for (let i = 0; i < 4; i++) hue(g, P).box(0, 0.4 + i * 4.1, 15.4 + (i % 2) * 1.2, 38.6, 3.6, 2.4, { bev: 0.8 }) }) }],
  roll: [40, 40, (a) => { const q = 1.1, p = (x, y, z) => [x, Math.cos(q) * y - Math.sin(q) * z, Math.sin(q) * y + Math.cos(q) * z]; a.her({ turn: [q, 0, 0], run: 0.5 }); for (const [x, , z] of slabs.jets) for (const s of [-1, 1]) a.flame(p(x, 8 * s, -54 * s), p(x, 84 * s, -64 * s), 11) }, { perspective: true, fov: 46, eye: [250, 60, 150], target: [50, 0, 10], sun: [0.9, 0.3, 0.1] }],
  // out of her open stern: a cradle, a plate, a crane arm, and a truss that has just met a bow
  loose: [140, 30, (a) => { a.her({ run: 0.3 }); a.ship('cannon', { at: [14, 12, 158], turn: [0.1, -0.7, 0.1], k: 3, run: 0.8 }); a.ship('gunboat', { his: true, at: [118, 0, 236], turn: 0.6, k: 3 }) }, { perspective: true, fov: 41, eye: [-40, 120, 262], target: [38, 2, 164] }],
  hauler: [160, 24, (a) => { a.steel(prow); a.ship('mineOurs', { at: [28, 0, 0], k: 3.6 }); a.ship('hauler', { at: [-16, 0, 0], k: 1.8, run: 0.4 }) }, { perspective: true, fov: 46, eye: [-62, 50, 22], target: [15, 2, 0], sun: [0.4, 0.8, 0.5] }],
  burglar: [30, 40, (a) => { a.steel(robbed); a.ship('hisGun', { his: true, at: [0, 2, 14], turn: PI / 2 - 0.06, k: 1.7 }); a.ship('burglar', { at: [3, 3, 62.3], turn: -PI / 2 - 0.12, k: 1.7 }); a.burst([-9, 4, -8], 13); a.burst([10, 9, -6], 8) }, { perspective: true, fov: 41, eye: [66, 62, 104], target: [0, 1, 36] }],
  jettison: [180, 20, (a) => { a.her({ run: 0.3 }); for (const [i, x, y, z, ...turn] of [[1, -214, 10, 30, 0.3, 0.3, 0.12], [0, -246, 34, -34, 0.9, 0.7, 0.5], [2, -262, -4, 36, 0.2, 2.6, 0.5], [3, -308, 24, -14, 0.7, -0.5, 0.3]]) a.steel(SHAPES[i], { at: [x, y, z], turn, k: 1.15 }); a.ship('gunboat', { his: true, at: [-352, 6, 10], k: 3.2 }); a.burst([-318, 16, 10], 26) }, { perspective: true, fov: 44, eye: [-300, 70, 130], target: [-262, 6, 0] }],
  // his side stands open, one small craft comes to weld it, and the next torpedo is there first
  seam: [180, 40, (a) => { a.steel(rent); a.ship('torpedoOurs', { at: [6, 34, 6], turn: [0, 0.35, -1.05], k: 1.7 }); a.flame([-4, 53, 10], [-24, 92, 17], 6); a.ship('tug', { his: true, at: [60, 18, 40], turn: 2.5, k: 1.3 }); a.burst([-46, -2, -4], 16) }, { perspective: true, fov: 42, eye: [0, 130, 90], target: [4, 10, 4] }],
  // from below: her dark flank comes down like a ceiling, a row of engines burns along its far edge, and three small ones of his have nowhere left to go
  hitrun: [90, 20, (a) => { a.ship('gunboat', { his: true, at: [-54, -2, 4], turn: 0.7, k: 2.6 }); for (const [x, y, z, s] of [[-46, 9, 8, 34], [-62, 5, -8, 24], [-40, 1, 20, 15]]) a.burst([x, y, z], s); for (const [x, y, z, q] of [[34, 4, 13, 0.05], [18, 9, -9, -0.05], [2, 1, 26, 0.12], [-6, 13, -26, -0.1]]) a.ship('fighter', { at: [x, y, z], turn: q, k: 1.6, run: 1 }) }, { perspective: true, fov: 40, eye: [78, 30, 6], target: [-8, 1, 1] }],
  // three ways lie open before him, and one of them is filled in with him before he has gone it
  call: [90, 40, (a) => { const q = -0.45, [c, s] = [Math.cos(q), Math.sin(q)]; a.steel(himAbove, { turn: q }); for (const z of [-15, 0, 15]) { const p = (x) => [c * x - s * z, 0, s * x + c * z]; a.flame(p(-120), p(-178), 7) } for (const k of [-1, 0, 1]) a.steel(outline(k === 1), { turn: k * 0.98 }) }, { perspective: true, fov: 42, eye: [-200, 280, 200], target: [62, 0, 6] }],
  side: [90, 10, (a) => { a.her(); a.steel(belly, { turn: [PI, 0, 0] }); for (const x of [-150, -106, -62, -18, 26, 70, 114]) a.flame([x, -20, -54], [x, -34, -170], 9); for (const [name, x, y, z, turn, k] of [['gunboat', -70, -64, 26, 0.9, 2.2], ['corvette', 10, -72, 50, -0.4, 2.1], ['gunboat', 84, -60, 20, 2.6, 2.2]]) a.ship(name, { his: true, at: [x, y, z], turn, k, run: 0.8 }) }, { perspective: true, fov: 54, eye: [20, -150, 130], target: [0, -20, -10] }],
  wait: [130, 30, (a) => { for (const [x, y, z, ...turn] of [[-60, 8, -14, 0.1, 1.62, -0.12], [-24, -4, 18, -0.14, 1.5, 0.16], [6, 14, -46, 0.16, 1.66, -0.1], [42, 0, 6, 0.08, 1.5, 0.2], [82, 12, -30, -0.12, 1.6, -0.16]]) a.ship('theirTorpedo', { his: true, at: [x, y, z], turn, k: 1.8, dark: 0.3 }); for (const [x, y, z, ...turn] of [[-32, 16, -40, 0.9, 1.1, 0.6], [-14, 26, -58, -0.7, 1.9, -0.5], [44, 22, -40, -0.9, 2.3, 0.7], [-64, 0, 34, 0.8, 2, 0.6]]) a.ship('needle', { his: true, at: [x, y, z], turn, k: 3.2, dark: 0.3 }); a.ship('fighter', { at: [8, 8, -10], turn: [0.6, -0.12, 0], k: 2.1, run: 1 }) }, { perspective: true, fov: 48, eye: [70, 60, 80], target: [6, 2, -8], sun: [-0.6, 0.6, 0.5] }], // all of it hangs there, and one of hers goes through between them
  hold: [42, 26, (a) => { a.steel(turret(2, 4.2, 12, 30)); for (const z of [-6.5, 6.5]) a.burst([28.4, 7, z], 8) }],
  // ---- what stays when he is beaten: the crew of his yard, and it mends her
  hisCrew: [30, 22, (a) => { a.steel(mended); for (const [x, y] of [[-17, 3], [0, 6]]) a.ship('tug', { his: true, at: [x, y, 40], turn: -PI / 2, k: 1.5, run: 0.35 }); a.burst([-27, 20, 22], 17); a.burst([12, 22, 22], 17) }],
  over: [0, 58, (a) => { a.her({ turn: 0.62 }); const p = (t, r = 214) => [Math.cos(t) * r, 0, Math.sin(t) * r]; for (let i = 0; i < 7; i++) a.line(p(-0.42 + i * 0.125), p(-0.29 + i * 0.125), 13, INK.hersShot, 1); a.flame(p(0.40, 214), p(0.62, 212), 26) }],
}

/** The pictures of the cards. Sixteen of 28 were one shot, from behind and above with the bow to the right (the owner: "the images get samey ... Give me some different shots, different angles"; the list of 2026-12-23): each of these is seen from where one sees what it does, at the moment it does it, and no two from the same place. What it does lies in the middle half of the height: a phone shows no more.
 *  [round, up: where the light is for whoever looks from there, f(a), { an eye that stands near: cards.js; sky: what is behind it; sun: right, up, near; span: how far round its target shadows fall }] */
export const PICTURES = {
  ...PLAIN,
  corvette: [80, 20, (a) => { a.ship('corvette', { k: 3 }); a.burst([32, 10, 6], 22); a.line([110, 46, -46], [33, 11, 5], 5, INK.foeShot, 0.7) }, { perspective: true, fov: 34, eye: [98, 66, 30], target: [18, 0, 0] }],
  tug: [0, 34, (a) => { a.ship('tug', { k: 1.5 }); for (const z of [-5.2, 5.2]) a.flame([-14, 0.6, z], [-62, 0.6, z], 5); a.ship('breaker', { his: true, at: [19, 0, -3], turn: 1.25, k: 1.7 }) }, { perspective: true, fov: 32, eye: [0, 40, 56], target: [2, 0, 0] }],
  frigate: [50, 14, (a) => { a.ship('frigate', { k: 1.6 }); a.ship('gunboat', { at: [-2, 0, 17], turn: 0.1, k: 1.8 }) }, { perspective: true, fov: 52, eye: [38, 15, -8], target: [2, 1, 4] }],
  fighters: [-70, 30, (a) => { for (const [x, y, z, k] of [[-24, 0, 14, 2], [-12, 1, -14, 1.9], [12, 0, -4, 1.9], [22, 2, -30, 1.9]]) a.ship('fighter', { at: [x, y, z], k, run: 0.9, turn: -0.7 }); a.ship('carrier', { at: [54, 1, -62], turn: 0.75, k: 3.2 }) }, { perspective: true, fov: 42, eye: [-54, 20, 15], target: [4, 0, -10], at: [0.5, 0.55] }],
  gun: [180, 18, (a) => { a.steel(turret(2, 2.7, 26)); for (const z of [-4.2, 4.2]) a.burst([47, 7, z], 19) }, { perspective: true, fov: 34, distance: 0.68, target: [8, 1, 0] }],
  torpedo: [60, 14, (a) => { a.ship('torpedoOurs'); a.flame([-13, 0.4, 0], [-44, 0.4, 0], 4) }, { perspective: true, fov: 62, eye: [15, 14, 11], target: [-1.5, -0.5, 0], top: [0.42, 1, 0], sun: [-0.7, 0.45, -0.3] }],
  boat: [180, 90, (a) => { a.ship('boardingBoat'); a.ship('clamps', { at: [2, 2, 0] }); a.steel(hisBay) }, { perspective: true, fov: 30, eye: [14, 82, 0], target: [14, 0, 0], top: [0.24, 0, 0.97] }],
  lead: [90, 30, (a) => { a.ship('leader', { k: 2, run: 0.8 }); for (const s of [-1, 1]) a.ship('fighter', { at: [-12, 0, s * 20], k: 1.5, run: 1 }) }, { perspective: true, fov: 34, eye: [52, 21, 3], target: [2, -1, 0], top: [0, 0.98, -0.12] }],
  bombers: [150, -60, (a) => { const all = [[4, 9, 0, 22, 0.85], [22, -20, 6, 10, 0.7], [44, 14, 14, 12, 0.8]]; for (const [x, z, y] of all) a.ship('bomber', { at: [x, y, z], k: 1.7, turn: [PI, 0, 0], dark: 1.15 }); a.steel(bomb, ...all.map(([x, z, y, d, k]) => ({ at: [x + d * 0.35, y - d, z - d * 0.1], k, turn: [0, 0.3, -0.8] }))) }, { perspective: true, fov: 42, eye: [2, -64, 19], target: [12, 0, 6], at: [0.52, 0.58], top: [0.3, 0, -1], sky: INK.herToo, sun: [-0.2, -1, 0.3] }],
  spread: [0, 90, (a) => { for (const i of [-1, 0, 1]) { const q = i * 0.25, r = i ? 48 : 53, p = (d) => [Math.cos(q) * d, 0, Math.sin(q) * d]; a.ship('smallTorpedo', { at: p(r), turn: q, k: 1.3 }); a.flame(p(r - 11), p(0), 4) } }, { perspective: true, fov: 30, eye: [33, 96, 0], target: [33, 0, 0], top: [0, 0, -1] }],
  slow: [8, 24, (a) => a.ship('slowTorpedo', { run: 0.16 }), { perspective: true, fov: 38, eye: [4, 11, 28], target: [0.5, 0.6, 0], sun: [-0.45, 0.8, -0.3] }],
  long: [-70, 30, (a) => { a.steel(turret(1, 3.6, 92, 20)); a.ship('gunboat', { at: [250, -22, -12], turn: [0.7, 0.9, 0], k: 3 }); a.line([112, 7, 0], [232, -19, -10], 2.4, INK.hersShot, 0.6) }, { perspective: true, fov: 38, eye: [-40, 38, 40], target: [46, 5, 0], span: 160 }],
  ahead: [-90, 10, (a) => { a.her({ run: 1 }); a.dusk([-150, -100, -40, 30, 100]); for (const [x, y, z, r] of slabs.engines) a.flame([x + 8, y, z], [x - 170, y, z], r * 1.15) }, { perspective: true, fov: 44, eye: [-282, 44, 13], target: [-186, 0, 0], at: [0.5, 0.42], sun: [0.1, -0.6, -0.8] }],
  aboard: [180, 10, (a) => { a.steel(within); a.world([60, -100, 420], 190); for (const [x, y, z, k, q] of [[-8, 11, 26, 2.2, 0.5], [13, 17, 60, 2.4, 0.2]]) a.ship('fighter', { at: [x, y, z], turn: [-0.95, PI / 2 + q, 0], k, dark: 1.35 }); for (const [x, y] of [[-90, 90], [-40, 130], [20, 116], [104, 96], [90, 130], [118, 40], [64, 122]]) a.burst([x, y, 400], 15, INK.hers) }, { perspective: true, fov: 44, eye: [-5, 12, -30], target: [0, 12.5, 40], sky: INK.dusk, span: 100 }],
  tender: [180, 10, (a) => { a.steel(wound, { k: 1.7 }); a.ship('tender', { at: [-10, 1, 58], turn: [-1, 0.8, 0], k: 3.3, run: 0.6 }); a.burst([28, 1, -5.7], 19) }, { perspective: true, fov: 46, eye: [5, -3, -75], target: [-1, 0, 34], sun: [-0.5, 0.8, 0.2], span: 200 }],
  destroyer: [120, 14, (a) => { a.ship('destroyer', { at: [-4, -3, 2], turn: -0.25, k: 3.2 }); a.ship('torpedoOurs', { at: [54, 1, 10], turn: 0.1, k: 1.1 }); a.flame([40, 1.5, 8.6], [20, 1.5, 6.6], 5) }, { perspective: true, fov: 50, eye: [84, 20, -36], target: [32, 0, 3], at: [0.55, 0.47], top: [0.3, 0.9, 0.3], sun: [0.5, 0.72, 0.48] }],
  layer: [-60, 14, (a) => { a.ship('mineOurs', { k: 2 }); a.ship('minelayerOurs', { at: [76, -11, 3], turn: 0.4, k: 2.4 }); a.flame([64, -10, -2], [44, -10, -10.6], 5) }, { perspective: true, fov: 41, eye: [-28, 13, 18], target: [15, -4, 0.6], at: [0.49, 0.51] }],
  again: [0, 60, (a) => { a.steel(hisSide); for (const x of [-30, 30]) { a.ship('frigate', { at: [x, 0, -16], turn: 1.05, k: 1.7 }); a.burst([x + 21, 27, 28], 26) } }, { perspective: true, fov: 17.4, eye: [13, 300, 160], target: [13, 0, 1] }], // 60 apart, two bursts have the same points (light.js)
  // she comes round, and it is halfway through a red Frigate
  ball: [40, 20, (a) => {
    const from = [184, 8, 0], to = [262, 0, 70], turn = Math.atan2(70, 78); a.her({ run: 0.2 })
    for (let i = 0; i < 8; i++) { const q = (i + 0.4) / 8; a.steel((g) => (i % 2 ? hue(g, INK.hersToo).box(0, -1.4, 0, 16, 2.8, 8, { bev: 0.8 }) : hue(g, INK.hers).box(0, -4, 0, 16, 8, 2.8, { bev: 0.8 })), { at: from.map((v, k) => v + (to[k] - v) * q), turn }) }
    a.ship('wreckingBall', { at: [272, 0, 80], k: 2.1, turn }); for (const s of [1, -1]) a.ship('frigate', { his: true, at: [280 + s * 13, 2 - s * 4, 90 - s * 22], k: 3, turn: [0.3 * s, 1 + s * 0.35, 0.2 * s] }).dress({ uCut: s }); a.burst([274, 10, 112], 18)
  }, { perspective: true, fov: 40, eye: [330, 120, 190], target: [254, -6, 66], sun: [0.6, 0.6, 0.3] }],
  rerun: [140, 30, (a) => { for (const [x, dark] of [[40, 0], [-15, 0.5]]) { a.ship('torpedoOurs', { at: [x, 0, 0], dark }); a.flame([x - 13, 0.4, 0], [x - 43, 0.4, 0], 4.6) } }, { perspective: true, fov: 42, eye: [60, 27, -54], target: [16, -1, 0], at: [0.53, 0.51] }],
}

// ---------------------------------------------------------------- the things as they stand on her lifts, in the hand (../board/lift.js)
const UP = [0, PI / 2, PI / 2] // nose up, in a tube, its back to whoever looks
/** id: [turned so, f(a)]: the same thing as on its card, with nothing that burns. What stands in a tube stands on its tail. Orders have none */
export const STANDS = {
  ...Object.fromEntries(Object.entries({ fighters: 'fighters', lead: 'leadFlight', bombers: 'bombers', drones: 'drones', guard: 'guardFlight', corvette: 'corvette', tug: 'tug', boat: 'boardingBoat', frigate: 'frigate', burglar: 'burglar', hauler: 'hauler', tender: 'tender', destroyer: 'destroyer' }).map(([id, name]) => [id, [20, (a) => a.ship(name)]])),
  layer: [20, (a) => { a.ship('minelayerOurs'); a.ship('mineOurs', { at: [-17, 0, 0] }) }],
  torpedo: [0, (a) => a.ship('torpedoOurs', { turn: UP })], slow: [0, (a) => a.ship('slowTorpedo', { turn: UP })], mine: [20, (a) => a.ship('mineOurs')], ball: [20, (a) => { a.ship('wreckingBall', { at: [0, 14, 0], turn: [0, 0, -PI / 2] }); for (let i = 0; i < 3; i++) a.steel((g) => hue(g, i % 2 ? INK.hersToo : INK.hers).box(0, 31 + i * 4.6, 0, i % 2 ? 1.5 : 4.2, 6, i % 2 ? 4.2 : 1.5, { bev: 0.6 })) }] /* it hangs from its chain */, decoy: [0, (a) => a.ship('decoy', { turn: UP })], spread: [0, (a) => { for (const i of [-1, 0, 1]) a.ship('smallTorpedo', { at: [i * 9, i ? -3 : 0, 0], turn: UP }) }],
  gun: [28, (a) => a.steel(turret(2, 2.7, 26))], long: [24, (a) => a.steel(turret(1, 3.6, 62, 20))], close: [28, (a) => a.steel(turret(4, 2.2, 9, 32))],
}

// What a picture is made of goes when it is done, but no material of it: with the last one of its kind three.js throws the shader away, and the next card made it anew (50 ms and more for every picture, 2026-12-23).
const plain = (c, o) => new T.MeshBasicMaterial({ color: new T.Color().setStyle(c, T.LinearSRGBColorSpace), toneMapped: false, ...o })
/** what lies behind a thing, in one color: the dark she goes away into, and a world far off */
export const BEHIND = { dark: plain(INK.space, { transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false }), world: plain(INK.hersToo, { side: T.DoubleSide }) }
export const metal = (geo, run = 0, build = slabs) => { const own = ownU(); own.uRun.value = run; const m = new T.Mesh(geo, steel(own, build)); m.own = own; m.castShadow = m.receiveShadow = true; return m }
/** Who puts things into a group: it has the names PICTURES uses. light: ../pieces/light.js. gone: the shapes nobody else has; far: how far its flames go, in the group's own frame; shines(k): everything that burns of it, k of it. */
export function things(all, light) {
  const gone = [], shine = [], far = [], size = new T.Vector3(), world = (p) => all.localToWorld(V(...p)), by = () => all.getWorldScale(size).x
  const put = (o, { at = [0, 0, 0], turn = 0, k = 1 } = {}) => { o.position.set(...at); o.rotation.set(...(Array.isArray(turn) ? turn : [0, -turn, 0])); o.scale.setScalar(k); all.add(o); o.updateMatrixWorld(true); return o }
  const a = {
    turn(deg) { all.rotation.y = deg * PI / 180 },
    steel(shape, o = {}, ...more) { const geo = bake(shape, 6, 1.2); gone.push(geo); for (const q of more) put(metal(geo), q); return put(metal(geo, o.run), o) }, // more: the same once more, there
    /** a part, with what burns of it, and whoever is out in a fight stands in it */
    fit(id) { const { make, engines = [], jets = [] } = FIT[id]; a.steel((g) => { g.card = g.home = true; make(g) }, { run: 1 }); for (const [x, y, z, r] of engines) a.flame([x, y, z], [x - 44, y, z], r); for (const [x, y, z, r] of jets) a.flame([x, y, z], [x, y, z + 40], r) },
    ship(name, o = {}) {
      const it = BOATS[name] ? boatOf(name, o.his ? 'them' : 'you') : { ...boatOf('corvette'), jets: [], swarm: null }, b = put(body(name, it), o), { run = 0 } = o; b.fly?.(0, run, 1); if (o.dark) b.dress({ uDark: o.dark }); for (const m of b.children) if (!m.renderOrder) m.visible = false // the dark line round it is for the board: here it stands before nothing
      const jet = (X, Y, Z, r, q = 0) => { const m = (x, z) => b.localToWorld(V(X + x * Math.cos(q) - z * Math.sin(q), Y, Z + x * Math.sin(q) + z * Math.cos(q))); far.push(m(-r * (1 + 5 * run), 0).toArray()); shine.push((n) => { const s = b.getWorldScale(size).x; light.streak(m(-r * (1 + 8 * run * n), 0), m(0, 0), r * 1.5 * s, o.his ? INK.foeShot : INK.hersShot, n, 0.05); light.streak(m(-r * (1 + 4 * run * n), 0), m(0, 0), r * 0.8 * s, INK.fire, n, 0.1) }) }
      if (run) { if (it.swarm?.burns[1]) for (const [X, Y, Z, q] of b.where) jet(X + it.swarm.burns[0] * Math.cos(q), Y, Z + it.swarm.burns[0] * Math.sin(q), it.swarm.burns[1], q); for (const [X, Z, r] of it.jets) jet(X, 0.3, Z, r); if (!BOATS[name]) jet(-3.4, 0, 0, 1.6) }
      return b
    },
    /** all of her, and no gun, for none is loaded */
    her(o = {}) { const { build = slabs, arms = [] } = o /* the ship one has set out in, and the arms it has */, g = new T.Group(), s = build.shapes(), hull = o.parts?.length ? fitted(s.hull, o.parts, true) : s.hull; if (hull !== s.hull) gone.push(hull); g.add(metal(hull, o.run, build), ...arms.map((geo) => metal(geo, 0, build))); for (const [i, side] of [1, -1].entries()) { const b = metal(s[`leaf${i}`], 0, build); b.position.set(...hinge(s.mouth, side)); if (side < 0) b.rotation.y = PI; g.add(b) } for (let i = 0; i < 4; i++) if (i % 3 === 0 || !o.parts?.some((q) => q.id === 'ram')) g.add(metal(s[`slab${i}`], 0, build)); return put(g, o) }, // a picture of her has a whole bow
    flame(from, to, r) { far.push(to); shine.push((n) => { const p = world(from), q = world(to), s = by(); light.streak(q, p, r * 1.6 * s, INK.hersShot, n, 0.03); light.streak(p.clone().lerp(q, 0.55), p, r * s, INK.fire, n, 0.06) }) },
    burst(p, wide, color = INK.fire) { if (wide >= 16) far.push([p[0] + wide * 0.4, p[1], p[2]]); shine.push((n) => light.glow(world(p), wide * by(), color, n)) },
    /** a world far off, before whoever looks along z: a flat disc */
    world(at, r) { const geo = new T.CircleGeometry(r, 64); gone.push(geo); put(new T.Mesh(geo, BEHIND.world), { at }) },
    /** the dark she goes away into: at each of these places along her it takes two parts in five of what lies behind it */
    dusk(at) { const geo = new T.PlaneGeometry(4000, 4000); gone.push(geo); shine.push(() => { for (const x of at) { const q = new T.Mesh(geo, BEHIND.dark); q.position.x = x; q.rotation.y = -PI / 2; q.renderOrder = 2; all.add(q); q.updateMatrixWorld(true) } }) },
    line(from, to, w, color = INK.fire, thin = 0.1) { shine.push((n) => light.streak(world(from), world(to), w * by(), color, n, thin)) },
  }
  return Object.assign(a, { put, gone, far, shines: (k = 1) => { if (k > 0.02) for (const f of shine) f(k) } })
}
