// places.js: where she has stopped, as it is there: a wreck with a ship still lit in its hangar, a gap full of mines, three freighters. Made of the things of the cards (things.js) and of the great ships, in the light the cards have, and what is chosen is seen being done.
// (The Mac's list, 2026-12-23, 14: "There the place itself, drawn like the cards: the ship lit in its hangar, gliding out when chosen.") The map draws it on the lower part of the page (../board/chart.js, `holds`), and ../board/road.js says what is chosen.
import * as T from 'three'
import { bake, bell, hue, KIND, mirror, rect } from '../her/build.js'
import { BAYS } from '../her/line.js'
import { FIT } from '../her/fit.js'
import { U } from '../her/look.js'
import { his } from '../her/his.js'
import { slabs } from '../her/slabs.js'
import { lain } from '../her/wreck.js'
import { clamp, lerp, rnd, smooth, SUN } from './hulls.js'
import { Light } from './light.js'
import { INK, vec } from './palette.js'
import { rock } from './rock.js'
import { bays, metal, PICTURES, things } from './things.js'
import { flat, hang, stars, world } from './worlds.js'

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), SHOULDER = [-0.50, 0.72, 0.48]
const TAKES = 0.9 // seconds: what is chosen is done; any press ends it

// ---------------------------------------------------------------- what stands there
/** One of their freighters, bow to +x: a spine with an engine behind, and along it what it carries, which is steel. half: 1 the part before the middle, -1 behind it. */
const freighter = (half) => (g) => {
  const s = half; hue(g, INK.himToo).prism(rect(s > 0 ? -2 : -62, s > 0 ? 58 : 2, -5, 5), -4, 4, { bev: 0.8 }); for (const x of [6, 30, 54]) hue(g, INK.him).box(s * x, -7, 0, 3, 14, 27, { bev: 0.5 })
  for (const x of [18, 42]) for (const z of [-1, 1]) for (const y of [0, 1]) hue(g, (x + z + y * 3) % 4 ? INK.herToo : INK.her).box(s * x, y ? 1 : -11, z * 8, 19, 11, 12.4, { bev: 0.7 })
  if (s > 0) { hue(g, INK.him).prism(mirror([[56, 10], [68, 8], [78, 3]]), -8, 8, { bev: 1.2 }); hue(g, INK.lamp, KIND.lamp).box(71, 4, 0, 1.6, 2, 8, { bev: 0 }) } else { hue(g, INK.him).prism(rect(-72, -58, -13, 13), -9, 9, { bev: 1 }); for (const z of [-7, 7]) bell(g, -78, 0, z, 6, { long: 10, skin: INK.himToo, inner: INK.himDark }) }
}
/** a wall of plates between two rocks. half: which side of the gap */
const gate = (half) => (g) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) hue(g, (i + j) % 2 ? INK.him : INK.himToo).box(half * (15 + i * 29), -34 + j * 35, 0, 28, 34, 7, { bev: 1.2 }); hue(g, INK.himDark).box(half * 45, -4, 5, 88, 5, 5, { bev: 0.4 }) }
/** one frame over her, as a foundry has them side by side: two legs and a beam, open to +z */
const frame = (g) => { for (const z of [-86, 86]) hue(g, INK.herSide).box(0, -40, z, 9, 104, 7, { bev: 0.8 }); hue(g, INK.herToo).box(0, 58, 0, 10, 8, 184, { bev: 0.8 }); hue(g, INK.lamp, KIND.lamp).box(0, 57, 0, 3, 1, 120, { bev: 0 }) }
const wall = (z) => (g) => { hue(g, INK.herSide).box(0, -46, z, 392, 22, 8, { bev: 0.8 }); for (let i = 0; i < 9; i++) hue(g, i % 2 ? INK.her : INK.herToo).box(-168 + i * 42, -24, z, 40, 40, 5, { bev: 1 }) }
const slab = (w, d, c = INK.her) => (g) => { hue(g, c).prism([[-w / 2, -d / 2 + 5], [-w / 2 + 5, -d / 2], [w / 2, -d / 2], [w / 2, d / 2 - 6], [w / 2 - 7, d / 2], [-w / 2, d / 2]], 0, 5, { bev: 1.1 }) }

