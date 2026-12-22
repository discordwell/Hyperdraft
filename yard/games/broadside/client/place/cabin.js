// cabin.js: the driver's seat of your own ship. Through the windshield: the road you have just won, or on the first morning
// the inside of the garage at home. The cabin is laid out in the eye's own terms: on(u, v, X) is the point X ahead that is
// seen at u, v, where v is 1 at the top of the window and -1 at its foot, and u counts in the same measure from the middle.
import * as T from 'three'
import { Geo, many, rng, lerp, clamp, round, HUE } from '../board/look/kit.js'
import * as S from '../board/look/ships.js'
import { film, Paint, lot, streetLamps, gantry, guardRail, cliff, headland } from '../board/look/road.js'
import { Fx, dying, smoke } from '../board/look/effects.js'
import { gnats } from './props.js'

const EYE = [2.2, 2.57, 0], PITCH = 0.125, HALF = 0.29, K = 0.3 // K: how large the cabin is, in the units of the road
const eye = () => ({ at: EYE, to: [EYE[0] + Math.cos(PITCH), EYE[1] - Math.sin(PITCH), 0], wide: 1.0, tall: 0.566, near: 0.05 })
const on = (u, v, X) => { const w = Math.cos(PITCH) + v * HALF * Math.sin(PITCH); return [X, X * (v * HALF * Math.cos(PITCH) - Math.sin(PITCH)) / w, X * u * HALF / w] }
/** the same point, in the set */
const out = (p) => [EYE[0] + p[0] * K, EYE[1] + p[1] * K, p[2] * K]

const brink = (phone) => phone ? -0.5 : -0.4 // where the dash ends and the glass begins
const TOP = (phone) => on(0, brink(phone), 1)[1] // the height of the dash
/** a point of the dash that is seen at u, v */
const onDash = (u, v, phone) => { const X = TOP(phone) / on(0, v, 1)[1]; return on(u, v, X) }
const TRAY = (phone) => phone ? onDash(1.68, -0.52, phone) : onDash(1.27, -0.56, phone)
const MIRROR = { won: (phone) => phone ? [1.66, 0.62, 0.40] : [1.24, 0.755, 0.46], gift: (phone) => phone ? [0, 0.6, 1.5] : [0, 0.755, 1.2] } // u, v, and how wide it is to each side

