// hulls.js: the ships that sail against her, and the few that sail for her. Bow to +x, port -z, one unit twenty metres, the ice at y = 0.
// THEY ARE FOUR TO SEVEN HUNDRED METERS LONG AND HAVE TO LOOK IT, for whoever sees them measures her by them (2026-12-22: with wings, floats and jets they were small planes of fifteen meters, and she was a hundred and twenty).
// So: seven times as long as they are wide, a low side, a deck house no larger than a real one, windows as small as hers, small lamps along the rail, a crack in the ice behind them. Nothing that stands out to the side, nothing that burns at the stern.
// THEY ARE DARK ON PALE ICE, WITH ONE MARK OF COLOR EACH, and the mark is the foredeck, for that is the end they point with (2026-12-22: bright blue on blue ice they were found only by their numbers). A little broken ice lies white along their sides, so that they stand off her black lane as well. What is dead is pale: the ice has it.
// THEIRS IS COLD, HERS IS WARM. Every lamp and every mark of a stranger is white, mint, green, blue or violet; gold belongs to her and to her tug; the red of a warning belongs to nobody.
import * as T from 'three'
import { Quads } from './light.js'
import { shape } from './shape.js'
import { fleet, shapes } from './fleet.js'

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return s - Math.floor(s) }
const both = (o) => [...o, ...o.slice().reverse().map(([x, z]) => [x, -z])], PI = Math.PI

/** the lamps and the drives. `ice`: what a ship's own lamps give to the ice round it */
export const COLD = { lamp: '#e2f3ff', drive: '#58b4ff', ice: '#6fb2ff' }, WARM = { lamp: '#ffe0ae', drive: '#ffab52', ice: '#ffd8a4' }
const MINT = { lamp: '#d6fff0', drive: '#4be0c0', ice: '#62dcc0' }, VIOLET = { lamp: '#eae4ff', drive: '#9a8cff', ice: '#9d92ff' }, LEAF = { lamp: '#fbffd8', drive: '#d2f03c', ice: '#d6ee4e' }

