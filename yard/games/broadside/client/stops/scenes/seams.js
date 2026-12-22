// The pictures between the roads: after the bus, after the house. Each stands in a panel taller than it is wide.
import * as T from 'three'
import { Geo, many, rng } from '../../board/look/kit.js'
import * as S from '../../board/look/ships.js'
import { film, cliff, guardRail, offset } from '../../board/look/road.js'
import { ball, person, someone } from '../cast.js'
import { coast, freeway, pad, streets } from '../ground.js'
import { END, map, sheet } from '../paper.js'

const CARS = ['#ff8fb4', '#ffffff', '#ffc31f', '#8fd8c8', '#e2304a', '#9b7fe0', '#5fc6e8', '#ffd9a0', '#2fae7c'], KIND = ['van', 'saloon', 'barge', 'tug', 'saloon', 'van']
/** Somebody standing on the ship, in the ship's own measure. */
export const aboard = (ship, who, x, y, z, o) => { const m = someone(who, x, y, z, o); ship.sway.add(m); return m }
export const mouthOf = (ship, m) => { const p = new T.Vector3(...m.mouth); ship.updateWorldMatrix(true, true); return ship.sway.localToWorld(p).toArray() }

export const SEAM = {
  busOnGrass: { act: 'dawn', tall: 9.6, wide: 9.6, aim: [1.0, 2.9, -4.2], pitch: 0.33, yaw: 0.1, bubble: 'up', build(k) {
    streets(k, { deep: 16, yard: '#8fd47c', lamps: false })
    const bus = S.schoolBus(); k.add(bus); bus.place(-1.2, -6.4, 0.62); bus.lean(0.07, 0); bus.stop(1); bus.lamps({ red: 1, left: 1, right: 1, head: 0.6 }); const arm = bus.parts.stopSign; arm.position.set(4.6, 2.35, 1.95); arm.rotation.set(0, 0, -1.25)
    // forty children, and the paper things they had ready
    const g = new Geo(), r = rng(4), up = ['up', 'wave', 'up', 'point']
    for (const s of [1, -1]) for (let i = 0; i < 11; i++) g.at(-6.05 + i * 0.93, 2.0, s * 2.08, s > 0 ? 0.35 : Math.PI - 0.35, () => g.scale(0.82, 0.82, 0.82, () => person(g, { coat: CARS[(i * 5 + (s > 0 ? 0 : 3)) % CARS.length], tall: 0.72 }, { sit: true, pose: up[(i + (s > 0 ? 0 : 1)) % 4], seed: i * 3 + s + 2 })))
    for (let i = 0; i < 9; i++) g.at(-5.6 + (i % 5) * 1.9 + r() * 0.5, 3.3, i < 5 ? 1.2 : -1.0, r() * 1.4 - 0.4, () => g.scale(0.95, 0.95, 0.95, () => person(g, { coat: CARS[(i * 2 + 1) % CARS.length], tall: 0.74 }, { pose: up[i % 4], seed: i + 40 })))
    bus.sway.add(many(g.bake({ ao: false }), 1))
    const p = new Geo(); p.with('#5a8f4c', { r: 1, d: 0 }, () => { for (const z of [-1.1, 1.1]) for (let i = 0; i < 9; i++) p.at(-8 - i * 1.1, 0.31, -10.6 - i * 0.62 + z, -0.55, () => p.box(0, 0, 0, 1.2, 0.03, 0.5, { bev: 0 })) })
    for (let i = 0; i < 16; i++) p.at(-6 + r() * 13, 4.6 + r() * 3.6, -5 + r() * 5, [r() * 0.8, r() * 6, r() * 0.8], () => p.with('#ffffff', { r: 0.9, d: 0 }, () => { p.face([[0.42, 0, 0], [-0.3, 0.05, 0.26], [-0.3, 0, 0]], [0, 1, 0]); p.face([[0.42, 0, 0], [-0.3, 0.05, -0.26], [-0.3, 0, 0]], [0, 1, 0]); p.face([[0.42, 0, 0], [-0.3, -0.16, 0], [-0.3, 0, 0]], [0, 0, 1]) }))
    for (let i = 0; i < 26; i++) p.at(-5 + r() * 14, 0.31, -4 + r() * 4, r() * 3, () => p.with(CARS[i % CARS.length], { r: 0.9, d: 0 }, () => p.box(0, 0, 0, 0.3, 0.05, 0.22, { bev: 0 })))
    k.add(many(p.bake({ maxEdge: 0 }), 1))
    const boy = k.add(someone({ coat: '#e2304a', hair: '#c9803c', tall: 0.8, skin: '#ffc7a2' }, 3.9, 0.3, -0.9, { a: -0.2, s: 2.3, pose: 'up', seed: 5 })); k.add(someone({ coat: '#39a7b8', tall: 0.74 }, 6.1, 0.3, -1.6, { a: -0.5, s: 2.2, pose: 'up', seed: 21 }))
    return { says: boy.mouth, tick(t) { boy.nod(t, 2) } }
  } },

  ramp: { act: 'noon', tall: 12, wide: 10, aim: [-2.2, 2.6, -5], pitch: 0.4, yaw: -0.16, bubble: 'up', build(k) {
    const LANE = 5, x0 = -2, n = 8, r = rng(12)
    k.add(film(k.act, [[[x0, 14], [x0 + n * LANE, 14], [x0 + n * LANE, -230], [x0, -230]], [[-14.5, 30], [-7.5, 30], [x0, -10], [x0, -34]]]))
    for (const x of [x0 + 0.35, x0 + n * LANE - 0.35]) k.road.stroke([[x, 14], [x, -200]], { w: 0.14, k: 0.9 })
    for (let i = 1; i < n; i++) k.road.stroke([[x0 + i * LANE, 14], [x0 + i * LANE, -200]], { w: 0.13, style: 'dash', period: 4.2, k: 0.85 })
    k.road.stroke([[-7.7, 30], [x0 - 0.2, -11]], { w: 0.1, k: 0.9 }); k.road.stroke([[-14.2, 30], [x0 - 0.1, -33]], { w: 0.1, k: 0.9 })
    k.add(guardRail([[-14.9, 30], [x0 - 0.5, -35], [x0 - 0.5, -190]], { every: 2.6 }))
    const list = []; for (let i = 0; i < n; i++) for (let z = 12 - r() * 6; z > -190; z -= 7.4 + r() * 3.6) if (!(i === 0 && z > -16)) list.push({ kind: KIND[Math.floor(r() * 6)], x: x0 + (i + 0.5) * LANE + (r() - 0.5) * 0.7, z, a: -Math.PI / 2 + (r() - 0.5) * 0.05, c: CARS[Math.floor(r() * 9)], brake: r() < 0.5 ? 1 : 0, left: r() < 0.12 ? 1 : 0 })
    k.add(S.fleet(list))
    const you = k.you(-5.6, -3.4, -Math.PI / 2 + 0.24); const pell = aboard(you, 'pell', -3.4, 1.95, 0, { a: -Math.PI / 2 - 0.25, s: 2.6, pose: 'hips' })
    aboard(you, 'jo', -2.0, 1.95, 1.25, { a: -2.3, s: 2.2, pose: 'point' })
    return { says: mouthOf(you, pell), tick: (t) => you.lamps({ right: Math.sin(t * 7) > -0.2 ? 1 : 0.05 }) }
  } },

  map: { act: 'studio', tall: 6.8, wide: 6.6, aim: [0.35, 3.0, 0.6], pitch: 0.5, yaw: 0, bubble: 'up', reach: 9, build(k) {
    const g = new Geo(); g.with('#d0244c', { r: 0.6, d: 0 }, () => { g.box(0, -0.3, -1.6, 11, 1.2, 3.4, { bev: 0.4 }); g.at(0, 0.8, -3, [-0.16, 0, 0], () => g.box(0, 0, 0, 11, 5.4, 1.2, { bev: 0.5 })) }); g.with('#ffd0da', { d: 0 }, () => { for (let i = -5; i <= 5; i++) g.at(i * 0.95, 0.9, -2.35, [-0.16, 0, 0], () => g.box(0, 0, 0, 0.05, 4.9, 0.04, { bev: 0 })) })
    g.with('#7a5ac8', { r: 0.9, d: 0 }, () => { for (const s of [-1, 1]) g.bar([s * 0.75 - 0.2, 0.75, -1.2], [s * 0.95 - 0.2, 0.6, 1.7], 0.62, 12); g.box(0, -2.2, 3, 0.01, 0.01, 0.01, { bev: 0 }) }); k.add(many(g.bake({ maxEdge: 0.8 }), 1))
    k.add(someone('jo', -0.2, 1.75, -1.45, { s: 4.4, sit: true, pose: [[0.3, -0.24, 0.2], [0.0, -0.1, 0.05]] }))
    const W = 5.6, H = 3.5, m = k.add(sheet(W, H, map, { px: 200 })); m.position.set(0.1, 1.98, 1.35); m.rotation.x = -1.02
    // the finger: it lies at the gold line's end
    m.updateMatrixWorld(); const p = new T.Vector3((END[0] - 0.5) * W, (0.5 - END[1]) * H, 0.05).applyMatrix4(m.matrixWorld), f = new Geo()
    const skin = '#ffd9c4'; f.with('#8d6bd8', { r: 0.8, d: 0 }, () => { f.bar([0.7, 3.0, -1.4], [1.6, 2.75, -0.7], 0.3, 10); f.bar([1.6, 2.75, -0.7], [p.x + 0.3, p.y + 0.55, p.z - 0.4], 0.27, 10) }); f.with(skin, { r: 0.7, d: 0 }, () => { ball(f, p.x + 0.26, p.y + 0.46, p.z - 0.3, 0.27, 12); f.bar([p.x + 0.2, p.y + 0.42, p.z - 0.18], [p.x, p.y + 0.06, p.z], 0.085, 8); for (const d of [0.1, 0.24]) f.bar([p.x + 0.24 + d, p.y + 0.4, p.z - 0.2], [p.x + 0.22 + d, p.y + 0.2, p.z - 0.05], 0.08, 8) })
    k.add(many(f.bake({ ao: false }), 1)); return { says: [-0.2, 6.3, -1.2] }
  } },

  houseParked: { act: 'noon', tall: 9, wide: 9.4, aim: [0.4, 3.6, -4.6], pitch: 0.33, yaw: 0.06, bubble: 'up', build(k) {
    freeway(k, { deep: 16, lanes: 2 })
    const wide = S.wideLoad(); k.add(wide); wide.place(-1.4, -7.6, 2.1); wide.lean(0.03, 0.02); wide.lamps({ left: 1, right: 1, beacon: 0.6 })
    const c = Math.cos(2.1), s = Math.sin(2.1), at = (x, z) => [-1.4 + x * c - z * s, -7.6 + x * s + z * c]
    const [mx, mz] = at(2.6, -2.7), steam = [0, 0, 0]
    const mother = k.add(someone({ coat: '#ff8fb4', hair: '#8a3a2a', skin: '#ffc7a2', long: 1, tall: 1.02, bun: 1, apron: '#ffffff' }, mx, 1.38, mz, { a: 0.1, s: 2.3, pose: 'give', seed: 3, held: (h) => { h.with('#ffffff', { r: 0.3, d: 0 }, () => h.at(0.25, 0.68, 0.56, () => h.lathe([[0.1, 0], [0.3, 0.05], [0.32, 0.07], [0, 0.05]], 16))); h.with('#c9713c', { r: 0.8, d: 0 }, () => h.at(0.25, 0.73, 0.56, () => h.lathe([[0.2, 0], [0.16, 0.12], [0, 0.17]], 12))) } }))
    const family = new Geo(); for (const [x, z, a, q] of [[1.0, -3.3, 0, 7], [4.0, -3.2, 0.4, 8]]) { const [fx, fz] = at(x, z); family.at(fx, 1.38, fz, a, () => family.scale(1.7, 1.7, 1.7, () => person(family, { coat: CARS[q], tall: q > 7 ? 0.7 : 1.1 }, { pose: q > 7 ? 'wave' : 'hold', seed: q }))) } k.add(many(family.bake({ ao: false }), 1))
    steam[0] = mx + 0.6; steam[1] = 1.38 + 0.9 * 2.3; steam[2] = mz + 1.3
    return { says: mother.mouth, tick(t, fx) { mother.nod(t, 0.5); for (let i = 0; i < 4; i++) { const q = (t * 0.5 + i / 4) % 1; fx.puff({ x: steam[0] + Math.sin(q * 5 + i) * 0.1, y: steam[1] + q * 1.3, z: steam[2] }, 0.12 + q * 0.2, '#ffffff', { alpha: 0.7 * (1 - q), age: q, hot: 0, seed: i / 4 }) } } }
  } },

  gate: { act: 'sunset', tall: 8.4, wide: 8, aim: [4.4, 2.3, 2.8], pitch: 0.34, yaw: 0.92, bubble: 'up', build(k) {
    coast(k, { deep: 13, wide: 13 })
    const white = { r: 0.6, d: 0 }, g = new Geo(), picket = (q, i, h = 1.5) => q.prism([[i * 0.42 - 0.13, -0.05], [i * 0.42 + 0.13, -0.05], [i * 0.42 + 0.13, 0.05], [i * 0.42 - 0.13, 0.05]], 0, h, { bev: 0.04 })
    // two posts, a fence that goes nowhere on either side, and one hinge with a bit of gate on it
    g.with('#ffffff', white, () => { for (const z of [-0.6, 9.4]) { g.box(-5.4, 0, z, 0.6, 3.6, 0.6, { bev: 0.05 }); g.at(-5.4, 3.6, z, () => ball(g, 0, 0.22, 0, 0.42, 10)) } for (const [z0, s] of [[-0.6, -1], [9.4, 1]]) g.at(-5.4, 0.1, z0 + s * 0.4, s * -Math.PI / 2, () => { for (let i = 0; i < 9; i++) picket(g, i + 0.6); for (const y of [0.4, 1.05]) g.box(2.1, y, -0.09, 4.2, 0.14, 0.08, { bev: 0 }) }) ; g.at(-5.4, 0.2, 0.0, [0.5, -Math.PI / 2 + 0.7, 0], () => { picket(g, 0.5); picket(g, 1.5, 0.8); g.box(0.5, 0.9, -0.08, 0.9, 0.14, 0.08, { bev: 0 }) }) }); k.add(many(g.bake({ maxEdge: 0.9 }), 1))
    const you = k.you(0.6, 4.4, 0.04), rest = new Geo(); rest.with('#ffffff', white, () => { for (let i = -3; i <= 3; i++) if (i !== 1) picket(rest, i, 1.7 - (i === -2 ? 0.7 : 0)); for (const y of [0.4, 1.2]) rest.box(0, y, -0.09, 2.9, 0.15, 0.08, { bev: 0 }); rest.at(-0.1, 0.8, -0.1, [0, 0, 0.42], () => rest.box(0, -0.07, 0, 3.0, 0.14, 0.07, { bev: 0 })) })
    const gate = many(rest.bake({ maxEdge: 0 }), 1); gate.position.set(5.5, 0.7, 1.15); gate.rotation.set(-0.1, Math.PI / 2 - 0.1, 0.34); gate.scale.setScalar(1.05); you.sway.add(gate)
    const pell = k.add(someone('pell', 7.7, 0, 1.2, { a: 0.5, s: 2.6, pose: 'hold', held: (h) => h.with('#ffb400', { m: 0.8, r: 0.25, d: 0 }, () => h.at(0, 0.66, 0.36, () => h.lathe([[0.09, 0], [0.12, 0.05], [0.09, 0.1], [0, 0.12]], 10))) })); aboard(you, 'jo', 2.6, 1.95, 0.9, { a: 1.2, s: 2.1, pose: 'hips' })
    return { says: pell.mouth, tick(t) { pell.nod(t, 0.4) } }
  } },

  bend: { act: 'sunset', tall: 12, wide: 10, aim: [2.6, 2.6, 6.6], pitch: 0.34, yaw: -1.36, bubble: 'up', reach: 30, build(k) {
    // the road goes out along the shelf and bends away behind the last hill
    const mid = []; for (let x = -40; x < 14; x += 3) mid.push([x, 5]); for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + i / 14 * 1.35; mid.push([14 + Math.cos(a) * 26, 31 + Math.sin(a) * 26]) }
    const L = offset(mid, 5), R = offset(mid, -5), strip = (a, b) => a.slice(1).map((p, i) => [a[i], p, b[i + 1], b[i]])
    k.add(film(k.act, strip(L, R))); for (const l of [offset(mid, 4.6), offset(mid, -4.6)]) k.road.stroke(l, { w: 0.1, k: 0.9 }); k.road.stroke(mid, { w: 0.12, style: 'dash', period: 3.6, k: 0.85 })
    const far = [L, R].sort((a, b) => a[a.length - 1][0] - b[b.length - 1][0])[1], out = offset(far, (far === L ? 1 : -1) * 5).map(([x, z], i) => [x + Math.sin(i * 1.3) * 0.7, z + Math.cos(i * 1.7) * 0.8]), near = far === L ? R : L
    const g = new Geo(), r = rng(9), grass = { top: { c: '#c9c884', r: 0.95, d: 0 }, edge: { c: '#f3e6b0', d: 0 }, bev: 0.1 }; g.ink('#d98aa8', { r: 0.95 }); strip(out, far).forEach((q) => g.prism(q, -0.9, 0.28, { ...grass, bev: 0 })); g.prism([...near, [48, 60], [-40, 60]], -0.9, 0.28, grass)
    g.with('#c9c884', { r: 0.95, d: 0 }, () => { for (const [x, z, R0, h] of [[14, 24, 10, 6.5], [2, 32, 11, 7], [24, 36, 9, 6]]) g.at(x, 0.2, z, () => g.lathe([[R0, 0], [R0 * 0.8, h * 0.45], [R0 * 0.45, h * 0.85], [0, h]], 18)) }); for (let i = 0; i < 60; i++) { const x = -20 + r() * 40, z = 11.5 + r() * 4; S.tree(g, x, 0.28, z, r, 2.6 + r() * 2.4) }
    k.add(many(g.bake({ maxEdge: 1.6, cell: 0.16 }), 1)); k.add(cliff(out, { side: 1 }))
    const glo = S.gloria({ body: '#fffdf2' }); k.add(glo); const at = mid[mid.length - 11], nx = mid[mid.length - 10]; glo.place(at[0], at[1], Math.atan2(nx[1] - at[1], nx[0] - at[0])); glo.lamps({ brake: 0.4, head: 0.3 }); const lady = aboard(glo, 'gloria', -1.6, 1.5, 0, { a: -Math.PI / 2 - 0.4, s: 3.2, pose: 'wave' })
    const you = k.you(-6.2, 6.4, -0.03), jo = aboard(you, 'jo', -0.2, 3.3, 0.5, { a: 1.9, s: 2.9, pose: 'point' })
    return { says: mouthOf(you, jo), tick(t) { glo.wave(t, 1); lady.nod(t, 1); jo.nod(t, 0.5) } }
  } },
}