const stone = flat('stone', 'varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }', `varying vec3 vN; uniform vec3 uSun, uInk; void main(){ float l = dot(normalize(vN), uSun); gl_FragColor = vec4(mix(${vec(INK.space)}, uInk, l > 0.72 ? 0.80 : l > 0.15 ? 0.46 : 0.17), 1.0); }`, { uniforms: { uInk: { value: new T.Color() } } })

/** What a place is built with. Everything put there is a group; its `lit` says how much of what burns on it is seen. */
function kit(root, light) {
  const all = [], stones = [], at = {}, size = V(), there = (at) => root.localToWorld(V(...at)), by = () => root.getWorldScale(size).x, big = (w) => Math.max(16.5, w * by()) /* light.js: a burst, and not a point */, k = {
    /** f(a): with the names of things.js */
    thing(f, { at = [0, 0, 0], turn = 0, size = 1, lit = 1 } = {}) { const g = new T.Group(), a = things(g, light); f(a); g.a = a; g.lit = lit; all.push(g); root.add(g); return k.puts(g, at, turn, size) },
    puts(g, at, turn = 0, size = 1) { g.position.set(...at); g.rotation.set(...(Array.isArray(turn) ? turn : [0, -turn, 0])); g.scale.setScalar(size * (g.unit ?? 1)); return g },
    /** What a card has on it, as long as a Frigate whatever it is. */
    of(pic, o = {}) { const g = k.thing(PICTURES[pic]?.[2] ?? ((a) => a.steel(slab(30, 20))), { ...o, at: [0, 0, 0], turn: 0, size: 1 }), b = new T.Box3().setFromObject(g, true).getSize(V()); g.unit = 27 / Math.max(b.x, b.z, 1); return k.puts(g, o.at ?? [0, 0, 0], o.turn, o.size) }, steel: (shape, o) => k.thing((a) => a.steel(shape), o),
    /** The hull of a great ship, broken where it was struck, and nothing in it lives but the bays that are named. */
    wreck(build, struck, { at = [0, 0, 0], turn = 0, size = 1, lives = [] } = {}) { const hull = lain(build, struck), g = new T.Group(), m = metal(hull, 0, build); m.own.uLives.value.fill(0); for (const i of lives) m.own.uLives.value[i] = 1; g.add(m); g.where = hull.where; g.m = m; g.a = { gone: [hull], shines() {} }; all.push(g); root.add(g); return k.puts(g, at, turn, size) },
    stone(seed, at, size, { ice = false, turn = [seed, seed * 2, seed * 3], turns = 0, cuts = 22 } = {}) { const m = new T.Mesh(rock(seed, { cuts }), stone.clone()); m.material.uniforms.uSun = U.uSun; m.material.uniforms.uInk.value.setStyle(ice ? INK.ice : INK.rock, T.LinearSRGBColorSpace); m.castShadow = !turns; m.turns = turns; m.rotation.set(...turn); m.position.set(...at); m.scale.setScalar(size); stones.push(m); root.add(m); return m },
    /** small ones all about, that turn */
    rubble(n, box, seed = 1, free = () => true) { for (let i = 0, had = 0; had < n && i < n * 9; i++) { const at = [0, 1, 2].map((j) => lerp(box[j][0], box[j][1], rnd(i, seed + j))); if (!free(...at)) continue; had++; k.stone([3, 8, 21][i % 3], at, 2 + 9 * rnd(i, seed + 4) ** 3, { ice: rnd(i, seed + 5) > 0.55, turns: 0.1 + 0.4 * rnd(i, seed + 6), cuts: 15 }) } },
    /** A plate that is cut out of what it lies on: a torch goes round it, white hot, and it comes away with its edge still glowing. q: how far that is. */
    plate(from, turn, to, w = 58, d = 30) {
      const g = k.steel(slab(w, d), { at: from, turn }), P = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2], [-w / 2, -d / 2]].map(([x, z]) => [x, 5.4, z]), L = [w, d, w, d], all = 2 * (w + d)
      return (q) => {
        const cut = clamp(q / 0.5), go = smooth(0.42, 1, q); k.puts(g, from.map((v, i) => lerp(v, to[i], go)), Array.isArray(turn) ? turn.map((a, i) => a + go * [0.5, 0.35, 0.3][i]) : [go * 0.5, -turn + go * 0.35, go * 0.3]); if (q <= 0 || q >= 1) return; g.updateMatrixWorld(true)
        let done = 0; const hot = 1 - smooth(0.6, 0.98, q); for (let i = 0; i < 4; i++) { const n = clamp((cut * all - done) / L[i]); done += L[i]; if (n <= 0) break; const a = g.localToWorld(V(...P[i])), b = g.localToWorld(V(...P[i]).lerp(V(...P[i + 1]), n)); light.streak(a, b, (2.6 * hot + 0.2) * by(), INK.fire, 1, 1); if (n < 1) { light.glow(b, big(17), INK.fire); for (let j = 0; j < 4; j++) { const r = (m) => rnd(Math.floor(q * 40) * 7 + j, m) - 0.5; light.streak(b, b.clone().add(V(r(1) * 34, 12 + r(2) * 26, r(3) * 34).multiplyScalar(by())), 0.5 * by(), INK.told, 1, 1.4) } } }
      }
    },
    /** Something bursts there: hard, and over soon. */
    burst(at, q, wide = 60) { if (q <= 0 || q >= 1) return; const f = q < 0.25 ? q / 0.25 : 1 - (q - 0.25) / 0.75; light.glow(there(at), big(wide * f), INK.fire, 1); if (q > 0.12) light.glow(there([at[0] + 4, at[1] + 3, at[2] + 2]), big(wide * 0.55 * f), INK.foeShot, 1) },
    all, stones, /** Where the thing is that a choice is about, where only the place itself knows it. */ at,
  }; return k
}
/** From one place to another in a curve, over a third one. */
const bow = (a, m, b, q) => a.map((v, i) => (1 - q) ** 2 * v + 2 * q * (1 - q) * m[i] + q * q * b[i])
const slowly = (q) => q * q * (3 - 2 * q)