// ---------------------------------------------------------------- the shapes. hue(colour, how much it shines by itself, how many of its windows are lit, 1: it is cargo)
const hue = (g, c, shine = 0, win = 0, kind = 0) => { g.K = { c: new T.Color(c), r: kind / 8, m: win, g: shine, d: 0, t: 0 }; return g }
/** half an outline: a square stern, a long straight side, and a bow that takes so much of the length */
const lines = (long, beam, bow = 0.24, stern = 0.82) => [[-long / 2, beam / 2 * stern], [-long * 0.46, beam / 2], [long * (0.5 - bow), beam / 2], [long * (0.5 - bow * 0.5), beam * 0.36], [long * (0.5 - bow * 0.16), beam * 0.15], [long / 2, 0.08]]
/** the outline itself; only this is drawn a second time, wider and black */
const hull = (g, o, top, { paint = '#8fb2d6', deck = '#d9e8f6', low = -0.9, win = 0.42 } = {}) => { g.rim = false; hue(g, paint, 0.12, win).prism(both(o), low, top, { bev: 0.16 }); g.rim = g.thin; hue(g, deck, 0.2, 0.10).prism(both(o.map(([x, z]) => [x * 0.975, Math.max(0, z - 0.24)])), top, top + 0.08, { bev: 0 }) }
const STEEL = { paint: '#161e2a', deck: '#27323f' }
/** the mark: her bow from there on is painted in one color, the deck and the sides down to a dark waterline */
const mark = (g, o, top, from, c) => { const i = o.findIndex(([x]) => x > from), [a, b] = [o[i - 1], o[i]]; hue(g, c, 1).prism(both([[from, lerp(a[1], b[1], (from - a[0]) / (b[0] - a[0])) + 0.05], ...o.slice(i).map(([x, z]) => [x + 0.03, z + 0.05])]), 0.35, top + 0.13, { bev: 0.1 }) }
/** a deck house: floors of lit windows, the bridge on them with a wing to each side, a mast */
const house = (g, x, y, long, high, beam, c = '#8b9db3') => { hue(g, c, 0.30, 0.95).box(x, y, 0, long, high, beam * 0.86, { bev: 0.08 }); hue(g, c, 0.45).box(x + long * 0.1, y + high, 0, long * 0.6, 0.2, beam * 1.02, { bev: 0 }); hue(g, '#e2f3ff', 1.6).box(x + long * 0.41, y + high + 0.03, 0, 0.08, 0.14, beam * 0.96, { bev: 0 }); hue(g, c, 0.2).box(x - long * 0.1, y + high + 0.2, 0, 0.12, 0.8, 0.12, { bev: 0 }) }
/** a place for a helicopter: twenty-five meters, and everybody knows it */
const pad = (g, x, y, z = 0) => { hue(g, '#27466f', 0).at(x, y, z, 0, () => g.lathe([[0.95, 0], [0.95, 0.1], [0, 0.1]], 14)); hue(g, '#eaf5ff', 1.3).at(x, y + 0.11, z, 0, () => g.lathe([[0.86, 0], [0.62, 0.02]], 14)) }
const SHAPES = {
  /** the bar of a toll gate, laid along the deck and out over the bow, and a long low ship under it */
  toll(g) {
    const o = lines(17, 2.7, 0.3); hull(g, o, 1.1, STEEL); mark(g, o, 1.1, -0.2, '#1f7dff'); house(g, -7, 1.18, 0.6, 0.9, 2.5); hue(g, '#5c6d82', 0.1).box(-6, 1.1, 0, 0.4, 0.8, 0.8, { bev: 0 }).box(4.4, 1.1, 0, 0.25, 0.4, 0.8, { bev: 0 })
    for (let i = 0; i < 13; i++) hue(g, i % 2 ? '#1a2635' : '#f2faff', i % 2 ? 0.05 : 1.0).box(-5.7 + i * 1.3, 1.5, 0, 1.3, 0.26, 0.46, { bev: 0 })
  },
  /** the fast one: a knife eleven times as long as it is wide, its house laid back in three steps, two thin funnels */
  chaser(g) {
    const o = lines(26, 2.4, 0.46, 0.7); hull(g, o, 1.2, STEEL); mark(g, o, 1.2, 3.4, '#0fd89a'); const step = (x0, x1, b, y, h) => hue(g, '#7f978f', 0.2, 0.95).prism(both([[x0, b * 0.8], [x0 + 0.5, b], [x1 - 1.4, b], [x1, b * 0.35]]), y, y + h, { bev: 0.08 })
    step(-9.6, 3, 0.86, 1.2, 0.42); step(-8.4, 0.8, 0.66, 1.62, 0.36); step(-7, -1.2, 0.46, 1.98, 0.3); for (const x of [-4.4, -6.2]) hue(g, '#141c26', 0).box(x, 2.2, 0, 0.5, 0.7, 0.34, { bev: 0 }); hue(g, '#7f978f', 0.2).box(-2, 2.2, 0, 0.12, 1, 0.12, { bev: 0 }); pad(g, -11.4, 1.28)
  },
  /** a load of boxes, twenty-one bays of it, and a house at the end that looks over them */
  freighter(g) {
    const o = lines(30, 4.6, 0.18); hull(g, o, 1.2, STEEL); mark(g, o, 1.2, 5.2, '#1f7dff'); for (let i = 0; i < 21; i++) { const b = i > 18 ? 2.7 : 4.3, h = 0.45 + 0.24 * Math.floor(rnd(i, 3) * 4); hue(g, i > 14 ? '#1f7dff' : '#2b3a4e', i > 14 ? 1 : 0.1, 0, i > 14 ? 0 : 1).box(-10.4 + i * 1.08, 1.25, 0, 0.94, i > 18 ? 0.45 : h, b, { bev: 0 }) }
    house(g, -11.9, 1.28, 0.65, 1.8, 4.5); hue(g, '#141c26', 0).box(-13, 1.25, 0, 0.7, 1.4, 0.9, { bev: 0 })
  },
  /** a bow like the back of a spoon, white, a broad house forward, and a place for a helicopter on the long deck behind it */
  icebreaker(g) {
    const o = [[-12, 2.5], [-11.2, 3], [3, 3.2], [7.4, 2.9], [10.2, 1.9], [11.6, 0.9], [12, 0.2]]; hull(g, o, 1.7, STEEL); mark(g, o, 1.7, 6.4, '#f4faff')
    hue(g, '#8b9db3', 0.2, 0.9).box(4.6, 1.78, 0, 2.6, 0.8, 5.2, { bev: 0.08 }); house(g, 5.1, 2.58, 1.1, 0.7, 5); hue(g, '#141c26', 0.1).box(2.4, 1.78, 0, 0.6, 1.5, 0.9, { bev: 0 }); pad(g, -9.8, 1.78); g.sides((s) => hue(g, '#5c6d82', 0.1).box(-3.4, 2.1, s * 1.9, 5, 0.14, 0.14, { bev: 0 })); for (let i = 0; i < 5; i++) hue(g, '#3b4b60', 0.1).box(-6.4 + i * 1.5, 1.78, 0, 1.1, 0.22, 2.4, { bev: 0 })
  },
  /** a harbour's fire boat: water cannons on both rails, and those of one side are always open */
  fireboat(g) {
    const o = lines(18, 3.1, 0.24); hull(g, o, 1.1, STEEL); mark(g, o, 1.1, 2.4, '#0cc4e8'); house(g, -5.2, 1.18, 0.9, 0.9, 2.7); hue(g, '#8b9db3', 0.2).box(-6.6, 1.18, 0, 0.35, 1.4, 0.35, { bev: 0 }); for (let i = 0; i < 3; i++) { hue(g, '#3b4b60', 0.1).box(-2.6 + i * 2.6, 1.18, 0, 1.9, 0.24, 1.5, { bev: 0 }); g.sides((s) => hue(g, '#0cc4e8', 1).box(-1.4 + i * 2.6, 1.18, s * 1.1, 0.3, 0.6, 0.22, { bev: 0 })) }
  },
  /** a long ship that is open down the middle, and what lies there */
  torpedoboat(g) {
    g.rim = false; g.sides((s) => hue(g, STEEL.paint, 0.12, 0.42).prism([[-11.5, 0], [-11.5, 1.9], [-10.6, 2.2], [6.4, 2.2], [9.4, 1.75], [11.5, 1.05], [11.3, 0.85], [-6, 0.85], [-6, 0]].map(([x, z]) => [x, z * s]), -0.9, 1.2, { bev: 0.14 })); g.rim = g.thin
    g.sides((s) => { hue(g, STEEL.deck, 0.2, 0.1).prism([[-11.2, 0], [-11.2, 1.7], [6.2, 1.95], [9.2, 1.55], [10.6, 1.1], [-6, 1.05], [-6, 0]].map(([x, z]) => [x, z * s]), 1.2, 1.28, { bev: 0 }); hue(g, '#8558ff', 1.1).prism([[1.6, 1.08], [1.6, 2.25], [6.4, 2.25], [9.4, 1.8], [11.5, 1.1], [11.3, 1]].map(([x, z]) => [x, z * s]), 0.35, 1.33, { bev: 0 }) }); house(g, -8.6, 1.28, 0.8, 1, 4.1); hue(g, '#8558ff', 0.6).box(3.4, 1.28, 0, 0.18, 0.4, 4, { bev: 0 }).box(-2.4, 1.28, 0, 0.18, 0.4, 4, { bev: 0 })
  },
  slug: (g) => (g.rim = false, g).K && hue(g, '#f2ffff', 1.0).spun(1.4, 0, 0, [[0.2, -5.6], [0.52, -4.8], [0.52, 4.2], [0.3, 5.2], [0.04, 5.6]], 8),
  /** two rows of sixteen on rails, over the stern with them */
  minelayer(g) { const o = lines(25, 4.4, 0.26, 0.95); hull(g, o, 1.1, STEEL); mark(g, o, 1.1, 6.4, '#b8e81a'); house(g, 5.4, 1.18, 0.75, 1, 4); g.sides((s) => { hue(g, '#5c6d82', 0.1).box(-4.2, 1.18, s * 1.05, 16.4, 0.12, 0.3, { bev: 0 }); for (let i = 0; i < 16; i++) hue(g, '#fbffe2', 0.6).ball(-11.8 + i * 1.04, 1.5, s * 1.05, 0.34, 6, 3) }) },
  /** It opens ice with charges, a hundred yards at a time. Everybody aboard lives at the stern, as far from the powder as the ship is long; forward of a thick wall the drums lie in their racks, and before them, on a ring, stands what throws them */
  powderboat(g) {
    const o = lines(24, 4.8, 0.2, 0.9); hull(g, o, 1.1, STEEL); mark(g, o, 1.1, 5.4, '#b8e81a'); g.rim = false; for (let i = 0; i < 3; i++) hue(g, '#11160a', 0).prism(both([[6.2 + i * 1.7, 0.02], [5.4 + i * 1.7, 2.5 - i * 0.42], [6.2 + i * 1.7, 2.46 - i * 0.46], [7 + i * 1.7, 0.02]]), 1.15, 1.27, { bev: 0 }); g.rim = g.thin
    house(g, -10.4, 1.18, 1.1, 1.5, 4.4); hue(g, '#8b9db3', 0.1).box(-8.4, 1.1, 0, 0.5, 1.7, 4.5, { bev: 0.05 }); hue(g, '#11160a', 0).box(-8.1, 1.2, 0, 0.1, 1.3, 4.4, { bev: 0 })
    g.sides((s) => { for (let i = 0; i < 5; i++) { const x = -6.9 + i * 1.45; hue(g, '#3b4b60', 0.1).box(x, 1.16, s * 1.35, 1.2, 0.16, 1.9, { bev: 0 }); for (const z of [0.85, 1.75]) { hue(g, '#e9f2f6', 0.5).at(x, 1.35, s * z, 0, () => g.lathe([[0.42, 0], [0.42, 0.75], [0, 0.75]], 8)); hue(g, '#b8e81a', 1.1).at(x, 2.11, s * z, 0, () => g.lathe([[0.24, 0], [0, 0.03]], 6)) } } })
    hue(g, '#27323f', 0.2).at(2.6, 1.16, 0, 0, () => g.lathe([[2.15, 0], [2.15, 0.35], [1.75, 0.45], [0, 0.45]], 16)); hue(g, '#fbffe2', 0.9).at(2.6, 1.52, 0, 0, () => g.lathe([[2.1, 0], [1.85, 0.03]], 16))
  },
  /** what throws them: a barrel as wide as a house and hardly longer, between two cheeks. It looks up, and turns to where the charge is to go */
  thrower(g) { g.sides((s) => hue(g, '#5c6d82', 0.15).prism([[-1.3, 1], [1.1, 1], [0.5, 1.35], [-0.9, 1.35]].map(([x, z]) => [x, z * s]), 0, 1.5, { bev: 0.05 })); hue(g, '#8b9db3', 0.25).pipe([[-0.9, 0.7, 0], [1.9, 3.3, 0]], 0.92, 0.92, 12); hue(g, '#11160a', 0).pipe([[1.8, 3.2, 0], [1.93, 3.33, 0]], 0.72, 0.72, 10); hue(g, '#b8e81a', 1.1).pipe([[1.2, 2.65, 0], [1.5, 2.93, 0]], 0.99, 0.99, 12) },
  /** one charge: a drum with two bands, and a lamp that says it is live */
  charge(g) { hue(g, '#e9f2f6', 0.7).spun(0, 0, 0, [[0, -1.7], [1.15, -1.7], [1.15, 1.7], [0, 1.7]], 10); for (const x of [-0.95, 0.95]) hue(g, '#7fa80c', 1).spun(0, 0, 0, [[1.2, x - 0.25], [1.2, x + 0.25]], 10) },
  /** Its people go aboard others for a living. An office lies on it from end to end, two floors of lit windows round an open yard; its foredeck is chequered, so that everybody lets it through; and what they go across in, it keeps ready at its sides: `launch`, below */
  inspector(g) {
    const o = lines(25, 5, 0.22, 0.9); hull(g, o, 1.2, STEEL); mark(g, o, 1.2, 4.2, '#f6fbff'); g.rim = false; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) if ((i + (s > 0 ? 1 : 0)) % 2) { const x = 4.3 + i * 2.05, w = [2.45, 2.3, 1.6, 0.85]; hue(g, '#0b2a78', 0.35).prism([[x, 0], [x + 2.05, 0], [x + 2.05, s * (w[i + 1] ?? 0.1)], [x, s * w[i]]], 1.3, 1.4, { bev: 0 }) } g.rim = g.thin
    g.sides((s) => { hue(g, '#e6eef7', 0.45, 0.95).box(-4, 1.28, s * 1.55, 13.6, 1.5, 1.1, { bev: 0.06 }); hue(g, '#f6fbff', 0.6).box(-4, 2.8, s * 1.55, 13.2, 0.12, 0.9, { bev: 0 }) }); for (const x of [-10.4, 2.4]) hue(g, '#e6eef7', 0.45, 0.95).box(x, 1.28, 0, 1.3, 2, 4.2, { bev: 0.06 }); hue(g, '#0b2a78', 0.35).box(2.4, 3.3, 0, 0.9, 0.12, 3.4, { bev: 0 }); hue(g, '#8b9db3', 0.2).box(-10.4, 3.3, 0, 0.14, 1.7, 0.14, { bev: 0 }); g.sides((s) => { for (const x of [-7.6, -0.6]) g.at(x, 0, s * 4.7, 0, () => SHAPES.launch(g)) })
  },
  /** thirty people and a man at the tiller */
  launch(g) { hull(g, lines(4.6, 1.5, 0.36, 0.8), 0.7, { paint: '#f6fbff', deck: '#f6fbff', win: 0 }); hue(g, '#0b2a78', 0.35).box(-0.5, 0.74, 0, 1.7, 0.45, 0.9, { bev: 0.05 }) },
  /** What a town drinks, in four round tanks as high as houses; a pipe as wide as a street runs over them from the pump house to the bow, and there stands what throws it. Everything it has ever spilt hangs on it as ice */
  waterboat(g) {
    const o = lines(30, 6, 0.17, 0.88); hull(g, o, 1.1, STEEL); mark(g, o, 1.1, 9.6, '#cfe9fb'); house(g, -12.9, 1.18, 1.1, 1.7, 5.2)
    for (let i = 0; i < 4; i++) { const x = -8.6 + i * 5.3; hue(g, '#27323f', 0.1).at(x, 1.12, 0, 0, () => g.lathe([[2.75, 0], [2.75, 0.5], [2.4, 0.5]], 18)); hue(g, '#29b3ff', 0.75).at(x, 1.5, 0, 0, () => g.lathe([[2.5, 0], [2.42, 0.8], [2.12, 1.45], [1.55, 1.95]], 18)); hue(g, '#eef8ff', 0.7).at(x, 1.5, 0, 0, () => g.lathe([[1.55, 1.95], [0.8, 2.22], [0, 2.3]], 18)) }
    hue(g, '#3b4b60', 0.15).box(0.9, 3.85, 0, 21, 0.28, 0.42, { bev: 0 }); hue(g, '#5c6d82', 0.2).box(11.2, 1.2, 0, 0.9, 1.9, 0.9, { bev: 0.05 }); hue(g, '#eef8ff', 0.8).pipe([[11, 3, 0], [13.6, 4.1, 0]], 0.42, 0.34, 8)
    g.sides((s) => { for (let i = 0; i < 15; i++) { const x = -13.6 + i * 1.62, l = 0.7 + 1.1 * rnd(i, s + 4); hue(g, '#d9eefc', 0.35).prism([[x, s * 2.75], [x + 1.7, s * 2.75], [x + 1.2, s * (3.05 + 0.5 * rnd(i, s + 9))], [x + 0.4, s * (3 + 0.35 * rnd(i, s + 2))]], 1.15 - l, 1.2, { bev: 0.05, both: true }) } })
  },
  /** a raft that waits, with its feelers out */
  mine(g) { g.rim = false; hue(g, STEEL.paint, 0.15, 0.4).lathe([[2.1, -0.6], [2.1, 0.7], [1.8, 0.9], [0, 0.9]], 12); g.rim = g.thin; hue(g, '#b8e81a', 1.1).at(0, 0.9, 0, 0, () => g.lathe([[0.8, 0], [0.7, 0.5], [0, 0.8]], 10)); for (let i = 0; i < 6; i++) { const a = i * PI / 3; hue(g, STEEL.deck, 0.2).pipe([[Math.cos(a) * 2, 0.4, Math.sin(a) * 2], [Math.cos(a) * 3.1, 0.4, Math.sin(a) * 3.1]], 0.14, 0.14, 4) } },
  /** the same raft from her own yards: warm where theirs is green */
  mineOurs(g) { g.rim = false; hue(g, '#7a3a2a', 0.15, 0.4).lathe([[2.1, -0.6], [2.1, 0.7], [1.8, 0.9], [0, 0.9]], 12); g.rim = g.thin; hue(g, '#ffb03a', 1.1).at(0, 0.9, 0, 0, () => g.lathe([[0.8, 0], [0.7, 0.5], [0, 0.8]], 10)); for (let i = 0; i < 6; i++) { const a = i * PI / 3; hue(g, '#b98a50', 0.2).pipe([[Math.cos(a) * 2, 0.4, Math.sin(a) * 2], [Math.cos(a) * 3.1, 0.4, Math.sin(a) * 3.1]], 0.14, 0.14, 4) } },
  torpedo(g) { g.rim = false; hue(g, STEEL.paint, 0.2, 0.3).spun(0, 0, 0, [[0.3, -6], [0.75, -5], [0.75, 0]], 10); g.rim = g.thin; hue(g, '#ffffff', 2.2).spun(0, 0, 0, [[0.75, 0], [0.75, 3], [0.62, 4.6], [0.06, 6]], 10) },
  /** hers: all engine, and a great fender at its bow */
  tug(g) { hull(g, lines(13, 3.2, 0.2, 0.9), 1.1, { paint: '#7a3a2a', deck: '#b98a50' }); house(g, 1.8, 1.18, 0.9, 0.8, 2.6, '#fff2da'); hue(g, '#c8863a', 0.4).box(-0.6, 1.18, 0.6, 0.45, 1.2, 0.35, { bev: 0 }).box(-0.6, 1.18, -0.6, 0.45, 1.2, 0.35, { bev: 0 }); hue(g, '#d9a765', 0.2, 0, 1).box(-4, 1.18, 0, 2.6, 0.3, 1.6, { bev: 0 }); hue(g, '#2a1c18', 0).prism(both([[5.2, 1.1], [6.7, 0.7], [7, 0]]), 0, 1.4, { bev: 0.1 }) },
  /** a raft with a ramp at each end and the wheel in the middle that its chain runs over: it has no bow. What it carries stands in lanes */
  ferry(g) {
    g.rim = false; hue(g, STEEL.paint, 0.1, 0.42).prism([[-15, -3.4], [15, -3.4], [16, -2.6], [16, 2.6], [15, 3.4], [-15, 3.4], [-16, 2.6], [-16, -2.6]], -0.9, 1.1, { bev: 0.16 }); g.rim = g.thin; hue(g, STEEL.deck, 0.1).box(0, 1.1, 0, 31, 0.06, 6.3, { bev: 0 })
    for (const e of [-1, 1]) { hue(g, '#f4faff', 0.8).prism([[16, -2.2], [18, -1.9], [18, 1.9], [16, 2.2]].map(([x, z]) => [x * e, z]), 0.3, 0.8, { bev: 0 }); for (const z of [-2.2, -0.75, 0.75, 2.2]) hue(g, '#1f7dff', 0.9).box(e * 8.4, 1.16, z, 11.6, 0.42, 0.9, { bev: 0 }) }
    g.sides((s) => hue(g, '#8b9db3', 0.2, 0.9).box(0, 1.16, s * 2.9, 1.1, 2, 0.8, { bev: 0.08 })); hue(g, '#8b9db3', 0.3, 0.9).box(0, 3.1, 0, 0.7, 0.4, 6.8, { bev: 0.05 })
  },
  /** a floating dock that lies where it lies: two walls, a lit slot between them, and ships inside */
  depot(g) {
    g.sides((s) => { g.rim = false; hue(g, STEEL.paint, 0.1, 0.6).box(0, -0.9, s * 7.4, 42, 5.4, 2.6, { bev: 0.2 }); g.rim = g.thin; hue(g, '#3b4b60', 0.2, 0.1).box(0, 4.5, s * 7.4, 41.4, 0.1, 2.2, { bev: 0 }); for (let i = 0; i < 3; i++) { const x = -12 + i * 12; hue(g, '#8b9db3', 0.2).box(x, 4.6, s * 7.4, 0.5, 3.2, 0.5, { bev: 0 }).box(x, 7.6, s * 5.6, 0.3, 0.3, 5, { bev: 0 }) } })
    g.rim = false; hue(g, STEEL.paint, 0.1).box(0, -0.9, 0, 41, 1.1, 12.4, { bev: 0 }); g.rim = g.thin; hue(g, '#1f7dff', 0.9, 0.3).box(0, 0.2, 0, 40, 0.06, 11, { bev: 0 }); house(g, -19.8, 4.6, 0.9, 1, 15)
    for (const [x, z, l] of [[-9, -2.4, 16], [9, -2.2, 15], [0.5, 2.6, 18]]) { hue(g, STEEL.paint, 0, 0.3).prism(both(lines(l, 2.4)).map(([u, w]) => [u + x, w + z]), 0.3, 1.8, { bev: 0.1 }); hue(g, '#eef5fd', 0.4, 0.9).box(x - l * 0.38, 1.8, z, 0.8, 1.4, 1.9, { bev: 0 }) }
  },
  /** hers: a boat for two, open water or ice, thirty of them to a hangar. Only on the cards: from the board's height nobody would see it */
  fighter(g) { hull(g, lines(9, 1.7, 0.5, 0.7), 0.7, { paint: '#c0803c', deck: '#ffe2b6', win: 0 }); hue(g, '#fff6e2', 0.9).prism(both([[-1.6, 0.42], [0.4, 0.42], [1.6, 0.1]]), 0.78, 1.25, { bev: 0.1 }); hue(g, '#7a3a2a', 0).box(-3.2, 0.78, 0, 1.2, 0.4, 0.9, { bev: 0.05 }) },
  /** hers: three that go together, each most of all what it carries */
  bombers(g) { for (const [x, z] of [[4.4, 0], [-3.4, -4.2], [-3.4, 4.2]]) { g.rim = false; hue(g, '#a86f38', 0.2, 0.4).prism(both(lines(11, 1.9)).map(([a, b]) => [a + x, b + z]), -0.7, 0.9, { bev: 0.12 }); g.rim = g.thin; hue(g, '#fff0d4', 0.4, 0.9).box(x - 4.4, 0.9, z, 0.6, 1.1, 1.6, { bev: 0 }); for (let i = 0; i < 4; i++) hue(g, '#fff0d4', 0.9).ball(x - 2.6 + i * 1.45, 1.2, z, 0.52, 7, 4) } },
  /** an old ship frozen in: her house without a light, open hatches, snow */
  hulk(g) { hull(g, lines(31, 4.4, 0.2), 1.9, { paint: '#8694a8', deck: '#b4c3d6', win: 0 }); hue(g, '#a3b1c4', 0).box(-12.6, 1.98, 0, 0.8, 1.6, 3.9, { bev: 0.1 }).box(-13.8, 1.98, 0, 0.7, 1.1, 0.8, { bev: 0 }); for (let i = 0; i < 8; i++) hue(g, i === 5 ? '#8694a8' : '#5c687a', 0).box(-9.6 + i * 2.4, 1.98, 0, 1.7, 0.14, 2.8, { bev: 0 }); for (const x of [-5, 2.4]) hue(g, '#a3b1c4', 0).box(x + 0.35, 1.98, 0, 0.14, 1.5, 0.14, { bev: 0 }) },
}

