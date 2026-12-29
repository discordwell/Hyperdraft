// The people of the story who are not strivers by the dozen: Bryce and Tess. And things people push and hold.
import { common } from './base.js'; 
import { add, mul, norm, apply, sub } from './math.js'; import { toLab, hexRgb } from './colour.js'
const lab = (h) => toLab(hexRgb(h)), all = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, lab(v)]))
const line = (f, g, name, tone, pts, N, B, ch, near = 1.6) => f.r.stroke(pts.map(([h, d]) => f.onTop(N, B, g, h, d, ch)), f.code(name, tone), near, g.name)
const top = (o) => ({ off: 0.5, loose: 0.3, hang: 0.4, bag: 0.2, hem: 3, flare: 0, cuff: 0.3, neckDrop: 1, ...o }), lock = (p, r, o = {}) => ({ p, r, ...o })

export const headphones = (mat = 'phones') => ({ draw(f, N, B) {
  const H = B.head, r = f.r, k = N.headS, at = (x, y, z) => H.at([x * k, y * k, z * k]), q = r.addPart('phones', { mat: f.mat(mat), group: 'phones', line: 0.3, thick: 1.5 }), pts = []
  for (let a = -90; a <= 90; a += 12) { const w = a * Math.PI / 180; pts.push([at(Math.sin(w) * 8.3, 9.4 + Math.cos(w) * 11.0, -1.2), 0.8, 1.2]) }
  f.tube(q, pts, H.m[2], { cols: 6 }); for (const i of [-1, 1]) f.tube(r.addPart('cup' + i, { mat: f.mat(mat), group: 'cup' + i, line: 0.3 }), [[at(i * 6.8, 8.4, -0.8), 3, 3], [at(i * 9.0, 8.4, -0.8), 2.6, 2.6]], H.m[2], { cols: 10 })
} })
// a mower, pushed with both hands: put the hands with MOW below
const box = (f, part, c, X, Y, Z, w, h, d, e = 6) => f.tube(part, [[sub(c, mul(Y, h / 2)), w, d], [add(c, mul(Y, h / 2)), w, d]], Z, { cols: 12, e })
export const mower = (mat = 'mower') => ({ draw(f, N, B, ch) {
  if (!ch.mow) return
  const r = f.r, m = B.base, at = (x, y, z) => add([B.pelvis.o[0], 0, B.pelvis.o[2]], apply(m, [x, y, z])), D = 35
  const deck = r.addPart('deck', { mat: f.mat(mat), group: 'deck', line: 0.5 }), eng = r.addPart('engine', { mat: f.mat('engine'), group: 'engine', line: 0.5 })
  f.tube(deck, [[at(0, 5.4, D - 9), 7.5, 3.4], [at(0, 5.8, D - 4), 8.4, 4.2], [at(0, 5.8, D + 5), 8.4, 4.2], [at(0, 5.0, D + 9), 7, 3.2]], m[1], { cols: 12, e: 3 })
  f.tube(eng, [[at(0, 9, D + 0.5), 4.8, 4.8], [at(0, 14, D + 0.5), 4.6, 4.6], [at(0, 15.4, D + 0.5), 2.4, 2.4]], m[2], { cols: 12, e: 2.6 })
  for (const s of [-1, 1]) for (const z of [-8, 9]) f.tube(r.addPart('wheel' + s + z, { mat: f.mat('tyre'), group: 'wheel' + s + z, line: 0.4 }), [[at(s * 7.6, 3.9, D + z), 4, 4], [at(s * 9.6, 3.9, D + z), 4, 4]], m[2], { cols: 12 })
  const g = r.addPart('bar', { mat: f.mat('bar'), group: 'bar', line: 0.3, thick: 1.7 }), top = [B.arm[0].wrist, B.arm[1].wrist], bag = r.addPart('bag', { mat: f.mat('grassbag'), group: 'bag', line: 0.5 })
  for (const s of [0, 1]) f.tube(g, [[at(s ? 5 : -5, 6, D - 8), 0.7], [add(top[s], mul(m[2], 3)), 0.7]], m[1], { cols: 6 })
  f.tube(g, [[add(top[0], add(mul(m[2], 3), mul(m[0], -2))), 0.8], [add(top[1], add(mul(m[2], 3), mul(m[0], 2))), 0.8]], m[1], { cols: 6 })
  f.tube(bag, [[at(0, 7, D - 19), 5.2, 3.4], [at(0, 7.6, D - 10), 5.6, 4.4]], m[1], { cols: 10, e: 3 })
} })
export const MOW = (c, w = 1) => { for (const i of [0, 1]) { const s = i ? 1 : -1; c.arm[i] = { w, at: (B, N) => { const m = B.base, d = apply(m, [-s * 0.15, 0.1, 1]); return { p: add([B.pelvis.o[0], N.ankle + (N.thigh + N.shin) * 1.02, B.pelvis.o[2]], apply(m, [s * 6, 3, 9.5])), d, n: apply(m, [0, -1, 0.1]), pole: apply(m, [s * 0.6, -0.6, -0.8]), curl: 85, thumb: 0.1 } } } } c.bend += 7 * w; c.mow = true }

