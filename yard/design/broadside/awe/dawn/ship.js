// ship.js: her. 2,400 metres from stem to stern, 380 wide, 540 to the top of the mast; bow along +x, starboard +z, y = 0 is the street. A town lives on her.
import * as T from 'three'
import { Form, K, round, col, clamp, smooth, lerp, rng, many } from './form.js'
import { surface, mesh, U } from './shade.js'
import { rows, boxes, trees, points, copies } from './parts.js'
import { letters } from '../../../../games/broadside/client/board/look/kit.js'

export const LEN = 2400, KEEL = 36, HALF = 190
const GREEN = '#38b190', LIGHT = '#74d2ae', CREAM = '#fff0dc', DECK = '#d8c3b4', BRASS = '#ffc766', RED = '#c23a52', STEEL = '#8f8bb4'
const rgb = (h, k = 1) => { const c = col(h); return [c.r * k, c.g * k, c.b * k] }
export const deckY = (x) => 152 + 34 * Math.pow(smooth(380, 1200, x), 1.4) + 8 * smooth(-800, -1200, x)
/** half her width at the deck */
export const beam = (x) => (x > 430 ? HALF * Math.max(0, 1 - Math.pow(Math.max(0, x - 430) / 772, 1.95)) : x < -820 ? HALF * (0.52 + 0.48 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, -820 - x) / 384, 2.2)))) : HALF)
const LEVELS = [[0, 0.70], [0.10, 0.86], [0.30, 0.955], [0.55, 0.985], [0.80, 1], [1, 1]]
const fine = (x, t) => { const m = LEVELS.findIndex((l) => l[0] >= t), a = LEVELS[Math.max(0, m - 1)], b = LEVELS[Math.max(0, m)], w = b[0] === a[0] ? b[1] : lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0])); return lerp(w, 0.30 + 0.70 * Math.pow(t, 1.5), smooth(520, 1150, x)) }
/** a place on her side: x along the deck above it, t from keel 0 to deck 1 */
const skin = (x, T0, s) => { const t = clamp(T0), y = lerp(KEEL, deckY(x), t), rake = -210 * Math.pow(1 - t, 1.25) * smooth(640, 1200, x) + 90 * (1 - t) * smooth(-860, -1200, x); return [x + rake, y, s * beam(x) * fine(x, t)] }
const at = (x, y, s, out = 0) => { const t = (y - KEEL) / (deckY(x) - KEEL), p = skin(x, t, s), q = skin(x + 4, t, s), d = Math.hypot(q[0] - p[0], q[2] - p[2]), n = [-(q[2] - p[2]) / d * s, (q[0] - p[0]) / d * s]; return { p: [p[0] + n[0] * out * s, y, p[2] + n[1] * out], a: Math.atan2(q[2] - p[2], q[0] - p[0]) } }