/** Each: [round, up (degrees), how wide and how high what one sees there is, its middle], f(kit, here): puts it there and returns pose(q, t): q: { choice: how much of it is done, 0 to 1 }; pose returns what one can have there. here: { pic: of the card one can have there, part }. Then where the thing is that each choice is about: from the left to the right as the choices stand (../../run/table.mjs), for a line leads there from each. */
const PLACES = {
  dock: [[24, 33, 370, 164, [4, 2, 26]], (k, { pic }) => {
    const w = k.wreck(slabs, { x: 84, z: -30, way: [0, 0] }, { at: [-20, -10, -30], lives: [1, 2] }), bay = BAYS.findIndex(({ x, s }) => s > 0 && Math.abs(x + 14) < 8), stands = w.where([BAYS[bay]?.x ?? -14, 9, 38]).add(V(-20, -10, -30)).toArray(), ship = k.of(pic, { at: stands, turn: PI / 2, size: 1.7, lit: 0 }), cut = k.plate([106, 8, 6], 0.06, [118, 42, 74]); k.at.boat = stands
    k.rubble(16, [[-230, 230], [-60, 40], [-150, -60]], 3)
    return (q, t) => { const b = slowly(q.boat); k.puts(ship, bow(stands, [stands[0], stands[1] + 4, 130], [96, 22, 112], b).map((v, i) => v + (i === 1 ? Math.sin(t * 1.1) * 0.8 : 0)), PI / 2 - b * PI / 2, 1.7 + 0.3 * b); ship.lit = smooth(0.02, 0.3, q.boat) * (1 - 0.6 * smooth(0.8, 1, q.boat)); cut(q.cut); return ship }
  }, { cut: [106, 14, 8] }],
  mines: [[-16, 40, 390, 146, [10, 0, 0]], (k, { pic }) => {
    k.stone(8, [-196, -30, -70], 78); k.stone(21, [-120, -44, 96], 44, { ice: true }); k.stone(3, [206, -24, -58], 84, { ice: true }); k.stone(14, [150, -50, 104], 46); k.rubble(22, [[-260, 260], [-80, 10], [-160, 120]], 5, (x, y, z) => Math.abs(z) > 60)
    const at = [[-96, -34], [-58, 18], [-40, -58], [-8, -16], [6, 46], [44, -44], [56, 14], [98, -20], [96, 40]], all = at.map(([x, z], i) => k.thing((a) => a.ship('theirMine'), { at: [x, 0, z], size: 2.9, turn: i })), sends = {}
    return (q, t, what) => {
      for (const i in sends) sends[i].visible = false; const run = sends[what.pic ?? 'corvette'] ??= k.of(what.pic ?? 'corvette', { size: 1.6, lit: 0 }) // the card that is sent in is what goes
      const go = q.ahead, x = lerp(-250, 70, slowly(clamp(go / 0.8))); k.puts(run, [x, 2, -14], 0); run.visible = go > 0.01 && go < 0.8; run.lit = run.visible ? 1 : 0; k.burst([70, 4, -14], (go - 0.72) / 0.28, 74)
      all.forEach((m, i) => { const [a, z] = at[i], blown = go > 0 && Math.abs(z + 8) < 40 ? clamp((x - a + 20) / 40) : 0, th = q.through, take = slowly(clamp((th - i * 0.06) / 0.5)), to = [-20 + (i % 5) * 15, 26, 86 + Math.floor(i / 5) * 15]; if (blown > 0 && go < 0.8) k.burst([a, 4, z], clamp((x - a + 20) / 120), 44); m.visible = blown < 0.3 && !(go >= 0.8 && Math.abs(z + 8) < 40); k.puts(m, [a, Math.sin(t * 0.8 + i * 2) * 2, z].map((v, j) => lerp(v, to[j], take)), i + t * 0.25, 2.9) }); return all[2]
    }
  }, { ahead: [-96, 6, -34], through: [6, 8, 46] }],
  convoy: [[24, 32, 380, 136, [0, 0, 0]], (k) => {
    const at = [[-104, -52], [4, -6], [104, 42]], all = at.map(([x, z]) => ({ x, z, halves: [1, -1].map((s) => k.thing((a) => { a.put(metal(own(a, freighter(s)), 0, his)); if (s < 0) for (const j of [-7, 7]) a.flame([-79, 0, j], [-116, 0, j], 6) })) })), box = [...Array(12)].map((_, i) => k.steel((g) => hue(g, i % 3 ? INK.herToo : INK.her).box(0, -5, 0, 17, 10, 11, { bev: 0.7 })))
    k.rubble(18, [[-250, 250], [-90, -20], [-150, 100]], 7)
    return (q, t) => all.forEach(({ x, z, halves }, i) => {
      const go = Math.max(q.all && clamp((q.all - i * 0.14) / 0.72), i === 2 ? q.one : 0), far = 1 - (1 - go) ** 3, y = Math.sin(t * 0.6 + i * 2) * 1.2; k.burst([x, 4, z], go / 0.7, 92)
      halves.forEach((h, j) => { const s = j ? -1 : 1; k.puts(h, [x - s * 25 * far, y - far * 6 * s, z - s * 10 * far], [s * 0.14 * far, PI + 0.10 - s * 0.30 * far, -s * 0.08 * far], 0.86); h.lit = 1 - smooth(0, 0.1, go) })
      for (let n = 0; n < 4; n++) { const b = box[i * 4 + n], r = (m) => rnd(i * 4 + n, m) - 0.5; b.visible = go > 0.08; k.puts(b, [x + r(1) * 74 * far, y + 12 + 26 * far * rnd(n, 9), z + 18 + 44 * far * rnd(i + n, 3)], [r(4) * 3 * far, r(5) * 4 * far + t * 0.05, r(6) * 3 * far], 0.86) }
    })
  }, { all: [-104, 12, -52], one: [104, 12, 42] }],
  workshop: [[-26, 26, 330, 122, [0, 14, 0]], (k) => {
    k.stone(8, [150, -20, -60], 74); k.stone(3, [-150, -26, -74], 82, { ice: true }); k.stone(21, [-6, -74, -60], 80); k.stone(14, [86, -40, 60], 26, { ice: true }); k.rubble(20, [[-230, 230], [-70, 30], [-130, 90]], 9, (x, y, z) => Math.abs(x) > 90)
    k.steel(bays(2), { at: [22, -12, -4], size: 1.35 }); k.steel(bays(1), { at: [-46, -12, 2], size: 1.35 }); const arm = k.steel((g) => { hue(g, INK.herSide).box(0, 0, 0, 7, 44, 7, { bev: 0.6 }); hue(g, INK.herToo).box(26, 42, 0, 66, 6, 6, { bev: 0.6 }); hue(g, INK.herSide).box(54, 26, 0, 1.6, 16, 1.6, { bev: 0 }) }, { at: [-86, -10, 2] }), tugs = [0, 1].map((i) => k.thing((a) => a.ship('tug', { run: 0.6 }), { size: 1.1 }))
    for (const [x, y, z, ship, turn] of [[22, -7, 6, 'corvette', 2.8], [22, 16, 4, 'fighters', 3.5], [-46, -7, 12, 'boardingBoat', 0.3]]) k.thing((a) => a.ship(ship), { at: [x, y, z], turn, size: 1.35 }); for (const [x, y] of [[22, 6], [22, 29], [-46, 6]]) k.thing((a) => { for (const e of [-1, 1]) a.burst([e * 17, 0, 0], 9, INK.lamp) }, { at: [x, y, -10] }); const weld = k.thing((a) => a.burst([0, 0, 0], 15), { at: [8, 0, 16] }), pays = [...Array(3)].map((_, i) => k.steel(slab(30, 20, i % 2 ? INK.herToo : INK.her), {})), big = [0, 1, 2].map((i) => k.stone([8, 3, 21][i], [0, 0, 0], 17 - i * 2, { ice: true }))
    return (q, t) => {
      weld.lit = Math.sin(t * 2.1) > 0.2 && Math.sin(t * 47) > -0.5 ? 1 : 0; k.puts(arm, [-86, -10, 2], PI + Math.sin(t * 0.35) * 0.4); tugs.forEach((m, i) => { const a = t * 0.3 + i * PI; k.puts(m, [-10 + Math.cos(a) * 92, 34 + 6 * Math.sin(a * 2), 34 + Math.sin(a) * 26], a + PI / 2, 1.1) })
      pays.forEach((m, i) => { const go = slowly(clamp((q.pay - i * 0.12) / 0.7)); m.visible = q.pay > 0.01; k.puts(m, bow([-190 - i * 30, 30, 96], [-100, 40, 70], [-46, -9 + i * 6.4, 8], go), [0, 0.2 * i + (1 - go) * 1.2, (1 - go) * 0.5], 1) })
      const w = q.wait; big.forEach((m, i) => { const far = 1 - (1 - clamp((w - 0.3) / 0.7)) ** 3, a = i * 2.1 + 0.4; m.position.set(96 + Math.cos(a) * (6 + 30 * far), 6 + 8 * Math.sin(a) * far, 78 + Math.sin(a) * (5 + 22 * far)); m.rotation.y = i + far * 1.4 }); k.burst([96, 10, 80], (w - 0.22) / 0.4, 60)
    }
  }, { pay: [-46, 6, 8], wait: [96, 12, 80] }],
  frozen: [[-22, 36, 400, 168, [0, 6, 10]], (k, { part }) => {
    const w = k.wreck(slabs, { x: -112, z: 30, way: [0, 0] }, { at: [-10, -14, -20], turn: PI }), bays = w.where([84, 0, 0]), seat = [-10 - bays.x, bays.y - 14, -20 - bays.z], held = k.thing((a) => FIT[part] ? a.fit(part) : a.steel(slab(50, 30)), { at: seat, turn: PI, lit: 0 }), cut = k.plate([20, 12, 6], 0.1, [10, 46, 84]), ice = [[130, -10, -10, 50], [60, 8, 44, 34], [-6, -6, 62, 30], [-60, 20, -56, 44], [-140, 2, 34, 46], [-96, 6, 66, 28], [10, 26, -60, 40]].map(([x, y, z, r], i) => ({ x, y, z, m: k.stone([8, 3, 21, 14, 5, 11, 2][i], [x, y, z], r, { ice: i % 3 !== 1 }) }))
    k.rubble(18, [[-240, 240], [-70, 40], [-140, 110]], 4); k.at.ram = new T.Box3().setFromObject(held, true).getCenter(V()).toArray()
    return (q, t) => { const go = q.ram, far = 1 - (1 - clamp((go - 0.12) / 0.6)) ** 3; for (const { x, y, z, m } of ice) { const l = Math.hypot(x, z) || 1; m.position.set(x + x / l * 34 * far, y + 6 * far, z + z / l * 42 * far) } k.burst([-70, 14, 60], (go - 0.06) / 0.4, 96); const up = slowly(clamp((go - 0.35) / 0.65)); k.puts(held, [lerp(seat[0], -96, up), seat[1] + 34 * up, lerp(seat[2], 40, up)], PI - 0.25 * up, 1 + 0.1 * up); cut(q.cut); return held }
  }, { cut: [20, 18, 6] }],
  shut: [[10, 26, 340, 128, [0, 0, 0]], (k, { pic }) => {
    k.stone(8, [-176, 0, 0], 84); k.stone(3, [178, -4, 0], 86, { ice: true }); k.rubble(18, [[-250, 250], [-90, 40], [-160, 90]], 6, (x) => Math.abs(x) > 80)
    const doors = [-1, 1].map((s) => k.thing((a) => a.put(metal(own(a, gate(s)), 0, his)))), ship = k.of(pic, { lit: 0 }), more = [-52, 48].map((x) => k.thing((a) => a.ship('corvette', { his: true, run: 0.4 }), { at: [x, 26, -60], turn: PI / 2, size: 1.8 }))
    return (q, t) => { const go = slowly(clamp(q.open / 0.6)), out = slowly(clamp((q.open - 0.3) / 0.7)); doors.forEach((g, i) => k.puts(g, [(i ? 1 : -1) * 74 * go, 0, 0], (i ? 1 : -1) * 0.25 * go)); k.burst([0, 0, 8], q.open / 0.3, 60); more.forEach((g, i) => { g.position.y = 26 + Math.sin(t + i * 2) }); k.puts(ship, [0, 2, lerp(-70, 76, out)], PI / 2 - 0.7 * out, 1.9); ship.lit = q.open; return ship }
  }, { open: [0, 8, 8] }],
  hangar: [[-24, 36, 370, 158, [0, 8, 30]], (k, { pic }) => {
    const w = k.wreck(slabs, { x: -14, z: -30, way: [0, 0] }, { at: [0, -10, -30], lives: [3, 4] }), stands = w.where([-112, 9, 40]).add(V(0, -10, -30)).toArray(), ship = k.of(pic, { at: stands, lit: 0 }), other = k.of(pic, { at: w.where([84, 9, 40]).add(V(0, -10, -30)).toArray(), turn: PI / 2, size: 1.3, lit: 0 }), cut = k.plate([128, 14, 8], 0.05, [104, 46, 84]); k.at.load = stands
    k.rubble(16, [[-240, 240], [-60, 40], [-150, -60]], 8)
    return (q, t) => { const b = slowly(q.load); k.puts(ship, bow(stands, [stands[0], 8, 120], [-30, 24, 110], b).map((v, i) => v + (i === 1 ? Math.sin(t * 1.1) * 0.8 : 0)), PI / 2 - b * PI / 2, 1.4 + 0.5 * b); ship.lit = smooth(0.02, 0.3, q.load); cut(q.cut); return ship }
  }, { cut: [128, 20, 8] }],
  depot: [[22, 34, 340, 128, [0, 0, 6]], (k, { pic }) => {
    k.stone(21, [-10, -96, -20], 96); k.stone(8, [-178, -30, -50], 70, { ice: true }); k.stone(3, [184, -34, -50], 74); k.rubble(18, [[-250, 250], [-80, 40], [-150, 100]], 2, (x) => Math.abs(x) > 110)
    const deck = k.thing((a) => a.put(metal(own(a, (g) => { hue(g, INK.himToo).prism(rect(-108, 108, -44, 44), -24, -17, { bev: 1 }); hue(g, INK.himDark).prism(rect(-100, 100, -38, 38), -17, -16, { bev: 0 }); for (const x of [-104, 104]) hue(g, INK.him).box(x, -24, 0, 7, 34, 90, { bev: 0.8 }); for (const x of [-62, 0, 62]) hue(g, INK.lamp, KIND.lamp).box(x, -15.8, 40, 34, 0.8, 1.8, { bev: 0 }) }), 0, his))), load = [...Array(8)].map((_, i) => k.steel((g) => hue(g, i % 3 ? INK.herToo : INK.her).box(0, 0, 0, 21, 14, 15, { bev: 0.8 }))), ship = k.of(pic, { lit: 0 })
    return (q, t) => { const b = slowly(q.load), far = 1 - (1 - clamp((q.burst - 0.2) / 0.8)) ** 3; k.puts(ship, bow([-44, -6, 0], [-40, 30, 50], [-70, 34, 84], b), 0.2 - 0.3 * b, 1.7 + 0.2 * b); ship.visible = q.burst < 0.3; load.forEach((m, i) => { const x = 88 - (i % 4) * 25, z = i > 3 ? 14 : -14, r = (n) => rnd(i, n) - 0.5; k.puts(m, [x + r(1) * 90 * far, -16 + 46 * far * rnd(i, 2), z + 30 * far + r(3) * 50 * far], [r(4) * 2 * far, r(5) * 3 * far, r(6) * 2 * far], 1) }); for (const [i, x] of [-60, 50, -10].entries()) k.burst([x, -4, 6], (q.burst - i * 0.13) / 0.6, 90); k.puts(deck, [0, -10 * far, 0], [0.12 * far, 0, 0.05 * far]); return ship }
  }, { load: [-44, 6, 4], burst: [50, 0, 14] }],
  /** as long as she is at 0.84 of her size: it comes over herself (../board/there.js) */
  berth: [[22, 34, 470, 208, [0, 14, 0]], (k) => {
    for (const z of [-98, 98]) k.steel(wall(z), {}); for (const x of [-168, -56, 56, 168]) k.steel(frame, { at: [x, 0, 0] }); k.rubble(16, [[-300, 300], [-110, -60], [-200, 160]], 5)
    const offs = [-126, 0, 84].map((x, i) => k.plate([x, -4, 101], [-PI / 2, 0, 0], [x + 14, 8 + i * 5, 152], 40, 36))
    return (q) => { offs.forEach((f, i) => f(clamp(q.strip * 1.3 - i * 0.15))) }
  }, { lie: [-56, 34, 0], strip: [84, -4, 101] }],
  /** Cover: she lies in the hard shadow of a rock, and nobody sees her there. */
  cover: [[24, 36, 460, 170, [30, 0, 0]], (k) => {
    k.stone(8, [-10, 10, -170], 176, { turn: [0.3, 1.1, 0.2] }); k.stone(3, [250, -40, -40], 60, { ice: true }); k.stone(21, [-250, -50, 40], 54); k.rubble(20, [[-330, 330], [-90, 20], [-120, 140]], 6, (x, y, z) => Math.abs(z) > 90 || y < -50)
    const she = k.thing((a) => a.her({ run: 0 }), { at: [20, -20, 20], turn: -0.06, size: 0.86, lit: 0 }); return () => she
  }],
}
/** a shape that is gone with its place */
const own = (a, shape) => { const geo = bake(shape, 6, 1.2); a.gone.push(geo); return geo }

