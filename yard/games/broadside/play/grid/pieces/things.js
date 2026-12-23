// things.js: whatever a card, a part or a place shows, as a thing one can walk round: made of the shapes and the paint of the board (fleet.js, ../her/slabs.js, palette.js). cards.js takes a picture of one alone; places.js stands them where she has stopped.
import * as T from 'three'
import { bake, barrel, hue, KIND, rect } from '../her/build.js'
import { ownU } from '../her/look.js'
import { slabs } from '../her/slabs.js'
import { BAYS } from '../her/line.js'
import { steel } from '../her/steel.js'
import { FIT, fitted } from '../her/fit.js'
import { hinge } from '../her/tube.js'
import { body, BOATS, boatOf } from './hulls.js'
import { INK } from './palette.js'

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
const claw = (g) => {
  hue(g, B).spun(-16, 0, 0, [[0, -6], [6, -5], [7.5, 0], [7.5, 0], [5, 7], [0, 7]], 8); hue(g, W).spun(-22, 0, 0, [[2, -26], [2, 0]], 8)
  for (let i = 0; i < 3; i++) g.at(0, 0, 0, [i * 2 * PI / 3 + PI / 2, 0, 0], () => { hue(g, P).pipe([[-13, 4, 0], [-4, 15, 0], [9, 16.5, 0]], 2.8, 2.3, 6); hue(g, P).pipe([[8.6, 16.8, 0], [17, 11, 0], [19, 4.5, 0]], 2.4, 0.4, 6) })
}

// ---------------------------------------------------------------- the pictures
/** id: [from where it is looked at: round it and up, in degrees, f(a)]. a.steel(shape, where), a.ship(name, where), a.her(where): put it there; a.flame, a.burst, a.line: what shines */
export const PICTURES = {
  // ---- what can be bolted on: the very shape that stands on her then (../her/fit.js)
  ...Object.fromEntries(Object.entries({ gundeck: [26, 30], plates: [30, 38], rack: [30, 30], patrol: [24, 44], escort: [30, 40], rail: [30, 30], telegraph: [-38, 24], bowTugs: [30, 28], deck2: [28, 24], bunkers: [-32, 30], catapult: [-24, 30], ram: [38, 32], magazine: [-32, 32], crew: [30, 34], bulkheads: [34, 34] }).map(([id, [round, up]]) => [id, [round, up, (a) => a.fit(id)]])),
  // ---- what flies
  fighters: [-18, 52, (a) => a.ship('fighters', { run: 0.9 })], lead: [-18, 52, (a) => a.ship('leadFlight', { run: 0.9 })], bombers: [-18, 50, (a) => a.ship('bombers', { run: 0.6 })], drones: [-14, 52, (a) => a.ship('drones')], guard: [-14, 54, (a) => a.ship('guardFlight')],
  corvette: [-26, 46, (a) => a.ship('corvette', { run: 0.7 })], tug: [-26, 44, (a) => a.ship('tug', { run: 1 })], boat: [-24, 48, (a) => a.ship('boardingBoat', { run: 0.6 })], frigate: [-24, 42, (a) => a.ship('frigate', { run: 0.4 })], tender: [-20, 48, (a) => a.ship('tender', { run: 0.4 })], decoy: [-20, 48, (a) => a.ship('decoy')], destroyer: [-26, 44, (a) => a.ship('destroyer', { run: 0.6 })],
  layer: [-22, 46, (a) => { a.ship('minelayerOurs', { run: 0 }); a.ship('mineOurs', { at: [-17, 0, 0] }) }],
  // ---- what is sent
  torpedo: [-26, 36, (a) => a.ship('torpedoOurs', { run: 0.42 })], slow: [-26, 36, (a) => a.ship('slowTorpedo', { run: 0.3 })], mine: [20, 42, (a) => a.ship('mineOurs')],
  spread: [-20, 52, (a) => { for (const i of [-1, 0, 1]) a.ship('smallTorpedo', { at: [i ? -3 : 5, 0, i * 9], turn: i * 0.24, run: 0.4 }) }],
  gun: [-32, 32, (a) => { a.steel(turret(2, 2.7, 26)); for (const z of [-4.2, 4.2]) a.burst([47, 7, z], 19) }], long: [-30, 30, (a) => a.steel(turret(1, 3.6, 62, 20))],
  close: [30, 34, (a) => { a.steel(turret(4, 2.2, 9, 32)); a.burst([36, 7, 0], 30) }],
  grapple: [-20, 24, (a) => a.steel(claw)],
  // ---- what is ordered
  scramble: [30, 30, (a) => { a.steel(bays(1)); for (const [x, z] of [[-9, 34], [9, 26]]) a.ship('fighter', { at: [x, 7, z], turn: -PI / 2, k: 2, run: 1 }) }],
  aboard: [30, 30, (a) => { a.steel(bays(1)); a.ship('leader', { at: [0, 7, 26], turn: PI / 2, k: 1.9, run: 0.6 }) }],
  again: [-28, 40, (a) => { a.ship('corvette', { k: 2.6 }); for (const z of [-11, 11]) a.burst([30, 4, z], 24) }],
  rerun: [-26, 38, (a) => { a.ship('torpedoOurs', { at: [20, 0, 0], run: 0.2 }); a.ship('torpedoOurs', { at: [-22, 0, 0], run: 0.2 }) }],
  ahead: [-58, 24, (a) => { a.her({ run: 1 }); for (const [x, y, z, r] of slabs.engines) a.flame([x, y, z], [x - 130, y, z], r * 1.3) }],
  seal: [28, 26, (a) => { a.steel(bays(1)); a.steel((g) => { for (let i = 0; i < 4; i++) hue(g, P).box(0, 0.4 + i * 4.1, 15.4 + (i % 2) * 1.2, 38.6, 3.6, 2.4, { bev: 0.8 }) }) }],
  hold: [42, 26, (a) => { a.steel(turret(2, 4.2, 12, 30)); for (const z of [-6.5, 6.5]) a.burst([28.4, 7, z], 8) }],
  // ---- what stays when he is beaten: the crew of his yard, and it mends her
  hisCrew: [30, 22, (a) => { a.steel(mended); for (const [x, y] of [[-17, 3], [0, 6]]) a.ship('tug', { his: true, at: [x, y, 40], turn: -PI / 2, k: 1.5, run: 0.35 }); a.burst([-27, 20, 22], 17); a.burst([12, 22, 22], 17) }],
  over: [0, 58, (a) => { a.her({ turn: 0.62 }); const p = (t, r = 214) => [Math.cos(t) * r, 0, Math.sin(t) * r]; for (let i = 0; i < 7; i++) a.line(p(-0.42 + i * 0.125), p(-0.29 + i * 0.125), 13, INK.hersShot, 1); a.flame(p(0.40, 214), p(0.62, 212), 26) }],
}