function cabin(sc, act, phone, [mu, mv, mw]) {
  const g = new Geo(), Y = TOP(phone), soft = { r: 0.75, d: 0 }
  // the dash: a padded ledge under the glass, in shadow where they meet, with a cream seam and its face towards you
  const pro = [[1.3, Y - 0.05], [1.0, Y], [0.93, Y + 0.001], [0.86, Y + 0.001], [0.79, Y], [0.72, Y - 0.001], [0.66, Y - 0.003], [0.6, Y - 0.008], [0.575, Y - 0.018], [0.565, Y - 0.03], [0.558, Y - 0.05], [0.55, Y - 0.3]], inks = ['#33235c', '#4a3878', '#58458c', '#66529c', '#735fab', '#7f6bb8', '#8b77c4', '#9a86d0', '#fff0d6', '#6f5aa8', '#5f4a98']
  for (let i = 0; i < pro.length - 1; i++) { const [a, b] = [pro[i], pro[i + 1]]; g.ink(inks[i], soft); for (let j = 0; j < 12; j++) { const z0 = lerp(-1.5, 1.5, j / 12), z1 = lerp(-1.5, 1.5, (j + 1) / 12); g.face([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], [-0.4, 1, 0]) } }
  g.ink('#22104a', soft); g.box(0.955, Y, 0, 0.016, 0.0025, 1.9, { bev: 0 }); g.ink('#fff0d6', soft); for (let i = -40; i <= 40; i++) g.box(0.61, Y - 0.0065, i * 0.019, 0.0022, 0.0022, 0.011, { bev: 0 })
  // the frame of the windshield: a header above, a pillar to each side
  g.ink('#a48fdc', { r: 0.5, d: 0 })
  const a = on(0, 0.93, 1), b = on(0, 1.5, 0.9); g.face([[a[0], a[1], -2], [b[0], b[1], -2], [b[0], b[1], 2], [a[0], a[1], 2]], [-1, 0, 0]); g.ink('#fff0d6', soft); g.bar([a[0], a[1], -2], [a[0], a[1], 2], 0.006, 6)
  // the mirror: a wide one, on a stalk
  const m = on(mu, mv, 0.8), W = mw * HALF * 0.8, H = phone ? 0.022 : 0.02
  g.ink('#43305f', { r: 0.5, d: 0 }); g.bar(on(mu, 1.1, 0.86), [m[0] + 0.012, m[1], m[2]], 0.008, 6)
  g.at(m[0], m[1], m[2], [0, 0, 0], () => { g.ink('#e4ebf6', { r: 0.16, m: 0.9, d: 0 }); g.at(0, 0, 0, [0, 0, Math.PI / 2], () => { const o = round(-H, H, -W, W, H * 0.85, 4); g.prism(o, -0.012, 0.012, { bev: 0.004 }); g.ink('#cbbcf4', { r: 0.12, d: 0, g: 0.35 }); g.prism(round(-H * 0.8, H * 0.8, -W + H * 0.22, W - H * 0.22, H * 0.7, 4), 0.012, 0.0135, { bev: 0 }) }); const back = (c, y0, y1, z, w, d = 0.0142, o = {}) => { g.ink(c, { r: 0.4, d: 0, g: 0.2, ...o }); g.face([[-d, y0 * H, z * W - w * H], [-d, y1 * H, z * W - w * H], [-d, y1 * H, z * W + w * H], [-d, y0 * H, z * W + w * H]], [-1, 0, 0]) }; back('#a78fe0', -0.76, -0.2, 0, W / H * 0.8); for (const [z, w] of [[0.36, 0.2], [0.5, 0.2]]) { back('#fff0d6', -0.76, 0.5, z, w, 0.0146); back('#e2304a', 0.05, 0.3, z, w, 0.0148); back('#43305f', 0.42, 0.56, z, w * 1.12, 0.0148) } back('#ffcf24', -0.3, 0.6, -0.12, 1.5, 0.0146); back('#43305f', 0.28, 0.4, -0.12, 1.0, 0.0148); back('#43305f', -0.08, 0.04, -0.12, 0.8, 0.0148) })
  // the wheel, low in front of you
  g.at(...on(0, phone ? -1.62 : -1.58, 0.5), [0, 0, 1.05], () => { const R = 0.13, q = 0.0115, P = Array.from({ length: 13 }, (_, i) => [R + Math.cos(-i / 12 * 6.2832) * q, Math.sin(-i / 12 * 6.2832) * q]); g.ink('#43305f', { r: 0.45, d: 0 }).lathe(P, 56); g.ink('#fff0d6', { r: 0.5, d: 0 }); for (const s of [-1, 1]) g.bar([0, 0, 0], [0, 0, s * R], 0.012, 6); g.ink('#ffd21f', { r: 0.4, d: 0 }).lathe([[0.05, -0.01], [0.05, 0.012], [0.035, 0.02], [0, 0.021]], 22) })
  const all = many(g.bake({ maxEdge: 0, ao: false }), 1); all.receiveShadow = false; all.castShadow = false
  const G = new T.Group(); G.add(all); G.position.set(...EYE); G.scale.setScalar(K); sc.add(G); return G
}