/** How large a unit of a hull is on the board: a Toll Boat is then 400 metres long, a Freighter 700, and she is 6900. */
export const SIZE = 1.2
/** small lamps along the rail, n to a side */
const rail = (long, beam, y, n, from = -0.45, to = 0.05) => Array.from({ length: n * 2 }, (_, i) => [long * lerp(from, to, (i >> 1) / (n - 1)), y, (i % 2 ? 1 : -1) * beam * 0.48, 0.3])
/** What each is: how long and how wide in units of its own, whose light it carries, its lamps [x, y, z, size, blink], its screws [x, z, size], how long the lane behind it is and how wide. */
export const BOATS = {
  toll: { long: 17, wide: 2.7, light: COLD, lamps: [[-7.1, 3.1, 0, 0.7], ...rail(17, 2.7, 1.35, 3)], jets: [[-8.7, 0, 0.7]], wake: [44, 1.7] },
  chaser: { long: 26, wide: 2.4, light: MINT, lamps: [[-2, 3.3, 0, 0.7], ...rail(26, 2.4, 1.45, 4)], jets: [[-13.2, 0, 0.9]], wake: [86, 1.6] },
  freighter: { long: 30, wide: 4.6, light: COLD, lamps: [[-12, 4.2, 0, 0.8], ...rail(30, 4.6, 1.45, 5)], jets: [[-15.2, 0, 0.8]], wake: [52, 2.9] },
  icebreaker: { long: 24, wide: 6.4, light: COLD, lamps: [[5, 4.4, 0, 0.8], ...rail(24, 6.2, 1.95, 4)], jets: [], wake: [66, 5.4], breaks: true },
  fireboat: { long: 18, wide: 3.1, light: { lamp: '#e0fbff', drive: '#58d4ff', ice: '#6cc8ea' }, lamps: [[-5.3, 3.2, 0, 0.8], ...rail(18, 3.1, 1.35, 3)], jets: [[-9.2, 0, 0.7]], wake: [40, 2], water: true },
  torpedoboat: { long: 23, wide: 4.4, light: VIOLET, lamps: [[-8.7, 3.4, 0, 0.8], ...rail(23, 4.4, 1.45, 4)], jets: [[-11.7, 0, 0.8]], wake: [44, 2.8] },
  minelayer: { long: 25, wide: 4.4, light: LEAF, lamps: [[5.3, 3.3, 0, 0.8], ...rail(25, 4.4, 1.35, 4)], jets: [[-12.8, 0, 0.7]], wake: [40, 2.8] },
  powderboat: { long: 24, wide: 4.8, light: LEAF, lamps: [[-10.3, 3.9, 0, 0.8], ...rail(24, 4.8, 1.35, 3, -0.47, -0.36), [2.6, 2, 2, 0.4], [2.6, 2, -2, 0.4]], jets: [[-12.2, 0, 0.7]], wake: [46, 3], holes: true },
  inspector: { long: 25, wide: 5, light: { lamp: '#ffffff', drive: '#6f9cff', ice: '#8fb4ff' }, lamps: [[-10.4, 5.1, 0, 0.9, 1.6], ...rail(25, 5, 1.45, 4, -0.45, 0.1)], jets: [[-12.8, 0, 0.7]], wake: [42, 3] },
  waterboat: { long: 30, wide: 6.4, light: { lamp: '#e0f6ff', drive: '#4cc0ff', ice: '#7fd0ff' }, lamps: [[-12.8, 4, 0, 0.8], [13.4, 4.4, 0, 0.6], ...rail(30, 6.2, 1.3, 4, -0.47, 0.3)], jets: [[-15.2, 0, 0.8]], wake: [50, 3.4] },
  launch: { long: 4.6, wide: 1.5, light: COLD, lamps: [[1.4, 1.1, 0, 0.5]], jets: [], wake: null },
  mine: { long: 6, wide: 6, light: LEAF, lamps: [[0, 2, 0, 1.5, 2.2], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * PI / 3) * 3.1, 0.6, Math.sin(i * PI / 3) * 3.1, 0.5])], jets: [], wake: null, still: true },
  mineOurs: { long: 6, wide: 6, light: WARM, lamps: [[0, 2, 0, 1.5, 2.2], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * PI / 3) * 3.1, 0.6, Math.sin(i * PI / 3) * 3.1, 0.5])], jets: [], wake: null, still: true },
  torpedo: { long: 12, wide: 1.5, light: { lamp: '#ffffff', drive: '#8fe0ff', ice: '#6fc0f0' }, lamps: [[5.6, 0.4, 0, 1.3]], jets: [[-6.2, 0, 1]], wake: [86, 1] },
  tug: { long: 13, wide: 3.2, light: WARM, lamps: [[1.7, 3.1, 0, 0.9], ...rail(13, 3.2, 1.35, 7)], jets: [[-6.8, 0, 0.8]], wake: [26, 2.1] },
  ferry: { long: 36, wide: 6.8, light: COLD, lamps: [[0, 4, 0, 0.9], [18, 1.1, 0, 0.8], [-18, 1.1, 0, 0.8], ...rail(36, 6.8, 1.35, 6, -0.42, 0.42)], jets: [], wake: null, chain: 120 },
  depot: { long: 42, wide: 17.4, light: COLD, lamps: [[-19.9, 6.6, 0, 1], ...rail(42, 17.4, 4.8, 7, -0.47, 0.49)], jets: [], wake: null },
  fighter: { long: 9, wide: 1.7, light: WARM, lamps: [[3.6, 0.9, 0, 0.7]], jets: [[-4.6, 0, 1.1]], wake: [46, 1.5] },
  bombers: { long: 20, wide: 10.4, light: WARM, lamps: [[9.6, 1.3, 0, 0.8], [1.6, 1.3, -4.2, 0.8], [1.6, 1.3, 4.2, 0.8]], jets: [[-1.2, 0, 0.6], [-9, -4.2, 0.6], [-9, 4.2, 0.6]], wake: [30, 6] },
  hulk: { long: 31, wide: 4.4, light: COLD, lamps: [], jets: [], wake: null, still: true, dead: true },
}

