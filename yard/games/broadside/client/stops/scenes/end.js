// The end of the road: she is found, she signs, everybody has a form; the last jam and its horn; the photograph on the
// licence; and the way home behind Sal's truck.
import * as T from 'three'
import { Geo, clamp, flash, many, rng, round, smooth } from '../../board/look/kit.js'
import * as S from '../../board/look/ships.js'
import * as NEW from '../../board/look/standins.js'
import { burning, smoke } from '../../board/look/effects.js'
import { ball, person, someone } from '../cast.js'
import { coast, pad, streets } from '../ground.js'
import { film } from '../../board/look/road.js'
import { form, licence, sheet } from '../paper.js'
import { dogBody, dogHead } from './any.js'
import { patrol } from './freeway.js'
import { towTruck, water, weddingShip } from './pairs.js'
import { aboard, mouthOf } from './seams.js'

/** Gloria with her glasses pushed up, and Mr. Pell with his eyes open: it happens once. */
const GLORIA = { coat: '#fffaf0', skin: '#ffd9c4', hair: '#fff2dc', tall: 1.08, wide: 0.9, scarf: '#ff5f9a', lips: '#d0244c' }, PELL = { coat: '#7d9a5c', skin: '#ffc7a2', hair: '#fbf8ff', tall: 1.14, wide: 0.78, bald: 1, bow: '#e2304a' }
const up = (g, at) => g.with('#2b1a4a', { r: 0.15, d: 0 }, () => g.at(0, at.mouth + 0.17, 0.13, [-0.7, 0, 0], () => { for (const s of [-1, 1]) g.box(s * 0.085, 0, 0, 0.14, 0.1, 0.05, { bev: 0.015 }) }))
const leaf = (x, y, z, w = 0.36, h = 0.46, a = [-0.4, 0, 0]) => (g) => { g.with('#fffdf4', { r: 0.8, d: 0, g: 0.15, t: -1 }, () => g.at(x, y, z, a, () => g.box(0, 0, 0, w, h, 0.02, { bev: 0 }))); g.with('#8a7cc4', { r: 0.8, d: 0 }, () => g.at(x, y, z, a, () => { for (let i = 0; i < 4; i++) g.box(-w * 0.05, h * (0.2 + i * 0.17), 0.012, w * 0.66, h * 0.05, 0.004, { bev: 0 }) })) }
const steaming = (fx, t, x, y, z, k = 1) => { for (let i = 0; i < 9; i++) { const q = (t * 0.28 + i / 9) % 1; fx.puff({ x: x + q * 1.6 * k + Math.sin(i * 3) * 0.3, y: y + q * 4.8 * k, z: z - q * 0.6 }, (0.35 + q * 1.1) * k, '#fff6ea', { alpha: 0.75 * (1 - q), age: q, hot: 0, seed: i / 9 }) } }

/** Who was there, by the fight's own names. The photograph keeps no other tie to the board: one length of a snapshot is FAR units here. */
const FAR = 4, SHIPS = {
  courier: (c) => S.courier({ hull: c, box: '#fff4e2' }), paper: (c) => S.paperBoy({ hull: c }), sunday: (c) => S.sundayDriver({ a: c }), milk: (c) => S.milkTruck({ hull: c }), tailgater: (c) => S.tailgater({ hull: c }), camper: (c) => S.camper({ hull: c }),
  rig: (c) => S.bigRig({ only: 'cab', hull: c }), load: () => S.bigRig({ only: 'trailer', hull: '#ff8a1f' }), bus: () => S.busPart({ front: true }), trailer: () => S.busPart(), phone: NEW.phone, repo: NEW.repo, tanker: NEW.tanker, plow: NEW.plow, hog: NEW.hog, weaver: NEW.weaver, house: () => S.wideLoad(), gloria: () => S.gloria({ body: '#fffdf2' }),
}
export const shipOf = (kind, i = 0) => { const m = (SHIPS[kind] ?? SHIPS.courier)(['#ff4fa0', '#39c6ff', '#ffd21f', '#ff8a1f', '#f4f0ff', '#9b7fe0'][i % 6]); m.scale.setScalar(kind === 'house' || kind === 'gloria' ? 0.9 : 1.2); return m }

