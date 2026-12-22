// shops.js: the two places you pull into. Both are looked at straight on, so that the shelf the wares stand on is one with
// the page's: where it stands is in plan.js, in the page's own pixels.
import * as T from 'three'
import { Geo, many, rng, lerp, clamp, flash, letters, round } from '../board/look/kit.js'
import * as S from '../board/look/ships.js'
import { film, Paint } from '../board/look/road.js'
import { Fx, smoke } from '../board/look/effects.js'
import { someone } from '../stops/cast.js'
import { coast, freeway, streets } from '../stops/ground.js'
import { gnats, board, pegs } from './props.js'
import { BOX, JOBS, RACK, boardOf } from './plan.js'

const FAR = 34, form = (phone) => phone ? 'phone' : 'desk'
/** Straight on, from `high` above the road; the road under the shelf (y = 0, z = 0) is seen `ground` pixels down the page. */
const ahead = (at) => (phone, aspect) => {
  const { w, h, p } = BOX[form(phone)], [high, ground] = at[form(phone)]
  return { at: [0, high, FAR], to: [0, high, 0], wide: 2 * Math.atan(w / p / 2 / FAR), tall: 2 * Math.atan(h / p / 2 / FAR), shift: [0, (h / 2 + high * p - ground) * Math.min(1 / h, aspect / w)] }
}
/** pixels of the page to units of the set, at the shelf */
const sheet = (at, phone) => { const { w, p } = BOX[form(phone)], ground = at[form(phone)][1]; return { X: (x) => (x - w / 2) / p, Y: (y) => (ground - y) / p, U: (n) => n / p } }
const HAZE = [44, 0.008, 0.02, 1.6]
const outside = (st, act) => { const road = new Paint({ order: -40, y: 0.02 }), k = { act, sc: st.scene, road, r: rng(7), add(...t) { st.scene.add(...t); return t[0] } }; ({ dawn: streets, noon: freeway, sunset: coast })[act](k, { lamps: false, wide: 44 }); st.scene.add(road.done()) }
const flat = { d: 0, r: 0.7 }

// ---------------------------------------------------------------- the gas station. data: { bin: whether a card can be thrown out here }
const PUMP = { desk: [7.5, 640], phone: [6, 320] }
/** a pump: two hoses, a dial, and a glass globe on its head */
function pump(g, x, z, k = 1) {
  g.at(x, 0.3, z, () => g.scale(k, k, k, () => {
    g.ink('#fff4e2', { r: 0.4, d: 0 }).prism(round(-0.95, 0.95, -0.6, 0.6, 0.2, 3), 0, 0.3, { bev: 0.05 }); g.ink('#e2304a', { r: 0.34, d: 0 }).prism(round(-0.8, 0.8, -0.5, 0.5, 0.2, 3), 0.3, 3.3, { bev: 0.08, top: { c: '#fff4e2' } })
    g.ink('#fff4e2', flat).box(0, 0.7, 0.5, 1.1, 1.0, 0.06, { bev: 0.03 }); g.ink('#2b1a4a', flat).box(0, 2.05, 0.5, 1.24, 0.95, 0.08, { bev: 0.04 }); g.ink('#ffe9a0', { g: 1.4, d: 0 }); for (const y of [2.2, 2.6]) for (let i = 0; i < 4; i++) g.box(-0.4 + i * 0.27, y, 0.56, 0.17, 0.24, 0.02, { bev: 0 })
    g.ink('#c9cfe6', { m: 0.7, r: 0.3, d: 0 }).tube(0, 3.36, 0, 0.3, 0.16, { seg: 14 }); g.ink('#fff2c4', { g: 1.7, d: 0, r: 0.2 }).at(0, 3.5, 0, () => g.lathe([[0.3, 0], [0.6, 0.24], [0.66, 0.55], [0.52, 0.9], [0.26, 1.08], [0, 1.12]], 20))
    for (const s of [-1, 1]) { g.ink('#43305f', flat).box(s * 0.88, 1.5, 0.1, 0.16, 0.5, 0.4, { bev: 0.04 }) }
  }))
}
const hose = (g, a, b, sag, r = 0.075) => { const p = (q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q) - Math.sin(q * Math.PI) * sag, lerp(a[2], b[2], q)]; g.ink('#43305f', flat); for (let i = 0; i < 14; i++) g.bar(p(i / 14), p((i + 1) / 14), r, 6) }