const wall = (c, w = 0.5) => ({ c, k: K.wall, w }), deck = (c = DECK) => ({ c, k: K.deck }), plain = (c) => ({ c, k: K.paint }), plate = (c) => ({ c, k: K.hull, w: 0 })
function hull(f) {
  const X = []; for (let x = -1200; x < -820; x += 38) X.push(x); for (let x = -820; x < 430; x += 125) X.push(x); for (let x = 430; x < 1200; x += 35) X.push(x); X.push(1200); const ts = [0, 0.10, 0.30, 0.55, 0.80, 0.94, 1]
  for (const s of [-1, 1]) for (let i = 1; i < X.length; i++) for (let j = 1; j < ts.length; j++) {
    const g = (x, t) => skin(x, t, s), n = (x, t) => { const a = g(x - 6, t), b = g(x + 6, t), c = g(x, t - 0.04), d = g(x, t + 0.04), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...q) * (q[2] * s < 0 ? -1 : 1) || 1; return q.map((e) => e / l) }
    const a = X[i - 1], b = X[i], p = ts[j - 1], q = ts[j]; f.quad(g(a, p), g(b, p), g(b, q), g(a, q), { c: j === 1 ? RED : j === 6 ? CREAM : GREEN, k: j === 1 || j === 6 ? K.paint : K.hull, w: 0.62, seed: s > 0 ? 3 : 5, out: [0.02 * s, 0, s], n: [n(a, p), n(b, p), n(b, q), n(a, q)], uv: [[a, g(a, p)[1] - KEEL], [b, g(b, p)[1] - KEEL], [b, g(b, q)[1] - KEEL], [a, g(a, q)[1] - KEEL]].map(([u, v]) => [u + 1300, v]) })
  }
  { const S = -1200, a = ts.map((t) => skin(S, t, -1)), b = ts.map((t) => skin(S, t, 1)); for (let j = 1; j < ts.length; j++) f.quad(a[j - 1], b[j - 1], b[j], a[j], { c: j === 1 ? RED : j === 6 ? CREAM : GREEN, k: j === 1 || j === 6 ? 0 : K.hull, w: 0.7, out: [-1, 0, 0], uv: [[0, a[j - 1][1]], [200, a[j - 1][1]], [200, a[j][1]], [0, a[j][1]]] }) }
  for (let i = 1; i < X.length; i++) { const a = X[i - 1], b = X[i], A = beam(a) - 1, B = beam(b) - 1, y = (x) => deckY(x) - 3; f.quad([a, y(a), -A], [b, y(b), -B], [b, y(b), B], [a, y(a), A], { ...deck(), out: [0, 1, 0], uv: [[a, -A], [b, -B], [b, B], [a, A]] }) }
  // galleries along her side: a street hung on the hull, with a roof of its own
  for (const s of [-1, 1]) for (const [y, o] of [[88, 7], [122, 6]]) { let prev; for (let x = -1100; x <= 1010; x += 60) { const t = (y - KEEL) / (deckY(x) - KEEL), p = skin(x, t, s), q = [p[0], p[1], p[2] + s * o]; if (prev) { const [a, b] = prev; f.quad(a, p, q, b, { c: CREAM, k: K.paint, out: [0, 1, 0] }); const d = (v) => [v[0], v[1] - 2.2, v[2]]; f.quad(b, q, d(q), d(b), { c: CREAM, k: K.paint, out: [0, 0, s] }); f.quad(d(a), d(p), d(q), d(b), { c: '#6f63a8', k: K.paint, out: [0, -1, 0] }) } prev = [p, q] } }
  // the anchor, sixty metres of it, in its bed
  for (const s of [-1, 1]) { const m = at(1010, 118, s, 5), c = plain('#4d4a78'); f.at(m.p[0], m.p[1], m.p[2], m.a, () => { f.box(0, -34, 0, 7, 44, 7, c); f.prism([[-26, 0], [26, 0], [18, 4 * s], [-18, 4 * s]], -40, -32, c, c); for (const e of [-1, 1]) f.bar([e * 24, -36, 2 * s], [e * 30, -12, 3 * s], 3.4, c); f.bar([-15, 9, 0], [15, 9, 0], 2.6, c) }) }
}
/** a storey or more of upper works, with a lip round its roof where one can walk */
function tier(f, x0, x1, w, y0, y1, { r = 14, c = CREAM, lit = 0.55, top, lip = 3 } = {}) { const cx = (x0 + x1) / 2, P = round(x0, x1, w, r); f.prism(P, y0, y1, wall(c, lit), top ?? deck('#e2d0c4'), 1, cx, 0); if (lip) f.prism(round(x0 - lip, x1 + lip, w + lip, r + lip), y1 - 1.6, y1, plain('#ffffff'), deck('#e2d0c4'), 1, cx, 0) }
function works(f) {
  tier(f, -520, 352, 116, 149, 186); tier(f, -480, 318, 94, 186, 212); tier(f, -90, 292, 72, 212, 243); tier(f, -455, -150, 66, 212, 234, { c: '#ffe3e0' })
  // the tower: twelve storeys to a step, each smaller than the last, and the bridge wider than what it stands on
  tier(f, 120, 288, 56, 243, 280, { c: LIGHT }); tier(f, 134, 280, 48, 280, 312); tier(f, 148, 272, 41, 312, 340, { c: '#ffe9c4' }); tier(f, 150, 296, 66, 340, 358, { lit: 1, r: 20 }); tier(f, 166, 270, 34, 358, 390); tier(f, 180, 256, 25, 390, 418, { c: LIGHT, r: 8 }); tier(f, 192, 246, 17, 418, 440, { r: 6 })
  f.box(224, 440, 0, 13, 13, 118, plate(CREAM), plain('#ffffff')); for (const s of [-1, 1]) f.box(224, 442, s * 62, 18, 9, 8, plain(STEEL)); f.bar([214, 440, 0], [208, 540, 0], 2.6, plain('#fffaf2')); for (const [y, w] of [[476, 40], [502, 28], [522, 15]]) f.bar([211, y, -w], [211, y, w], 1.3, plain('#fffaf2'))
  tier(f, -500, -400, 40, 234, 276, { c: LIGHT }); tier(f, -488, -412, 30, 276, 304); tier(f, -482, -418, 38, 304, 316, { lit: 1 }); f.bar([-450, 316, 0], [-456, 424, 0], 2.2, plain('#fffaf2')); f.bar([-454, 380, -26], [-454, 380, 26], 1.2, plain('#fffaf2'))
  // funnels, each as wide as a village square
  for (const [x, h] of [[42, 156], [-82, 150], [-206, 140]]) { const y = x > -90 ? 243 : 234, o = { c: CREAM, k: K.hull, rake: -0.10, w: 0 }, red = { c: RED }, bl = { c: '#4a3f72' }; f.turn([x, y, 0], [[43, 0], [39, 10], [38, h - 50, red], [38, h - 26], [38, h - 12, bl], [41, h - 11, bl], [41, h, bl], [34, h, bl], [32, h - 24]], 22, o, 'y', 0.72); for (const s of [-1, 1]) f.bar([x - 12, y, s * 31], [x - 12 - 0.1 * h, y + h - 8, s * 29], 2, plain('#f4e6da')) }
  // the small guns on the first roof, each the size of a school
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) f.at(300 - i * 92, 186, s * 104, s * 0.18, () => { f.turn([0, 0, 0], [[17, 0], [17, 7]], 12, plain('#cfc3e6')); f.prism([[14, -10], [14, 10], [4, 15], [-15, 13], [-15, -13], [4, -15]], 7, 18, plate(LIGHT), plain('#d7f0e0'), 0.86); for (const z of [-5, 5]) f.turn([10, 12, z], [[2, 0], [1.6, 26], [3.4, 31], [0, 31]], 7, { c: BRASS, k: K.brass }, 'x') })
  for (const x of [850, 596, -650, -900]) f.turn([x, deckY(x) - 4, 0], [[94, 0], [92, x === 850 || x === -900 ? 12 : 48]], 32, { c: '#bfe6d4', k: K.hull, w: 0.5 })
  // cranes and stays; a breakwater before the first turret
  for (const s of [-1, 1]) for (const x of [-300, 70]) { f.bar([x, 186, s * 112], [x, 256, s * 112], 2.4, plain('#ffd25e')); f.bar([x, 250, s * 112], [x + 74, 236, s * 150], 1.7, plain('#ffd25e')); f.bar([x, 256, s * 112], [x + 74, 236, s * 150], 0.7, plain('#fff6e6')) }
  for (const s of [-1, 1]) f.quad([985, deckY(985) - 3, s * 6], [955, deckY(955) - 3, s * 92], [955, deckY(955) + 9, s * 92], [985, deckY(985) + 9, s * 6], { ...plain(CREAM), out: [-1, 0, 0] })
  for (const [a, b] of [[[208, 536, 0], [1186, deckY(1186) + 40, 0]], [[208, 530, 0], [-456, 420, 0]], [[-456, 420, 0], [-1190, 190, 0]]]) f.bar(a, b, 0.55, plain('#fff6ea')); f.bar([1186, deckY(1186), 0], [1186, deckY(1186) + 46, 0], 1.3, plain('#ffffff')); f.bar([-1192, 160, 0], [-1200, 214, 0], 1.6, plain('#ffffff'))
}
/** three horns in a house of steel: 190 metres of house, 300 with the horns. Origin: the middle of what it turns on */
function turretGeo() {
  const f = new Form(), P = [[102, -40], [102, 40], [62, 76], [-66, 76], [-96, 48], [-96, -48], [-66, -76], [62, -76]]; f.prism(P, 0, 12, plate('#2a8f76'), null); f.prism(P, 12, 44, plate(LIGHT), deck('#cfe9d8'), 0.93); f.prism([[64, -44], [64, 44], [-60, 44], [-60, -44]], 44, 47, plain('#ffffff'), { c: '#7fc48a', k: K.pitch, z: 0 }, 1, 2, 0)
  for (const z of [-30, 0, 30]) { f.turn([84, 24, z], [[13, 0], [13, 26], [9.4, 28], [8.6, 120]], 12, plate('#e8dcc8'), 'x'); f.turn([204, 24, z], [[9.8, 0], [9.8, 9], [7.4, 11], [7.8, 40], [9.6, 58], [13.6, 71], [21, 80], [22.4, 83], [20.5, 84.5], [13, 74], [5, 56]], 16, { c: BRASS, k: K.brass }, 'x') }
  f.box(-78, 44, 0, 12, 12, 150, plate(CREAM), plain('#ffffff')); for (const s of [-1, 1]) f.box(-78, 45, s * 78, 16, 9, 9, plain(STEEL)); return f.bake()
}
const TURRETS = [[850, 9], [596, 45], [-650, 45], [-900, 9]]
export const PORTS = 30, portX = (i, tier) => 652 - i * 43.5 - tier * 21.7, PORTY = [104, 70] // two tiers, from the bow
const painted = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t }