/** the ashtray, and the coins in it: fall(n, t) shows n of them, t seconds after the first was let go */
function ashtray(G, phone, most = 46) {
  const [x, y, z] = TRAY(phone), g = new Geo(), R = phone ? 0.062 : 0.07
  g.at(x, y, z, () => { g.ink('#e4ebf6', { r: 0.2, m: 0.85, d: 0 }).lathe([[R * 0.9, 0], [R * 1.12, 0.014], [R * 1.12, 0.02], [R * 0.98, 0.02], [R * 0.86, 0.006], [0, 0.005]], 28); g.ink('#6a55ae', { r: 0.9, d: 0 }).lathe([[R * 0.86, 0.0062], [0, 0.0062]], 28); g.ink('#3d2c68', { r: 1, d: 0 }).lathe([[R * 1.3, 0.0016], [0, 0.0016]], 28) })
  const tray = many(g.bake({ maxEdge: 0, ao: false }), 1), c = new Geo(), r0 = R * 0.27; c.ink('#ffcf2a', { r: 0.24, m: 0.55, d: 0 }).lathe([[r0, 0], [r0, 0.0042], [r0 * 0.86, 0.0054], [r0 * 0.7, 0.0046], [0, 0.0046]], 14)
  const coins = many(c.bake({ maxEdge: 0, ao: false }), most), r = rng(12), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = new T.Vector3(1, 1, 1), p = new T.Vector3(); G.add(tray, coins)
  for (const m of [tray, coins]) { m.receiveShadow = m.castShadow = false }
  const rest = Array.from({ length: most }, (_, i) => { const layer = Math.floor(i / 9), a = r() * 6.28, d = Math.sqrt(r()) * R * Math.max(0.12, 0.72 - layer * 0.14); return [x + Math.cos(a) * d, y + 0.007 + i * 0.00115, z + Math.sin(a) * d, (r() - 0.5) * 0.7, r() * 6, (r() - 0.5) * 0.7] })
  return (n, t) => { rest.forEach(([a, b, c, ...e], i) => { const k = clamp((t - i * 0.03) / 0.35), on = i < n && t >= i * 0.03; M.compose(p.set(a, b + 0.12 * (1 - k * k), c), Q.setFromEuler(E.set(...e)), one); if (!on) M.makeScale(0, 0, 0); coins.setMatrixAt(i, M) }); coins.instanceMatrix.needsUpdate = true }
}

/** what is outside: a long straight road of this act, seen from a ship that stands on it */
function road(sc, act) {
  const p = new Paint({ order: -40, y: 0.02 }), W = 11
  sc.add(film(act, [[[-20, -W], [230, -W], [230, W], [-20, W]]])); for (const z of [-W + 0.6, W - 0.6]) p.stroke([[-20, z], [230, z]], { w: 0.16, k: 0.9 }); for (const z of [-3.6, 3.6]) p.stroke([[-20, z], [230, z]], { w: 0.16, style: 'dash', period: 5, k: 0.85 })
  if (act === 'dawn') { for (const s of [-1, 1]) { const q = (o) => s < 0 ? o : o.map(([x, z]) => [x, -z]).reverse(); sc.add(lot(q([[-10, -46], [38, -46], [38, -W - 1], [37, -W], [-10, -W]]), { seed: 5 + s, big: 1.3, n: 80 }), lot(q([[48, -60], [120, -60], [120, -W], [49, -W], [48, -W - 1]]), { seed: 9 + s, big: 1.6, n: 70 })) } sc.add(streetLamps([[16, -W - 0.6, Math.PI / 2], [30, W + 0.6, -Math.PI / 2], [56, -W - 0.6, Math.PI / 2]].map(([x, z, a]) => ({ x, z, a })), p)) }
  if (act === 'noon') { for (const z of [-W, W]) sc.add(guardRail([[0, z], [120, z]], { every: 2.4 })); sc.add(gantry(64, -W - 1, W + 1)) }
  if (act === 'sunset') { sc.add(cliff([[-20, W], [120, W]], { side: 1 }), guardRail([[0, W - 0.3], [110, W - 0.3]], { every: 2.2 })); const hill = headland(-10, 118, () => 34, { high: 13, town: 1 }); hill.position.set(0, 0, -W - 34); sc.add(hill) }
  sc.add(p.done())
}

const pins = {}
const BOSS = { dawn: S.schoolBus, noon: S.wideLoad, sunset: S.gloria }