/** One of them for whoever has a stage: { root, k: its kit, pose, round, up, wide, high, mid, at: where the thing is that each choice is about }. light: what shines there, which stands in the world and not in the root. */
export function built(kind, here, light) { const [[round, up, wide, high, mid], make, at = {}] = PLACES[kind], root = new T.Group(), k = kit(root, light); return { root, k, pose: make(k, here), round, up, wide, high, mid, at: { ...at, ...k.at } } }

let shared = null
/** kind: of SIGNALS in ../../run/table.mjs, or 'cover'. here: { pic, part }. act: which world lies behind it. Null where nobody has built the place. */
export function place(R, kind, here = {}, { act = 0, calm = false } = {}) {
  if (!PLACES[kind]) return null; const [[round, up, wide, high, mid], make] = PLACES[kind]
  const scene = new T.Scene(), sun = new T.DirectionalLight('#ffffff', 1), light = shared ??= new Light({ glows: 90, streaks: 220, marks: 1, bits: 1 }), cam = new T.PerspectiveCamera(16, 1, 200, 6000), root = new T.Group(), sky = stars(), far = world(act, 1), k = kit(root, light)
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0012; sun.shadow.autoUpdate = false; far.dark = 0.55; far.w.renderOrder = -85; scene.add(sun, sun.target, light, root, sky, far.w)
  const pose = make(k, here), M = V(...mid), [t, e] = [round, up].map((d) => d * PI / 180), way = V(Math.sin(t) * Math.cos(e), Math.sin(e), Math.cos(t) * Math.cos(e)), THERE = V(...SHOULDER).applyAxisAngle(V(0, 1, 0), t).normalize(), FAR = 1500
  sun.position.copy(M).addScaledVector(THERE, 900); sun.target.position.copy(M); const c = sun.shadow.camera; Object.assign(c, { left: -330, right: 330, top: 330, bottom: -330, near: 200, far: 1700 }); c.updateProjectionMatrix(); sun.shadow.normalBias = 0.7
  const q = new Proxy({}, { get: (o, id) => o[id] ?? 0 }), what = {}, size = new T.Vector2(); let chosen = null, box = null, fresh = true, begun = false, gets = null
  const self = {
    held: null, // so much of what is chosen is done, and it stays so: for a picture of it
    /** Where on the page it is seen, and where in that what it is about has room: left, top, right, bottom in pixels. */
    fit(all, room) { box = all && [all, room]; if (!box) return; const [l, a, r, b] = all, W = r - l, H = b - a, one = Math.max(wide / (room[2] - room[0]), high / (room[3] - room[1])); cam.aspect = W / H; cam.fov = 2 * Math.atan(H * one / 2 / FAR) * 180 / PI; cam.position.copy(M).addScaledVector(way, FAR); cam.lookAt(M); cam.setViewOffset(W, H, W / 2 - ((room[0] + room[2]) / 2 - l), H / 2 - ((room[1] + room[3]) / 2 - a), W, H); cam.updateMatrixWorld(true); hang(far, cam, { x: 0.94, y: 0.75, r: 1.1 }); fresh = true },
    /** This is chosen now, or nothing: it is seen being done. What was chosen before the place was there is done already. pic: of the card that is given for it. */
    choose(id, pic) { if (id === chosen && begun && what.pic === pic) return; if (id && what.pic !== pic) { what.pic = pic; q[id] = 0 } chosen = id; fresh = true; if (calm || !begun) self.ends(); begun = true },
    ends() { for (const i in q) q[i] = 0; if (chosen) q[chosen] = 1; fresh = true },
    get moves() { return !!box && (fresh || Object.keys(q).some((i) => q[i] !== (i === chosen ? 1 : 0)) || (!!chosen && q[chosen] < 1)) },
    frame(dt, clock) {
      if (!box) return; const moved = self.moves; if (chosen && !(q[chosen] > 0)) q[chosen] = 1e-4; for (const i in q) q[i] = self.held != null && i === chosen ? self.held : clamp(q[i] + (i === chosen ? dt : -2 * dt) / TAKES); fresh = false
      const suns = [U.uSun.value.clone(), SUN.value.clone()], auto = R.shadowMap.autoUpdate, clear = R.autoClear, [[l, a, r, b]] = box; U.uSun.value.copy(THERE); SUN.value.copy(THERE)
      light.begin(); gets = pose(q, calm ? 0 : clock, what); for (const m of k.stones) if (m.turns && !calm) m.rotation.y = m.turns * clock; root.updateMatrixWorld(true); for (const g of k.all) if (g.visible) g.a.shines(g.lit); light.end(0)
      sun.shadow.needsUpdate = moved || k.shadows !== true; k.shadows = true; R.getSize(size); sky.material.uniforms.uDots.value = R.getPixelRatio(); R.shadowMap.autoUpdate = true; R.autoClear = false; R.setViewport(l, size.y - b, r - l, b - a); R.setScissor(l, size.y - b, r - l, b - a); R.setScissorTest(true); R.clearDepth(); R.render(scene, cam)
      R.setScissorTest(false); R.setViewport(0, 0, size.x, size.y); R.autoClear = clear; R.shadowMap.autoUpdate = auto; U.uSun.value.copy(suns[0]); SUN.value.copy(suns[1])
    },
    /** Where on the page that stands which one can have there: a point of it, for whoever lets a card come out of it. */
    get gets() { if (!gets || !box) return null; const p = gets.getWorldPosition(V()).project(cam), [[l, a, r, b]] = box; return [l + (p.x + 1) / 2 * (r - l), a + (1 - p.y) / 2 * (b - a)] },
    leave() { light.removeFromParent(); for (const g of k.all) { for (const o of g.a.gone) o.dispose(); g.traverse((m) => m.isInstancedMesh && m.dispose()) } for (const m of k.stones) { m.geometry.dispose(); m.material.dispose() } sun.shadow.map?.dispose(); sky.geometry.dispose() },
  }
  return self
}