/** the light of the ships of the whole game: fleet.js */
const OURS = { lamp: '#fff3d6', drive: '#ffd27a', ice: '#e9dcc0' }, THEIRS = { lamp: '#cfe8ff', drive: '#3fa9ff', ice: '#5a94d8' }
Object.assign(SHAPES, shapes(hue)); Object.assign(BOATS, fleet({ OURS, THEIRS }))

// ---------------------------------------------------------------- what a hull is drawn with
export const SUN = { value: new T.Vector3(0, 1, 0) }
export const sunAt = (v) => SUN.value.copy(v)
const V = (rim) => `varying vec3 vN, vP, vC, vF; varying vec2 vK; varying float vS, vY; void main(){ vec3 p = position, n = normal; ${rim ? 'vec2 o = n.xz; p.xz += o/max(length(o), 0.35)*0.55; p.y -= 1.0;' : ''} vP = p; vF = normal; vK = vec2(aMat.x*8.0, aMat.y); vS = ${rim ? '0.0' : 'aMat.z*8.0'}; vC = color;
  #ifdef USE_INSTANCING
    p = (instanceMatrix*vec4(p, 1.0)).xyz; n = mat3(instanceMatrix)*n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vC *= instanceColor;
  #endif
  vN = normalize(mat3(modelMatrix)*n); vec4 w = modelMatrix*vec4(p, 1.0); vY = w.y; gl_Position = projectionMatrix*viewMatrix*w; }`