// ---------------------------------------------------------------- on the road, after a fight or a stop. data: { gold, fought, boss }
// The mirror hangs to the right, or in the middle and wide where there are souvenirs to choose from.
const seat = (MIR) => ({
  reach: 26, lit: [22, 0], haze: [40, 0.012, 0.02, 1.7], sky: true, eye, pins: () => pins,
  marks: (phone) => { const [u, v, w] = MIR(phone), t = TRAY(phone); return { mirror: out(on(u, v - 0.09, 0.8)), tray: out(t), dash: out(on(0, brink(phone), 1)) } },
  build(st, act, phone) {
    const sc = st.scene; road(sc, act); const G = cabin(sc, act, phone, MIR(phone)), pay = ashtray(G, phone)
    const you = S.student({ door: false }); sc.add(you); you.parts.sign.visible = false; you.place(0, 0, 0); you.lamps({ head: 1 })
    const few = [S.tailgater(), S.sundayDriver()], boss = BOSS[act]?.(); few[0].place(25, -8.2, 2.5); few[1].place(24, 8.6, 0.7); sc.add(...few); if (boss) { boss.place(36, -9, 2.3); sc.add(boss) }
    const fx = new Fx({ puffs: 700, flares: 60, rings: 20, streaks: 60, shards: 90 }); sc.add(fx); const fly = gnats(sc, 40, (k, t, i) => { const s = (k[0] + t * (0.006 + k[1] * 0.008)) % 1; return [lerp(110, 6, i % 2 ? s : 1 - s), 0.8 + k[2] * 4, lerp(-10, 10, k[3]) + Math.sin(s * 20 + i), i % 2 ? Math.PI : 0] })
    let coins = 0, since = 0, big = false, fought = false, now = 0
    return {
      set(d) { coins = Math.min(46, Math.round((d.gold ?? 0) * 0.55)); since = now; big = !!d.boss && !!boss; fought = !!d.fought; few.forEach((s) => { s.visible = fought && !big }); if (boss) boss.visible = big },
      tick(t, cam) { now = t; fx.begin(cam); fly(t); pay(coins, st.still ? 9 : t - since); for (const [i, s] of (!fought ? [] : big ? [boss] : few).entries()) dying(fx, s, t + 9 + i * 1.7, { side: i ? 'left' : 'right' }); fx.end() },
    }
  },
})
export const won = seat(MIRROR.won), prize = seat(MIRROR.gift)

