// The Coast Road: evening, gold, and nobody but her.
import { Geo, HUE, flash, lerp, many, rect, ring, rng, round } from '../../board/look/kit.js'
import * as S from '../../board/look/ships.js'
import { ball, someone } from '../cast.js'
import { coast, pad } from '../ground.js'
import { STAR, card, flat } from './any.js'

/** A test paper, 1 wide and 1.3 high, looking at +Z, with its mark on it. */
function paper(g, s = 1, c = '#fffaf0') {
  g.scale(s, s, 1, () => {
    g.with(c, flat, () => g.box(0, -0.65, -0.02, 1, 1.3, 0.04, { bev: 0, both: true }))
    g.with('#c4b4ea', flat, () => { for (const [y, w] of [[0.52, 0.5], [-0.42, 0.8], [-0.54, 0.6]]) g.face([[-0.4, y, 0.025], [-0.4 + w, y, 0.025], [-0.4 + w, y + 0.04, 0.025], [-0.4, y + 0.04, 0.025]], [0, 0, 1]) })
    g.with('#e81f3e', flat, () => { for (const [x0, x1, y0, y1] of [[-0.24, -0.06, -0.3, 0.42], [-0.06, 0.3, 0.25, 0.42], [-0.06, 0.2, -0.04, 0.12]]) g.face([[x0, y0, 0.03], [x1, y0, 0.03], [x1, y1, 0.03], [x0, y1, 0.03]], [0, 0, 1]) })
  })
}
const CHROME = { r: 0.14, m: 1, d: 0 }, BRASS = { r: 0.22, m: 0.85, d: 0 }
/** A hanging wire. */
const wire = (g, a, b, sag, w = 0.05, n = 10) => { const p = (k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * sag, lerp(a[2], b[2], k)]; for (let i = 0; i < n; i++) g.bar(p(i / n), p((i + 1) / n), w, 5) }

