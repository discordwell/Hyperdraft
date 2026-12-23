// fit.js: the fourteen parts she can get, as they stand on her. Each is one shape, on the board, on its card and on the picture of her between two fights.
// THE FRAME OF A BAY: a part is written for starboard, and stands at any of the six. x along her, the middle of the bay at 0; z from her middle line outward, so that her ridge ends at 9 and the hollow of the bay begins at 24; y up, and her back lies at 25 to 30 there.
// It stands on the strip between the ridge and the bay, from -44 to 44, and may hang a little over the bay: high up, so that what lies in the bay is still seen. It has one thing about it that nothing else on her has: barrels, tanks, a ramp, a gate.
import * as T from 'three'
import { INK } from '../pieces/palette.js'
import { bake, barrel, bell, hue, KIND, mirror, plate, rect } from './build.js'
import { BAYS } from './line.js'

const PI = Math.PI, P = INK.her, B = INK.herToo, W = INK.herSide, D = INK.herDark, L = INK.hers, HE = INK.herEdge
/** what it stands on: a block that goes down into her back; on a card one sees no more of it than on her */
const foot = (g, a = -38, b = 38, z = 26, top = 31) => hue(g, W).prism(rect(a, b, 10.6, z), g.card ? top - 7 : 12, top, { bev: 0.6 })
/** on a card, for what stands about a bay: the bay */
const about = (g) => { if (!g.card) return; for (const e of [-1, 1]) hue(g, B).prism(rect(e * 24, e * 47, 27, 56), -12, 13, { bev: 0.8 }); hue(g, W).prism(rect(-47, 47, 10.6, 26), -12, 25, { bev: 0.8 }); hue(g, W).prism(rect(-25, 25, 24, 57), -12, -0.4, { bev: 0.4 }); hue(g, INK.bay, KIND.bare).prism(rect(-23, 23, 26.6, 56), -1, 0, { bev: 0 }); for (const o of [rect(-23, -20.6, 26.6, 56), rect(20.6, 23, 26.6, 56), rect(-23, 23, 26.6, 29)]) hue(g, INK.lamp, KIND.lamp).prism(o, 0, 0.6, { bev: 0 }) }
const flat = (g, o, y, c, q = {}) => plate(g, o, () => y, c, { thick: 4, edge: 1.4, ...q }), rim = (g, o, y) => plate(g, o, () => y, HE, { thick: 3, seam: 0, edge: 0.3, kind: KIND.rim })
/** a small ship that stands there, bow to a: 0 ahead, PI / 2 out */
const dart = (g, x, y, z, k, a = 0, c = L, high = 3) => g.at(x, y, z, -a, () => hue(g, c).prism(mirror([[-8 * k, 7 * k], [-4 * k, 2.6 * k], [11 * k, 0.3]]), 0, high, { bev: 0.6 }))
const tank = (g, y, z, r, l, c) => { hue(g, c).spun(0, y, z, [[0, -l / 2 - r * 0.7], [r * 0.6, -l / 2 - r * 0.5], [r, -l / 2], [r, -l / 2], [r, l / 2], [r, l / 2], [r * 0.6, l / 2 + r * 0.5], [0, l / 2 + r * 0.7]], 14); for (const x of [-l * 0.3, l * 0.3]) hue(g, W).spun(x, y, z, [[r + 0.9, -1.8], [r + 0.9, 1.8]], 14) }
const mine = (g, x, y, z, r) => { hue(g, L).ball(x, y, z, r, 12, 6); for (let i = 0; i < 3; i++) { const c = Math.cos(i * PI / 3 + 0.3) * r * 1.5, n = Math.sin(i * PI / 3 + 0.3) * r * 1.5; hue(g, INK.hersSide).pipe([[x - c, y, z - n], [x + c, y, z + n]], r * 0.17) } }
/** a lit pad, and a frame of lamps round it */
const pad = (g, a, b, z0, z1, y) => { hue(g, W).prism(rect(a - 3, b + 3, z0 - 1, z1 + 3), y - 5, y - 0.4, { bev: 0.8 }); hue(g, INK.bay, KIND.bare).prism(rect(a, b, z0, z1), y - 1, y, { bev: 0 }); for (const o of [rect(a, b, z0, z0 + 1.8), rect(a, b, z1 - 1.8, z1), rect(a, a + 1.8, z0, z1), rect(b - 1.8, b, z0, z1)]) hue(g, INK.lamp, KIND.lamp).prism(o, y, y + 0.5, { bev: 0 }) }