const F = `varying vec3 vN, vP, vC, vF; varying vec2 vK; varying float vS, vY; uniform vec3 uSun, uWarm, uTo, uLamp; uniform float uDark, uCut, uGone, uSnow, uRim, uFloor; uniform vec2 uFrom;
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  // rows of windows, one of them as large as one of hers; what is smaller than a pixel runs together into fewer points and never into a glow
  float pane(vec2 t, vec2 d, float l, float some){ float k = exp2(l); t /= k; d /= k; vec2 c = floor(t), s = smoothstep(vec2(0.0), max(d, 0.02), vec2(0.30, 0.27) - abs(fract(t) - 0.5)); return step(1.0 - some/(1.0 + 0.3*l), hash(c + l*17.0 + 0.5))*(0.5 + 0.8*hash(c + 9.5))*s.x*s.y; }
  void main(){ if(vY < uFloor || uCut*vP.x < -abs(uCut)*(0.9*sin(vP.z*2.1) + 0.6*sin(vP.y*3.0) + 1.6)) discard; // under the ice, or on the other side of the break
    vec3 edge = vec3(0.0);
    if(uGone > 0.0){ float g = dot(vP.xz, uFrom)/18.0*0.5 + 0.5 + (hash(floor(vP.xz*0.9)) - 0.5)*0.5, k = uGone*1.7 - 0.35; if(g < k) discard; edge = vec3(1.0, 0.80, 0.48)*3.0*smoothstep(0.22, 0.0, g - k); }
    vec3 A = abs(vF); vec2 q = A.y > 0.7 ? vP.xz : A.x > A.z ? vP.zy : vP.xy, d = max(fwidth(q), 1e-4); vec3 paint = vC; float lit = 0.0;
    if(vK.x > 0.5){ vec2 g = q/vec2(0.61, 0.43), c = floor(g); float h = hash(c + 0.5), e = clamp(1.7 - 1.3*max(d.x/0.61, d.y/0.43), 0.0, 1.0); paint = mix(vC, h < 0.24 ? vec3(0.09, 0.27, 0.60) : h < 0.44 ? vec3(0.72, 0.82, 0.92) : h < 0.60 ? vec3(0.13, 0.50, 0.52) : h < 0.78 ? vec3(0.20, 0.24, 0.58) : vec3(0.40, 0.58, 0.80), 0.85*e); } // boxes of twelve meters
    else if(vK.y > 0.0){ vec2 t = q/vec2(0.52, 0.58), w = d/vec2(0.52, 0.58); float L = max(0.0, log2(max(w.x, w.y)*2.4)), a = floor(L); lit = mix(pane(t, w, a, vK.y), pane(t, w, a + 1.0, vK.y), L - a); }
    vec3 N = normalize(vN), al = mix(paint, vec3(0.80, 0.87, 0.95), uSnow*(0.35 + 0.45*smoothstep(0.35, 0.8, N.y))); float l = max(dot(N, uSun), 0.0);
    vec3 c = al*(vec3(1.0, 0.90, 0.80)*1.05*l + vec3(0.17, 0.23, 0.34)*(0.7 + 0.3*N.y)) + al*(vS*(1.0 - uDark)*0.62 + uSnow*0.22); c += uLamp*lit*1.7*(1.0 - uDark); c += (al*0.8 + 0.25)*uWarm*(0.45 + 0.55*max(dot(N, uTo), 0.0)) + edge;
    c *= uRim; c = 1.0 - exp(-c*1.35); gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0/2.2)), 1.0); }`