// ---------------------------------------------------------------- the things as they stand on her lifts, in the hand (../board/lift.js)
const UP = [0, PI / 2, PI / 2] // nose up, in a tube, its back to whoever looks
/** id: [turned so, f(a)]: the same thing as on its card, with nothing that burns. What stands in a tube stands on its tail. Orders have none */
export const STANDS = {
  ...Object.fromEntries(Object.entries({ fighters: 'fighters', lead: 'leadFlight', bombers: 'bombers', drones: 'drones', guard: 'guardFlight', corvette: 'corvette', tug: 'tug', boat: 'boardingBoat', frigate: 'frigate', tender: 'tender', destroyer: 'destroyer' }).map(([id, name]) => [id, [20, (a) => a.ship(name)]])),
  layer: [20, (a) => { a.ship('minelayerOurs'); a.ship('mineOurs', { at: [-17, 0, 0] }) }],
  torpedo: [0, (a) => a.ship('torpedoOurs', { turn: UP })], slow: [0, (a) => a.ship('slowTorpedo', { turn: UP })], mine: [20, (a) => a.ship('mineOurs')], decoy: [0, (a) => a.ship('decoy', { turn: UP })], spread: [0, (a) => { for (const i of [-1, 0, 1]) a.ship('smallTorpedo', { at: [i * 9, i ? -3 : 0, 0], turn: UP }) }],
  gun: [28, (a) => a.steel(turret(2, 2.7, 26))], long: [24, (a) => a.steel(turret(1, 3.6, 62, 20))], close: [28, (a) => a.steel(turret(4, 2.2, 9, 32))],
}