/** id: { make(g): the shape. g.card: it is for its card. g.home: whoever is out in a fight is there; high: how high its middle lies, for a finger; engines, jets: what burns of it, [x, y, z, r], astern and outward; bow(g): what of it sits on her bow, in her own frame } */
export const FIT = {
  /** three heavy barrels out of one armored house, over the bay */
  gundeck: { make(g) { foot(g, -36, 38); hue(g, B).prism([[-34, 11], [30, 11], [37, 17], [37, 26], [30, 32], [-34, 32]], 28, 42, { bev: 1, taper: 2.4 }); hue(g, P).prism([[-28, 13], [24, 13], [29, 18], [29, 23], [24, 27], [-28, 27]], 41, 46, { bev: 0.9, taper: 1 }); for (const x of [-22, 0, 22]) { hue(g, W).box(x, 31, 31, 9.4, 9, 5, { bev: 0.7 }); g.at(x, 35.6, 56, 0, () => barrel(g, 0, 0, 3.1, 28, { gun: B, plain: true })) } } },
  /** a belt of thick steel round the mouth of the bay, outside of everything, and two more plates that stand behind it */
  plates: { make(g) { about(g); for (const e of [-1, 1]) { const o = [[e * 23.5, 56], [e * 48, 56], [e * 48, 63], [e * 43, 69], [e * 27, 69], [e * 23.5, 65]]; hue(g, W).prism(e > 0 ? o : o.reverse(), -20, 9, { bev: 0.8 }); flat(g, o, 16.6, P, { thick: 9, edge: 2 }) } hue(g, W).prism(rect(-25, 25, 58.6, 65), -20, -7, { bev: 0.8 }); flat(g, [[-25, 58.6], [25, 58.6], [25, 65], [22, 68], [-22, 68], [-25, 65]], -3, B, { thick: 5 }); foot(g, -44, 44, 28, 29); for (const [a, b, c] of [[-46, -1, P], [1, 46, B]]) { hue(g, W).prism(rect(a + 1, b - 1, 19, 27), 26, 44, { bev: 0.8 }); flat(g, rect(a, b, 18, 25.4), 52, c, { thick: 12, edge: 1.8 }); rim(g, rect(a, b, 25.4, 28.4), 50.6) } hue(g, B).prism(rect(-30, 30, 11, 18), 28, 38, { bev: 0.8 }) } },
  /** three mines on a rail */
  rack: { make(g) { foot(g, -40, 40, 27, 30); for (const z of [12.4, 26]) hue(g, B).prism(rect(-42, 42, z - 1.3, z + 1.3), 29, 35, { bev: 0.5 }); for (const x of [-13, 13]) hue(g, P).prism(rect(x - 1.5, x + 1.5, 11, 27.4), 29, 38, { bev: 0.5 }); for (const x of [-27, 0, 27]) mine(g, x, 38, 19.2, 7.6) } },
  /** three berths side by side under lamps; whoever has them is out */
  patrol: { make(g) { foot(g, -40, 40, 28, 29); pad(g, -42, 42, 11, 35, 35); for (const x of [-27, 0, 27]) { dart(g, x, 35, 22, 1.05, 0, D, 0.4); if (g.home) dart(g, x + 1, 38, 22, 1.05) } for (const x of [-13.5, 13.5]) hue(g, P).prism(rect(x - 1.6, x + 1.6, 13, 33), 35, 38.6, { bev: 0.5 }) } },
  /** a cradle for one: four arms, and the lit bed of a Corvette between them */
  escort: { make(g) { foot(g, -34, 34, 28, 29); pad(g, -34, 34, 11, 35, 34); const o = [[-24, 5], [-6, 5.5], [2, 9.5], [14, 8], [8, 3], [27, 0.4]]; g.at(0, 0, 23, 0, () => { hue(g, D).prism(mirror(o), 34, 34.4, { bev: 0 }); if (g.home) { hue(g, L).prism(mirror(o), 38, 44, { bev: 0.8 }); hue(g, INK.hersSide).prism(mirror([[-20, 3], [4, 3], [8, 0.4]]), 44, 47, { bev: 0.5 }) } }); for (const x of [-15, 9]) for (const [z, y] of [[10.6, 1], [32.6, 1]]) hue(g, P).prism(rect(x - 3.4, x + 3.4, z, z + 4.4), 33, 46 * y, { bev: 0.8 }) } },
  /** four twin turrets in a row, small ones, for what is small */
  rail: { make(g) { foot(g, -42, 42, 26, 31); for (const x of [-32, -10.7, 10.7, 32]) { g.at(x, 30, 18.6, PI / 8, () => hue(g, P).lathe([[0, 0], [8.4, 0], [8.4, 8], [5.6, 11], [0, 11]], 8)); for (const d of [-2.7, 2.7]) g.at(x + d, 36.4, 43, 0, () => barrel(g, 0, 0, 1.5, 18, { gun: B, plain: true })) } } },
  /** an engine of its own, as long as a bay is wide */
  telegraph: { engines: [[-46, 41, 19, 9.6]], make(g) { foot(g, -24, 34, 25, 32); hue(g, P).spun(0, 41, 19, [[0, -22], [8.6, -22], [10.4, -16], [10.4, -16], [10.4, 22], [10.4, 22], [7, 33], [2, 39], [0, 39]], 12); hue(g, B).spun(0, 41, 19, [[11.6, -6], [11.6, 8]], 12); bell(g, -46, 41, 19, 9.6, { long: 22, skin: B, inner: D }) } },
  /** two nozzles that blow out to the side */
  bowTugs: { jets: [[-20, 38, 38, 8.4], [20, 38, 38, 8.4]], make(g) { foot(g, -40, 40, 25, 30); for (const x of [-20, 20]) { hue(g, B).prism([[x - 12, 11], [x + 12, 11], [x + 12, 22], [x + 8, 26], [x - 8, 26], [x - 12, 22]], 28, 48, { bev: 1, taper: 1.6 }); g.at(x, 38, 38, PI / 2, () => bell(g, 0, 0, 0, 9, { long: 17, skin: P, inner: D })) } } },
  /** a hall on her back with two open gates, and somebody stands in each */
  deck2: { make(g) { foot(g, -42, 42, 34, 30); hue(g, INK.lamp, KIND.bare).box(0, 31, 13.4, 78, 14, 1, { bev: 0 }); hue(g, INK.bay, KIND.bare).box(0, 30.4, 24, 78, 0.8, 22, { bev: 0 }); for (const x of [-40, 0, 40]) hue(g, B).prism(rect(x - 3.4, x + 3.4, 11, 36), 29, 47, { bev: 0.8 }); hue(g, W).prism(rect(-44, 44, 10.6, 13), 29, 47, { bev: 0.6 }); flat(g, rect(-45, 45, 10.4, 30), 51, P, { thick: 6, edge: 1.8 }); rim(g, rect(-45, 45, 30, 32.4), 49.6); for (const x of [-20, 20]) { dart(g, x, 33, 34, 1.3, PI / 2, L, 5) } } },
  /** two long tanks that lie side by side */
  bunkers: { make(g) { foot(g, -34, 34, 32, 29); tank(g, 37.5, 17.4, 7.6, 66, P); tank(g, 36, 33, 7.6, 66, B) } },
  /** a ramp that rises to the bow, and one at the end of it, ready */
  catapult: { make(g) { foot(g, -42, 40, 26, 29); const y = (x) => 33 + (x + 42) * 0.17; for (const z of [12.6, 25.6]) hue(g, P).pipe([[-44, y(-44), z], [50, y(50), z]], 2.1); for (let i = 0; i < 6; i++) hue(g, B).box(-38 + i * 15, y(-38 + i * 15) - 2.6, 19.1, 4.6, 2.4, 15, { bev: 0.4 }); for (const x of [8, 40]) hue(g, W).prism(rect(x - 3, x + 3, 12, 26), 26, y(x) - 2, { bev: 0.6 }); g.at(30, y(30) + 1.6, 19.1, [0, 0, 0.168], () => dart(g, 0, 0, 0, 1.55, 0, L, 5)) } },
  /** two rams behind one blunt wall, and the same wall on her bow */
  ram: { bow(g) { hue(g, W).prism(mirror([[150, 29], [174, 15], [190, 13], [190, 0.4]]), -20, 9, { bev: 1 }); g.sides((s) => { const o = (l) => l.map(([x, z]) => [x, z * s]); flat(g, o([[152, 28], [175, 14], [184, 13], [184, 0.4], [152, 0.4]]), 14, P, { thick: 8, edge: 1.8 }); rim(g, o([[184, 0], [184, 15], [191, 13], [192.6, 0]]), 13) }) },
    make(g) { foot(g, -40, 16, 27, 30); hue(g, B).prism(rect(-40, -26, 11, 34), 28, 48, { bev: 1 }); for (const z of [16.4, 28.4]) { hue(g, B).spun(0, 38, z, [[0, -30], [5.6, -30], [5.6, 6], [5.6, 6], [3.4, 6], [3.4, 28], [0, 28]], 12); hue(g, P).spun(0, 38, z, [[6.6, 2], [6.6, 7]], 12) } hue(g, P).prism([[24, 9.6], [34, 9.6], [42, 22.4], [34, 35.4], [24, 35.4]], 26, 50, { bev: 1.2 }); rim(g, [[34, 9], [36.6, 9], [44.4, 22.4], [36.6, 36], [34, 36], [42, 22.4]], 49) } },
  /** three torpedoes in their rack, two and one on them */
  magazine: { make(g) { foot(g, -30, 24, 30, 29); for (const x of [-20, 14]) { hue(g, W).prism(rect(x - 2.6, x + 2.6, 10.6, 34), 28, 34, { bev: 0.6 }); for (const z of [11, 33.4]) hue(g, B).prism(rect(x - 2.6, x + 2.6, z - 1.4, z + 1.4), 28, 44, { bev: 0.5 }) } for (const [y, z] of [[37.4, 17], [37.4, 27.6], [46.4, 22.3]]) { hue(g, L).spun(0, y, z, [[0, -34], [3.4, -34], [4.9, -30], [4.9, 22], [4.9, 22], [2.6, 34], [0, 40]], 10); hue(g, INK.hersSide).spun(0, y, z, [[5.3, 12], [5.3, 17]], 10); for (let i = 0; i < 4; i++) g.at(0, y, z, [i * PI / 2 + PI / 4, 0, 0], () => hue(g, INK.hersSide).box(-31, 3.6, 0, 8, 5, 1.1, { bev: 0.2 })) } } },
  /** a gate over the bay with a load of new plate under it, and more of it lies ready */
  crew: { make(g) { about(g); foot(g, -30, 30, 25, 30); for (const [i, c] of [B, P, B].entries()) hue(g, c).prism(rect(-24 + i * 3, 12 + i * 3, 11.6, 24), 30 + i * 3.4, 33 + i * 3.4, { bev: 0.6 }); for (const e of [-1, 1]) { hue(g, B).prism(rect(e * 26 - 3, e * 26 + 3, 36, 42), 2, 52, { bev: 0.9 }); hue(g, W).prism(rect(e * 26 - 2, e * 26 + 2, 20, 38), 44, 48, { bev: 0.6 }) } hue(g, P).prism(rect(-33, 33, 35, 43), 50, 57, { bev: 1.2 }); hue(g, W).box(7, 46, 39, 11, 5, 11, { bev: 0.8 }); for (const x of [2, 12]) hue(g, W).pipe([[x, 46, 39], [x, 37, 39]], 0.8); hue(g, L).box(7, 33, 39, 17, 3.6, 13, { bev: 0.7 }) } }
}
export const FITS = Object.keys(FIT)