const skin = (rim, lamp = '#ffffff') => new T.ShaderMaterial({ toneMapped: false, vertexColors: true, transparent: false, uniforms: { uSun: SUN, uLamp: { value: new T.Color(lamp) }, uWarm: { value: new T.Color(0, 0, 0) }, uDark: { value: 0 }, uCut: { value: 0 }, uGone: { value: 0 }, uSnow: { value: 0 }, uRim: { value: rim ? 0.05 : 1 }, uFloor: { value: -4 }, uFrom: { value: new T.Vector2(1, 0) } /* over the hull, away from her */, uTo: { value: new T.Vector3(0, 1, 0) } /* in the world, towards her */ }, vertexShader: `attribute vec4 aMat; ${V(rim)}`, fragmentShader: F })
const geo = (name, thin = false) => shape(`boat ${name}${thin ? ' rim' : ''}`, (g) => { if (thin) { g.thin = g.rim = true; const tri = g.tri; g.tri = function (...a) { if (!this.rim) tri.apply(this, a) } } SHAPES[name](g) }, 5)
/** Where she stands before it: its shape in its own light, seen through her. It is drawn only where something at least thirty units nearer hides it, so it never lies over the ship itself. */
const seen = (light) => new T.ShaderMaterial({ toneMapped: false, transparent: true, depthWrite: false, depthFunc: T.GreaterDepth, uniforms: { c: { value: new T.Color(light) } }, vertexShader: 'void main(){ vec4 v = modelViewMatrix*vec4(position, 1.0), a = projectionMatrix*v, b = projectionMatrix*vec4(v.xyz*(1.0 - 30.0/length(v.xyz)), 1.0); gl_Position = vec4(a.xy, b.z/b.w*a.w, a.w); }', fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(pow(c, vec3(1.0/2.2)), 0.85); }' })
/** One ship, and its outline once more, a little wider and black, so that it stands off the light it lies in. */
export function body(name) {
  if (BOATS[name]?.swarm) return flock(name)
  const g = new T.Group(), a = new T.Mesh(geo(name), skin(false, BOATS[name]?.light.lamp)), b = new T.Mesh(geo(name, true), skin(true)); a.renderOrder = 1; g.add(b, a); if (BOATS[name] && !BOATS[name].dead) { g.through = new T.Mesh(a.geometry, seen(BOATS[name].light.drive)); g.through.renderOrder = 2.5; g.through.visible = false; g.add(g.through) } g.skins = [a.material, b.material]
  g.dress = dressed(g); return g
}
const dressed = (g) => (o) => { for (const m of g.skins) for (const k in o) { const u = m.uniforms[k]; if (u.value.isColor) u.value.setRGB(...o[k]); else if (u.value.isVector2 || u.value.isVector3) u.value.set(...o[k]); else u.value = o[k] } }
/** Several of one shape that go together, each with a place and a mind of its own. fly(t, run, load): where each is now; where: their places then, [x, y, z, heading] */
function flock(name) {
  const it = BOATS[name], w = it.swarm, g = new T.Group(), n = w.at.length, lead = w.lead ? 1 : 0, set = []; g.skins = []; g.where = w.at.map(([x, z]) => [x, w.high, z, 0])
  const crowd = (what, from, to, load) => { for (const thin of [true, false]) { const m = new T.InstancedMesh(geo(what, thin), skin(thin, it.light.lamp), to - from); m.frustumCulled = false; m.renderOrder = thin ? 0 : 1; g.add(m); g.skins.push(m.material); set.push({ m, from, load }) } }
  if (lead) crowd(w.lead, 0, 1); crowd(w.of, lead, n); if (w.load) crowd(w.load, 0, n, true)
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), one = new T.Vector3(1, 1, 1)
  g.fly = (t, run = 0, load = 1) => {
    w.at.forEach(([x, z], i) => { const q = g.where[i], a = i * 2.4, s = w.loose * (1 - 0.5 * run); if (w.ring) { const r = Math.hypot(x, z), h = Math.atan2(z, x) + t * w.ring; q[0] = Math.cos(h) * r; q[2] = Math.sin(h) * r; q[3] = h } else { q[0] = x + s * Math.sin(t * 0.9 + a); q[2] = z + s * Math.sin(t * 0.7 + a * 1.7); q[3] = 0.16 * s * Math.cos(t * 0.7 + a * 1.7) } q[1] = w.high + (0.3 + 0.5 * w.loose) * Math.sin(t * 1.1 + a) })
    for (const { m, from, load: l } of set) { m.visible = !l || load > 0.02; for (let i = 0; i < m.count; i++) { const [x, y, z, h] = g.where[i + from]; m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, -h, 0)), one)) } m.instanceMatrix.needsUpdate = true }
  }
  g.fly(0); g.dress = dressed(g); return g
}
/** What is left of a ship: plates, n at most. */
export function chips(n) { const m = new T.InstancedMesh(shape('boat chip', (g) => hue(g, '#ffffff', 0.12).prism([[0.6, -0.35], [0.4, 0.45], [-0.5, 0.3], [-0.6, -0.4]], -0.14, 0.14, { bev: 0.05, both: true })), skin(false), n); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.frustumCulled = false; m.count = 0; return m }