// ---------------------------------------------------------------- the first morning: the garage at home, its door still shut
export const gift = {
  reach: 18, lit: [12, 0], haze: [60, 0.004, 0.0, 1], eye, pins: () => pins,
  marks: (phone) => { const [u, v, w] = MIRROR.gift(phone); return { mirror: out(on(u, v - 0.09, 0.8)), left: out(on(u - w, v - 0.09, 0.8)), right: out(on(u + w, v - 0.09, 0.8)), dash: out(on(0, brink(phone), 1)) } },
  build(st, act, phone) {
    const sc = st.scene, g = new Geo(), r = rng(7), X = 25, W = 6.6, H = 7.6, DW = 4.1, DH = 4.7, box = (c, o, ...a) => g.ink(c, { d: 0, r: 0.8, ...o }).box(...a)
    // floor, roof, side walls, and the end wall round the door
    box('#a996dc', { d: 0.3 }, X / 2 - 4, -0.4, 0, X + 14, 0.4, W * 2 + 2); box('#8d78c6', {}, X / 2 - 4, H, 0, X + 14, 0.4, W * 2 + 2); for (let i = 0; i < 6; i++) box('#c9b8f0', {}, 4 + i * 4, H - 0.5, 0, 0.4, 0.5, W * 2)
    for (const s of [-1, 1]) { box('#cdbcf2', { d: 0.35 }, X / 2 - 4, 0, s * (W + 0.2), X + 14, H, 0.4); box('#dccdf8', { d: 0.35 }, X + 0.2, 0, s * (DW + (W - DW) / 2 + 0.05), 0.4, H, W - DW + 0.1) } box('#dccdf8', { d: 0.35 }, X + 0.2, DH, 0, 0.4, H - DH, DW * 2)
    // the door: white, five panels, and a row of panes with the morning behind them
    box('#fbf6ff', { r: 0.45 }, X + 0.15, 0, 0, 0.16, DH, DW * 2); for (let i = 0; i < 5; i++) { const y = i * DH / 5; box('#a89bd0', {}, X + 0.05, y, 0, 0.05, 0.07, DW * 2, { bev: 0 }); for (let j = 0; j < 6; j++) { const z = lerp(-DW, DW, (j + 0.5) / 6); if (i === 3) box(['#ffe3c4', '#ffd3dc', '#f4d5ff'][j % 3], { g: 3, t: -1 }, X + 0.05, y + 0.16, z, 0.05, 0.62, 1.1, { bev: 0 }); else box('#ece2ff', { r: 0.5 }, X + 0.03, y + 0.16, z, 0.08, 0.62, 1.1, { bev: 0.04 }) } }
    box('#43305f', {}, X - 0.05, 0.5, 0, 0.12, 0.1, 0.9); for (const s of [-1, 1]) box('#43305f', { m: 0.4 }, X - 0.1, 0, s * (DW + 0.12), 0.2, DH + 0.3, 0.16)
    // peg boards with tools the size of cranes, and shelves of paint and boxes under them
    for (const s of [-1, 1]) {
      const z = s * (W - 0.05), t = z - s * 0.2, tool = (x, f) => g.at(x, 3.35, t, [0, s > 0 ? Math.PI : 0, 0], f), blade = { m: 0.8, r: 0.25 }
      box('#ffcf9a', {}, 18, 2.9, z, 11, 2.9, 0.1); for (let i = 0; i < 26; i++) for (let j = 0; j < 7; j++) box('#e0ab7a', {}, 12.9 + i * 0.41, 3.1 + j * 0.4, z - s * 0.06, 0.07, 0.07, 0.02, { bev: 0 })
      tool(13.6, () => { box('#e2304a', {}, 0, 0, 0, 0.34, 1.4, 0.2); box('#cfd3e6', blade, 0, 1.4, 0, 0.24, 0.4, 0.14); box('#cfd3e6', blade, -0.3, 1.7, 0, 0.28, 0.5, 0.16); box('#cfd3e6', blade, 0.3, 1.7, 0, 0.28, 0.5, 0.16) }); tool(15.4, () => { box('#c98a5a', {}, 0, 0, 0, 0.22, 1.9, 0.18); box('#6f62a6', { m: 0.5, r: 0.4 }, 0.1, 1.7, 0, 1.2, 0.46, 0.34) })
      tool(17.2, () => { box('#12a06b', {}, 0, 0, 0, 0.6, 0.6, 0.2); g.ink('#e4ebf6', { d: 0, ...blade }).face([[-0.42, 0.6, 0.02], [0.42, 0.6, 0.02], [0.14, 2.2, 0.02], [-0.14, 2.2, 0.02]], [0, 0, 1]) }); tool(19.2, () => g.at(0, 1.1, 0, [Math.PI / 2, 0, 0], () => g.ink('#43305f', { r: 0.8, d: 0 }).lathe([[0.5, -0.16], [0.85, -0.2], [0.85, 0.2], [0.5, 0.16], [0.5, -0.16]], 22))); tool(21.4, () => g.at(0, 1.1, 0, [Math.PI / 2, 0, 0], () => { g.ink('#e2304a', { d: 0 }).lathe([[0.55, -0.12], [0.8, -0.16], [0.8, 0.16], [0.55, 0.12], [0.55, -0.12]], 22) }))
      box('#b092dc', {}, 18, 1.9, s * (W - 0.7), 11, 0.14, 1.3); for (let i = 0; i < 17; i++) { const x = 13 + i * 0.62, c = ['#ff7fae', '#ffc31f', '#4cc3d6', '#12a06b', '#e2304a', '#fff0d6', '#9b7fe0'][Math.floor(r() * 7)]; if (r() < 0.55) g.ink(c, { r: 0.5, d: 0 }).tube(x, 2.04, s * (W - 0.8), 0.24, 0.44 + r() * 0.16, { seg: 12 }); else box(c, {}, x, 2.04, s * (W - 0.75), 0.5, 0.36 + r() * 0.36, 0.6) }
    }
    const room = many(g.bake({ maxEdge: 0, cell: 0.4 }), 1); room.castShadow = false; sc.add(room); cabin(sc, act, phone, MIRROR.gift(phone))
    const you = S.student({ door: false }); you.parts.sign.visible = false; sc.add(you); you.place(0, 0, 0)
    const fx = new Fx({ puffs: 60, flares: 20, rings: 4, streaks: 40, shards: 4 }); sc.add(fx)
    return { tick(t, cam) { fx.begin(cam); you.lamps({ head: 1, left: 0, right: 0, brake: 0 }); smoke(fx, you, t + 3, { k: 0.5 }); fx.end() } }
  },
}