const made = {}, one = (key, f) => (made[key] ??= bake(f, 8, 1))
/** a shape for port out of one for starboard, and at its bay */
function at(geo, x, s) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position, n = g.attributes.normal; if (s < 0) for (const a of Object.values(g.attributes)) for (let i = 0, k = a.itemSize, l = a.array; i < l.length; i += 3 * k) for (let j = 0; j < k; j++) { const b = l[i + k + j]; l[i + k + j] = l[i + 2 * k + j]; l[i + 2 * k + j] = b }
  for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) + x); if (s < 0) { p.setZ(i, -p.getZ(i)); n.setZ(i, -n.getZ(i)) } } return g
}
/** The hull with its parts on it, as one shape: what breaks, burns or casts a shadow does so with them. list: [{ id, bay }]; home: with those who are out in a fight */
export function fitted(hull, list, home = false) {
  const all = [hull.index ? hull.toNonIndexed() : hull, ...list.filter((q) => FIT[q.id]).flatMap(({ id, bay }) => [at(one(`${id}${home}`, (g) => { g.home = home; FIT[id].make(g) }), BAYS[bay].x, BAYS[bay].s), ...(FIT[id].bow ? [at(one(`${id}bow`, FIT[id].bow), 0, 1)] : [])])], g = new T.BufferGeometry()
  for (const [k, a] of Object.entries(all[0].attributes)) { const out = new a.array.constructor(all.reduce((n, q) => n + q.attributes[k].array.length, 0)); let i = 0; for (const q of all) { out.set(q.attributes[k].array, i); i += q.attributes[k].array.length } g.setAttribute(k, new T.BufferAttribute(out, a.itemSize, a.normalized)) }
  return g
}
/** what burns of them, in her frame: { engines: [[x, y, z, r]], jets: [[x, y, z, r]] } */
export const burning = (list) => Object.fromEntries(['engines', 'jets'].map((k) => [k, list.flatMap(({ id, bay }) => (FIT[id]?.[k] ?? []).map(([x, y, z, r]) => [BAYS[bay].x + x, y, BAYS[bay].s * z, r]))]))
