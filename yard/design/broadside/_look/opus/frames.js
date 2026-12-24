// frames.js: the pictures of the look. Each frame: { id, name, act, wide, phone (board units across), aim, pitch, yaw, build(stage) -> tick(t, camera) }
import * as T from 'three'
import { U, rng, lerp, clamp, smooth, clearFlashes, flash, many, Geo, col } from '../../../../games/broadside/client/board/look/kit.js'
import * as S from '../../../../games/broadside/client/board/look/ships.js'
import { film, Paint, PAINT, put, curve, along, offset, cones, trafficLight, streetLamps, lot, roundabout, paintRoundabout, gantry, guardRail, cliff, headland } from '../../../../games/broadside/client/board/look/road.js'
import { Fx, honk, struck, smoke, scrape, crash, dying, burning, thrust, heave, honkTime } from '../../../../games/broadside/client/board/look/effects.js'

const V = (x, y, z) => new T.Vector3(x, y, z)
const blink = (t, on = 1) => on * (Math.sin(t * 7.5) > -0.2 ? 1 : 0.05)
/** tiny ferries that thread between the hulls, each a light and a speck */
function gnats(scene, n, path) {
  const g = new Geo().ink('#ffffff', { t: 1, d: 0 }); g.box(0, 0, 0, 0.17, 0.07, 0.08, { bev: 0 }); g.with({ c: '#ffe9b0', g: 6, d: 0, t: -1 }, () => g.box(0.09, 0.01, 0, 0.035, 0.05, 0.06, { bev: 0 })); g.with({ c: '#ff4a68', g: 5, d: 0, t: -1 }, () => g.box(-0.09, 0.01, 0, 0.03, 0.045, 0.06, { bev: 0 }))
  const m = many(g.bake({ ao: false }), n), r = rng(3), q = Array.from({ length: n }, () => [r(), r(), r(), r()]); m.receiveShadow = false; q.forEach((_, i) => m.setColorAt(i, col(['#ffffff', '#ffd6e4', '#c9f2e4', '#ffe9a8'][i % 4]))); scene.add(m)
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = V(1, 1, 1); return (t) => { q.forEach((k, i) => { const p = path(k, t, i); m.setMatrixAt(i, M.compose(V(p[0], p[1], p[2]), Q.setFromEuler(E.set(0, -p[3], 0)), one)) }); m.instanceMatrix.needsUpdate = true }
}
const beams = (P, ship, x = ship.position.x, z = ship.position.z, a = ship.heading, k = 0.42, len = 10) => P.beam(x, z, a, { from: ship.len * 0.5, len, wide: Math.min(3.4, ship.wid * 0.9), k })
const brakes = (P, ship, k = 1) => { const p = put([[-ship.len / 2 - 0.5, 0]], ship.position.x, ship.position.z, ship.heading)[0]; P.glow(p[0], p[1], 2.4, { color: '#ff4a66', k: 0.7 * k }) }