/** the rack: a back, two posts, a board under each row with an edge for the prices, and a lamp over each row */
function rackOf(st, phone) {
  const R = RACK[form(phone)], { X, Y, U } = sheet(PUMP, phone), x0 = X(R.x), x1 = X(R.x + R.w), mid = (x0 + x1) / 2, w = x1 - x0, foot = Y(R.foot), top = Y(R.top), g = new Geo(), t = U(phone ? 5 : 8)
  g.ink('#d9caf8', { r: 0.9, d: 0, g: 0.12 }).box(mid, foot, -1.5, w, top - foot, 0.16, { bev: 0 }); g.ink('#e8ddfc', { r: 0.9, d: 0, g: 0.12 }); for (let i = 1; i < 14; i += 2) g.box(x0 + w * i / 14, foot, -1.4, w / 14, top - foot, 0.05, { bev: 0 })
  for (const x of [x0 - t / 2, x1 + t / 2]) g.ink('#fff4e2', { r: 0.4, d: 0 }).box(x, foot, -0.75, t, top - foot + t, 1.7, { bev: 0.05 })
  g.ink('#e2304a', { r: 0.4, d: 0 }).box(mid, top, -0.75, w + t * 2, t * 1.3, 1.9, { bev: 0.05 })
  const edge = (y0, y1) => { g.ink('#fff4e2', { r: 0.6, d: 0 }).box(mid, y0, -0.75, w, y1 - y0, 1.5, { bev: 0 }); g.ink('#e2304a', { r: 0.4, d: 0 }).box(mid, y0, 0.03, w, y1 - y0, 0.14, { bev: 0.03 }) }
  R.rows.forEach((y, i) => { const b = boardOf(R, i); edge(Y(b + R.lip), Y(b)); g.ink('#fff0c0', { g: 2.2, d: 0 }).box(mid, Y(y) + U(phone ? 2 : 4), -1.25, w * 0.96, U(phone ? 3 : 5), 0.12, { bev: 0 }) })
  edge(foot, Y(R.foot - (phone ? 7 : 6))); st.scene.add(many(g.bake({ maxEdge: 0, ao: false }), 1))
}
/** a can as tall as a card, with a card on its way into it */
function binOf(x, y, z, k) {
  const g = new Geo(); g.ink('#8f9ad0', { m: 0.55, r: 0.35, d: 0 }).lathe([[0.86, 0], [0.92, 0.08], [1.12, 2.1], [1.2, 2.14], [1.2, 2.28], [1.06, 2.28], [0.86, 0.3], [0, 0.3]], 26); g.ink('#6f7ac0', { m: 0.5, r: 0.4, d: 0 }); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.2832; g.bar([Math.cos(a) * 0.92, 0.2, Math.sin(a) * 0.92], [Math.cos(a) * 1.11, 2.0, Math.sin(a) * 1.11], 0.045, 4) }
  g.at(0.1, 1.55, 0, [0, 0, -0.26], () => { g.ink('#2b1a4a', flat).box(0, 0, 0, 1.36, 1.9, 0.07, { bev: 0.02 }); g.ink('#fff4e2', flat).box(0, 0.06, 0.05, 1.22, 1.78, 0.05, { bev: 0.02 }); g.ink('#8fc4ff', flat).box(0, 0.7, 0.08, 1.22, 0.7, 0.03, { bev: 0 }); g.ink('#ffcf24', flat).box(-0.46, 1.48, 0.08, 0.3, 0.34, 0.03, { bev: 0 }) })
  g.ink('#e2304a', { r: 0.4, d: 0 }); g.at(0, 1.05, 1.0, [-0.1, 0, 0], () => { for (const s of [-1, 1]) g.at(0, 0, 0, [0, 0, s * Math.PI / 4], () => g.box(0, -0.46, 0.02, 0.17, 0.92, 0.08, { bev: 0.02 })) })
  const m = many(g.bake({ maxEdge: 0, ao: false }), 1); m.position.set(x, y, z); m.scale.setScalar(k); return m
}