export const CAST = {
  bryce: { name: 'Bryce', make(mow = false) {
    const p = common(0.75), N = { ...p.N,
      thigh: 22, shin: 21, slack: 0.008, stance: 6, footOut: 14, foot: 12.8, handS: 1.25, hipFwd: 0.2, pelTilt: 3, bendLow: -3, bendMid: 1, bendUp: 3, neckF: 10, waistH: 8, chestH: 18.4, shoulderH: 27.4, neckH: 31, neckL: 6.8,
      hipsW: 7.6, waistW: 6.7, chestW: 10.8, chestD: 1.7, belly: 0, shW: 11.4, shUp: 1, shFwd: 0.2, delt: 1.26, armU: 15.4, armF: 13.8, armR: 3.7, foreR: 2.8, neckR: 3.9, curl: 40, armOut: 0.3, thighR: 5.6, kneeR: 3.6, calfR: 4.1,
      jawW: 0.7, chinW: 0.8, chinF: 0.5, chinY: -0.4, cheek: -0.1, jowl: 0, browR: 0.3, nose: 0.4, noseDrop: -0.3, lid: 1.05, bags: 0, browT: 0.45, browY: 0.7, browA: 0.1, mouthW: 2.4, smile: 1, lipShade: 1, beard: 0, moustache: 0, stubble: 0.12, neckBeard: 0, headPitch: -3 }
    return { N, contrast: { skin: 0.9 }, hair: { ext: [48, 56, 80, 104, 116], thick: [2.4, 2.0, 0.8, 0.9, 1.0], top: 2.4, strand: 0.1, back: 0.8, locks: [
        lock([[-2.6, 16.4, 5.2], [-3.0, 20.6, 6.6], [-1.0, 21.4, 3.6], [1.6, 19.4, -1.0]], [1.4, 2.1, 0.8]), lock([[0.6, 16.6, 5.6], [1.4, 21.4, 7.0], [3.6, 21.0, 3.6], [4.8, 18.4, -0.6]], [1.5, 2.2, 0.8]), lock([[3.6, 16, 4.6], [5.4, 19, 5.2], [6.4, 17.6, 2], [6.2, 15, -1.6]], [1.1, 1.5, 0.6]), lock([[-4.2, 16, 4], [-6.2, 18.2, 3.4], [-6.6, 16.6, 0], [-6.4, 14, -3]], [1.1, 1.5, 0.6])] },
      wear: { top: [top({ name: 'tee', mat: 'tee', sleeve: 0.3, off: 0.25, loose: 0.1, hang: 0.2, bag: 0.12, hem: 2.4, neckDrop: 1.4, detail(f, N, B, g, ch) { line(f, g, 'stripe', 3, [[N.chestH + 2, -70], [N.chestH - 1, -40]], N, B, ch); line(f, g, 'stripe', 3, [[N.chestH + 2, 70], [N.chestH - 1, 40]], N, B, ch) } })],
        pants: { mat: 'shorts', off: 0.4, thigh: 0.7, knee: 1.0, hem: 1, bag: 0.15, sag: 0, long: 0, short: 0.4 }, shoes: { mat: 'runner', soleMat: 'runsole', sole: 1.8, toe: 0.2, laces: 'stripe', tones: [0.2, 0.75, 2] }, extra: [headphones(), ...(mow ? [mower()] : [])] },
      colours: { ...p.colours, ...all({ skin: '#cf9468', hair: '#3f2c26', beard: '#3f2c26', stubble: '#b88560', brow: '#33241f', lash: '#33241f', iris: '#3f6f86', lip: '#b56a58', bags: '#cf9468', tee: '#e2704a', shorts: '#3d4664', stripe: '#f2ead8', sock: '#f0ece2', runner: '#d9e04a', runsole: '#f2efe6', phones: '#e9e4da', mower: '#c8402f', engine: '#4a4a52', tyre: '#3a383e', bar: '#5a5a62', grassbag: '#55585a' }) } } } },
  tess: { name: 'Tess', make() {
    const p = common(0.5), N = { ...p.N,
      thigh: 20, shin: 19, slack: 0.012, hipW: 4.6, stance: 5.2, footOut: 16, foot: 11.4, handS: 1.14, hipFwd: 0.6, pelTilt: 1, bendLow: 0, bendMid: 3, bendUp: 7, neckF: 17, waistH: 8, chestH: 17, shoulderH: 24.8, neckH: 28.4, neckL: 6.4,
      hipsW: 8.7, waistW: 7.0, chestW: 8.4, chestD: 1.3, belly: 0.4, butt: 0.9, shW: 9.0, shUp: 0.3, shFwd: 0.6, delt: 1.14, armU: 14, armF: 12.8, armR: 2.7, foreR: 2.2, neckR: 2.9, curl: 30, armOut: 0.18, palmBack: 0.3,
      headS: 0.98, jawW: -0.55, chinW: -0.3, chinF: -0.2, chinY: 0.2, cheek: 0.5, jowl: 0, browR: 0, nose: 0.4, noseDrop: 0.1, lid: 0.98, bags: 0.55, browT: 0.35, browY: 0.4, browA: 0.2, mouthW: 2.0, smile: 0.25, lipShade: 0, beard: 0, moustache: 0, stubble: 0, neckBeard: 0, headPitch: 0, faceLit: 1 }
    const curl = (x, y, z, w = 2.2) => lock([[x * 0.8, y + 1.6, z * 0.8], [x * 1.12, y + 1.6, z], [x * 1.2, y - 1.4, z * 1.05], [x * 0.95, y - 2.6, z * 1.1]], [w * 0.8, w, w * 0.5])
    return { N, contrast: { skin: 0.9 }, hair: { ext: [50, 60, 104, 128, 136], thick: [2.2, 2.4, 2.4, 2.6, 2.6], top: 2.6, strand: 0.16, back: 0.6, tones: [0.3, 0.8, 2], locks: [curl(-3.4, 17, 5.6), curl(3.2, 17.4, 5.8), curl(0.2, 18.6, 5.6, 2.4), curl(-6.6, 14, 2.6), curl(6.6, 14, 2.6), curl(-8, 9.6, 0.4, 2.5), curl(8, 9.6, 0.4, 2.5), curl(-7.6, 5, -1.4, 2.6), curl(7.6, 5, -1.4, 2.6), curl(-4.6, 4, -7, 2.8), curl(4.6, 4, -7, 2.8), curl(0, 3.4, -8, 2.8)] },
      wear: { top: [top({ name: 'shirt', mat: 'shirt', collar: 2.2, collarOut: 0.7, collarGap: 16, hem: 2 }), top({ name: 'uniform', mat: 'uniform', lining: 'uniform', open: true, gapLow: 16, gapMid: 12, gapTop: 16, gapNeck: 38, off: 1.5, loose: 0.6, hang: 0.5, bag: 0.35, hem: 3.6, rib: 0.4, neckDrop: 1.8, collar: 2.8, collarOut: 1.4, collarGap: 34, cuff: 0.8, ribMat: 'braid',
          detail(f, N, B, g, ch) { for (const d of [-1, 1]) line(f, g, 'uniform', 1, [[N.chestH, d * 34], [N.chestH, d * 58]], N, B, ch); line(f, g, 'braid', 3, [[N.chestH + 2, 34], [N.chestH + 2, 46]], N, B, ch); line(f, g, 'braid', 3, [[N.chestH + 1, 34], [N.chestH + 1, 46]], N, B, ch) } })],
        pants: { mat: 'slacks', off: 0.4, thigh: 0.4, knee: 0.5, hem: 0.9, bag: 0.25, sag: 0, long: 0.6 }, shoes: { mat: 'shoe', soleMat: 'shoesole', sole: 1.4, toe: 0.1 }, extra: [] },
      colours: { ...p.colours, ...all({ skin: '#c08a66', hair: '#8c3f2c', stubble: '#c08a66', beard: '#8c3f2c', brow: '#5e2c22', lash: '#3c2220', iris: '#4f6a44', lip: '#b5493f', bags: '#a9745a', shirt: '#b9cbd6', uniform: '#34506e', braid: '#d8b45a', slacks: '#3f4152', shoe: '#43383a', shoesole: '#2f2a2e', dark: '#33303a', busSeat: '#7a4a5c', steelSeat: '#8b9098', busSide: '#c79a45', busStripe: '#8c4a3c', busIn: '#4a4654', busGlass: '#7f95a6' }) } } } },
}
// somebody we know already, behind a mower
export const mowing = (make, colour) => { const p = make(); p.wear = { ...p.wear, extra: [...(p.wear.extra || []), mower()] }; p.colours = { ...p.colours, ...all({ mower: colour, engine: '#4a4a52', tyre: '#3a383e', bar: '#5a5a62', grassbag: '#55585a' }) }; return p }