export const END = {
  crooked: { act: 'sunset', tall: 7.4, aim: [0, 3.0, 5.6], pitch: 0.33, yaw: -0.12, bubble: 'up', build(k) {
    coast(k, { deep: 13 }); const glo = S.gloria({ body: '#fffdf2' }); k.add(glo); glo.place(1.4, 1.2, 0.62); glo.lamps({ left: 1, right: 1, head: 0.4 }); glo.damage({ left: 0.4, right: 0.6, bow: 0.8, power: 0.4 })
    const jo = k.add(someone('jo', -1.75, 0, 7.0, { a: 0.95, s: 3.3, pose: 'hips' })), lady = k.add(someone(GLORIA, 1.75, 0, 6.6, { a: -0.75, s: 3.1, pose: 'stand', held: up }))
    return { says: jo.mouth, tick(t, fx) { jo.nod(t, 0.4); lady.nod(t, 0.3); steaming(fx, t, 6.0, 2, 4.6) } }
  } },

  paper: { act: 'sunset', tall: 6.0, aim: [0.1, 3.3, 5.6], pitch: 0.32, yaw: 0.1, bubble: 'up', build(k) {
    coast(k, { deep: 13 }); const glo = S.gloria({ body: '#fffdf2' }); k.add(glo); glo.place(2, -1.4, 0.12); glo.lamps({ head: 0.3 })
    const jo = k.add(someone('jo', -2.25, 0, 6.6, { a: 0.9, s: 3.4, pose: 'hold' })), lady = k.add(someone(GLORIA, 0.15, 0, 5.4, { a: -1.05, s: 3.3, pose: 'stand', held: up }))
    const pell = k.add(someone(PELL, 2.35, 0, 6.6, { a: -0.72, s: 3.3, pose: [[-0.02, -0.04, 0.4], [-0.06, 0.0, 0.34]], held: (g) => { leaf(-0.14, 0.62, 0.5, 0.4, 0.5, [-0.5, 0, 0.1])(g); g.with('#e2304a', { r: 0.3, d: 0 }, () => g.bar([0.16, 0.72, 0.42], [0.1, 1.0, 0.56], 0.022, 5)) } }))
    return { says: jo.mouth, tick(t) { jo.nod(t, 0.4); pell.nod(t, 0.4); lady.nod(t, 0.2) } }
  } },

  mine: { act: 'sunset', tall: 7.4, aim: [0.5, 3.1, 4.6], pitch: 0.33, yaw: 0.1, bubble: 'up', build(k) {
    coast(k, { deep: 13 }); const g = new Geo(), all = ['sal', 'dunn', 'moose', 'hitch', 'bride', 'groom', 'wes', { coat: '#ff8fb4', long: 1 }, { coat: '#39a7b8', tall: 0.75 }, 'any', 'any', 'any', 'any', 'any']
    all.forEach((who, i) => { const q = i + 1, x = 2.0 + q * 0.6 - Math.max(0, q - 4) * 1.35, z = 4.6 - q * 1.35; g.at(x, z < 0 ? 0.29 : 0, z, -0.12, () => g.scale(2.5, 2.5, 2.5, () => { person(g, who, { pose: 'hold', seed: i * 7 + 3 }); leaf(0, 0.5, 0.34, 0.3, 0.38)(g) })) }); k.add(many(g.bake({ ao: false }), 1))
    const pell = k.add(someone(PELL, 1.3, 0, 6.8, { a: -0.22, s: 3.2, pose: [[-0.02, -0.02, 0.42], [-0.02, -0.02, 0.42]], held: (h) => { h.with('#f1e2b8', { r: 0.9, d: 0 }, () => h.at(0, 0.66, 0.5, [-0.35, 0.1, 0.05], () => h.box(0, 0, 0, 0.32, 0.24, 0.05, { bev: 0.01 }))); h.with('#c9b684', { r: 0.9, d: 0 }, () => h.at(0, 0.66, 0.53, [-0.35, 0.1, 0.05], () => { h.box(0, 0.115, 0, 0.32, 0.012, 0.01, { bev: 0 }); h.box(0.06, 0, 0, 0.012, 0.24, 0.01, { bev: 0 }) })) } }))
    // your hand, in a driving glove, and what is in it
    const hand = new T.Group(), h = new Geo(), glove = { r: 0.7, d: 0 }; h.with('#ffc31f', glove, () => h.bar([0.5, -3.2, 0.3], [0.1, -0.75, 0], 0.62, 12)); h.with('#fff0d6', glove, () => { h.bar([0.12, -0.95, 0], [0.05, -0.65, 0], 0.66, 12); h.at(0, -0.1, -0.16, () => h.scale(1, 1.05, 0.55, () => ball(h, 0, 0, 0, 0.66, 14))); for (let i = 0; i < 4; i++) h.bar([-0.42 + i * 0.27, 0.2, -0.25], [-0.5 + i * 0.3, 0.86, -0.24], 0.15, 8); h.bar([-0.5, -0.25, 0.1], [-0.12, 0.42, 0.32], 0.17, 8) })
    hand.add(many(h.bake({ ao: false }), 1)); const card = sheet(2.9, 1.85, licence, { px: 220 }); card.position.set(0.1, 0.95, 0.06); card.rotation.z = 0.08; hand.add(card); hand.position.set(-0.75, 2.75, 11.4); hand.rotation.set(-0.3, 0.12, 0.1); k.add(hand)
    return { says: pell.mouth, tick(t) { pell.nod(t, 0.4); hand.position.y = 2.75 + Math.sin(t * 1.4) * 0.05 } }
  } },

  /** Evening, and home behind Sal's truck, in blankets. */
  towed: { act: 'dawn', tall: 11, wide: 21, aim: [2.4, 3.4, 2.6], pitch: 0.33, yaw: -0.2, bubble: 'up', build(k) {
    streets(k, { deep: 12 }); const g = new Geo(); towTruck(g); const truck = k.add(many(g.bake({ maxEdge: 0.9 }), 1)); truck.position.set(8.0, 0, 5)
    const you = S.student(); k.add(you); you.place(-2.2, 5, 0); you.lean(0, 0.15); you.position.y = 0.35; you.damage({ left: 0.7, right: 0.75, bow: 0.9, power: 0.8 }); you.lamps({ home: 0.25, engine: 0 })
    const wrap = (a, b) => (h, at) => { const y = at.shoulder; h.scale(1, 1, 0.9, () => { h.with(a, { r: 0.95, d: 0 }, () => h.lathe([[0.42, y - 0.5], [0.4, y - 0.3], [0.3, y - 0.05], [0.16, y + 0.07]], 14)); h.with(b, { r: 0.95, d: 0 }, () => { h.lathe([[0.43, y - 0.44], [0.425, y - 0.38]], 14); h.lathe([[0.4, y - 0.25], [0.385, y - 0.2]], 14) }) }) }
    const row = [['pell', -2.35, '#e8447a', '#ffd9e4'], ['moose', -1.0, '#3f7be0', '#ffe27a'], ['jo', 0.35, '#2fae7c', '#fff4e2']].map(([who, x, a, b]) => aboard(you, who, x, 2.72, 1.3, { s: 2.15, sit: true, pose: 'hold', held: wrap(a, b) }))
    const at = { pell: row[0], moose: row[1], jo: row[2] }[k.facts.who] ?? row[0]
    return { says: mouthOf(you, at), tick(t, fx) { const on = Math.sin(t * 5) > 0 ? 1 : 0.05; you.lamps({ left: on, right: on }); you.lean(Math.sin(t * 1.3) * 0.012, 0.15 + Math.sin(t * 2.1) * 0.006); smoke(fx, you, t + 3, { vel: 0, hurt: 0.7, k: 0.5 }) } }
  } },

  /** The worst moment of the run, from its own snapshot, head on and with the flash. */
  photo: { act: 'studio', tall: 8.6, wide: 8.0, aim: [2.6, 3.0, 0], pitch: 0.3, yaw: Math.PI / 2 - 0.12, bubble: 'up', reach: 22, build(k) {
    const snap = k.facts.snap ?? { me: { x: 0, y: 0, h: 0 }, foes: [], from: null, side: null, hull: 0.5, act: 1 }, road = ['dawn', 'noon', 'sunset'][snap.act - 1] ?? 'dawn'
    k.add(film(road, [[[-90, -40], [40, -40], [40, 40], [-90, 40]]])); for (const z of [-5.4, 5.4]) k.road.stroke([[-80, z], [30, z]], { w: 0.12, k: 0.9 }); k.road.stroke([[-80, 0], [30, 0]], { w: 0.12, style: 'dash', period: 4, k: 0.8 })
    const you = S.student(); k.add(you); you.lamps({ head: 1, left: 1, right: 1 }); const c = Math.cos(snap.me.h * Math.PI / 180), s = Math.sin(snap.me.h * Math.PI / 180), at = (q) => { const x = (q.x - snap.me.x) * FAR, z = (q.y - snap.me.y) * FAR; return [x * c + z * s, -x * s + z * c] }
    const bad = 1 - snap.hull, side = { port: 'left', starboard: 'right' }[snap.side]; you.damage({ left: side === 'left' ? 0.5 + bad / 2 : bad * 0.6, right: side === 'right' ? 0.5 + bad / 2 : bad * 0.6, bow: snap.side === 'bow' || snap.self ? 1 : bad * 0.6, power: bad }); you.lean((side === 'left' ? 1 : side === 'right' ? -1 : 0.4) * 0.16, 0.03)
    // the others as they were; one that stood in the picture's way has moved half a ship back
    snap.foes.forEach((f, i) => { const [x, z] = at(f), m = shipOf(f.kind, i); k.add(m); m.place(x > 1 && Math.abs(z) < 5 ? -6 - Math.abs(z) : x, Math.abs(z) < 3.6 ? (z < 0 ? -4.4 : 4.4) : z, (f.h - snap.me.h) * Math.PI / 180); m.lamps({ head: 0.8 }); if (f.hurt > 0) m.damage({ left: f.hurt, right: f.hurt, power: f.hurt }) })
    const O = { a: Math.PI / 2, s: 2.3 }; aboard(you, 'pell', 3.35, 1.97, 0.1, { ...O, pose: 'wheel' }); aboard(you, 'moose', 2.7, 1.97, -1.15, { ...O, pose: 'salute' }); aboard(you, 'jo', 3.1, 1.97, 1.2, { ...O, s: 2.35, a: Math.PI / 2 + 0.7, pose: 'point' })
    const g = new Geo(), r = rng(5); for (let i = 0; i < 24; i++) { const a = r() * 6.28, d = 3 + r() * 5; g.at(Math.cos(a) * d + 1, 0.4 + r() * 4.5, Math.sin(a) * d, [r() * 6, r() * 6, 0], () => g.with(['#118a66', '#2ab586', '#fbe9cf', '#ffc31f'][i % 4], { r: 0.4, d: 0 }, () => g.box(0, 0, 0, 0.3 + r() * 0.4, 0.06, 0.25 + r() * 0.3, { bev: 0 }))) } k.add(many(g.bake({ ao: false }), 1))
    return { says: [4, 6, 0], tick(t, fx) { flash(new T.Vector3(9.5, 4.2, 0.5), '#ffffff', 1.5, 9); smoke(fx, you, t + 3, { vel: 0.4, hurt: bad }); if (bad > 0.45) burning(fx, you, side ?? 'right', t + 2, { k: bad }); fx.flare({ x: 3.4, y: 1.6, z: side === 'left' ? -3.2 : 3.2 }, 2.6, '#ffb13a', { k: 0.9, points: 11 }) } }
  } },

  /**
   * The last jam: everybody has come round the bend and nothing on the coast road can move. acts: `horn` fires every gun
   * there is into the air, yours first; `go` takes the picture to somebody, by their id, or 'far' or 'home'; `at` tells where along the jam they are.
   */
  lastJam: { act: 'sunset', tall: 14, aim: [0.4, 3.4, 5], pitch: 0.36, yaw: 0, bubble: 'up', reach: 30, fx: { flares: 260, streaks: 420, puffs: 460 }, build(k) {
    const { guests = [], wrecks = [] } = k.facts, on = new Set(guests), mouths = {}, spots = { home: 0.4, far: 66 }, ships = [], alive = [], W = Math.PI, r = rng(77)
    const ship = (m, x, z, a = W) => { k.add(m); m.place(x, z, a); m.lamps({ head: 0.5, brake: 0.8 }); ships.push(m); return m }
    const stand = (id, who, x, y, z, o) => { const m = k.add(someone(who, x, y, z, { s: 2.5, ...o })); alive.push(m); if (id) { mouths[id] = m.mouth; spots[id] = x } return m }
    // the road, the sand and the sea
    k.add(film('sunset', [[[-70, -0.6], [130, -0.6], [130, 16.6], [-70, 16.6]]])); for (const z of [-0.2, 16.2]) k.road.stroke([[-70, z], [130, z]], { w: 0.1, k: 0.9 }); for (const z of [5.6, 11.2]) k.road.stroke([[-70, z], [130, z]], { w: 0.1, style: 'dash', period: 3.6, k: 0.8 })
    const g = new Geo(), sand = { c: '#ffe0b0', r: 0.95, d: 0 }; g.with(sand.c, sand, () => { g.prism([[-70, -9], [130, -9], [130, -0.7], [-70, -0.7]], -0.9, 0.28, { bev: 0.05, top: sand, edge: sand }); g.face([[-70, 0.28, -9], [130, 0.28, -9], [130, -1.4, -17], [-70, -1.4, -17]], [0, 1, -0.2]) })
    g.with('#c9c884', { r: 0.95, d: 0 }, () => g.prism([[-70, 16.8], [130, 16.8], [130, 40], [-70, 40]], -0.9, 0.3, { bev: 0.08 })); for (let i = 0; i < 40; i++) S.tree(g, -20 + r() * 100, 0.3, 18.5 + r() * 6, r, 2.6 + r() * 2.4)
    k.add(many(g.bake({ maxEdge: 6, cell: 0.4 }), 1)); water(k, -0.45, { shore: -13.5, gold: 0.5 })
    // you, with everybody aboard, and her ship wedged in beside your back window
    const you = ship(S.student(), -3.2, 8.4), glo = ship(S.gloria({ body: '#fffdf2' }), 7.0, 2.5, W + 0.05); glo.damage({ left: 0.3, right: 0.3, bow: 0.5, power: 0.3 })
    const crew = (id, who, x, y, z, o) => { const m = aboard(you, who, x, y, z, { s: 2.3, a: W, ...o }); mouths[id] = mouthOf(you, m); return m }
    const calm = crew('moose', 'moose', 3.05, 1.97, 0.55, { pose: 'up' }), salute = crew('moose', 'moose', 3.05, 1.97, 0.55, { pose: 'salute' }); salute.visible = false
    const inTruck = on.has('salTold'); if (!inTruck) crew('pell', PELL, 4.35, 1.97, -0.75, { pose: on.has('salBank') ? 'read' : 'hips', held: on.has('salBank') ? leaf(0, 0.62, 0.34, 0.34, 0.3) : undefined })
    const foil = (h) => { h.with('#dfe6f5', { m: 0.8, r: 0.3, d: 0 }, () => h.at(0.24, 0.52, 0.42, [0.2, 0.3, 0], () => h.box(0, 0, 0, 0.26, 0.12, 0.2, { bev: 0.03 }))); h.with('#f0c889', { r: 0.9, d: 0 }, () => h.at(0.24, 0.6, 0.46, [0.2, 0.3, 0], () => h.box(0, 0, 0, 0.2, 0.12, 0.12, { bev: 0.02 }))) }
    crew('jo', 'jo', -4.0, 1.97, 0.5, { s: 2.6, a: -0.95, pose: 'give', held: foil }); const lady = aboard(glo, GLORIA, 1.1, 1.2, -0.45, { s: 2.6, a: W - 0.75, pose: 'hold', held: up }); mouths.gloria = mouthOf(glo, lady)
    if (on.has('hitch')) { crew('hitch', 'hitch', -1.7, 2.72, -1.1, { sit: true, pose: 'hold' }); const b = new Geo(); b.with('#e8683c', { r: 0.8, d: 0 }, () => b.at(0, 0, 0, [0, 0, Math.PI / 2], () => b.lathe([[0.3, -0.7], [0.45, -0.6], [0.45, 0.6], [0.3, 0.7]], 12))); const m = many(b.bake({ ao: false }), 1); m.position.set(-0.4, 3.1, -1.1); you.sway.add(m); spots.hitch = 0.4 }
    if (on.has('dog')) { const d = new Geo(); dogBody(d); d.at(0, 1.42, 0.12, () => dogHead(d)); const m = many(d.bake({ ao: false }), 1); m.position.set(-1.5, 1.15, 0); m.rotation.y = W - 0.3; m.scale.setScalar(1.25); glo.sway.add(m) }
    if (on.has('cups')) { const c = new Geo(); c.with('#ffffff', { r: 0.3, d: 0 }, () => { c.lathe([[1.0, 0], [1.05, 0.08], [0, 0.08]], 18); c.at(0, 0.1, 0, () => { c.lathe([[0.26, 0], [0.4, 0.22], [0.3, 0.46], [0.1, 0.52], [0, 0.6]], 12); c.bar([0.3, 0.2, 0], [0.62, 0.42, 0], 0.06, 6) }); for (const [x, z] of [[-0.6, 0.3], [0.5, 0.6]]) c.at(x, 0.1, z, () => c.lathe([[0.1, 0], [0.2, 0.22], [0.17, 0.22], [0, 0.06]], 12)) }); c.with('#ff8fb4', { r: 0.4, d: 0 }, () => c.lathe([[1.06, 0.03], [1.06, 0.07]], 18)); const m = many(c.bake({ ao: false }), 1); m.position.set(4.3, 1.72, 0); m.scale.setScalar(1.15); glo.sway.add(m) }
    // Sal, who has got the truck next to Mr. Pell's window
    { const t = new Geo(); towTruck(t); const truck = k.add(many(t.bake({ maxEdge: 0.9 }), 1)); truck.position.set(-10.4, 0, 2.6); truck.rotation.y = W; stand('sal', 'sal', -9.4, 1.45, 2.9, { a: 0.3, pose: on.has('salNear') ? 'wave' : 'hips' }); if (inTruck) { const p = stand('pell', PELL, -12.3, 3.15, 2.9, { a: 0.25, pose: 'hips' }); mouths.pell = p.mouth } mouths.salTold = mouths.salNear = mouths.sal; mouths.salBank = mouths.pell; for (const q of ['salTold', 'salBank', 'salNear']) spots[q] = -5 }
    // Dunn, wherever this run has left him
    const law = ship(patrol(), 20.5, 8.4); law.blue(0)
    if (on.has('dunnDoor')) { stand('dunnDoor', 'dunn', 9.2, 0, 5.6, { a: -0.5, pose: 'hips' }); const q = new Geo(); q.with('#ffd23f', { r: 0.8, d: 0, g: 0.5, t: -1 }, () => q.box(0, 0, 0, 0.6, 0.8, 0.05, { bev: 0 })); const m = many(q.bake({ ao: false }), 1); m.position.set(1.75, 1.95, -0.6); m.rotation.set(0, W / 2, -0.6, 'YXZ'); glo.sway.add(m); spots.dunnDoor = 7 }
    else if (on.has('dunnWalks')) stand('dunnWalks', 'dunn', 13.6, 0, 6.6, { a: -0.7, pose: 'hold', held: (h) => h.with('#ffd23f', { r: 0.8, d: 0 }, () => h.at(0, 0.6, 0.36, [-0.4, 0, 0], () => h.box(0, 0, 0, 0.26, 0.34, 0.04, { bev: 0 }))) })
    else { const d = new Geo(); d.at(0, 0, 0, [-Math.PI / 2 + 0.12, 0, 0], () => person(d, 'dunn', { pose: [[0.02, -0.2, 0.18], [0.02, -0.2, 0.18]], seed: 4 })); const m = many(d.bake({ ao: false }), 1); m.scale.setScalar(2.2); m.position.set(2.0, 1.95, 0.2); m.rotation.y = -1.2; law.sway.add(m) }
    // the bus on the sand and everybody out of it; the house, with its porch to the sea
    const bus = ship(S.schoolBus(), 31, -4.9, W - 0.16); bus.position.y = 0.28; bus.stop(1); const kids = new Geo(), C = ['#e2304a', '#39a7b8', '#ffc31f', '#ff8fb4', '#7ccf6a', '#9db4ff']; for (let i = 0; i < 26; i++) { const x = 21 + r() * 22, z = i % 3 ? -8 - r() * 7.5 : -1.6 - r() * 0.9, y = z < -9 ? 0.28 + (z + 9) * 0.21 : 0.28; kids.at(x, y, z, r() * 6.3, () => kids.scale(1.75, 1.75, 1.75, () => person(kids, { coat: C[i % 6], tall: 0.72 + r() * 0.1 }, { pose: ['up', 'wave', 'up', 'point'][i % 4], seed: i + 3 }))) }
    const home = ship(S.wideLoad(), 57, -5.2, 0.42); home.position.y = 0.28; for (const [x, z, o] of [[52.5, -0.9, { coat: '#ff8fb4', long: 1, bun: 1 }], [54.6, -1.0, { coat: '#ffd9a0', tall: 1.1 }], [56.4, -0.7, { coat: '#5fc6e8', tall: 0.72 }]]) kids.at(x, 0.28, z, 0.2, () => kids.scale(2.3, 2.3, 2.3, () => person(kids, o, { pose: 'wave', seed: x })))
    // who was asked for
    if (on.has('kids')) { stand('kids', { coat: '#ff8fb4', hair: '#c9803c', skin: '#ffc7a2', long: 1, tall: 0.78 }, 15.6, 0, 11.6, { a: 0.2, pose: 'hold', seed: 3, held: (h) => { h.with('#b0713c', { r: 0.8, d: 0 }, () => h.box(0, 0.42, 0.34, 0.66, 0.04, 0.34, { bev: 0 })); h.with('#ffe27a', { r: 0.2, d: 0, g: 0.4, t: -1 }, () => { for (const x of [-0.22, 0, 0.22]) h.at(x, 0.46, 0.34, () => h.lathe([[0.06, 0], [0.08, 0.17], [0, 0.17]], 8)) }) } }); stand(null, { coat: '#39a7b8', hair: '#3b2040', tall: 0.7 }, 17.6, 0, 11.4, { a: -0.3, pose: 'wave', seed: 9 }) }
    if (on.has('tugs')) k.add(S.fleet([...Array.from({ length: 6 }, (_, i) => ({ kind: 'tug', x: 27 + i * 4.9, z: 13.9, a: W, c: '#ff8a1f', brake: 1 })), { kind: 'barge', x: 58.6, z: 13.9, a: W, c: '#ff6a5c', brake: 1 }]))
    if (on.has('newlyweds')) { const { car } = weddingShip(); k.add(car); car.position.set(46, 0, 2.7); car.rotation.y = W; k.add(S.fleet([{ kind: 'tug', x: 38.6, z: 5.0, a: -2.5, c: '#ffc31f', left: 1 }])); kids.at(44.6, 3.75, 3.2, 0, () => kids.scale(2, 2, 2, () => { person(kids, 'bride', { pose: 'wave' }) })); kids.at(47.4, 3.75, 3.2, 0, () => kids.scale(2, 2, 2, () => person(kids, 'groom', { pose: 'point' }))) }
    if (on.has('wes')) stand('wes', 'wes', 25.5, -1.05, -14.2, { a: 0.1, pose: 'wave' })
    if (on.has('drivers')) { const a = ship(S.courier({ hull: '#5a3fa8' }), 66.5, 7.6, W + 0.55), b = ship(S.tailgater({ hull: '#ffc31f' }), 70.5, 9.6, W - 0.5); a.damage({ bow: 1, left: 0.4, right: 0.4 }); b.damage({ bow: 1, left: 0.4, right: 0.4 }); kids.at(65.6, 0, 11.8, 0.9, () => kids.scale(2.4, 2.4, 2.4, () => person(kids, 'any', { pose: 'point', seed: 31 }))); kids.at(69.6, 0, 12.8, -0.9, () => kids.scale(2.4, 2.4, 2.4, () => person(kids, 'any', { pose: [[0.44, 0.06, 0.1], [0.12, -0.36, 0.05]], seed: 32 }))) }
    k.add(many(kids.bake({ ao: false }), 1))
    // one of each kind that was wrecked, dents and all; then whoever else was on the road
    const near = [32.5, 44, 55.5], far = on.has('newlyweds') ? [22.6, 57] : [22.6, 34, 45.4, 57]; wrecks.slice(0, 7).forEach((kind, i) => { const x = i % 2 ? far.shift() : near.shift(), z = i % 2 ? 2.6 : 8.4; if (x === undefined) return; const m = ship(shipOf(kind, i), x, z, W + (r() - 0.5) * 0.1); m.damage({ left: 0.45, right: 0.55, bow: 0.5, power: 0.35 }) })
    const more = []; for (const [z, free] of [[2.6, far], [8.4, near]]) { for (const x of free) more.push([x, z]); for (let x = 68.5 + (z > 5 && on.has('drivers') ? 9 : 0); x < 118; x += 9 + r() * 2) more.push([x, z]) } for (let x = on.has('tugs') ? 68 : 26; x < 118; x += 9.5 + r() * 3) if (!on.has('drivers') || x < 60 || x > 77) more.push([x, 13.9]); for (let x = -18; x > -46; x -= 10) more.push([x, 8.4], [x - 4, 2.6])
    k.add(S.fleet(more.map(([x, z]) => ({ kind: ['van', 'saloon', 'barge', 'saloon', 'van', 'tug'][Math.floor(r() * 6)], x, z, a: W + (r() - 0.5) * 0.06, c: ['#ff8fb4', '#ffffff', '#ffc31f', '#8fd8c8', '#9b7fe0', '#5fc6e8'][Math.floor(r() * 6)], brake: 1 }))))
    // every gun points at the sky
    const E = new T.Euler(0, 0, 0, 'YXZ'); for (const m of ships) for (const q of m.guns) { q.q.setFromEuler(E.set(-1.25, q.side === 'left' ? Math.PI : q.side === 'right' ? 0 : Math.PI / 2, 0)); m.setGun(q, 0, 0) }
    const lines = more.map(([x, z]) => ({ x, z })), shots = [], SKY = ['#ffd76a', '#ff7fb0', '#8fe6ff', '#fff3cf', '#b8ff9a'], P = new T.Vector3(), D = new T.Vector3(); let from = 0.4, to = 0.4, left = -9, at = 0.4
    const rocket = (fx, b, x, y, z, i) => { // up, and open
      if (b < 0 || b > 2.1) return; const top = y + 6.5 + (i * 7 % 5) * 0.8, q = Math.min(1, b / 0.6), Y = y + (top - y) * (1 - (1 - q) ** 2), X = x + ((i * 13) % 7 - 3) * 0.24 * q, c = SKY[i % 5]
      if (b < 0.16) fx.flare({ x, y: y + 0.4, z }, 1.5 + b * 5, '#ffcf6a', { k: 1 - b / 0.2, turn: i, points: 9 }); if (b < 0.6) return fx.streak({ x: x + (X - x) * 0.8, y: Math.max(y, Y - 1.8), z }, { x: X, y: Y, z }, 0.13, '#ffd76a', 1)
      const o = (b - 0.6) / 1.5, fade = (1 - o) ** 1.4; if (o < 0.5) fx.flare({ x: X, y: top, z }, 0.9 + o * 3.4, c, { k: 1 - o * 2, turn: i * 0.7, points: 10 }); for (let j = 0; j < 7; j++) { const a = j / 7 * 6.283 + i, R = 2.4 * (1 - (1 - o) ** 3), u = Math.cos(a), v = Math.sin(a), drop = o * o * 1.2; fx.streak({ x: X + u * R * 0.72, y: top + v * R * 0.72 - drop, z }, { x: X + u * R, y: top + v * R - drop, z }, 0.1, c, fade) }
    }
    return {
      mouths, says: mouths.pell,
      view: (t) => { const q = smooth(0, 1, clamp((t - left) / (Math.abs(to - from) > 30 ? 2.4 : 1.5))); at = from + (to - from) * q; return { aim: [at, 3.4, 5] } },
      acts: { horn(t) { shots.push(t); if (shots.length > 3) shots.shift() }, go(t, id) { from = at; to = spots[id] ?? 0.4; left = k.still ? -9 : t }, at: (_, id) => spots[id] ?? 0 },
      tick(t, fx) {
        const now = shots[shots.length - 1] ?? -9; salute.visible = t - now < 1.6; calm.visible = !salute.visible; for (const m of alive) m.nod(t, 0.5); lady.nod(t, 0.2); glo.wave(t, 0.1); law.blue(t)
        steaming(fx, t, 1.6, 2, 2.2, 0.6); let n = 0
        for (const m of ships) { const x = m.position.x, seen = Math.abs(x - at) < 26; m.guns.forEach((q, i) => { let back = 0; for (const s of shots) { const b = t - s - Math.abs(x + 3) * 0.022 - (i % 9) * 0.075; if (b < 0) continue; back = Math.max(back, Math.exp(-b * 2.6)); if (seen && i % 2 === 0 && n < 46) { if (b < 2.1) n++; m.muzzle(q.side, q.n, P, D); rocket(fx, b, P.x, P.y, P.z, i + Math.round(x)); if (b < 1.3) fx.puff({ x: P.x, y: P.y + 0.4 + b * 0.8, z: P.z }, 0.3 + b * 0.55, '#fff4f2', { alpha: 0.8 * (1 - b / 1.3), age: b / 1.3, hot: Math.max(0, 1 - b * 4), seed: i * 0.3 }) } } m.setGun(q, back, back * 0.8) }) }
        for (const [i, q] of lines.entries()) if (Math.abs(q.x - at) < 26) for (const s of shots) for (let j = 0; j < 3; j++) if (n < 60) { const b = t - s - Math.abs(q.x + 3) * 0.022 - j * 0.2; if (b > 0 && b < 2.1) n++; rocket(fx, b, q.x - 1.5 + j * 1.5, 2, q.z, i * 3 + j) }
      },
    }
  } },
}