export function makeHer() {
  const G = new T.Group(), sway = new T.Group(), body = surface('body', '', ''), r = rng(4); G.add(sway)
  const f = new Form(); hull(f); works(f)
  for (const s of [-1, 1]) for (let t = 0; t < 2; t++) for (let i = 0; i < PORTS; i++) { const m = at(portX(i, t), PORTY[t], s, 0); f.at(m.p[0], m.p[1], m.p[2], m.a, () => { f.box(0, -10.5, s * 1.4, 27, 21, 3.2, plain('#e9dcc6')); f.quad([-11.5, -8.5, s * 3.2], [11.5, -8.5, s * 3.2], [11.5, 8.5, s * 3.2], [-11.5, 8.5, s * 3.2], { c: '#2a2150', k: K.paint, out: [0, 0, s] }) }) }
  sway.add(mesh(f.bake(), body)); G.tris = f.P.length / 9
  const tg = turretGeo(); G.turrets = TURRETS.map(([x, y], i) => { const m = mesh(tg, body); m.position.set(x, deckY(x) - 4 + y, 0); m.home = i < 2 ? 0 : Math.PI; m.rotation.y = -m.home; sway.add(m); return m })
  // shutters and brass, both sides
  const sf = new Form(); sf.box(0, -17, 0, 23, 17, 1.4, { c: '#ffffff', k: K.hull, z: 9, w: 0 }); const hf = new Form(), br = { c: BRASS, k: K.brass }; hf.turn([0, 0, 0], [[3.6, -34, { c: '#565583', k: K.paint }], [3.6, -6, br], [3.2, -5], [3.4, 6], [4.8, 13], [7.6, 18], [7.6, 19.2], [6.2, 18.8], [2, 9]], 12, br, 'z')
  const inst = (geo, n) => { const g = many(geo, { iM0: [4, new Float32Array(n * 4)], iM1: [4, new Float32Array(n * 4)], iM2: [4, new Float32Array(n * 4)], iC: [4, new Float32Array(n * 4)] }); for (const k of ['iM0', 'iM1', 'iM2', 'iC']) g.attributes[k].setUsage(T.DynamicDrawUsage); return mesh(g, surface('moved', 'attribute vec4 iM0, iM1, iM2, iC;', 'vec4 q = vec4(p, 1.0); p = vec3(dot(iM0, q), dot(iM1, q), dot(iM2, q)); nn = vec3(dot(iM0.xyz, nn), dot(iM1.xyz, nn), dot(iM2.xyz, nn)); if(s.z > 8.5){ c *= iC.rgb; s.z = 0.0; } if(s.x > 3.5 && s.x < 4.5) s.w = iC.w;')) }
  const N = PORTS * 4, shut = inst(sf.bake(), N), horn = inst(hf.bake(), N), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), put = (m, i, c, w) => { const e = M.elements, g = m.geometry.attributes; g.iM0.setXYZW(i, e[0], e[4], e[8], e[12]); g.iM1.setXYZW(i, e[1], e[5], e[9], e[13]); g.iM2.setXYZW(i, e[2], e[6], e[10], e[14]); g.iC.setXYZW(i, c[0], c[1], c[2], w) }; sway.add(shut, horn)
  const places = []; for (const s of [1, -1]) for (let i = 0; i < PORTS; i++) for (let t = 0; t < 2; t++) places.push({ s, i, t, ...at(portX(i, t), PORTY[t], s, 3.6), open: 0, out: 0, heat: 0 }); const tint = [rgb(GREEN, 1.15), rgb(LIGHT, 0.95)]
  G.ports = places
  /** open: 0 shut, 1 up like an awning; out: the horn, 0 inside, 1 run out; heat: how hot its throat is */
  G.guns = () => { places.forEach((p, k) => { M.compose(new T.Vector3(p.p[0], p.p[1] + 8.5, p.p[2]), Q.setFromEuler(E.set(-p.s * p.open * 1.9, -p.a, 0, 'YXZ')), new T.Vector3(1, 1, 1)); put(shut, k, tint[(p.i + p.t) % 2], 0); M.compose(new T.Vector3(p.p[0], p.p[1], p.p[2] + p.s * (-16 + 20 * p.out)), Q.setFromEuler(E.set(0, -p.a + (p.s < 0 ? Math.PI : 0), 0)), new T.Vector3(1, 1, 1).multiplyScalar(p.out > 0.01 ? 1.18 : 0.001)); put(horn, k, [1, 1, 1], p.heat) }); for (const m of [shut, horn]) for (const k of ['iM0', 'iM1', 'iM2', 'iC']) m.geometry.attributes[k].needsUpdate = true }; G.guns()
  /** where port k fires from, in the world */
  G.mouth = (k, out = 24) => { const p = places[k], v = new T.Vector3(p.p[0] - Math.sin(p.a) * out * p.s, p.p[1], p.p[2] + p.s * out); return sway.localToWorld(v) }

  // ---- the town on her: streets of houses along both rails, a park, football behind the tower, sheds and tanks on every roof
  const R = [], B = [], Tr = [], P = [], walls = [[1, 0.93, 0.86], [1, 0.86, 0.86], [0.88, 0.9, 1], [1, 0.94, 0.78], [0.9, 1, 0.94]], pick = (l) => l[Math.floor(r() * l.length)], clearOf = (x, z) => TURRETS.every(([a]) => Math.hypot(x - a, z) > 112 && !(Math.abs(z) < 60 && x > Math.min(a, a + (a > 0 ? 300 : -300)) && x < Math.max(a, a + (a > 0 ? 300 : -300))))
  for (const s of [-1, 1]) for (const [o, d] of [[13, 9], [36, 10], [58, 9]]) for (let x = -1090; x < 930; x += 66) { const w = beam(x), z = w - o; if (z < 90 || (o === 58 && x > -530 && x < 370) || r() < 0.1) continue; const a = Math.atan2(beam(x + 5) - beam(x - 5), 10) * s; if ([-30, 30].some((e) => !clearOf(x + e, z))) continue; R.push({ x, z: s * z, l: 46 + r() * 14, d, a, h: 7.2 + 3.6 * Math.floor(r() * 3), r: 3.6 + r() * 1.4, y: deckY(x) - 3, c: pick(walls), s: r() * 50 }) }
  for (let i = 0; i < 26; i++) R.push({ x: pick([-440, -400, -360, -320, -280]) + r() * 20, z: (r() < 0.5 ? -1 : 1) * (76 + r() * 8), l: 18 + r() * 14, d: 8, h: 6, r: 3, y: 212, c: pick(walls), s: r() * 50 })
  for (let i = 0; i < 900; i++) { const k = r(), [x0, x1, w, y] = k < 0.3 ? [-510, 345, 112, 186] : k < 0.45 ? [-475, 312, 90, 212] : k < 0.55 ? [-80, 110, 68, 243] : k < 0.68 ? [-440, -160, 62, 234] : [-1120, 900, 0, 0], x = lerp(x0, x1, r()), z = w ? lerp(-w, w, r()) : (r() < 0.5 ? -1 : 1) * r() * (beam(x) - 10); if (!w && (!clearOf(x, z) || (x > -540 && x < 480 && Math.abs(z) < 122) || Math.abs(z) > beam(x) - 66 && Math.abs(z) < beam(x) - 5)) continue; const q = r(), big = 2 + r() * r() * 11; B.push({ x, y: w ? y : deckY(x) - 3, z, l: big, h: 1.5 + r() * big * 0.7, w: 2 + r() * big * 0.7, a: r() < 0.8 ? 0 : r() * 3, k: q < 0.3 ? 1 : 0, c: pick([[0.98, 0.93, 0.86], [0.75, 0.72, 0.86], [0.55, 0.78, 0.68], [0.86, 0.5, 0.48], [0.95, 0.82, 0.5], [0.6, 0.68, 0.9]]), s: r() }) }
  for (const s of [-1, 1]) for (let i = 0; i < 34; i++) B.push({ x: 335 - i * 25, y: 189, z: s * 118, l: 15, h: 3.6, w: 4.4, c: i % 3 ? [1, 0.98, 0.94] : [0.95, 0.5, 0.35], s: r() }) // lifeboats
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) B.push({ x: -900 + i * 390 + j * 11 + (s > 0 ? 130 : 0), y: 149.6, z: s * (HALF - 24.5), l: 10, h: 3.2, w: 2.5, k: 1, c: [1, 0.86, 0.35], s: 0.2 }) // trams
  for (let i = 0; i < 520; i++) { const x = lerp(-1080, 900, r()), s = r() < 0.5 ? -1 : 1, z = beam(x) - (r() < 0.6 ? 24 + r() * 3 : 47 + r() * 3); if (z < 60 || !clearOf(x, z)) continue; Tr.push({ x, y: deckY(x) - 3, z: s * z, h: 5 + r() * 5, c: pick([[0.36, 0.62, 0.4], [0.5, 0.68, 0.38], [0.92, 0.62, 0.72], [0.3, 0.52, 0.42]]) }) }
  for (let i = 0; i < 150; i++) { const x = lerp(-585, -528, r()), z = lerp(-84, 84, r()); Tr.push({ x: x + 24, y: 149, z: z * 1.05, h: 7 + r() * 8, c: pick([[0.36, 0.62, 0.4], [0.5, 0.68, 0.38], [0.92, 0.62, 0.72]]) }) }
  sway.add(rows(R), boxes(B), trees(Tr))
  const pf = new Form(); pf.quad([388, 149.4, -58], [464, 149.4, -58], [464, 149.4, 58], [388, 149.4, 58], { c: '#6fae78', k: K.pitch, out: [0, 1, 0], uv: [[-58, -38], [-58, 38], [58, 38], [58, -38]] }); sway.add(mesh(pf.bake(), body, { cast: false }))
  // lamps, people, washing
  const lamp = [1, 0.74, 0.42]; for (const s of [-1, 1]) for (let x = -1150; x < 1150; x += 17) { const w = beam(x); if (w > 20) P.push({ x, y: deckY(x) + 4, z: s * (w - 1.5), r: 1.5, c: lamp, k: 1, s: r() }); if (x > -1080 && x < 990) for (const y of [92, 126]) { const m = at(x, y, s, 6); P.push({ x: m.p[0], y, z: m.p[2], r: 1.1, c: lamp, k: 1, s: r() }) } if (w > 100) P.push({ x, y: deckY(x) + 3, z: s * (w - 24), r: 1.1, c: lamp, k: 1, s: r() }) }
  for (const [x0, x1, w, y] of [[-520, 352, 116, 188], [-480, 318, 94, 214], [-90, 292, 72, 245], [120, 288, 56, 282], [150, 296, 66, 360]]) for (const s of [-1, 1]) for (let x = x0 + 8; x < x1; x += 14) P.push({ x, y, z: s * (w + 2), r: 1, c: lamp, k: 1, s: r() })
  for (let i = 0; i < 60; i++) { const t = i / 60; P.push({ x: lerp(208, 1186, t), y: lerp(536, deckY(1186) + 40, t) - 60 * Math.sin(t * 3.14) * 0.4, z: 0, r: 3.2, c: pick([[1, 0.4, 0.5], [1, 0.85, 0.3], [0.4, 0.75, 1], [1, 1, 1], [0.45, 0.95, 0.75]]) }) }
  for (const y of [540, 502, 424]) P.push({ x: y === 424 ? -456 : 208, y, z: 0, r: 4.5, c: [1, 0.16, 0.2], k: 1 })
  const cloth = [[1, 1, 1], [1, 0.5, 0.6], [0.45, 0.7, 1], [1, 0.88, 0.4], [0.6, 0.95, 0.75]], coat = [[0.25, 0.2, 0.4], [0.8, 0.3, 0.35], [0.95, 0.9, 0.85], [0.3, 0.4, 0.7], [0.9, 0.7, 0.3]]
  for (let i = 0; i < 130; i++) { const x = lerp(-1050, 880, r()), s = r() < 0.5 ? -1 : 1, z = beam(x) - 25; if (z < 70 || !clearOf(x, z)) continue; for (let j = 0; j < 11; j++) P.push({ x: x + j * 1.7, y: deckY(x) + 4.5, z: s * (z + (j % 2) * 0.3), r: 1.4, c: pick(cloth) }) }
  for (let i = 0; i < 2600; i++) { const x = lerp(-1150, 1120, r()), q = r(), w = beam(x), s = r() < 0.5 ? -1 : 1, z = q < 0.5 ? w - 23 - r() * 6 : q < 0.7 ? w - 3 : r() * w; if (z > w - 2 || (q >= 0.7 && (!clearOf(x, z) || (x > -540 && x < 370 && z < 122)))) continue; P.push({ x, y: deckY(x) - 1.6, z: s * z, r: 1.5, c: pick(coat), s: r(), w: 9 }) } for (let i = 0; i < 40; i++) P.push({ x: 426 + (r() - 0.5) * 66, y: 151, z: (r() - 0.5) * 100, r: 1.6, c: i % 2 ? [0.95, 0.2, 0.25] : [0.95, 0.95, 1], s: r(), w: 22 })
  sway.add(points(P.filter((p) => !p.k)), points(P.filter((p) => p.k), false, { min: 1.25 }))
  // her sign, along the roof edge on both sides; the L on her bow and her stern
  const st = painted(2048, 256, (c) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, 2048, 256); c.strokeStyle = '#43305f'; c.lineWidth = 10; c.strokeRect(12, 12, 2024, 232); letters(c, 'STUDENT DRIVER', 1024, 128, 150, { weight: 0.2, wide: 0.95 }) }), lp = painted(256, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#e0143c'; c.fillRect(78, 44, 40, 168); c.fillRect(78, 172, 104, 40) })
  const board = (tex, w, h, glow) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ uniforms: { ...U, t: { value: tex }, g: { value: glow } }, vertexShader: 'varying vec2 v; varying vec3 vW; void main(){ v = uv; vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: `${'uniform sampler2D t; uniform float g; varying vec2 v; varying vec3 vW;'}${HEADS()} void main(){ gl_FragColor = vec4(air(texture2D(t, v).rgb*(uSky*0.75 + flashes(vW, vec3(0.0,0.0,1.0)) + g), vW), 1.0); }` })); return m }
  for (const s of [-1, 1]) { const m = board(st, 230, 28.8, 0.75); m.position.set(-28, 262, s * 74); m.rotation.y = s > 0 ? 0 : Math.PI; sway.add(m); const l = board(lp, 40, 40, 0.35), a = at(905, 128, s, 3.5); l.position.set(...a.p); l.rotation.set(0, -a.a + (s < 0 ? Math.PI : 0), 0); sway.add(l) } { const l = board(lp, 74, 74, 0.35); l.position.set(-1196, 112, 0); l.rotation.y = -Math.PI / 2; sway.add(l) }
  { const g = new Form(); for (const s of [-1, 1]) for (let i = 0; i <= 12; i++) g.bar([-138 + i * 18.5, 243, s * 72], [-138 + i * 18.5, 277, s * 72.6], 0.8, plain(STEEL)); sway.add(mesh(g.bake(), body)) }
  G.sway = sway; G.funnels = [[42 - 15, 400], [-82 - 15, 394], [-206 - 14, 375]].map(([x, y]) => new T.Vector3(x, y, 0)); G.outline = (() => { const o = []; for (let x = 340; x <= 1200; x += 20) o.push([x, beam(x)]); return o })()
  return G
}
import { HEAD } from './shade.js'
const HEADS = () => HEAD
export { copies }