// What a picture is made of goes when it is done, but no material of it: with the last one of its kind three.js throws the shader away, and the next card made it anew (50 ms and more for every picture, 2026-12-23).
export const metal = (geo, run = 0, build = slabs) => { const own = ownU(); own.uRun.value = run; const m = new T.Mesh(geo, steel(own, build)); m.own = own; m.castShadow = m.receiveShadow = true; return m }
/** Who puts things into a group: it has the names PICTURES uses. light: ../pieces/light.js. gone: the shapes nobody else has; far: how far its flames go, in the group's own frame; shines(k): everything that burns of it, k of it. */
export function things(all, light) {
  const gone = [], shine = [], far = [], size = new T.Vector3(), world = (p) => all.localToWorld(V(...p)), by = () => all.getWorldScale(size).x
  const put = (o, { at = [0, 0, 0], turn = 0, k = 1 } = {}) => { o.position.set(...at); o.rotation.set(...(Array.isArray(turn) ? turn : [0, -turn, 0])); o.scale.setScalar(k); all.add(o); o.updateMatrixWorld(true); return o }
  const a = {
    turn(deg) { all.rotation.y = deg * PI / 180 },
    steel(shape, o = {}) { const geo = bake(shape, 6, 1.2); gone.push(geo); return put(metal(geo, o.run), o) },
    /** a part, with what burns of it, and whoever is out in a fight stands in it */
    fit(id) { const { make, engines = [], jets = [] } = FIT[id]; a.steel((g) => { g.card = g.home = true; make(g) }, { run: 1 }); for (const [x, y, z, r] of engines) a.flame([x, y, z], [x - 44, y, z], r); for (const [x, y, z, r] of jets) a.flame([x, y, z], [x, y, z + 40], r) },
    ship(name, o = {}) {
      const it = BOATS[name] ? boatOf(name, o.his ? 'them' : 'you') : { ...boatOf('corvette'), jets: [], swarm: null }, b = put(body(name, it), o), { run = 0 } = o; b.fly?.(0, run, 1); for (const m of b.children) if (!m.renderOrder) m.visible = false // the dark line round it is for the board: here it stands before nothing
      const jet = (X, Y, Z, r, q = 0) => { const m = (x, z) => b.localToWorld(V(X + x * Math.cos(q) - z * Math.sin(q), Y, Z + x * Math.sin(q) + z * Math.cos(q))); far.push(m(-r * (1 + 5 * run), 0).toArray()); shine.push((n) => { const s = b.getWorldScale(size).x; light.streak(m(-r * (1 + 8 * run * n), 0), m(0, 0), r * 1.5 * s, o.his ? INK.foeShot : INK.hersShot, n, 0.05); light.streak(m(-r * (1 + 4 * run * n), 0), m(0, 0), r * 0.8 * s, INK.fire, n, 0.1) }) }
      if (run) { if (it.swarm?.burns[1]) for (const [X, Y, Z, q] of b.where) jet(X + it.swarm.burns[0] * Math.cos(q), Y, Z + it.swarm.burns[0] * Math.sin(q), it.swarm.burns[1], q); for (const [X, Z, r] of it.jets) jet(X, 0.3, Z, r); if (!BOATS[name]) jet(-3.4, 0, 0, 1.6) }
      return b
    },
    /** all of her, with her turrets */
    her(o = {}) { const g = new T.Group(), s = slabs.shapes(), hull = o.parts?.length ? fitted(s.hull, o.parts, true) : s.hull; if (hull !== s.hull) gone.push(hull); g.add(metal(hull, o.run)); for (const { x, s: side } of BAYS) { const b = metal(s.besides); b.position.set(x, slabs.besides.y, side * slabs.besides.in); if (side < 0) b.rotation.y = PI; g.add(b) } for (const [i, side] of [1, -1].entries()) { const b = metal(s[`leaf${i}`]); b.position.set(...hinge(s.mouth, side)); if (side < 0) b.rotation.y = PI; g.add(b) } for (let i = 0; i < 4; i++) if (i % 3 === 0 || !o.parts?.some((q) => q.id === 'ram')) g.add(metal(s[`slab${i}`])); return put(g, o) }, // a picture of her has a whole bow
    flame(from, to, r) { far.push(to); shine.push((n) => { const p = world(from), q = world(to), s = by(); light.streak(q, p, r * 1.6 * s, INK.hersShot, n, 0.03); light.streak(p.clone().lerp(q, 0.55), p, r * s, INK.fire, n, 0.06) }) },
    burst(p, wide, color = INK.fire) { if (wide >= 16) far.push([p[0] + wide * 0.4, p[1], p[2]]); shine.push((n) => light.glow(world(p), wide * by(), color, n)) },
    line(from, to, w, color = INK.fire, thin = 0.1) { shine.push((n) => light.streak(world(from), world(to), w * by(), color, n, thin)) },
  }
  return Object.assign(a, { put, gone, far, shines: (k = 1) => { if (k > 0.02) for (const f of shine) f(k) } })
}