// ---------------------------------------------------------------- what lies on the ice under them and behind them
export const POOL = 0, WAKE = 1, LEAD = 2, PLOUGH = 3, FLOE = 4, SHADE = 5, LANE = 6, CRACK = 7, BLOT = 8, SLUSH = 9
/** Flat marks on the ice, put again at every picture. put([x, z, half length, half width], [angle, kind, more, seed], [r, g, b, strength]) */
export const ice = (n = 220) => new Quads(n, 'vec2 q = v*aA.zw; float c = cos(aB.x), s = sin(aB.x); vB = vec4(aB.yzw, aA.z/aA.w); gl_Position = projectionMatrix*viewMatrix*vec4(aA.x + q.x*c - q.y*s, 0.05, aA.y + q.x*s + q.y*c, 1.0);', `
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float jag(float x, float k){ float i = floor(x); return mix(hash(vec2(i, k)), hash(vec2(i + 1.0, k)), x - i) - 0.5; } // a line that breaks and does not bend
  void main(){ int kind = int(vB.x + 0.5); float more = vB.y, seed = vB.z, u = 1.0 - (v.x*0.5 + 0.5), y = abs(v.y), r = length(v), a = 0.0, dark = 0.0; vec3 c = vC.rgb; // u: 0 at the ship, 1 where it was long ago
    vec2 p = vec2(v.x*vB.w, v.y)*3.0 + seed; float run = uTime*more;
    if(kind == ${POOL}) a = pow(max(0.0, 1.0 - r), 1.5)*0.95;
    else if(kind == ${WAKE}){ float open = 0.16 + 0.84*pow(u, 0.75), n = soft(vec2(u*vB.w*5.0 - run*2.6, v.y*4.0 + seed)), arm = exp(-pow((y - open*0.86)/(0.07 + 0.05*u), 2.0)), mid = exp(-pow(v.y/(0.14 + 0.20*u), 2.0))*pow(1.0 - u, 2.2); a = (arm*(0.55 + 1.1*n)*pow(1.0 - u, 1.1) + mid*(0.70 + 0.7*n))*smoothstep(0.0, 0.03, u); c = mix(c, vec3(0.85, 0.95, 1.0), 0.35*mid); }
    else if(kind == ${LEAD}){ float n = soft(vec2(u*vB.w*4.0 + seed, sign(v.y)*3.0 + seed))*0.34, e = y - (0.80 - n)*(1.0 - 0.25*u), end = smoothstep(1.0, 0.55, u); dark = smoothstep(0.06, -0.06, e)*end; a = exp(-abs(e)*11.0)*0.75*end; vec2 g = vec2(u*vB.w*7.0, v.y*3.4) + seed, i = floor(g), f = fract(g) - 0.5; float s = step(0.66, hash(i))*smoothstep(0.42, 0.26, max(abs(f.x + f.y*0.4), abs(f.y)))*dark; a += s*0.55*(1.0 - u); c = mix(c, vec3(0.80, 0.91, 1.0), 0.6); }
    else if(kind == ${LANE}){ float l = u*vB.w, bend = (jag(l*1.1 + seed, 3.0)*0.95 + jag(l*3.7 + seed, 7.0)*0.24)*smoothstep(0.0, 0.25, u), e = abs(v.y - bend) - mix(0.34, 0.05, pow(u, 0.7)) - 0.10*jag(l*6.0 + seed, sign(v.y - bend) + 5.0), end = smoothstep(1.0, 0.8, u); dark = smoothstep(0.05, -0.05, e)*end; a = exp(-max(e, 0.0)*9.0)*0.42*(1.0 - 0.6*u)*end*(1.0 - dark); c = mix(c, vec3(0.80, 0.91, 1.0), 0.8); } // the crack it came along: as wide as the ship behind it, a hair where it began, and it breaks and does not bend
    else if(kind == ${SLUSH}){ // the broken ice along its sides: the shape of a hull, a little wider, and torn at the edge
      float x = v.x, w = (x > 0.45 ? 1.0 - 0.92*pow((x - 0.45)/0.55, 1.7) : 1.0)*smoothstep(-1.0, -0.90, x), e = y - w*(0.74 + 0.40*(soft(p*vec2(2.2, 3.0)) - 0.5)); vec2 g = p*vec2(1.7, 1.9) + 1.6*vec2(soft(p*1.1), soft(p*1.1 + 9.0)), i = floor(g), f = fract(g); float one = 9.0, two = 9.0; for(int m = -1; m < 2; m++) for(int n = -1; n < 2; n++){ vec2 o = vec2(float(m), float(n)), q = o + 0.15 + 0.7*vec2(hash(i + o), hash(i + o + 31.0)) - f; float d = dot(q, q); if(d < one){ two = one; one = d; } else two = min(two, d); } a = smoothstep(0.10, -0.10, e)*(0.45 + 0.5*smoothstep(0.02, 0.16, sqrt(two) - sqrt(one))); c = vec3(0.66, 0.79, 0.92); }
    else if(kind == ${PLOUGH}){ float w = atan(v.y, v.x), n = soft(vec2(w*7.0 + seed, r*5.0 - uTime*2.2*more)), arc = exp(-pow((r - 0.74 - 0.14*n)/0.13, 2.0))*smoothstep(1.75, 0.5, abs(w)); a = arc*(0.5 + 0.9*n); c = mix(c, vec3(0.92, 0.97, 1.0), 0.75); }
    else if(kind == ${FLOE}){ float w = atan(v.y, v.x), e = r - 0.72 - 0.22*(soft(vec2(w*2.2 + seed, seed)) - 0.5) - 0.08*soft(vec2(w*7.0, seed)); dark = smoothstep(0.05, -0.05, e); a = exp(-abs(e)*12.0)*0.5; vec2 g = v*3.6 + seed, i = floor(g), f = fract(g) - 0.5; a += step(0.72, hash(i))*smoothstep(0.40, 0.25, max(abs(f.x + f.y*0.5), abs(f.y)))*dark*0.35*(1.0 - more); } // more, 1: open water with nothing in it
    else if(kind == ${CRACK}){ // where she has gone over somebody: the ice breaks in a star, and one long swell goes out from there. more: how far it has come, 0 to 1
      float whole = floor(seed + 0.5) /* the same number at every point, or each point has cracks of its own */, w = atan(v.y, v.x), run1 = 1.0 - exp(-more*9.0), crack = 0.0, one = fwidth(r);
      for(int i = 0; i < 9; i++){ float k = float(i) + whole*9.0, h = hash(vec2(k, 1.0)), d = w - (float(i) + 0.8*(h - 0.5))*0.6981317; d = atan(sin(d), cos(d)); float far = (0.42 + 0.55*fract(h*7.3))*run1; if(r > far || abs(d) > 1.2) continue;
        float side = d*r + jag(r*7.0, k)*0.17 + jag(r*23.0, k + 0.5)*0.045, from = 0.16 + 0.22*fract(h*13.7), wide = max(one*0.7, 0.011*(1.0 - r/far)); crack = max(crack, smoothstep(wide, wide*0.35, abs(side)*0.8)*smoothstep(0.0, 0.2, 1.0 - r/far)); // and one goes off from each
        if(r > from){ float on = r - from, more2 = side - (h > 0.5 ? 1.0 : -1.0)*(on*0.62 + jag(r*17.0, k + 0.25)*0.06*min(1.0, on*12.0)), end = min(far, from + 0.30*run1); if(r < end) crack = max(crack, smoothstep(wide, wide*0.35, abs(more2)*0.8)*0.8*smoothstep(0.0, 0.3, 1.0 - on/(end - from))); } }
      float hole = 0.13*run1*(0.75 + 0.7*soft(vec2(w*2.4 + seed, seed))), h1 = r - hole, slabs = abs(soft(v*13.0 + seed) - 0.5); float black = smoothstep(0.012, -0.012, h1); crack = max(crack, black*(0.55 + 0.45*smoothstep(0.02, 0.08, slabs)));
      float at = 0.97*(1.0 - exp(-more*4.2)), rr = r + 0.030*(soft(v*7.0 + seed) - 0.5) + 0.012*(soft(v*24.0) - 0.5), surf = smoothstep(0.30, 0.75, soft(vec2(w*5.0 + seed, more*3.0))) + 0.25, swell = surf*(exp(-pow((rr - at)/0.013, 2.0)) + 0.55*exp(-pow((rr - at*0.86)/0.010, 2.0)) + 0.3*exp(-pow((rr - at*0.74)/0.009, 2.0))); float old = 1.0 - smoothstep(0.55, 1.0, more);
      dark = crack*old; a = exp(-abs(h1)*60.0)*0.55*(1.0 - crack)*old + swell*0.50*pow(1.0 - more, 3.2)*smoothstep(0.01, 0.06, more)*(1.0 - smoothstep(0.86, 1.0, r)); c = mix(c, vec3(0.80, 0.91, 1.0), 0.6); }
    else if(kind == ${BLOT}) dark = smoothstep(1.0, 0.25, r); // the shadow of what hangs over it
    else { dark = smoothstep(1.0, 0.55, y)*(1.0 - u)*smoothstep(0.0, 0.1, u); }
    a *= vC.a; dark *= vC.a; if(a + dark < 0.004) discard; gl_FragColor = vec4(c*a + vec3(0.004, 0.012, 0.036)*dark, clamp(dark*0.86 + a*0.25, 0.0, 1.0)); }`, -6)