export const FRAMES = [
  // ------------------------------------------------------------ 1
  { id: 'streets', name: 'Side Streets', act: 'dawn', wide: 57, phone: 49, aim: [2.5, -0.8], aimPhone: [0.8, 1.6], pitch: 0.80, yaw: -0.16, build(st) {
    const sc = st.scene, r = rng(4)
    sc.add(film('dawn', [[[-70, -10.6], [6.4, -10.6], [6.4, -70], [21.6, -70], [21.6, -10.6], [80, -10.6], [80, 14.6], [-70, 14.6]]]))
    sc.add(lot([[-46, -33], [5.4, -33], [5.4, -12.6], [4.4, -11.4], [-46, -11.4]], { seed: 4 }), lot([[22.6, -33], [52, -33], [52, -11.4], [23.6, -11.4], [22.6, -12.6]], { seed: 8 }))
    const road = new Paint({ order: -40, y: 0.02 }), W = PAINT.white
    for (const z of [-10.1, 14.1]) for (const [a, b] of z < 0 ? [[-70, 5.8], [22.2, 80]] : [[-70, 80]]) road.stroke([[a, z], [b, z]], { w: 0.09, k: 0.85, color: W })
    for (const x of [6.9, 21.1]) road.stroke([[x, -70], [x, -11.2]], { w: 0.09, k: 0.85 }); for (const z of [-2.2, 6.2]) { road.stroke([[-70, z], [2.2, z]], { w: 0.1, style: 'dash', period: 3.6, k: 0.75 }); road.stroke([[25.5, z], [80, z]], { w: 0.1, style: 'dash', period: 3.6, k: 0.75 }) } road.stroke([[14, -70], [14, -15.5]], { w: 0.1, style: 'dash', period: 3.6, k: 0.75 })
    road.crossing(3.9, 2, 0, { wide: 23, deep: 2.6, k: 0.62 }); road.crossing(23.9, 2, 0, { wide: 23, deep: 2.6, k: 0.62 }); road.crossing(14, -13, Math.PI / 2, { wide: 13, deep: 2.6, k: 0.62 }); road.stroke([[2, -1.7], [2, 13.7]], { w: 0.22, k: 0.8 }).stroke([[7.6, -15.2], [13.6, -15.2]], { w: 0.22, k: 0.8 })
    road.arrow(-21, 2, 0, 'ahead'); road.arrow(-21, 10.2, 0, 'right'); road.arrow(33, -6.2, Math.PI, 'ahead'); road.arrow(17.6, -23, -Math.PI / 2, 'ahead'); road.arrow(10.4, -21, Math.PI / 2, 'left')
    for (let i = 0; i < 5; i++) road.stroke([[-39 + i * 9.4, -10.1], [-39 + i * 9.4, -5.4], [-37.4 + i * 9.4, -5.4]], { w: 0.08, k: 0.6 })
    road.glow(8.5, -8, 6, { color: '#ff5a78', k: 0.55 })
    sc.add(streetLamps([[-31, -10.9, Math.PI / 2], [-13, -10.9, Math.PI / 2], [35, -10.9, Math.PI / 2], [6.1, -25, 0], [21.9, -20, Math.PI]].map(([x, z, a]) => ({ x, z, a })), road)); sc.add(road.done())
    sc.add(S.fleet([{ kind: 'barge', x: -33.4, z: -7.8, a: 0, c: '#a99bd0', wreck: 1 }, { kind: 'van', x: -24.8, z: -7.9, a: 0.03, c: '#d490ae', wreck: 1 }, { kind: 'saloon', x: -15.6, z: -7.9, a: 0, c: '#7fb3d8' }, { kind: 'tug', x: -6.4, z: -8, a: -0.05, c: '#d9c27a', wreck: 1 }, { kind: 'van', x: 28.6, z: -8, a: Math.PI, c: '#92b5a4', wreck: 1 }, { kind: 'saloon', x: 37, z: -8, a: Math.PI, c: '#c08ac8', wreck: 1 }]))
    const cn = cones([{ x: 25.2, z: -1.6 }, { x: 27.6, z: 0.4 }, { x: 27.7, z: 3.0 }, { x: 25.4, z: 4.8, tip: 1.5 }, { x: -24, z: 6.2, lit: 0.4 }]), tl = trafficLight(4.6, -10.2, { show: 'red', face: Math.PI / 2 + 0.2 }); sc.add(cn, tl)
    const you = S.student(), sun = S.sundayDriver(), tail = S.tailgater(), cour = S.courier(), camp = S.camper(); sc.add(you, sun, tail, cour, camp)
    you.place(-11.5, 1.6, -0.06); sun.place(3.4, 7.8, 0.0); tail.place(-12.6, 11.0, -0.08); cour.place(16.6, -17.6, 1.66); camp.place(33, 9.6, 2.9); camp.unfold(1); you.damage({ right: 0.15 }); tail.damage({ left: 0.35 })
    const plan = new Paint({ order: -30, y: 0.05 }), top = new Paint({ over: true, y: 1.4 }); sc.add(plan, top); top.hit(6, -8.6, 8.4, 'you', { s: 0.82, turn: 0.16 }).done(); const fx = new Fx(); sc.add(fx); const c = curve(-6.6, 1.3, -0.06, 11.4, -8.8, -1.22, { pull: 0.5 }), ct = curve(-9.8, 10.8, -0.08, -1.4, 9.9, -0.1), cs = curve(6.2, 7.8, 0, 10.8, 7.8, 0), cc = curve(16.2, -13.6, 1.66, 15.4, 4.2, 1.6)
    const fly = gnats(sc, 70, (k, t, i) => { const s = (k[0] + t * (0.012 + k[1] * 0.01)) % 1; return i % 3 ? [lerp(-45, 50, i % 2 ? s : 1 - s), 1.2 + k[2] * 3.5, lerp(-13, 17, k[3]) + Math.sin(s * 20 + i) * 1.2, i % 2 ? 0 : Math.PI] : [14 + (k[3] - 0.5) * 12, 1.4 + k[2] * 3, lerp(-45, 12, s), Math.PI / 2] })
    return (t, cam) => {
      fx.begin(cam); fly(t); const heat = 0.85 + 0.15 * Math.sin(t * 9), p = plan.clear(); you.lamps({ head: 1, left: blink(t), right: 0, brake: 0 }); sun.lamps({ head: 0.8, brake: 0.0 }); tail.lamps({ head: 1, left: blink(t + 0.2), brake: 0 }); cour.lamps({ head: 1, right: blink(t + 0.1) }); camp.lamps({ head: 0.3, left: blink(t), right: blink(t) })
      beams(p, you); beams(p, sun, undefined, undefined, undefined, 0.3, 7); beams(p, tail, undefined, undefined, undefined, 0.35, 7); beams(p, cour, undefined, undefined, undefined, 0.35, 8)
      p.course(ct, 'them', { body: 1.35 }); p.ghost(tail.outline, -0.6, 9.8, -0.1, 'them', { k: 0.85 }); p.course(cs, 'them', { body: 2.2 }); p.ghost(sun.outline, 10.8, 7.8, 0, 'them', { k: 0.75 }); p.course(cc, 'them', { body: 1.0 })
      p.sweep(you, you.position.x, you.position.z, you.heading, 'right', 'you', { reach: 10.4, heat, stops: [, 7.4, 7.4, 7.4, 7.3] });
      p.sweep(camp, 33, 9.6, 2.9, 'right', 'them', { reach: 8, heat: 0.5 }); p.course(c, 'you', { body: 1.75 }); p.ghost(you.outline, 11.5, -9.3, -1.24, 'you'); p.done()
      honk(fx, you, 'right', -0.12 + 0.05 * Math.sin(t * 3), { lean: false }); for (const s of [you, sun, camp]) smoke(fx, s, t + 3, { vel: s === you ? 0.8 : 0 }); thrust(fx, you, t, 0.5); thrust(fx, tail, t, 0.6); thrust(fx, cour, t, 0.8); fx.end()
    }
  } },
  // ------------------------------------------------------------ 2
  { id: 'freeway', name: 'The Freeway', act: 'noon', wide: 62, phone: 48, aim: [1, 1], aimPhone: [0, 2], pitch: 0.82, yaw: 0.30, build(st) {
    const sc = st.scene, L = 6.2, z0 = -15.5
    const lower = curve(-13, 16.6, 0, 22, 44, 1.02, { n: 40, pull: 0.5 }), upper = curve(12, 16.6, 0.45, 34, 44, 1.02, { n: 24, pull: 0.4 })
    sc.add(film('noon', [[[-90, -16.6], [90, -16.6], [90, 16.6], ...upper, ...lower.slice().reverse(), [-90, 16.6]]], { thick: 0.9 }))
    const road = new Paint({ order: -40, y: 0.02 }); for (const z of [-15.9, 15.9]) road.stroke([[-90, z], [z > 0 ? -13 : 90, z]], { w: 0.12, k: 1 }); road.stroke([[11, 15.9], [90, 15.9]], { w: 0.12, k: 1 }); road.stroke([[-11, 15.0], [10, 15.0]], { w: 0.16, style: 'dash', period: 2.2, k: 0.9 }); for (let i = 1; i < 5; i++) road.stroke([[-90, z0 + i * L], [90, z0 + i * L]], { w: 0.12, style: 'dash', period: 4.4, k: 0.95 })
    road.stroke(offset(lower, -0.7), { w: 0.12, k: 1 }); road.stroke(offset(upper, 0.7), { w: 0.12, k: 1 }); road.arrow(6.6, 20.6, 0.62, 'ahead', { s: 1.1 }); for (const [x, i, k] of [[-20, 0, 'ahead'], [16, 1, 'ahead'], [-27, 3, 'ahead'], [-13.5, 4, 'right'], [22, 4, 'right']]) road.arrow(x, z0 + (i + 0.5) * L, 0, k, { s: 1.15 }); sc.add(road.done())
    sc.add(gantry(33, -17.6, 17.6, { boards: [['ahead', 0.26], ['right', 0.78]] })); const cols = ['#ff8fb4', '#ffffff', '#ffc31f', '#8fd8c8', '#e2304a', '#9b7fe0', '#5fc6e8', '#ffd9a0', '#2fae7c']
    const r = rng(12), list = []; const lane = (i) => z0 + (i + 0.5) * L; const add = (kind, x, i, o = {}) => list.push({ kind, x, z: lane(i) + (r() - 0.5) * 0.7, a: (r() - 0.5) * 0.05, c: cols[list.length % cols.length], brake: r() < 0.55 ? 1 : 0, ...o })
    add('van', -38, 0); add('saloon', -29.5, 0); add('barge', -19, 0); add('tug', -10.6, 0); add('van', -3.4, 0, { brake: 1 }); add('saloon', 4.4, 0, { brake: 1 }); add('barge', 14.4, 0); add('van', 23.8, 0); add('tug', 31, 0); add('van', 39, 0)
    add('tug', -33, 1); add('van', -25.8, 1); add('van', 18, 1, { brake: 1 }); add('barge', 28, 1); add('saloon', 41, 1); add('saloon', -36, 2); add('saloon', 34, 2); add('van', -36, 3); add('barge', 33, 3); add('saloon', -38, 4); add('tug', 16.5, 4, { right: 1 }); add('saloon', 26, 4, { right: 1 }); add('van', 37, 4); list.push({ kind: 'van', x: 11.4, z: 26.6, a: 0.86, c: '#ff8fb4', brake: 0 }, { kind: 'saloon', x: 18.6, z: 34.6, a: 0.98, c: '#ffc31f', brake: 0 })
    const fl = S.fleet(list); sc.add(fl)
    const you = S.student(), rig = S.bigRig(), bus = S.schoolBus(), tail = S.tailgater(), cour = S.courier(), wide = S.wideLoad(); sc.add(you, rig, bus, tail, cour, wide); you.place(-8.4, lane(2) + 0.5, 0.05); rig.place(3.2, lane(1) - 0.1, 0.06); rig.bend(0.08, 0.05); bus.place(17.5, lane(3) + 0.1, 0); bus.stop(1); tail.place(-17.4, lane(2) + 0.3, 0.02); cour.place(17.6, lane(2) - 0.6, 0.02); wide.place(-21.5, lane(3) + 3.2, 0); you.damage({ left: 0.45 }); rig.damage({ right: 0.2 })
    const plan = new Paint({ order: -30, y: 0.05 }), fx = new Fx(), top = new Paint({ over: true, y: 1.6 }); sc.add(plan, fx, top); top.hit(9, -3.6, lane(1) - 0.4, 'you', { s: 0.72, turn: 0.30 * -1 }).hit(4, -9.6, 1.6, 'them', { s: 0.62, turn: -0.30 }).done(); const c = curve(-3.4, lane(2) + 0.7, 0.05, 5.0, lane(3) + 0.3, 0.12, { pull: 0.5 })
    const fly = gnats(sc, 90, (k, t, i) => { const s = (k[0] + t * (0.014 + k[1] * 0.012)) % 1; return [lerp(-50, 50, s), 1.6 + k[2] * 3.4, lerp(-19, 20, k[3]) + Math.sin(s * 25 + i), 0] })
    return (t, cam) => {
      fx.begin(cam); fly(t); you.lamps({ head: 0.25, right: blink(t), left: 0, brake: 0 }); rig.lamps({ head: 0.25, right: blink(t + 0.15), left: 0, beacon: 1, brake: 0 }); bus.lamps({ head: 0.2, brake: 1, red: blink(t * 0.8) }); tail.lamps({ head: 0.6, brake: 0 }); cour.lamps({ head: 0.4, right: blink(t) }); wide.lamps({ head: 0.3, beacon: blink(t), brake: 1 })
      const p = plan.clear(); brakes(p, bus); brakes(p, wide); p.danger([[9.8, -2.9], [25.2, -2.9], [25.2, 2.7], [9.8, 2.7]]); p.course(curve(21.8, lane(2) - 0.6, 0.02, 30, lane(2) - 0.4, 0), 'them', { body: 1.0 }); p.course(curve(6.2, lane(1) + 0.1, 0.06, 13.6, lane(1) + 0.3, 0), 'them', { body: 1.6 })
      p.sweep(you, you.position.x, you.position.z, you.heading, 'left', 'you', { reach: 7, heat: 0.55, stops: [3.75, 3.8, 3.85, 3.9, 3.95, 4.0] }); p.course(c, 'you', { body: 1.75 }); p.ghost(you.outline, 4.6, lane(3) + 0.2, 0.12, 'you'); p.done()
      smoke(fx, you, t + 2, { vel: 3 }); smoke(fx, rig, t + 1, { vel: 3 }); smoke(fx, wide, t, { vel: 2 }); burning(fx, you, 'left', t, { k: 0.6 }); for (const s of [you, rig, tail, cour]) thrust(fx, s, t, 0.8); fx.end()
    }
  } },
  // ------------------------------------------------------------ 3
  { id: 'coast', name: 'The Coast Road', act: 'sunset', wide: 58, phone: 51, aim: [6, 3.5], aimPhone: [4.6, 7.0], pitch: 0.70, yaw: -0.46, build(st) {
    const sc = st.scene, R = 15, cx = 11, arc = (rad, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI / 2 - i / n * Math.PI; return [cx + Math.cos(a) * rad * 1.05, Math.sin(a) * rad] }), side = (rad) => [[-90, rad], [-60, rad], [-40, rad], [-24, rad], [-10, rad], [0, rad], ...arc(rad), [0, -rad], [-10, -rad], [-24, -rad], [-40, -rad], [-60, -rad], [-90, -rad]]
    const inn = side(R - 6.4), out = side(R + 6.4), mid = side(R); sc.add(film('sunset', [[...out, ...inn.slice().reverse()]], { thick: 0.6 }))
    sc.add(cliff(out, { side: 1 })); const ri = R - 6.4, half = (x) => x < cx ? ri : Math.sqrt(Math.max(0.0004, 1 - ((x - cx) / (ri * 1.05)) ** 2)) * ri, land = headland(-60, cx + ri * 1.05 - 0.02, half); sc.add(land)
    const road = new Paint({ order: -40, y: 0.02 }); road.stroke(offset(out, -0.7), { w: 0.11, k: 0.95 }); road.stroke(offset(inn, 0.7), { w: 0.11, k: 0.95 }); road.stroke(mid, { w: 0.11, style: 'dash', period: 3.4, k: 0.9 }); sc.add(guardRail(offset(out, -0.25), { every: 1.9 })); sc.add(road.done())
    const you = S.student(), glo = S.gloria({ body: '#f3ffe4' }), cour = S.courier(), tail = S.tailgater(); sc.add(you, glo, cour, tail); you.place(-7.0, 12.0, -0.02); glo.place(10.4, 17.2, -0.10); cour.place(6.5, -16.8, Math.PI + 0.05); tail.place(-17, -12.4, Math.PI); you.damage({ right: 0.7, bow: 1 }); glo.lean(0.05, 0)
    const plan = new Paint({ order: -30, y: 0.05 }), fx = new Fx(); sc.add(plan, fx); const gpast = curve(-34, 19.0, 0, 9, 17.4, -0.08, { n: 40 }), gc = [...arc(17.6).slice(2, 17)]
    const fly = gnats(sc, 46, (k, t, i) => { const s = (k[0] + t * (0.012 + k[1] * 0.01)) % 1, a = Math.PI / 2 - s * Math.PI, R2 = 15 + (k[3] - 0.5) * 18; return [cx + Math.cos(a) * R2, 1.5 + k[2] * 4, Math.sin(a) * R2, a - Math.PI / 2] })
    return (t, cam) => {
      fx.begin(cam); fly(t); glo.wave(t, 1, -0.12); you.lamps({ head: 0.9, left: 0, right: 0, brake: 1 }); glo.lamps({ head: 1, left: blink(t), brake: 0.45 }); cour.lamps({ head: 1, left: blink(t) }); tail.lamps({ head: 1 })
      const p = plan.clear(); beams(p, you, undefined, undefined, undefined, 0.4, 9); beams(p, glo, undefined, undefined, undefined, 0.55, 12); beams(p, cour, undefined, undefined, undefined, 0.35, 8); brakes(p, you); p.marks(gpast, { body: 1.35, color: '#fff0d0', k: 1.0, w: 0.3 }); p.course(gc, 'them', { body: 1.6 }); p.course(curve(-2.2, 11.9, -0.02, 11, 11.0, -0.32), 'you', { body: 1.75 }); p.done()
      smoke(fx, you, t + 2, { vel: 1.4, hurt: 0.6 }); burning(fx, you, 'right', t, { k: 0.75 }); for (const s of [glo, cour, tail]) thrust(fx, s, t, 1); fx.end()
    }
  } },
  // ------------------------------------------------------------ 4
  { id: 'ships', name: 'Everybody', act: 'studio', wide: 72, phone: 72, aim: [0, 0.6], pitch: 0.80, yaw: 0, build(st) {
    const sc = st.scene; sc.add(film('studio', [[[-120, -90], [120, -90], [120, 70], [-120, 70]]])); const road = new Paint({ order: -40, y: 0.02 }), all = [], fx = new Fx(); sc.add(fx)
    const at = [['student', -27, -13], ['gloria', -9.5, -13], ['tailgater', 4, -14], ['courier', 14, -14], ['camper', 26.5, -13], ['bigRig', -18.5, 2.5], ['sundayDriver', -5.5, 0.8], ['schoolBus', 10, 1.5], ['wideLoad', 26, 4.6], ['fleet', 0, 15]]
    for (const [n, x, z] of at) { if (n === 'fleet') { const l = ['van', 'saloon', 'tug', 'barge'].map((kind, i) => ({ kind, x: -24 + i * 11.5, z: 16.2 - (i % 2) * 1.4, a: 0, c: ['#ff8fb4', '#5fc6e8', '#ffc31f', '#8fd8c8'][i], head: 0.7 })); const f = S.fleet(l); sc.add(f); all.push({ f, l }); l.forEach((q) => road.ring(q.x, q.z, 4.2, { w: 0.05, k: 0.4 })); continue } const s = S[n](); sc.add(s); s.place(x, z, 0); road.ring(x, z, s.len / 2 + 1, { w: 0.07, k: 0.55 }); all.push({ s, n }) } sc.add(road.done())
    return (t, cam) => { fx.begin(cam); all.forEach(({ s, n, f, l }, i) => { const a = 0.42 + t * 0.35 + i * 0.12; if (f) { l.forEach((q, j) => f.set(j, { a: a + j * 0.4, left: blink(t) })); return } const X0 = at[i]; if (s.mid) s.place(X0[1] - Math.cos(a) * s.mid, X0[2] - Math.sin(a) * s.mid, a); else s.rotation.y = -a; s.lamps({ head: 1, left: i % 2 ? blink(t) : 0, right: i % 2 ? 0 : blink(t), brake: Math.sin(t * 0.9 + i) > 0 ? 1 : 0, beacon: blink(t), red: blink(t) }); s.unfold?.(smooth(0.2, 0.8, 0.5 + 0.62 * Math.sin(t * 0.7 + 1))); s.stop?.(smooth(0.2, 0.8, 0.5 + 0.62 * Math.sin(t * 0.6 + 1.2))); s.bend?.(0.26 * Math.sin(t * 0.6 + 1), 0.34 * Math.sin(t * 0.6 + 0.7)); s.wave?.(t, 0.7, 0); smoke(fx, s, t + i) }); fx.end() }
  } },
  // ------------------------------------------------------------ 5: drawn by page.js at true size
  { id: 'outlines', name: '40 pixels', act: 'studio', flat: true, build() { return () => {} } },
  // ------------------------------------------------------------ 6
  { id: 'turn', name: 'One turn', act: 'dawn', wide: 47, phone: 38, aim: [-2.5, -0.6], aimPhone: [-2, 0], pitch: 0.80, yaw: -0.10, loop: 10, build(st) {
    const sc = st.scene; sc.add(film('dawn', [[[-90, -13.4], [90, -13.4], [90, 11.4], [-90, 11.4]]])); sc.add(lot([[-34, -28], [36, -28], [36, -14.3], [-34, -14.3]], { seed: 21 }))
    const road = new Paint({ order: -40, y: 0.02 }); for (const z of [-12.9, 10.9]) road.stroke([[-90, z], [90, z]], { w: 0.09, k: 0.85 }); for (const z of [-5, 3]) road.stroke([[-90, z], [90, z]], { w: 0.1, style: 'dash', period: 3.6, k: 0.75 }); road.arrow(-17, 7, 0, 'ahead'); road.arrow(18.5, -1, 0, 'ahead'); sc.add(streetLamps([[-22, -13.8, Math.PI / 2], [2, -13.8, Math.PI / 2], [24, -13.8, Math.PI / 2]].map(([x, z, a]) => ({ x, z, a })), road)); sc.add(road.done())
    sc.add(S.fleet([{ kind: 'barge', x: -9, z: -10.9, a: 0, c: '#a99bd0', wreck: 1 }, { kind: 'van', x: 9, z: -10.9, a: 0, c: '#d490ae', wreck: 1 }])); sc.add(cones([{ x: 20, z: 5 }, { x: 22, z: 7.6 }]))
    const you = S.student(), foe = S.bigRig(); sc.add(you, foe); const plan = new Paint({ order: -30, y: 0.05 }), fx = new Fx(); sc.add(plan, fx)
    const cy = curve(-16.5, 7.2, -0.02, 1.2, 4.6, 0.02, { n: 44, pull: 0.45 }), cf = curve(1.5, -4.8, 0, 7.2, -4.4, 0.02, { n: 20 }); const fly = gnats(sc, 40, (k, t, i) => { const s = (k[0] + t * 0.02) % 1; return [lerp(-34, 34, s), 1.4 + k[2] * 3, lerp(-15, 13, k[3]), 0] })
    const G = 0.9, A = 4.7, F = 5.3 // the glide begins, she is level, the horn goes
    return (t, cam) => {
      t = t % 10; fx.begin(cam); fly(t); const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k) * 0.55 + (1 - Math.pow(1 - k, 2.2)) * 0.45 }, k = ease((t - G) / (A - G)), q = along(cy, k), f = along(cf, ease((t - G - 0.15) / (A - G))), v = (ease((t + 0.05 - G) / (A - G)) - ease((t - 0.05 - G) / (A - G))) * 180, turn = along(cy, clamp(k + 0.03)).a - q.a
      const slide = t > F ? 0.55 * smooth(0, 1.6, t - F) : 0; you.place(q.x, q.z + slide, q.a); const push = t > F + 0.42 ? 0.8 * smooth(0, 2, t - F - 0.42) : 0; foe.place(f.x, f.z - push, f.a - push * 0.05); foe.bend(0.05 * push, -0.05 * push)
      const br = smooth(A - 1.5, A - 1.2, t) * (1 - smooth(F, F + 0.4, t)); you.lamps({ head: 1, brake: br, left: t < G + 1.6 ? blink(t) : 0, right: 0 }); foe.lamps({ head: 0.9, brake: smooth(A - 0.8, A - 0.6, t) * (1 - smooth(F + 3, F + 3.4, t)), beacon: 1, left: 0, right: 0 })
      const p = plan.clear(), show = 1 - smooth(G - 0.1, G + 0.5, t); beams(p, you); beams(p, foe, undefined, undefined, undefined, 0.3, 7); if (br) brakes(p, you, br)
      if (show > 0.01) { p.course(cf, 'them', { body: 1.6, k: show }); p.ghost(foe.outline, 7.2, -4.4, 0.02, 'them', { k: 0.8 * show }); p.course(cy, 'you', { body: 1.75, k: show }); p.ghost(you.outline, 1.2, 4.6, 0.02, 'you', { k: show }); p.sweep(you, 1.2, 4.6, 0.02, 'left', 'you', { reach: 8, heat: 0.4, stops: [7.4, 7.4, 7.4, 7.4, 7.4, 7.4], k: show }); p.hit(12, -0.8, 0.0, 'you', { s: 0.85, k: show }) }
      else if (t < F) p.sweep(you, you.position.x, you.position.z, you.heading, 'left', 'you', { reach: 8, heat: smooth(A - 0.6, F, t), stops: [7.4, 7.4, 7.4, 7.4, 7.4, 7.4], k: smooth(A - 1.6, A - 0.6, t) })
      const mk = Math.floor(k * 43); if (mk > 3) p.marks(cy.slice(Math.max(0, mk - 26), mk + 1), { body: 1.3, k: 0.8 * (1 - smooth(F, F + 3, t)) }); p.done()
      const h = honk(fx, you, 'left', t - F, { dist: 5.0, lean: false }), roll = clamp(turn * 0.9, -0.05, 0.05) * clamp(v / 4), pit = -0.03 * br * (t < A ? 1 : Math.exp(-(t - A) * 2) * Math.cos((t - A) * 4)); you.lean(h + roll, pit)
      struck(fx, foe, 'right', t - F - 0.42, { hits: 6, hurt: 0.72, seed: 3 }); if (t < F + 0.42) { foe.damage({ right: 0 }); foe.lean(0, 0) } if (t > F + 1.1) burning(fx, foe, 'right', t, { k: 0.8 * smooth(F + 1.1, F + 2, t) }); smoke(fx, you, t + 3, { vel: v * 0.4 }); smoke(fx, foe, t + 1, { vel: 1 }); thrust(fx, you, t, smooth(G, G + 0.5, t) * (1 - smooth(A - 1.6, A - 1, t))); thrust(fx, foe, t, 0.4 * (1 - smooth(A - 1, A, t))); fx.end()
    }
  } },
  // ------------------------------------------------------------ 7
  { id: 'knocks', name: 'Knocks', act: 'noon', wide: 52, phone: 53, aim: [0, 0.4], aimPhone: [1.4, 1.0], pitch: 0.80, yaw: 0.10, loop: 6, build(st) {
    const sc = st.scene; sc.add(film('noon', [[[-90, -17], [90, -17], [90, 17], [-90, 17]]])); const road = new Paint({ order: -40, y: 0.02 }); for (const z of [-16.4, 16.4]) road.stroke([[-90, z], [90, z]], { w: 0.12 }); for (const z of [-5.6, 5.6]) road.stroke([[-90, z], [90, z]], { w: 0.12, style: 'dash', period: 4.4 }); road.crossing(-24, 0, 0, { wide: 30, deep: 3 }); paintRoundabout(road, 22, 0, 4, { lane: 5.5, k: 0.9 }); sc.add(roundabout(22, 0, 4)); sc.add(road.done()); sc.add(cones([{ x: -20.8, z: 13 }, { x: -18.6, z: 14 }]))
    const you = S.student(), cour = S.courier(), sun = S.sundayDriver(), tail = S.tailgater(), bus = S.camper(), van = S.fleet([{ kind: 'van', x: -10.6, z: 11, a: 0.16, c: '#ff8fb4' }]); sc.add(you, cour, sun, tail, bus, van); const plan = new Paint({ order: -30, y: 0.05 }), fx = new Fx(); sc.add(plan, fx)
    return (t, cam) => { const T0 = t % 6; fx.begin(cam); const k = clamp(T0 / 2.2)
      you.place(-10 + k * 1.2, -9.6, 0); cour.place(-13.5 + k * 9, -6.55, 0.02); you.lamps({ head: 0.2 }); cour.lamps({ head: 0.5 }); you.lean(-0.03 * Math.sin(k * 3.1), 0); if (T0 < 2.2) scrape(fx, V(-13.6, 1.1, -7.75), V(-5.4, 1.1, -7.75), clamp((cour.position.x + 3 + 13.6 - 1.4) / 8.2), T0)
      const c0 = 1.2, a = T0 - c0; tail.place(-17.6 + 3.2 * smooth(0, c0, T0) - 0.5 * smooth(0, 0.8, a), 9.9, 0.05); tail.lamps({ head: 0.6, brake: a > -0.4 ? 1 : 0 }); tail.damage({ bow: smooth(0, 0.3, a) }); tail.lean(0, -0.1 * heave(a, 0.1)); van.set(0, { x: -10.6 + 1.2 * smooth(0, 1.6, a), a: 0.16 + 0.35 * smooth(0, 1.8, a), roll: 0.1 * heave(a, 0.1) }); crash(fx, V(-12.9, 0.8, 10), 0.05, a)
      sun.place(2.6, 10.2, -0.3); if (T0 < 0.3) sun.damage({ left: 0.3, right: 0.3, bow: 0, power: 0 }); dying(fx, sun, T0 - 0.3, { side: 'right' })
      bus.place(6.6, -9.4, 0.1); bus.unfold(1); bus.lamps({ brake: 1 }); const p = plan.clear(); p.danger(put([[-2.4, 4.4], [-2.4, 11], [1.2, 11], [1.2, 4.4]], 6.6, -9.4, 0.1)); p.marks(Array.from({ length: 24 }, (_, i) => { const q = 2.5 + i * 0.085; return [22 + Math.cos(q) * 7.6, Math.sin(q) * 7.6] }), { body: 1.1, color: '#ffffff' }); p.done(); smoke(fx, you, t + 2, { vel: 1 }); fx.end() }
  } },
]
