// Surveygirl, who asks a question every morning, and the garden gnome who writes the answer down too. He is a thing of his own: he can stand anywhere (index.js `gnomePicture`).
import { W, H, T, L, S, at, bv, part, tip, fwd, glad, mk, line, rod } from './strivers.js'
import { slab } from './things.js'; import { add, mul, norm } from './math.js'; import { glasses } from './people.js'
const X1 = [1, 0, 0], pelvis = (B, x, y, z) => [B.pelvis.o[0] + x, y, B.pelvis.o[2] + z], step = (t, hz) => Math.floor(t * hz) % 2

/** His feet stand at `o`; X is his left and Z his front. `k`: his pencil is down. `writes`: he has his board with him. */
export function gnome(f, o, { k = 0, size = 1, X = X1, Z = fwd, writes = true } = {}) {
  const p = (x, y, z) => add(o, add(mul(X, x * size), add([0, y * size, 0], mul(Z, z * size)))), q = (name, m, l, op) => f.tube(part(f, 'gnome ' + name, m, { line: 0.4, ...op }), l.map(([c, a, b]) => [c, a * size, (b ?? a) * size]), Z, { cols: 14 })
  for (const s of [-1, 1]) q('boot' + s, 'gBoot', [[p(s * 3.2, 0.2, 1.4), 2.9, 3.8], [p(s * 3.2, 3.4, 0.6), 2.5, 2.8], [p(s * 3, 6, 0), 2.4]])
  q('coat', 'gCoat', [[p(0, 4.6, 0), 6.8, 5.6], [p(0, 9, 0), 7.2, 6], [p(0, 15, 0), 5.8, 4.8], [p(0, 18, 0), 3.4, 3]])
  q('belt', 'gBoot', [[p(0, 9.4, 0), 7.3, 6.1], [p(0, 11.2, 0), 7, 5.8]], { noLine: true })
  q('head', 'gSkin', [[p(0, 17, 0.4), 3.6], [p(0, 20, 0.6), 4.8], [p(0, 23.4, 0.4), 4.4], [p(0, 25.4, 0), 2.6]])
  q('beard', 'gBeard', [[p(0, 9.4, 5.2), 0.8], [p(0, 13, 4.8), 3.6, 2], [p(0, 17.4, 3.2), 4.8, 2.6], [p(0, 19.8, 2.8), 4.2, 2.6]])
  q('nose', 'gNose', [[p(0, 20.4, 4.6), 1.3], [p(0, 20.6, 6), 1.2]])
  q('hat', 'gHat', [[p(0, 22.8, 0.4), 5.6, 5.4], [p(0, 25, 0), 5.2, 5], [p(0, 31, -0.4), 3.2, 3], [p(0.6, 37, -1), 1.3], [p(1.2, 40, -1.6), 0.3]])
  f.after.push(() => { const r = f.r; for (const s of [-1, 1]) { const e = p(s * 1.9, 21.8, 5); r.stamp(Math.round(r.sx(e)), Math.round(r.sy(e)), r.sz(e) + 2, f.code('gBoot', 0)) } })
  for (const s of [-1, 1]) q('arm' + s, 'gCoat', [[p(s * 5.4, 16, 0.6), 2], [p(s * 6.6, 12.6, 3.4), 1.9], [p(s * (writes ? 3.4 : 4), 12.4 + (s > 0 ? k * 0.8 : 0), 7), 1.6]])
  if (!writes) return
  const Y = norm(add([0, 0.9, 0], mul(Z, -0.55))), F = norm(add([0, 0.55, 0], mul(Z, 0.9)))
  slab(f, part(f, 'gnome board', 'board'), p(-1.6, 13.6, 8.8), X, Y, F, 7.6 * size, 9.4 * size, 0.9)
  slab(f, part(f, 'gnome sheet', 'sheet', { noLine: true }), add(p(-1.6, 13.2, 8.8), mul(F, 0.7)), X, Y, F, 6 * size, 7.2 * size, 0.5)
  rod(f, 'gnome pencil', 'pencil', p(1.2, 13.4 + k, 10.4), p(5, 19 + k, 9), 0.7 * size)
}
/** What he, his board and hers are painted with. */
export const GNOME = { gHat: '#c8402f', gCoat: '#4a7a9c', gBoot: '#5a3c2c', gBeard: '#f0ece2', gSkin: '#e8b090', gNose: '#d87a5c', board: '#a87a4c', sheet: '#f4efe2', pencil: '#e8b83c' }