export const COAST = {
  whiteShip: { act: 'sunset', tall: 10.5, aim: [3.2, 2.2, -3], pitch: 0.28, yaw: -0.34, build(k) {
    coast(k, { deep: 13 }); k.you(-7.4, 5.2, 0)
    const glo = S.gloria({ body: '#f3ffe4' }); k.add(glo); glo.place(5.6, -4.8, 0.16); glo.lamps({ head: 0.3, left: 1, right: 1 })
    const lady = k.add(someone('gloria', 9.6, 0.28, -1.5, { a: 0.3, pose: 'hips' }))
    return { says: lady.mouth, tick(t, fx) { lady.nod(t, 0.4); glo.lamps({ left: Math.sin(t * 6) > 0 ? 1 : 0.05, right: Math.sin(t * 6) > 0 ? 1 : 0.05 }); for (let i = 0; i < 9; i++) { const q = (t * 0.28 + i / 9) % 1; fx.puff({ x: 10.6 + q * 2.4 + Math.sin(i * 3) * 0.3, y: 2 + q * 4.8, z: -4.6 - q }, 0.35 + q * 1.1, '#fff6ea', { alpha: 0.75 * (1 - q), age: q, hot: 0, seed: i / 9 }) } } }
  } },
  parkingLot: { act: 'sunset', tall: 12, aim: [2.4, 1.6, -7.5], pitch: 0.4, yaw: -0.2, bubble: 'left', build(k) {
    coast(k, { deep: 3, back: false }); k.you(-8.4, 5.4, 0.04)
    k.add(pad(rect(-62, 62, -30.5, -2.3), { y: 0.34, top: '#9486dc', side: '#d98aa8', deep: 9 }))
    // sixty across and five deep: three hundred
    const g = new Geo(), W = 2.9, L = 4.6, rows = [-3.0, -10.3, -14.9, -22.2, -26.8 + 1.4], y = 0.35, bar = (x0, x1, z0, z1) => g.face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, 1, 0])
    g.with('#fffaf0', flat, () => { for (const z of rows) { for (let i = -21; i <= 21; i++) bar(i * W - 0.07, i * W + 0.07, z - L, z); bar(-61, 61, z - L - 0.07, z - L + 0.07) } })
    g.with('#ffd23f', { r: 0.45, d: 0, g: 0.25 }, () => { for (const z of rows) for (let i = -21; i < 21; i++) g.at((i + 0.5) * W, y + 0.01, z - L / 2, () => g.flat(STAR(1.05, 0.45).map(([a, b]) => [a, -b]), 0)) })
    k.add(many(g.bake({ ao: false }), 1))
    // the way in: a booth, a striped arm, and her star on a pole
    const h = new Geo()
    h.at(8.2, 0.34, -2.6, () => { h.with('#f4efff', flat, () => h.lathe([[0.6, 0], [0.6, 0.3], [0.2, 0.5], [0.16, 6.3]], 12)); for (const [r, d, c] of [[1.75, 0.3, '#fffaf0'], [1.45, 0.42, '#ff5f9a']]) card(h, 0, 7.2, -d / 2, -0.2, STAR(r, 0.48), d, c) })
    h.at(4.6, 0.34, -2.6, () => { h.with('#fff0d6', flat, () => h.box(0, 0, 0, 1.7, 2.3, 1.5, { bev: 0.08 })); h.with('#7fb4ff', { r: 0.1, d: 0, g: 0.4 }, () => h.box(-0.1, 1.05, 0.72, 1.1, 0.8, 0.1, { bev: 0 })); h.with('#ff5f9a', flat, () => h.box(0, 2.3, 0, 2.1, 0.28, 1.9, { bev: 0.08 })); h.with(HUE.stop, flat, () => h.box(-1.2, 0, 0.3, 0.4, 1.3, 0.4, { bev: 0.05 })) })
    k.add(many(h.bake(), 1))
    const b = new Geo(); for (let i = 0; i < 8; i++) b.with(i % 2 ? '#fffaf0' : HUE.stop, flat, () => b.box(-0.35 - i * 0.55, -0.14, 0, 0.55, 0.28, 0.16, { bev: 0 })); const gate = k.add(many(b.bake({ ao: false }), 1)); gate.position.set(3.4, 1.45, -2.3)
    const man = k.add(someone({ coat: '#e2304a', cap: '#e2304a', tall: 1, wide: 1 }, 13.8, 0.34, -8.4, { a: -0.5, pose: [[-0.02, -0.14, 0.3], [-0.02, -0.28, 0.32]], seed: 6, held: (q) => { q.with('#ffc31f', flat, () => q.bar([-0.12, 0.95, 0.24], [0.2, 0.1, 0.5], 0.03, 5)); q.with('#ff8fb4', flat, () => q.at(0.22, 0, 0.52, () => q.lathe([[0.2, 0], [0.06, 0.2]], 8))) } }))
    const jo = k.add(someone('jo', -1.0, 0.34, -3.0, { a: 0.1, pose: 'point' }))
    return { says: jo.mouth, tick(t) { jo.nod(t); man.rotation.y = -0.5 + Math.sin(t * 2.6) * 0.35; gate.rotation.z = -0.06 - Math.max(0, Math.sin(t * 0.7)) * 0.7 } }
  } },
  shed: { act: 'sunset', tall: 10.2, aim: [2.4, 3.2, -4], pitch: 0.3, yaw: -0.26, bubble: 'left', build(k) {
    coast(k, { deep: 13 }); k.you(-9.0, 5.4, 0.04)
    const g = new Geo(), r = rng(17), P = [5.2, -6.4], turn = -0.16, W = 3.7, H = 4.6, D = 2.6, top = 7.0, wood = ['#e8925a', '#f0a468', '#dd8450', '#f3b078']
    const plank = (x0, x1, y0, y1, z, i) => g.with(wood[(i * 7 + 3) % 4], { r: 0.85, d: 0 }, () => g.prism(rect(x0 + 0.02, x1 - 0.02, z - 0.1, z + 0.1), y0, y1, { bev: 0.02 })), roofAt = (x) => lerp(top, H, Math.abs(x) / W) - 0.05
    g.at(P[0], 0.28, P[1], turn, () => {
      const N = 14, w = W * 2 / N, door = 2.5, dh = 4.1
      for (let i = 0; i < N; i++) { const x = -W + i * w, m = x + w / 2; plank(x, x + w, Math.abs(m) < door ? dh : 0, roofAt(m), D, i) } for (const s of [-1, 1]) for (let i = 0; i < 9; i++) g.with(wood[i * 3 % 4], { r: 0.85, d: 0 }, () => g.box(s * W, 0, -D + (i + 0.5) * D * 2 / 9, 0.2, H, D * 2 / 9 - 0.04, { bev: 0 }))
      g.with('#8a5a9a', flat, () => { g.box(0, 0, -D, W * 2, H, 0.2, { bev: 0 }); g.box(0, -0.1, 0, W * 2, 0.16, D * 2, { bev: 0 }) })
      g.with('#fff4e2', flat, () => { for (const s of [-1, 1]) g.box(s * (door + 0.02), 0, D + 0.12, 0.24, dh + 0.2, 0.12, { bev: 0.02 }); g.box(0, dh, D + 0.12, door * 2 + 0.3, 0.26, 0.14, { bev: 0.02 }) })
      for (const s of [-1, 1]) { const a = Math.atan2(top - H, W), l = Math.hypot(top - H, W) + 0.6; g.at(0, top, 0, [0, 0, -s * a], () => { for (let i = 0; i < 6; i++) g.with(i % 2 ? '#2fae9f' : '#27988c', { r: 0.7, d: 0 }, () => g.box(s * (i + 0.5) * l / 6, 0.02 + (5 - i) * 0.02, 0.05, l / 6 + 0.06, 0.24, D * 2 + 0.9, { bev: 0.04 })) }) }
      // both doors stand open, and the pile starts at the sill
      for (const s of [-1, 1]) g.at(s * (door + 0.1), 0.05, D + 0.2, s * -0.62, () => { for (let i = 0; i < 4; i++) g.with(wood[(i + 1) % 4], { r: 0.85, d: 0 }, () => g.box(s * (0.3 + i * 0.58), 0, 0, 0.54, dh - 0.15, 0.14, { bev: 0.02 })); g.with('#fff4e2', flat, () => { for (const y of [0.5, 3.2]) g.box(s * 1.17, y, 0.1, 2.3, 0.24, 0.1, { bev: 0.02 }) }) })
      const sheet = (x, y, z, rx, ry, rz, q) => g.at(x, y, z, [rx, ry, rz], () => paper(g, q, ['#ffffff', '#fffaf0', '#fff4e2'][Math.floor(r() * 3)]))
      for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { const x = -1.98 + i * 0.99, z = 1.75 - j * 1.3, h = j ? 4.4 : [3.3, 3.9, 2.8, 3.7, 3.4][i]; for (let y = 0; y < h; y += 0.2) g.with(['#fffaf0', '#ffffff', '#f3e6ff', '#ffeccc'][Math.floor(r() * 4)], flat, () => g.at(x + (r() - 0.5) * 0.14, y, z + (r() - 0.5) * 0.14, (r() - 0.5) * 0.2, () => g.box(0, 0, 0, 0.92, 0.18, 1.1, { bev: 0 }))); if (!j) { for (let y = 0.7; y < h - 0.2; y += 0.98) sheet(x + (r() - 0.5) * 0.12, y, z + 0.72, -0.1 - r() * 0.12, 0, (r() - 0.5) * 0.36, 0.74); sheet(x, h + 0.1, z + 0.1, -1.0, (r() - 0.5) * 0.7, 0, 0.8) } }
      for (const [x, z, a, y] of [[-1.7, 3.3, 0.3, 0], [-0.6, 3.6, -0.25, 0.02], [0.5, 3.3, 0.15, 0.04], [1.6, 3.7, -0.4, 0], [-1.2, 4.5, -0.5, 0.05], [0.1, 4.6, 0.35, 0.03], [1.1, 4.7, -0.1, 0.06], [2.6, 4.7, 0.5, 0], [-2.4, 4.8, 0.1, 0.02], [-0.5, 5.4, 0.1, 0.05], [1.9, 5.6, 0.3, 0.01]]) sheet(x, 0.12 + y, z, -1.32, a, 0, 0.95)
      card(g, 0, 5.35, D + 0.1, 0, ring(0.72, 18), 0.08, '#fff4e2'); card(g, 0, 5.35, D + 0.16, 0, ring(0.56, 18), 0.05, '#7a4fb8'); sheet(-0.12, 5.15, D + 0.35, -0.5, 0.2, 0.25, 0.7); sheet(0.25, 5.3, D + 0.3, -0.35, -0.2, -0.3, 0.7)
    })
    k.add(many(g.bake({ maxEdge: 0.9 }), 1))
    const pell = k.add(someone('pell', -1.5, 0.28, -2.4, { a: 0.1, pose: [[0.05, -0.22, 0.28], [0.05, -0.22, 0.28]], held: (h) => h.at(0, 0.42, 0.36, [-0.18, 0, 0.04], () => paper(h, 0.42)) }))
    const one = new Geo(); paper(one, 0.9); const geo = one.bake({ ao: false }), fly = [0, 1, 2].map(() => k.add(many(geo, 1)))
    return { says: pell.mouth, tick(t, fx) {
      pell.nod(t, 0.6); flash({ x: P[0], y: 3.8, z: P[1] + 3.6 }, '#ffd9a0', 1.1, 3.4)
      fly.forEach((m, i) => { const q = (t * 0.11 + i / 3 + 0.12) % 1; m.position.set(P[0] + 2.4 + q * 5 + Math.sin(t * 1.3 + i * 2) * 0.6, 5.6 - q * 5.2, P[1] + 4.2 + Math.cos(t + i) * 0.4); m.rotation.set(-0.5 + Math.sin(t * 1.9 + i) * 0.4, -0.2 + Math.sin(t * 1.1 + i * 2) * 0.4, Math.sin(t * 1.5 + i) * 0.5); m.scale.setScalar(Math.min(1, q * 9, (1 - q) * 9)) })
    } }
  } },
  microphone: { act: 'sunset', tall: 10.4, aim: [2.4, 3.5, -3.6], pitch: 0.29, yaw: -0.24, bubble: 'left', build(k) {
    coast(k, { deep: 13 }); k.you(-8.8, 5.4, 0.04)
    const g = new Geo(), P = [4.8, -3.9], T0 = 2.0, big = 1.32
    g.at(P[0], 0.28, P[1], () => {
      // the table, with a cloth that hangs over in scallops
      g.with('#ffffff', flat, () => { g.lathe([[1.2, 0], [1.15, 0.14], [0.35, 0.34], [0.2, 0.6], [0.2, T0 - 0.5], [0.5, T0 - 0.2]], 18); g.lathe([[2.15, T0 - 0.2], [2.2, T0 - 0.1], [2.15, T0], [0, T0]], 32) })
      for (let i = 0; i < 16; i++) g.at(0, 0, 0, i / 16 * 6.2832, () => card(g, 0, T0 - 0.14, 2.17, 0, ring(0.43, 14), 0.05, i % 2 ? '#ffffff' : '#ffe3ee'))
      // the microphone: a foot, a neck, a head with ribs
      g.at(0, T0, 0, () => g.scale(big, big, big, () => g.at(0, -T0, 0, () => {
      g.with('#efeaff', { r: 0.25, m: 0.35, d: 0 }, () => { g.lathe([[0.95, T0], [0.95, T0 + 0.12], [0.6, T0 + 0.28], [0.2, T0 + 0.4], [0.16, T0 + 1.0], [0.3, T0 + 1.05], [0.3, T0 + 1.2]], 22); for (const s of [-1, 1]) g.bar([s * 1.06, T0 + 1.9, 0], [0, T0 + 1.05, 0], 0.09, 8) })
      g.at(0, T0 + 2.55, 0, [-0.14, -0.14, 0], () => {
        const head = (d, q) => round(-0.98 + d, 0.98 - d, -1.45 + d, 1.45 - d, 0.85 - d * 0.8, 6)
        card(g, 0, 0, -0.62, 0, head(0), 1.24, '#efeaff', { bev: 0.3, bb: 0.3, both: true, ink: { r: 0.25, m: 0.3 } }); card(g, 0, 0, 0.6, 0, head(0.24), 0.06, '#6a4a9c'); card(g, 0, 0, -0.66, 0, head(0.24), 0.06, '#6a4a9c')
        g.with('#ffffff', CHROME, () => { for (const x of [-0.52, -0.26, 0, 0.26, 0.52]) { const h = x === 0 ? 1.22 : Math.abs(x) < 0.4 ? 1.16 : 0.98; g.bar([x, -h, 0.68], [x, h, 0.68], 0.075, 6) } })
        card(g, 0, 0, 0.62, 0, round(-1.02, 1.02, -0.27, 0.27, 0.1, 2), 0.22, '#ff5f9a', { bev: 0.05 }); card(g, 0, 0, 0.84, 0, STAR(0.25, 0.46), 0.05, '#ffd23f')
        g.with('#ffd98a', BRASS, () => g.at(0, 1.42, 0, () => g.lathe([[0.4, 0], [0.4, 0.12], [0.3, 0.16]], 16)))
      })
      })))
    })
    // a kitchen ladder, so that she can reach
    const L = [1.7, -3.1], up = 1.6; g.at(L[0], 0.28, L[1], 0.35, () => { g.with('#ffc31f', { r: 0.4, d: 0 }, () => { g.box(0, up - 0.1, 0, 0.95, 0.12, 0.7, { bev: 0.03 }); for (const s of [-1, 1]) { g.bar([s * 0.42, up - 0.1, 0.25], [s * 0.55, 0, 0.85], 0.06, 5); g.bar([s * 0.42, up - 0.1, -0.25], [s * 0.55, 0, -0.75], 0.06, 5) } }); g.with('#fff4e2', flat, () => { for (const q of [0.3, 0.62]) g.box(0, up * q, 0.85 - 0.6 * q, 0.98, 0.08, 0.3, { bev: 0.02 }) }) })
    // a loudspeaker on every pole there is, and every wire goes to the table
    const poles = [-46, -33, -20, -7.5, 11, 22, 34, 46].map((x) => [x, -8.6 - Math.sin(x) * 0.5]), plum = '#5a3a98', high = 5.6
    for (const [x, z] of poles) g.at(x, 0.28, z, () => {
      g.with('#fffaf0', flat, () => g.lathe([[0.4, 0], [0.4, 0.2], [0.17, 0.35], [0.13, high + 0.5]], 10)); g.with('#5a3a98', flat, () => { for (let i = 0; i < 13; i++) g.bar([-0.1, 0.6 + i * 0.36, 0.18], [0.1, 0.6 + i * 0.36, 0.18], 0.016, 3) })
      })
    const cry = new Geo(); for (const [x, z] of poles) for (const [a, y] of [[-0.75, 0], [0.75, 0], [0, 0.75]]) cry.at(x, 0.28 + high + y, z, [Math.PI / 2 + 0.12, a, 0], (g) => { g.with('#ff5f9a', { r: 0.35, d: 0 }, () => g.lathe([[0, 0.1], [0.26, 0.12], [0.26, 0.5], [0.2, 0.55], [0.34, 1.1], [0.88, 1.65], [0.92, 1.72], [0.84, 1.72]], 16)); g.with('#fff0d6', flat, () => g.lathe([[0.84, 1.72], [0.3, 1.1], [0, 1.1]], 16)); g.with('#ffd23f', flat, () => g.at(0, 1.1, 0, () => ball(g, 0, 0.1, 0, 0.2, 8))) })
    k.add(many(cry.bake({ ao: false }), 1))
    g.with(plum, flat, () => {
      for (let i = 1; i < poles.length; i++) if (i !== 4) for (const d of [0, 0.3]) wire(g, [poles[i - 1][0], high + 0.2 - d, poles[i - 1][1]], [poles[i][0], high + 0.2 - d, poles[i][1]], 0.9 + d, 0.045, 12)
      for (const [i, bend] of [[3, 1.6], [3, 2.6], [4, 1.2], [4, 2.2], [2, 3.2]]) { const [x, z] = poles[i], q = (n) => { const e = n / 16; return [lerp(P[0], x, e), 0.36, lerp(P[1] + 0.3, z + 0.2, e) + Math.sin(e * Math.PI * 1.6) * bend * 0.8 * (1 - e * 0.3)] }; for (let n = 0; n < 16; n++) g.bar(q(n), q(n + 1), 0.07, 5); g.bar([x, 0.3, z + 0.22], [x, high, z + 0.2], 0.05, 4) }
      g.bar([P[0], 0.36, P[1] + 0.3], [P[0], T0 + 0.4, P[1] - 0.8], 0.06, 5)
    })
    k.add(many(g.bake({ maxEdge: 1 }), 1))
    const on = new Geo().ink('#ff0a2c', { g: 1.7, d: 0, t: -1 }); ball(on, 0, 0.16, 0, 0.44, 14); const red = k.add(many(on.bake({ ao: false }), 1)); red.position.set(P[0] + 0.02, 0.28 + T0 + 4.12 * big, P[1] - 0.26)
    const jo = k.add(someone('jo', L[0], 0.3 + up, L[1], { a: 0.95, pose: [[0.12, -0.36, 0.05], [0.0, 0.08, 0.42]] }))
    return { says: jo.mouth, tick(t) { jo.nod(t); const lit = Math.sin(t * 3.4 + 2) > -0.55; red.state.setX(0, lit ? 0 : 0.96); red.state.needsUpdate = true; if (lit) flash({ x: P[0], y: 8, z: P[1] + 0.8 }, '#ff4a6a', 1.6, 2.4) } }
  } },
  telescope: { act: 'sunset', tall: 10.4, aim: [1.6, 3.4, -5], pitch: 0.26, yaw: 0.3, bubble: 'right', build(k) {
    coast(k, { deep: 9, back: false }); k.you(-6.6, 5.6, 0.0)
    const g = new Geo(), P = [5.4, -5.6], up = 4.3
    g.at(P[0], 0.28, P[1], () => {
      g.with('#ffe0b8', flat, () => { g.lathe([[2.1, 0], [2.1, 0.28], [1.95, 0.34], [0, 0.34]], 28); g.lathe([[1.35, 0.34], [1.35, 0.62], [1.2, 0.68], [0, 0.68]], 24) })
      g.with('#1fa597', { r: 0.4, d: 0 }, () => { g.lathe([[0.85, 0.68], [0.6, 1.0], [0.4, 1.6], [0.36, up - 1.0], [0.55, up - 0.7]], 20) }); g.with('#ffd98a', BRASS, () => { g.lathe([[0.62, up - 0.72], [0.62, up - 0.5], [0.3, up - 0.45]], 20); g.lathe([[0.46, 1.5], [0.46, 1.64]], 20) })
      // where the coins go
      g.at(0, 1.95, 0.32, 0.2, () => { g.with('#ff5f9a', { r: 0.4, d: 0 }, () => g.box(0, 0, 0.15, 0.95, 1.15, 0.6, { bev: 0.1 })); card(g, 0, 0.75, 0.45, 0, round(-0.24, 0.24, -0.1, 0.1, 0.05, 1), 0.04, '#5a2a78'); g.with('#ffd23f', BRASS, () => g.at(0.02, 0.86, 0.56, [0, 0, Math.PI / 2], () => g.lathe([[0, -0.04], [0.26, -0.04], [0.26, 0.04], [0, 0.04]], 16))) })
    })
    // the tube, pointing back the way you came
    const A = 0.5, tube = new Geo()
    tube.at(0, 0, 0, [0, 0, Math.PI / 2 + 0.03], () => {
      const teal = { c: '#1fa597', r: 0.35, d: 0 }, brass = { c: '#ffd98a', ...BRASS }, cream = { c: '#fff0d6', r: 0.4, d: 0 }
      tube.lathe([[0, -2.6], [0.3, -2.6], [0.42, -2.45], [0.42, -2.2], [0.26, -2.1], [0.26, -1.7], [0.62, -1.6], [0.66, -1.3], [0.66, -0.1], [0.74, -0.1], [0.74, 0.25], [0.7, 0.25], [0.86, 2.1], [1.02, 2.12], [1.04, 2.7], [0.9, 2.72], [0.88, 2.45], [0, 2.4]], 26, { inks: [cream, cream, cream, cream, brass, brass, teal, teal, brass, brass, brass, teal, brass, brass, brass, brass, { c: '#8fd4ff', r: 0.05, m: 0.3, d: 0, g: 0.6 }] })
    })
    tube.with('#ffd98a', BRASS, () => { for (const s of [-1, 1]) tube.prism(rect(-0.28, 0.28, s * 0.78 - 0.08, s * 0.78 + 0.08), -0.75, 0.2, { bev: 0.04 }) })
    k.add(many(g.bake({ maxEdge: 0.8 }), 1)); const eye = k.add(many(tube.bake(), 1)); eye.position.set(P[0], 0.28 + up + 0.25, P[1]); eye.rotation.y = -A
    // the road you came by, round the bay, on a shelf of its own
    const see = (u, d) => { const a = 0.3; return [1.6 + u * Math.cos(a) - d * Math.sin(a), -5 - u * Math.sin(a) - d * Math.cos(a)] }, bend = [[14, 150], [6, 105], [-6, 78], [-15, 63], [-11, 52], [0, 45], [1, 37], [-9, 31], [-20, 27], [-33, 21], [-50, 14]].map(([u, d]) => see(u, d))
    const path = []; for (let i = 0; i < bend.length - 1; i++) for (let j = 0; j < 8; j++) { const q = j / 8, at = (n) => bend[Math.max(0, Math.min(bend.length - 1, n))], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; path.push([0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * q + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * q * q + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * q ** 3))) }
    const off = (w) => path.map((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = typeof w === 'function' ? w(i) : w; return [p[0] - (b[1] - a[1]) / l * e, p[1] + (b[0] - a[0]) / l * e] })
    const land = new Geo(), r = rng(12), strip = (w0, w1, y0, y1, c) => { const a = off(w0), b = off(w1); land.with(c, { r: 0.95, d: 0 }, () => { for (let i = 1; i < path.length; i++) land.face([[a[i - 1][0], y0, a[i - 1][1]], [a[i][0], y0, a[i][1]], [b[i][0], y1, b[i][1]], [b[i - 1][0], y1, b[i - 1][1]]], y0 === y1 ? [0, 1, 0] : [0, 0.2, 1]) }) }, Y = -3
    const edge = (s, more) => (i) => s * (2.1 + Math.sin(i * 0.33) * 0.5 + more)
    strip(edge(-1, 0), edge(1, 0), Y, Y, '#d8c98a'); for (const s of [-1, 1]) { strip(edge(s, 0), edge(s, 0.7), Y, Y - 2.2, '#e59a9c'); strip(edge(s, 0.7), edge(s, 1.3), Y - 2.2, Y - 5, '#c878a8'); strip(edge(s, 1.3), edge(s, 2), Y - 5, Y - 12, '#a868b4') }
    strip(-0.95, 0.95, Y + 0.05, Y + 0.05, '#8a6ac0'); for (let i = 0; i < 90; i++) { const n = Math.floor(r() * path.length), s = r() < 0.5 ? -1 : 1, q = off(s * (1.3 + r() * 0.7))[n]; r() < 0.3 ? S.house(land, q[0], Y, q[1], r, 2.4, r() * 3, true) : S.tree(land, q[0], Y, q[1], r, 3, true) }
    k.add(many(land.bake({ ao: false }), 1))
    const car = new Geo(); car.with('#ffffff', { ...flat, t: 1 }, () => { car.box(0, 0, 0, 1.6, 0.5, 0.95, { bev: 0 }); car.box(-0.15, 0.5, 0, 0.9, 0.4, 0.75, { bev: 0 }) }); car.with({ c: '#fff0c0', g: 7.5, d: 0, t: -1 }, () => { for (const s of [-1, 1]) ball(car, 0.84, 0.34, s * 0.3, 0.2, 6) })
    const N = 56, line = k.add(many(car.bake({ ao: false }), N)), M = line.matrix.clone(), E = M.clone(), paint = ['#ff8fb4', '#ffffff', '#ffc31f', '#8fd8c8', '#ff6a5c', '#9b7fe0', '#5fc6e8'].map((c) => new Geo().ink(c).K.c); for (let i = 0; i < N; i++) line.setColorAt(i, paint[i * 5 % 7])
    const moose = k.add(someone('moose', 8.6, 0.28, -4.2, { a: -0.1, pose: [[0.5, 0.12, 0.05], [0.12, -0.36, 0.05]] }))
    return { says: moose.mouth, tick(t, fx) {
      moose.nod(t); eye.rotation.z = Math.sin(t * 0.8) * 0.03
      for (let i = 0; i < N; i++) { const q = ((i + 0.5 + t * 0.1) / N % 1) * (path.length - 1), n = Math.min(path.length - 2, Math.floor(q)), a = path[n], b = path[n + 1], f = q - n, x = lerp(a[0], b[0], f), z = lerp(a[1], b[1], f); line.setMatrixAt(i, E.makeRotationY(-Math.atan2(b[1] - a[1], b[0] - a[0])).premultiply(M.makeTranslation(x, Y + 0.08, z))); const l = Math.hypot(b[0] - a[0], b[1] - a[1]); fx.flare({ x: x + (b[0] - a[0]) / l, y: Y + 0.45, z: z + (b[1] - a[1]) / l }, 0.62, '#ffe7a8', { k: 0.4 + 0.15 * Math.sin(t * 2 + i * 2.4), turn: 0, points: 6 }) }
      line.instanceMatrix.needsUpdate = true
    } }
  } },
}