export const station = {
  reach: 19, lit: [-3, -3], haze: HAZE, sky: true, eye: ahead(PUMP),
  build(st, act, phone) {
    const sc = st.scene, g = new Geo(); outside(st, act); rackOf(st, phone)
    // the roof over the pumps: a white slab with a red band and lamps under it, on thin posts
    const x0 = -26, x1 = 20, z0 = -11.5, z1 = -2, y = phone ? 8.6 : 9.3
    g.ink('#fff4e2', { r: 0.6, d: 0 }).box((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, 1.6, z1 - z0, { bev: 0.06 }); g.ink('#e2304a', { r: 0.4, d: 0 }).box((x0 + x1) / 2, y + 0.1, z1 + 0.05, x1 - x0, 0.26, 0.14, { bev: 0.02 }); g.box((x0 + x1) / 2, y + 1.24, z1 + 0.05, x1 - x0, 0.26, 0.14, { bev: 0.02 })
    g.ink('#fff0c0', { g: 2.6, d: 0 }); for (let x = -24; x < 0; x += 3.4) for (const z of [-4, -6.6, -9.2]) g.box(x, y - 0.06, z, 2.2, 0.08, 0.5, { bev: 0 })
    for (const x of [-17.6, -11.2, -1.0]) { g.ink('#fff4e2', { r: 0.4, d: 0 }).box(x, 0.3, -10, 0.34, y - 0.3, 0.34); g.ink('#e2304a', { r: 0.4, d: 0 }).box(x, 0.3, -10, 0.4, 1.2, 0.4, { bev: 0.03 }) }
    g.ink('#fff4e2', { r: 0.8, d: 0 }).prism(round(-4.6, -0.6, -4.1, -1.5, 0.5, 3), 0.28, 0.5, { bev: 0.05 }); g.prism(round(-19.6, -15.2, -4.6, -2.2, 0.5, 3), 0.28, 0.5, { bev: 0.05 })
    if (phone) g.at(-3.6, -0.28, 10.4, () => pump(g, 0, 0, 0.5)); else { pump(g, -2.4, -2.8, 1.12); pump(g, -17.2, -3.4, 1.12); hose(g, [-3.4, 2.3, -2.6], [-7.6, 1.9, -3.7], 1.1) }
    sc.add(many(g.bake({ maxEdge: 1.6, cell: 0.2 }), 1))
    if (!phone) { const name = board(5.6, 2.0, 700, (c, w, h) => { c.fillStyle = '#e2304a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff4e2'; c.lineWidth = 12; c.strokeRect(16, 16, w - 32, h - 32); letters(c, 'GAS', w / 2, h / 2, h * 0.56, { weight: 0.24, wide: 1.35 }) }); name.position.set(-10.2, y + 0.86, z1 + 0.2); sc.add(name) }
    // you, pulled in; and Wes, who is glad about it
    const you = S.student(); sc.add(you); if (phone) { you.place(-8.1, 10.4, 0.16); you.scale.setScalar(0.44) } else you.place(-10.6, -5.2, 0.4)
    const wes = someone('wes', ...(phone ? [-5.1, 0.02, 10.8] : [-4.7, 0.3, -0.9]), { a: phone ? -0.4 : -0.5, s: phone ? 1.5 : 2.9, pose: 'wave' }); sc.add(wes)
    let bin = null
    if (!phone) { // the counter you stand at, and the can beside the last shelf
      const c = new Geo(), Rk = RACK.desk, { X, Y } = sheet(PUMP, phone); c.ink('#fff0dc', { r: 0.7, d: 0 }).box(0, 2.6, 12.8, 40, 0.2, 2.6, { bev: 0.05 }); c.ink('#fff4e2', { r: 0.6, d: 0 }).box(0, 0, 12.8, 40, 2.6, 2.2, { bev: 0 }); c.ink('#8fdcc8', { r: 0.6, d: 0, g: 0.28 }); for (let i = -8; i < 8; i++) c.box(i * 2.4 + 1.2, 0, 13.92, 2.1, 2.26, 0.06, { bev: 0.04 }); c.ink('#e2304a', { r: 0.5, d: 0 }).box(0, 2.4, 13.96, 40, 0.2, 0.06, { bev: 0 }); sc.add(many(c.bake({ maxEdge: 0, ao: false }), 1))
      bin = binOf(X(Rk.x + Rk.pad + 3 * (Rk.card + Rk.gap) + Rk.card / 2), Y(boardOf(Rk, 1)), -0.5, 1.12); sc.add(bin)
    }
    const fx = new Fx({ puffs: 200, flares: 20, rings: 4, streaks: 40, shards: 4 }); sc.add(fx)
    const fly = gnats(sc, 36, (k, t, i) => { const s = (k[0] + t * (0.006 + k[1] * 0.008)) % 1; return [lerp(-26, 6, i % 2 ? s : 1 - s), 1.4 + k[2] * 6, lerp(-12, 0, k[3]) + Math.sin(s * 20 + i), i % 2 ? 0 : Math.PI] })
    return {
      set(d) { if (bin) bin.visible = !!d.bin },
      tick(t, cam) { for (const x of [-14, -8, -3]) flash(new T.Vector3(x, y - 1.6, -4), '#ffe2b0', act === 'noon' ? 0.5 : 0.8, 8); fx.begin(cam); fly(t); wes.nod(t); you.lamps({ head: 0.9, right: Math.sin(t * 5) > 0 ? 1 : 0 }); smoke(fx, you, t + 3, { k: phone ? 0.3 : 0.6 }); fx.end() },
    }
  },
}

// ---------------------------------------------------------------- Big Sal's garage. data: { hurt: 0..1, mends: 0..1 of it that a job here takes away }
const LIFT = { desk: [7, 742], phone: [6, 338] }
export const garage = {
  reach: 18, lit: [-5, -3], haze: [60, 0.004, 0, 1], sky: true, eye: ahead(LIFT),
  // where Sal's own sign hangs, over the open door
  pins: (phone) => ({ sign: { o: phone ? [-7.9, 9.75, -6] : [-8.6, 12.0, -6], x: [1, 0, 0], y: [0, -1, 0], w: phone ? 10.4 : 11.6 } }),
  build(st, act, phone) {
    const sc = st.scene, g = new Geo(), { X, Y } = sheet(LIFT, phone), J = JOBS[form(phone)], back = -10, door = phone ? [-16.5, 0.6] : [-15.6, -1.4], high = phone ? 7.7 : 9.4, top = 17, wall = { c: '#ffe0c8', g: 0.34 }, dark = '#f0b9a0', box = (c, o, ...a) => g.ink(c.c ?? c, { ...flat, ...(c.c ? { g: c.g } : {}), ...o }).box(...a)
    // what is outside stands lower and further off than this floor
    const out = new T.Group(), kids = sc.children.length; outside(st, act); out.add(...sc.children.slice(kids)); out.position.set(-8, -0.31, back - 14); sc.add(out)
    // the floor, the walls round the open door, and the door rolled up under its lintel
    box('#a996dc', { r: 0.5 }, 0, -0.5, back / 2 + 6, 70, 0.5, 34); box(wall, {}, (door[0] - 40) / 2, 0, back, door[0] + 40, top, 0.5); box(wall, {}, (door[1] + 40) / 2, 0, back, 40 - door[1], top, 0.5); box(wall, {}, (door[0] + door[1]) / 2, high, back, door[1] - door[0], top - high, 0.5)
    box(dark, {}, 0, 0, back + 0.3, 70, 0.9, 0.1); g.ink('#fff4e2', flat); for (const x of door) g.box(x, 0, back + 0.2, 0.5, high + 0.5, 0.9); g.box((door[0] + door[1]) / 2, high, back + 0.2, door[1] - door[0] + 0.5, 0.5, 0.9); g.ink('#e4ebf6', { m: 0.5, r: 0.35, d: 0 }).at((door[0] + door[1]) / 2, high - 0.35, back + 0.7, [0, 0, Math.PI / 2], () => g.lathe([[0.55, -(door[1] - door[0]) / 2 + 0.3], [0.55, (door[1] - door[0]) / 2 - 0.3]], 14))
    for (let i = 0; i < 5; i++) box(dark, {}, 0, top - 0.6 - (phone ? 6.4 : 0), back + 2 + i * 3, 70, 0.6, 0.5)
    pegs(g, door[1] + 0.8, door[1] + 14, 3.6, 7.4, back + 0.3, [[door[1] + 1.8, 0], [door[1] + 3.4, 1]]); if (!phone) pegs(g, door[0] - 9, door[0] - 0.8, 3.6, 7.4, back + 0.3, [[door[0] - 1.8, 2], [door[0] - 3.4, 0]])
    // the board the jobs are pinned to
    const bx0 = X(J.x), bx1 = X(J.x + J.w), by1 = Y(J.y), by0 = Y(J.y + J.h), f = phone ? 0.22 : 0.26
    const b = new Geo(), r = rng(5); b.ink('#ffcf9c', { ...flat, g: 0.3 }).box((bx0 + bx1) / 2, by0, -0.2, bx1 - bx0, by1 - by0, 0.2, { bev: 0 }); b.ink('#eeb680', { ...flat, g: 0.3 }); for (let i = 0; i < 420; i++) b.box(lerp(bx0, bx1, r()), lerp(by0, by1 - 0.1, r()), -0.09, 0.05 + r() * 0.09, 0.05, 0.02, { bev: 0 })
    b.ink('#f0702c', { r: 0.4, d: 0 }); for (const x of [bx0 - f / 2, bx1 + f / 2]) b.box(x, 0, -0.1, f, by1 + f, 0.5); for (const y of [by0 - f, by1]) b.box((bx0 + bx1) / 2, y, -0.1, bx1 - bx0 + f, f, 0.5)
    const room = many(g.bake({ maxEdge: 2, cell: 0.3 }), 1), jobs = many(b.bake({ maxEdge: 0, ao: false }), 1); room.castShadow = jobs.castShadow = false; sc.add(room, jobs)
    // the lift: four yellow posts and two rails, and your ship up on it with every hole in her to be seen
    const at = phone ? [-8.4, -2.4] : [-8.8, -2], up = phone ? 1.7 : 2.5, turn = 0.42, l = new Geo()
    for (const x of [-3.6, 3.6]) { for (const s of [-1, 1]) { l.ink('#ffc31f', { r: 0.4, d: 0 }).box(x, 0, s * 2.5, 0.42, up + 2.2, 0.42, { bev: 0.04 }); l.ink('#2b2450', flat); for (let i = 0; i < 3; i++) l.box(x, 0.3 + i * 0.7, s * 2.5, 0.45, 0.3, 0.45, { bev: 0 }); l.ink('#fff4e2', flat).box(x, 0, s * 2.5, 0.9, 0.14, 0.9) } l.ink('#ffc31f', { r: 0.4, d: 0 }).box(x, up - 0.42, 0, 0.5, 0.34, 5.2) }
    for (const s of [-1, 1]) l.ink('#6f62a6', { m: 0.4, r: 0.4, d: 0 }).box(0, up - 0.12, s * 1.1, 9.4, 0.2, 0.9)
    const lift = many(l.bake({ maxEdge: 0 }), 1); lift.position.set(at[0], 0, at[1]); lift.rotation.y = -turn; sc.add(lift)
    const lines = new Paint({ order: -30, y: 0.03 }); for (const s of [-1, 1]) lines.stroke([[at[0] - 6 - s * 1.5, at[1] - 2.7 + s * 3.4], [at[0] + 6 - s * 1.5, at[1] + 2.7 + s * 3.4]], { w: 0.16, k: 0.8 }); sc.add(lines.done())
    const you = S.student(); sc.add(you); you.place(at[0], at[1], turn); you.position.y = up
    const sal = someone('sal', ...(phone ? [-1.7, 0, 1.4] : [-1.6, 0, 1.8]), { a: -0.35, s: phone ? 3.0 : 3.6, pose: 'hips' }); sc.add(sal)
    const fx = new Fx({ puffs: 60, flares: 40, rings: 4, streaks: 90, shards: 10 }); sc.add(fx)
    let hurt = 0, mends = 0, want = 0, now = 0, last = 0
    const wear = (k) => you.damage({ right: clamp(k * 1.05, 0, 0.95), left: clamp(k * 0.8, 0, 0.9), bow: clamp(k * 1.2 - 0.3) })
    return {
      set(d) { hurt = d.hurt ?? 0; mends = d.mends ?? 0; want = 0; now = hurt; wear(now) },
      // a look at what the repair would do, while it is pointed at
      does(what) { if (what === 'mend') want = 1; if (what === 'leave') want = 0 },
      tick(t, cam) { const to = Math.max(0, hurt - mends * want), dt = Math.min(0.1, t - last); last = t; if (Math.abs(to - now) > 0.004) { now = st.still ? to : lerp(now, to, 1 - Math.exp(-dt * 6)); wear(now) } flash(new T.Vector3(at[0] + 1, up + 6, at[1] + 6), '#ffe2b0', 0.7, 11); fx.begin(cam); sal.nod(t); you.lamps({ head: 0.3, brake: 0.6 }); smoke(fx, you, t + 3, { k: 0.3 }); fx.end() },
    }
  },
}