// the bars of her dress: [where round her, how high]
const BARS = [[-78, 7], [-60, 13], [-42, 9], [-24, 18], [-6, 12], [12, 22], [30, 15], [48, 25], [66, 19], [84, 11]]
export const SURVEY = {
  // The gnome rides along on the mower.
  survey: { name: 'Surveygirl',
    make: () => mk(W({ thigh: 20.8, shin: 19.8, smile: 0.7, lid: 1.15, browY: 1.1, headPitch: 0, neckF: 13, bags: 0 }), { ...H.curls(), ext: [48, 58, 100, 122, 130], thick: [2, 2.2, 2, 1.6, 1.4], top: 2.4, strand: 0.2, back: 0.4, locks: H.curls().locks.slice(0, 7) },
      { top: [T.tee('a', { sleeve: 0.62, hem: 17, flare: 3.4, bag: 0.3, loose: 0.4, collar: 1.8, collarOut: 0.8, collarGap: 18, collarMat: 'b', detail(f, N, B, g, ch) { BARS.forEach(([d, n], i) => { for (const e of [-3.4, 0, 3.4]) line(f, g, 'c' + (1 + i % 3), 2, [[-14.6, d + e], [-14.6 + n * 0.55, d + e], [-14.6 + n, d + e]], N, B, ch, 2) }) } })], pants: L.tights('p'), shoes: S.dress() },
      { skin: '#dba888', hair: '#33262a', a: '#f1ead8', b: '#4f8f86', c1: '#d8624c', c2: '#4f8f86', c3: '#e0a83c', p: '#5a4a68', shoe: '#4f8f86', lip: '#b85a50', ferrule: '#c9cad0', eraser: '#e08a8c', wood2: '#efd2a4', ...GNOME }, [glasses(), { draw(f, N, B, ch) { if (ch.mow) gnome(f, add([B.pelvis.o[0], 0, B.pelvis.o[2]], bv(B, 0, 12, 34)), { size: 0.78, writes: false, X: bv(B, 0, 0, -1), Z: bv(B, 1, 0, 0) }) } }]),
    // She asks, looks up and waits for the answer; then both of them write.
    doing(c, t) {
      const u = t % 4.6, asks = u < 2.8, k = asks ? 0 : step(t, 7)
      c.yaw -= 8; c.arm[0] = at(0, [4, -11, 13], [0.8, 0.1, 0.7], [0, 1, 0], { curl: 22 })
      c.arm[1] = asks ? { w: 1, at: (B) => ({ p: add(B.sh[1], bv(B, 6, -4, 12)), d: norm(bv(B, -0.1, 0.8, 0.6)), n: bv(B, -1, 0, 0.2), pole: bv(B, 1, -0.9, 0), curl: 96 }) } : at(1, [-3 + k * 1.4, -7 + k, 16], [-0.6, -0.1, 0.9], [0, -1, 0], { curl: 96 })
      c.headPitch += asks ? -3 : 17; c.headRoll = asks ? 7 : 0; c.headYaw += asks ? -4 : 2; c.face.lid += asks ? 0.2 : 0; c.face.brow += asks ? 0.9 : 0
      c.face.mouth = asks ? (u < 0.9 ? { open: 0.8 + step(t, 6), teeth: true, w: 0.9 } : { l: 1, r: 1 }) : { l: 0.4, r: 0.6, w: 0.8 }
      c.hold = (f, N, B) => {
        const p = add(tip(f, N, B, 0, 3), bv(B, 1, 3.2, 2)), X = bv(B, 1, 0, 0), Y = norm(add([0, 0.9, 0], bv(B, 0, 0, 0.6))), F = norm(add([0, 0.6, 0], bv(B, 0, 0, -0.9)))
        slab(f, part(f, 'board', 'board'), p, X, Y, F, 12.6, 16, 1.2); slab(f, part(f, 'sheet', 'sheet', { noLine: true }), add(p, mul(F, 0.9)), X, Y, F, 10.6, 13.4, 0.5); slab(f, part(f, 'clip', 'steel'), add(p, mul(Y, 7.8)), X, Y, F, 5, 2, 2.4)
        // The pencil is as long as her arm.
        const g = tip(f, N, B, 1, 2.6), D = asks ? norm(bv(B, 0.24, 1, 0.1)) : norm(bv(B, 0.62, 0.72, -0.1)), e = (l) => add(g, mul(D, l)), Zb = bv(B, 0, 0, 1), piece = (name, m, l, o) => f.tube(part(f, name, m, o), l.map(([a, r]) => [e(a), r]), Zb, { cols: 8 })
        piece('pencil', 'pencil', [[-7, 1.9], [23, 1.9]], { line: 0.4 }); piece('pencil tip', 'wood2', [[-7, 1.8], [-11.4, 0.5]]); piece('lead', 'dark', [[-11, 0.7], [-12.8, 0.2]]); piece('ferrule', 'ferrule', [[23, 2], [25.4, 2]], { noLine: true }); piece('eraser', 'eraser', [[25.4, 1.9], [29, 1.8]])
        gnome(f, pelvis(B, 30, 0, 9), { k, size: 1.16, X: norm([1, 0, 0.25]), Z: norm([-0.25, 0, 1]) })
      }
    },
    // Whoever has signed hands out forms.
    signed(c, t) {
      const k = step(t, 2.2); glad(c, 1.4); c.arm[0] = at(0, [4, -13, 12], [0.8, 0.1, 0.7], [0, 1, 0], { curl: 16 }); c.arm[1] = at(1, [5, -7 + k, 15 + k * 3], [0.1, 0.4, 1], [-0.4, 0.8, 0], { curl: 30 }); c.bend += k * 4
      c.hold = (f, N, B) => { const p = add(tip(f, N, B, 0, 3), bv(B, 0.6, 1, 1)), X = bv(B, 1, 0, 0), Zb = bv(B, 0, 0, 1); for (let i = 0; i < 4; i++) slab(f, part(f, 'forms' + i, 'sheet', { noLine: i % 3 > 0 }), add(p, bv(B, i % 2 ? 0.6 : 0, i * 1.6, 0)), X, [0, 1, 0], Zb, 12, 1.7, 9); const g = add(tip(f, N, B, 1, 3.4), bv(B, 0, 4.4, 0.4)); slab(f, part(f, 'form', 'sheet'), g, X, norm(bv(B, 0, 0.9, 0.3)), norm(bv(B, 0, 0.3, -0.9)), 9, 11, 0.7); gnome(f, pelvis(B, 30, 0, 6), { size: 1.16, X: norm([1, 0, 0.25]), Z: norm([-0.25, 0, 1]) }) }
    },
  },
}
