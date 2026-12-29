// Everybody else, out of the same rig: other numbers, other clothes. Nothing here draws anything the hero could not wear.
import { common } from './base.js'
import { add, mul, norm } from './math.js'
import { toLab, hexRgb } from './colour.js'
const lab = (h) => toLab(hexRgb(h)), all = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, lab(v)]))
const line = (f, g, name, tone, pts, N, B, ch, near = 1.6) => f.r.stroke(pts.map(([h, d]) => f.onTop(N, B, g, h, d, ch)), f.code(name, tone), near, g.name)
const top = (o) => ({ off: 0.6, loose: 0.4, hang: 0.4, bag: 0.25, hem: 3, flare: 0, cuff: 0.3, neckDrop: 1, ...o })
const pants = (o) => ({ off: 0.4, thigh: 0.4, knee: 0.5, hem: 0.8, bag: 0.25, sag: 0, long: 0.6, ...o })
const lock = (p, r, o = {}) => ({ p, r, ...o })

// ---- things anybody can wear
export const lanyard = (g) => ({ after(f, N, B, ch, person) {
  const G = person.wear.top[person.wear.top.length - 1], low = N.waistH + 5
  line(f, G, 'strap', 2, [[N.neckH - 3, -24], [N.chestH + 1, -14], [low + 2, -2]], N, B, ch); line(f, G, 'strap', 2, [[N.neckH - 3, 24], [N.chestH + 1, 14], [low + 2, 2]], N, B, ch)
  const c = f.onTop(N, B, G, low, 0, ch, 0.8), x = Math.floor(f.r.sx(c)), y = Math.floor(f.r.sy(c)), z = f.r.sz(c)
  for (let b = 0; b < 6; b++) for (let a = -2; a < 3; a++) f.r.put(x + a, y + b, z, a === -2 || a === 2 || b === 0 || b === 5 ? f.code('badge', 0) : b === 2 || (b === 3 && a < 1) ? f.code('strap', 2) : f.code('badge', 3), 2.5)
} })
export const glasses = (dark) => ({ after(f, N, B) {
  const r = f.r, H = B.head, s = N.headS, yaw = H.yaw * Math.PI / 180, at = (x, y, z) => { const p = H.at([x * s, y * s, z * s]); return [Math.floor(r.sx(p)), Math.floor(r.sy(p)), r.sz(p)] }, ink = f.code('frame', dark ? 0 : 1); let last = null
  for (const k of [-1, 1]) {
    const face = Math.cos(yaw + k * 0.42); if (face < 0.12) continue
    const [x, y, z] = at(k * 2.95, 9, 6), w = face > 0.62 ? 3 : 2, x0 = w === 3 ? x - 1 : yaw > 0 ? x - 1 : x, put = (a, b, c) => r.put(a, b, z, c, 4)
    if (dark) { for (let i = -1; i <= w; i++) for (let j = -1; j < 2; j++) if (!((i === -1 || i === w) && j === 1)) put(x0 + i, y + j, j === 0 && i === 0 ? f.code('frame', 3) : ink) }
    else { for (let i = 0; i < w; i++) put(x0 + i, y + 1, ink); put(x0 - 1, y, ink); put(x0 - 1, y - 1, ink); put(x0 + w, y, ink); put(x0 + w, y - 1, ink) }
    if (last && x0 - 1 > last[0]) for (let a = last[0]; a < x0 - 1; a++) put(a, y - 1, ink); last = [x0 + w, y]
  }
  const [ex, ey, ez] = at(-6.7, 9.4, 1.5), [bx, by, bz] = at(-4.8, 9.4, 5); r.stroke([H.at([-5.4 * s, 9.6 * s, 4.4 * s]), H.at([-6.8 * s, 9.4 * s, 0])], ink, 3)
} })
export const tie = { draw(f, N, B, ch) {
  const q = f.r.addPart('tie', { mat: f.mat('tie'), group: 'tie', line: 0.2 }), P = (h, l = 1.0) => B.surface(h, 0, l)
  f.tube(q, [[P(N.neckH - 2.6), 1.0, 0.6], [P(N.chestH), 1.7, 0.6], [P(N.waistH + 1), 2.1, 0.6], [P(N.waistH - 2), 0.8, 0.5]], B.base[2], { cols: 6, e: 4 })
} }
const shirt = (o = {}) => top({ name: 'shirt', mat: 'shirt', collar: 2.2, collarOut: 0.7, collarGap: 14, neckDrop: 1.2, detail(f, N, B, g, ch) { line(f, g, 'shirt', 1, [[N.neckH - 3, 0], [N.waistH, 0], [-1, 0]], N, B, ch, 1.2) }, ...o })

// ---- three of them
export const PEOPLE = {
  clerk: { name: 'the office worker', make() {
    const p = common(0.5), N = { ...p.N,
      thigh: 19, shin: 18, slack: 0.012, hipW: 4.6, stance: 4.2, footOut: 14, foot: 11, handS: 1.08, hipFwd: 0.4, pelTilt: 2, bendLow: 0, bendMid: 3, bendUp: 8, neckF: 22, waistH: 8, chestH: 17, shoulderH: 24, neckH: 27.4, neckL: 6.4,
      hipsW: 8.8, waistW: 7.0, chestW: 7.8, chestD: 1.0, belly: 0.9, bellyH: 4, butt: 1, shW: 8.2, shUp: 0, shFwd: 1, delt: 1.1, armU: 13.4, armF: 12.2, armR: 2.4, foreR: 2.0, neckR: 2.8, curl: 25, armOut: 0.16, palmBack: 0.4,
      headS: 0.97, jawW: -0.8, chinW: -0.5, chinF: -0.5, chinY: 0.5, cheek: 0.5, jowl: 0, browR: -0.2, nose: 0.1, noseDrop: 0, lid: 1, bags: 0.5, browT: 0.1, browY: 0.7, browA: -0.4, mouthW: 1.7, smile: 0.1, lipShade: 0, beard: 0, moustache: 0, stubble: 0, neckBeard: 0, headPitch: 1 }
    return { N, contrast: { skin: 0.9 }, hair: { ext: [52, 66, 128, 138, 142], thick: [1.6, 1.9, 2.5, 2.4, 2.4], top: 1.5, strand: 0.08, back: 0, tones: [0.3, 0.86, 2], locks: [
        lock([[1.5, 17.6, 3.2], [-2.5, 18.2, 6.4], [-6.0, 15.6, 6.0], [-7.6, 11, 3.6]], [1.4, 1.9, 1.2]), lock([[1.5, 17.6, 3.2], [4.6, 17.4, 5.8], [7.2, 14.6, 4.6], [7.8, 10.6, 3.2]], [1.4, 1.7, 1.1]),
        lock([[-7.4, 11, 1.8], [-8.4, 7, 2], [-8.0, 4, 2.4], [-6.2, 2.2, 3.2]], [1.9, 2.1, 0.8]), lock([[7.4, 11, 1.8], [8.4, 7, 2], [8.0, 4, 2.4], [6.2, 2.2, 3.2]], [1.9, 2.1, 0.8])] },
      wear: { top: [shirt({ hem: 3, loose: 0.3 }), top({ name: 'cardigan', mat: 'cardigan', open: true, gapLow: 26, gapMid: 18, gapTop: 22, gapNeck: 46, off: 1.4, loose: 0.7, hang: 0.5, bag: 0.45, hem: 9, rib: 0.4, flare: 0, neckDrop: 2.4, detail(f, N, B, g, ch) { for (const d of [-1, 1]) line(f, g, 'cardigan', 1, [[-3, d * 56], [-3, d * 32]], N, B, ch) } })],
        pants: pants({ mat: 'trousers', hem: 1.4, thigh: 0.5 }), shoes: { mat: 'flats', soleMat: 'flatSole', sole: 0.9, toe: -0.2 }, extra: [lanyard(), glasses()] },
      colours: { ...p.colours, ...all({ skin: '#9c6848', hair: '#33272c', stubble: '#9c6848', beard: '#2f2428', brow: '#2f2428', lash: '#221a1e', lip: '#944746', bags: '#8c5b42', shirt: '#dfe2dc', cardigan: '#b9873f', trousers: '#4d5670', flats: '#7c4038', flatSole: '#4a3a36', strap: '#3f7f8a', badge: '#efe9d8', frame: '#c8644a' }) } } } },
  exec: { name: 'the executive', make() {
    const p = common(0.7), N = { ...p.N,
      thigh: 23, shin: 22, slack: 0.006, stance: 5.8, footOut: 16, foot: 13, handS: 1.2, hipFwd: 1.2, pelTilt: -3, bendLow: -2, bendMid: 3, bendUp: 6, neckF: 16, waistH: 8, chestH: 18, shoulderH: 27, neckH: 30.5, neckL: 7.4,
      hipsW: 7.6, waistW: 7.0, chestW: 9.2, chestD: 0.4, belly: 0.2, shW: 9.8, shUp: 0.8, shFwd: 0.4, delt: 1.12, armU: 16, armF: 14.4, armR: 2.7, foreR: 2.3, neckR: 3.3, curl: 30, armOut: 0.18, palmBack: 0.2,
      jawW: 0.1, chinW: 0.7, chinF: 0.4, chinY: -0.6, cheek: -0.2, jowl: 0, browR: 0.1, nose: 0.8, noseDrop: 0, lid: 0.95, bags: 0, browT: 0.3, browY: 0.8, browA: 0, mouthW: 2.5, smile: 0.9, lipShade: 1, beard: 0, moustache: 0, stubble: 0.0, neckBeard: 0, headPitch: -5 }
    return { N, contrast: { skin: 0.9 }, hair: { ext: [50, 56, 82, 104, 116], thick: [1.6, 1.4, 0.6, 0.7, 0.9], top: 1.6, strand: 0.06, back: 0.4, locks: [
        lock([[-3.4, 16.6, 4.6], [-1.6, 19.6, 6.0], [1.8, 19.6, 4.6], [4.6, 17.2, 1.8]], [1.0, 1.7, 0.7]), lock([[-3.6, 16.8, 2.4], [-1.6, 20.0, 2.8], [2.2, 20.0, 1.0], [5.0, 17.0, -2.4]], [1.1, 1.7, 0.7]), lock([[-4.4, 16, 3.8], [-5.8, 15.4, 2.2], [-6.6, 13.6, 0], [-6.8, 12, -2.4]], [0.7, 0.9, 0.4])] },
      wear: { top: [shirt({ sleeve: 1, bag: 0.35 }), top({ name: 'vest', mat: 'vest', open: true, noSleeves: true, keepUnder: true, gapLow: 5, gapMid: 5, gapTop: 14, gapNeck: 30, off: 1.7, loose: 0.3, hang: 0.4, bag: 0.35, hem: 3.4, rib: 0.3, neckDrop: 1.4, collar: 3.2, collarOut: 1.0, collarGap: 34, lining: 'vestIn',
          detail(f, N, B, g, ch) { line(f, g, 'vest', 1, [[N.chestH - 1, -30], [N.chestH - 1, -58]], N, B, ch); for (const d of [-1, 1]) line(f, g, 'vest', 1, [[1, d * 40], [6, d * 62]], N, B, ch) } })],
        pants: pants({ mat: 'chinos', thigh: 0.2, knee: 0.1, hem: 0.2, long: -1.5, bag: 0.15, belt: true, beltMat: 'beltM' }), shoes: { mat: 'whites', soleMat: 'sole', sole: 1.6, toe: 0.1, tones: [0.2, 0.7, 2] }, extra: [] },
      colours: { ...p.colours, ...all({ skin: '#dba887', hair: '#a9854f', beard: '#a9854f', stubble: '#dba887', brow: '#94713f', lash: '#5a4030', lip: '#b8705c', bags: '#dba887', shirt: '#a9c3d8', vest: '#4a5566', vestIn: '#39414f', chinos: '#b39a74', beltM: '#6b4630', whites: '#dcdcd6', sole: '#f0ede2' }) } } } },
  owner: { name: 'the owner', make() {
    const p = common(0.6), N = { ...p.N,
      thigh: 18.5, shin: 17.5, slack: 0.01, hipW: 5.2, stance: 5.4, footOut: 20, foot: 11.4, handS: 1.12, hipFwd: 1.6, pelTilt: -2, bendLow: -3, bendMid: 4, bendUp: 8, neckF: 18, waistH: 8, chestH: 17, shoulderH: 24.5, neckH: 27.4, neckL: 5.6,
      hipsW: 10.4, waistW: 9.8, chestW: 9.8, chestD: 2.0, belly: 3.2, bellyH: 6, butt: 1.2, shW: 9.2, shUp: 0.2, shFwd: 0.4, delt: 1.14, armU: 13.6, armF: 12.4, armR: 3.2, foreR: 2.5, neckR: 3.7, curl: 30, armOut: 0.3, palmBack: 0.3,
      headS: 1, jawW: 0.1, chinW: -0.1, chinF: -0.2, chinY: 0.2, cheek: 0.6, jowl: 0.9, browR: 0, nose: 0.5, noseDrop: 0.2, lid: 0.9, bags: 0.6, browT: 0.1, browY: 1, browA: 0.2, mouthW: 1.8, smile: -0.2, lipShade: 1, beard: 0, moustache: 0, stubble: 0, neckBeard: 0, headPitch: -7 }
    return { N, contrast: { skin: 0.9, hair: 0.8 }, hair: { ext: [50, 58, 92, 112, 118], thick: [2.8, 2.8, 1.9, 2.2, 2.4], top: 3.6, strand: 0.12, back: 1.2, tones: [0.34, 0.86, 2], locks: [
        lock([[-1, 16.6, 5.6], [-3.2, 20.4, 6.2], [-6.2, 20.8, 2], [-6.4, 18, -3.6]], [1.7, 2.2, 1.0]), lock([[1, 16.8, 5.6], [2, 21.6, 6], [1, 22.6, 1], [0, 20.6, -4]], [1.8, 2.4, 1.2]), lock([[3.4, 16.2, 4.8], [5.4, 19.8, 4.6], [5.6, 19.6, 0], [4, 18, -4]], [1.5, 2, 1]), lock([[-1, 20, -4], [0, 24, -5.4], [2, 24, -7.4], [1, 19, -8.4]], [2.4, 3.2, 1.6])] },
      wear: { top: [top({ name: 'shirt', mat: 'silk', hem: 6, bag: 0.4, loose: 0.8, neckDrop: 2.4 }), top({ name: 'coat', mat: 'camel', lining: 'camelIn', open: true, gapLow: 38, gapMid: 30, gapTop: 30, gapNeck: 48, off: 2.0, loose: 1.0, hang: 0.7, bag: 0.35, hem: 27, flare: 3.4, cuff: 1.6, ribMat: 'fur', neckDrop: 2 }),],
        pants: pants({ mat: 'dark', hem: 1.6, thigh: 0.4 }), shoes: { mat: 'heel', soleMat: 'heelSole', sole: 2.2, toe: -0.3 },
        extra: [{ draw(f, N, B, ch) { // a great collar of fur
          const k = B.at(N.neckH - 2.4), u = f.trunk(N, N.neckH), q = f.r.addPart('fur', { mat: f.mat('fur'), group: 'fur', line: 0.4 }), pts = []
          for (let d = 26; d <= 334; d += 14) { const t = d * Math.PI / 180, low = Math.max(0, Math.cos(t)); pts.push([add(k.o, add(mul(k.m[0], Math.sin(t) * (u.w + 3.0)), add(mul(k.m[2], Math.cos(t) * (u.f + 3.2)), mul(k.m[1], 1.6 - low * 5.5)))), 3.0 + 0.5 * Math.sin(d * 0.9), 2.7]) }
          f.tube(q, pts, [0, 1, 0], { cols: 8 }) },
          after(f, N, B, ch, person) { for (let d = -40; d <= 40; d += 10) { const p = f.onTop(N, B, person.wear.top[0], N.neckH - 4.6 - 2 * Math.cos(d / 25), d, ch, 0.6); f.r.put(f.r.sx(p) - 0.5, f.r.sy(p) - 0.5, f.r.sz(p), f.code('pearl', 3), 2) } } }, glasses(true)] },
      colours: { ...p.colours, ...all({ skin: '#e0b596', hair: '#c9c6c4', beard: '#c9c6c4', stubble: '#e0b596', brow: '#8d8784', lash: '#4a4044', lip: '#b23f45', bags: '#c4957c', silk: '#7c4a5e', camel: '#c39a66', camelIn: '#8a5d3c', fur: '#efe4cf', dark: '#4a4450', heel: '#a03c3c', heelSole: '#3a2c30', pearl: '#efe9dc', frame: '#2f2a38' }) } } } },
}
