// What he finds: two things for each of the five places. put() changes what a person wears.
import { mix, smooth, clamp, add, mul, apply, norm, sub } from './math.js'
import { toLab, hexRgb } from './colour.js'
const lab = (h) => toLab(hexRgb(h)), s = (t, a, b) => mix(a, b, smooth(t))
const line = (f, g, name, tone, pts, N, B, ch, near = 1.6) => f.r.stroke(pts.map(([h, d]) => f.onTop(N, B, g, h, d, ch)), f.code(name, tone), near, g.name)
const colours = (p, o) => { for (const k in o) p.colours[k] = lab(o[k]) }

export const scarf = (mat, tail = true) => ({ draw(f, N, B, ch) {
  const r = f.r, k = B.at(N.neckH - 0.6), u = f.trunk(N, N.neckH), q = r.addPart('scarf', { mat: f.mat(mat), group: 'scarf', line: 0.4 }), pts = []
  for (let d = 0; d <= 360; d += 20) { const t = d * Math.PI / 180; pts.push([add(k.o, add(mul(k.m[0], Math.sin(t) * (u.w + 1.2)), add(mul(k.m[2], Math.cos(t) * (u.f + 1.3)), mul(k.m[1], 0.6 - Math.cos(t) * 1.6)))), 1.9, 1.7]) }
  f.tube(q, pts, [0, 1, 0], { cols: 8, start: false, end: false })
  if (tail) { const z = r.addPart('scarf tail', { mat: f.mat(mat), group: 'scarf tail', line: 0.4 }); const at = (h, d, l) => B.surface(h, d, l); f.tube(z, [[at(N.neckH - 3.5, -14, 0.8), 1.7, 1.0], [at(N.neckH - 8, -16, 0.7), 2.1, 0.8], [add(at(N.neckH - 14, -15, 0.7), mul(ch.sway, 0.2)), 2.3, 0.7]], B.base[2], { cols: 8, e: 3 }) }
} })

// ---- the fifteen pieces of the game (its content/gear.ts). Loud, and borrowed: they look it at first. `own`: his from the start.
const headRing = (H, k, lean = 0.28) => (y, w, zf, zb, dz = 0) => ({ c: H.at([0, y * k, ((zf - zb) / 2 + dz) * k]), X: H.m[0], Z: norm(add(H.m[2], mul(H.m[1], lean))), w: w * k, f: (zf + zb) / 2 * k, b: (zf + zb) / 2 * k, e: 2.1 })
const flat = (p) => { p.hair.thick = p.hair.thick.map((x) => Math.min(x, 1.4)); p.hair.top = Math.min(p.hair.top, 1.2); p.hair.locks = p.hair.locks.filter((_, i) => i > 2 && i < 7) }
const part = (f, name, mat, o) => f.r.addPart(name, { mat: f.mat(mat), group: name, line: 0.4, ...o })
// one broad stripe down the side of each leg
const stripe = (mat) => (u) => (Math.abs(((u + 0.5) % 1) - 0.5) < 0.5 && (Math.abs(u - 0.25) < 0.055 || Math.abs(u - 0.75) < 0.055) ? { mat } : null)
export const GEAR = {
  dish: { place: 'gloves', stop: 5, own: true, name: 'Dish Gloves', put(p) { p.wear.gloves = { mat: 'dish', cuff: 6.5, wide: 1.5, cuffMat: 'dish' }; colours(p, { dish: '#e2799a' }) } },
  boots: { place: 'feet', stop: 11, own: true, name: 'Rubber Boots', put(p) { colours(p, { rubber: '#e0b43c', rubberSole: '#8a6a34' }); p.wear.shoes = { mat: 'rubber', soleMat: 'rubberSole', rimMat: 'rubber', sole: 1.6, toe: 0.8, shaft: 12, wide: 1.9, tones: [0.3, 0.7, 0.95] }; p.wear.pants = { ...p.wear.pants, long: -7.5, hem: 0.1, bag: p.wear.pants.bag * 0.5, cuff: 0 } } },
  helmet: { place: 'head', stop: 16, own: true, name: 'Old Bike Helmet', put(p) {
    colours(p, { shell: '#4f8f9c', shellDark: '#e9e2d0', strapH: '#3a3640' }); flat(p)
    p.wear.extra.push({ draw(f, N, B) { const H = B.head, k = N.headS, R = headRing(H, k, 0.2)
      f.loft(part(f, 'helmet', 'shell', { paint: (u, v) => { const a = Math.abs(((u * 2) % 1) - 0.5) * 2, q = Math.abs(u - 0.5); return v > 0.16 && v < 0.86 && (q < 0.035 || Math.abs(q - 0.12) < 0.03 || Math.abs(q - 0.22) < 0.03 || Math.abs(q - 0.34) < 0.03) ? { mat: f.mat('strapH') } : v < 0.12 ? { mat: f.mat('shellDark') } : null } }), [R(12.6, 8.6, 8.8, 8.8), R(14, 8.8, 8.9, 9.2), R(16.6, 8.4, 8.0, 9.4), R(19, 7.2, 6.2, 8.8), R(21, 5.0, 3.6, 7.2), R(22.2, 2.0, 0.6, 4.2)], 24)
    }, after(f, N, B) { const H = B.head, k = N.headS, at = (x, y, z) => H.at([x * k, y * k, z * k]), c = f.code('strapH', 2); for (const s of [-1, 1]) { f.r.stroke([at(s * 6.9, 12.4, 2.4), at(s * 6.4, 6, 1.6), at(s * 3.6, 0.6, 3.6)], c, 2.2); f.r.stroke([at(s * 7, 12.4, -3), at(s * 6.4, 6, 1.6)], c, 2.2) } } }) } },
  robe: { place: 'torso', stop: 21, own: true, name: 'Bathrobe', put(p, t) {
    colours(p, { robe: '#e4b9a8', robeIn: '#c08f80', robeTrim: '#f2e2d2', cord: '#c2664f' })
    p.wear.top[1] = { ...p.wear.top[1], hem: Math.min(5, p.wear.top[1].hem) }
    p.wear.top.push({ name: 'robe', mat: 'robe', lining: 'robeIn', open: true, gapLow: 30, gapMid: 5, gapTop: 17, gapNeck: 34, off: 1.9, loose: s(t, 1.4, 0.5), hang: s(t, 0.8, 0.35), bag: s(t, 0.8, 0.35), hem: 25, flare: 2.4, cuff: 1.5, ribMat: 'robeTrim', neckDrop: 1.6, collar: 2.6, collarMat: 'robeTrim', collarOut: 1.8, collarGap: 26,
      detail(f, N, B, g, ch) { for (const d of [-1, 1]) { line(f, g, 'robeTrim', 3, [[N.shoulderH - 2, d * 30], [N.chestH, d * 20], [N.waistH + 1, d * 7]], N, B, ch); line(f, g, 'robeTrim', 2, [[N.shoulderH - 2, d * 36], [N.chestH, d * 26], [N.waistH + 1, d * 13]], N, B, ch) }
        for (const h of [N.waistH - 1, N.waistH - 2.2]) line(f, g, 'cord', 2, Array.from({ length: 13 }, (_, i) => [h, -96 + i * 16]), N, B, ch); const k = f.onTop(N, B, g, N.waistH - 2, 9, ch, 1); f.r.stroke([k, add(k, [1, -8, 0.5])], f.code('cord', 2), 4); f.r.stroke([k, add(k, [-2, -6.5, 0.5])], f.code('cord', 1), 4) } }) } },
  track: { place: 'pants', stop: 26, own: true, name: 'Track Pants', put(p, t) { colours(p, { track: '#5c4a86', trackLine: '#e6d36a' }); p.wear.pants = { ...p.wear.pants, mat: 'track', cuff: 0, thigh: s(t, 1.1, 0.5), knee: s(t, 1.2, 0.7), hem: p.wear.shoes.shaft > 8 ? 0.2 : s(t, 1.4, 0.9), bag: s(t, 0.8, 0.3), sag: s(t, 1.8, 0), paintMat: 'trackLine' } } },
  visor: { place: 'head', stop: 31, name: 'Golf Visor', put(p) { colours(p, { visor: '#f0ead8', visorUnder: '#5fa05c' }); p.wear.extra.push({ draw(f, N, B) { const H = B.head, k = N.headS, R = headRing(H, k, 0.16)
    f.loft(part(f, 'visor', 'visor'), [R(11.8, 7.3, 7.3, 7.9), R(14.0, 7.5, 7.4, 8.1)], 22)
    const P = new Float32Array(3 * 9 * 3); for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { const a = (-72 + c * 18) * Math.PI / 180, z = 1 + r * 0.42 * Math.max(0, Math.cos(a)) ** 0.6, q = H.at([Math.sin(a) * 7.6 * (1 + r * 0.05) * k, (12.4 - r * 0.9) * k, Math.cos(a) * 7.6 * z * k - 0.2]); P.set(q, (r * 9 + c) * 3) } f.r.net(P, 3, 9, false, part(f, 'peak', 'visor', { line: 0.2, inside: part(f, 'peak under', 'visorUnder', { bias: -0.2 }) })) } }) } },
  fleece: { place: 'torso', stop: 36, name: 'Fleece Vest', put(p, t) { colours(p, { fleece: '#8c4a5e', fleeceIn: '#5f3442', zip: '#e4d9c4' }); p.wear.top[1] = { ...p.wear.top[1], hem: Math.min(5, p.wear.top[1].hem) }
    p.wear.top.push({ name: 'fleece', mat: 'fleece', lining: 'fleeceIn', open: true, noSleeves: true, keepUnder: true, gapLow: 5, gapMid: 5, gapTop: 9, gapNeck: 26, off: 2.0, loose: s(t, 1.0, 0.4), hang: s(t, 0.8, 0.4), bag: s(t, 0.5, 0.3), hem: 3.8, rib: 0.3, flare: 0, neckDrop: 1.4, collar: 3.4, collarOut: 1.0, collarGap: 28, detail(f, N, B, g, ch) { line(f, g, 'fleece', 0, [[N.chestH, 30], [N.chestH, 54]], N, B, ch); for (const d of [-1, 1]) line(f, g, 'fleece', 1, [[1, d * 42], [6, d * 64]], N, B, ch); for (const h of [0, 5, 10, 15]) f.r.stroke([f.onTop(N, B, g, h, f.gapAt(N, g, h) + 3, ch)], f.code('zip', 3), 1.8) } }) } },
  jacket: { place: 'torso', stop: 40, name: 'Work Jacket', put(p, t) {
    colours(p, { canvas: '#b98a42', canvasIn: '#6e5a44', button: '#e4d8b4', corduroy: '#6a4a36' })
    p.wear.top[1] = { ...p.wear.top[1], hem: Math.min(5.5, p.wear.top[1].hem) }
    p.wear.top.push({ name: 'jacket', mat: 'canvas', lining: 'canvasIn', open: true, gapLow: s(t, 34, 24), gapMid: s(t, 26, 18), gapTop: s(t, 18, 16), gapNeck: 34, off: 1.9, loose: s(t, 1.2, 0.5), hang: s(t, 0.8, 0.4), bag: s(t, 0.7, 0.3), hem: 3.6, flare: 0, cuff: 0.7, ribMat: 'corduroy', neckDrop: 1.4, collar: 3.0, collarMat: 'corduroy', collarOut: 1.6, collarGap: 30,
      detail(f, N, B, g, ch) { for (const d of [-1, 1]) line(f, g, 'canvas', 1, [[N.chestH + 1, d * 34], [N.chestH + 1, d * 62], [N.chestH - 4, d * 60], [N.chestH - 4, d * 36], [N.chestH + 1, d * 34]], N, B, ch); for (const h of [3, 8, 13]) f.r.stroke([f.onTop(N, B, g, h, f.gapAt(N, g, h) + 7, ch)], f.code('button', 3), 1.8) } }) } },
  golf: { place: 'gloves', stop: 43, name: 'One Golf Glove', put(p) { colours(p, { golf: '#eee9dc' }); p.wear.gloves = { mat: 'golf', only: 0, cuff: 1.6, wide: 0.5 } } },
  boat: { place: 'feet', stop: 46, name: 'Boat Shoes', put(p) { colours(p, { boat: '#8c5a3a', boatSole: '#efe8d8', boatLace: '#e6d6b0' }); p.wear.shoes = { mat: 'boat', soleMat: 'boatSole', sole: 1.3, toe: -0.1, laces: 'boatLace', low: true, bareHeel: true, tones: [0.25, 0.8, 2] }; p.wear.pants = { ...p.wear.pants, long: Math.min(p.wear.pants.long, -3), cuff: 0 } } },
  chinos: { place: 'pants', stop: 49, name: 'Pressed Chinos', put(p, t) { colours(p, { chino: '#c97f66', beltG: '#4f6a8c' }); p.wear.pants = { ...p.wear.pants, mat: 'chino', cuff: 0, thigh: s(t, 0.8, 0.35), knee: s(t, 0.7, 0.25), hem: p.wear.shoes.shaft > 8 ? 0.1 : s(t, 0.8, 0.35), bag: s(t, 0.4, 0.12), sag: s(t, 1, 0), belt: true, beltMat: 'beltG', crease: true } } },
  beret: { place: 'head', stop: 52, name: 'Red Beret', put(p) { colours(p, { beret: '#b8352c' }); p.hair.thick = p.hair.thick.map((x) => Math.min(x, 1.7)); p.hair.top = Math.min(p.hair.top, 1.4); p.hair.locks = p.hair.locks.filter((_, i) => i > 2 && i < 7); p.wear.extra.push({ draw(f, N, B) { const H = B.head, k = N.headS, R = headRing(H, k, 0.3), lean = (r, x, y = 0) => ({ ...r, c: add(r.c, add(mul(H.m[0], x * k), mul(H.m[1], y * k))) })
    f.loft(part(f, 'beret', 'beret'), [R(13.2, 7.5, 7.2, 7.8), lean(R(14.6, 8.6, 7.6, 9.4), -0.6), lean(R(16.6, 9.6, 7.8, 10.6), -1.8, -0.6), lean(R(18.8, 8.8, 6.8, 9.8), -2.2, -0.6), lean(R(20.4, 6.2, 4.4, 7.4), -1.9, -0.4), lean(R(21, 1.4, 0.4, 2), -1.4, -0.2)], 22); f.loft(part(f, 'beret band', 'beret', { bias: -0.25 }), [R(12.3, 7.4, 7.2, 7.8), R(13.8, 7.6, 7.4, 8)], 20); const c = H.at([-1.6 * k, 20.6 * k, -1.6 * k]); f.tube(part(f, 'stalk', 'beret', { thick: 1.6 }), [[c, 0.5], [add(c, mul(H.m[1], 1.4)), 0.4]], H.m[2], { cols: 6 }) } }) } },
  driving: { place: 'gloves', stop: 54, name: 'Driving Gloves', put(p) { colours(p, { driving: '#8a5534' }); p.wear.gloves = { mat: 'driving', fingerless: true, cuff: 1.4, wide: 0.5 } } },
  runners: { place: 'feet', stop: 56, name: 'Running Shoes', put(p) { colours(p, { runner: '#e2623c', runSole: '#f0ece0', runLine: '#f4e07a' }); p.wear.shoes = { mat: 'runner', soleMat: 'runSole', sole: 2.0, toe: 0.3, laces: 'runLine', tones: [0.22, 0.76, 2] } } },
  overalls: { place: 'pants', stop: 58, name: 'Overalls', put(p, t) { colours(p, { denim: '#5c7f50', denimSeam: '#e6cf7a', brass: '#d8b25c' }); p.wear.pants = { ...p.wear.pants, mat: 'denim', cuff: 0, thigh: s(t, 1.1, 0.6), knee: s(t, 1.1, 0.7), hem: p.wear.shoes.shaft > 8 ? 0.2 : s(t, 1.3, 0.9), bag: s(t, 0.7, 0.3), sag: s(t, 1, 0) }
    p.wear.bib = { mat: 'denim', seam: 'denimSeam', brass: 'brass' } } },
  // ---- not in the game's list, drawn all the same
  work: { place: 'gloves', spare: true, name: 'Work gloves', put(p) { p.wear.gloves = { mat: 'glove', cuff: 3.4, wide: 1.5, cuffMat: 'gloveCuff' }; colours(p, { glove: '#c99a4a', gloveCuff: '#a5553c' }) } },
  site: { place: 'feet', spare: true, name: 'Site boots', put(p) { p.wear.shoes = { mat: 'boot', soleMat: 'bootSole', sole: 1.9, toe: 0.9, shaft: 5.5, wide: 1.2, laces: 'lace2' }; p.wear.pants = { ...p.wear.pants, long: -3.2, bag: p.wear.pants.bag * 0.6 }; colours(p, { boot: '#a8713f', bootSole: '#6a5546', lace2: '#e0c48c' }) } },
  cap: { place: 'head', spare: true, name: 'Knit cap', put(p) {
    p.colours.cap = lab('#b0563c'); p.hair.thick = p.hair.thick.map((x) => Math.min(x, 1.4)); p.hair.locks = p.hair.locks.filter((_, i) => i > 2 && i < 7)
    p.wear.extra.push({ draw(f, N, B) {
      const H = B.head, k = N.headS, ring = (y, w, zf, zb, dz = 0) => ({ c: H.at([0, y * k, ((zf - zb) / 2 + dz) * k]), X: H.m[0], Z: norm(add(H.m[2], mul(H.m[1], 0.28))), w: w * k, f: (zf + zb) / 2 * k, b: (zf + zb) / 2 * k, e: 2.1 })
      const q = f.r.addPart('cap', { mat: f.mat('cap'), group: 'cap', line: 0.5 }), b = f.r.addPart('cap band', { mat: f.mat('cap'), group: 'cap band', line: 0.4, bias: -0.14 })
      f.loft(q, [ring(13.4, 7.7, 7.4, 8.0), ring(16, 7.5, 6.9, 8.4), ring(18.4, 6.2, 5.2, 7.8), ring(20.2, 4.2, 2.8, 6.4), ring(21.2, 1.8, 0.4, 3.8)], 18)
      f.loft(b, [ring(12.0, 8.0, 7.8, 8.2), ring(13.2, 8.4, 8.1, 8.6), ring(14.8, 8.2, 7.9, 8.6)], 18)
    } }) } },
  cargo: { place: 'pants', spare: true, name: 'Trousers with knee pads', put(p, t) { colours(p, { cargo: '#6b705a', pad: '#4a4c50', beltM: '#5a4030' }); p.wear.pants = { ...p.wear.pants, mat: 'cargo', cuff: 0, thigh: s(t, 1.1, 0.7), knee: s(t, 1.0, 0.7), hem: s(t, 1.0, 0.7), bag: s(t, 0.7, 0.35), sag: s(t, 1.4, 0), pads: true, padMat: 'pad', belt: true, beltMat: 'beltM' } } },
  mitts: { place: 'gloves', spare: true, name: 'Gloves without fingers', put(p) { p.wear.gloves = { mat: 'mitt', fingerless: true, cuff: 2.4, wide: 0.7 }; colours(p, { mitt: '#4e3a36' }) } },
  headset: { place: 'head', spare: true, name: 'Call-centre headset', put(p) {
    colours(p, { set: '#40434c', setPad: '#c2543c' })
    p.wear.extra.push({ draw(f, N, B) {
      const H = B.head, r = f.r, k = N.headS, at = (x, y, z) => H.at([x * k, y * k, z * k]), q = r.addPart('headset', { mat: f.mat('set'), group: 'headset', line: 0.3, thick: 1.6 }), pts = []
      for (let a = -92; a <= 92; a += 12) { const w = a * Math.PI / 180; pts.push([at(Math.sin(w) * 9.0, 10.2 + Math.cos(w) * 10.9, -1.6), 0.75, 1.0]) }
      f.tube(q, pts, H.m[2], { cols: 6 })
      for (const i of [-1, 1]) { f.tube(r.addPart('cup' + i, { mat: f.mat('set'), group: 'cup' + i, line: 0.3 }), [[at(i * 7.2, 8.6, -1.0), 2.5, 2.5], [at(i * 9.0, 8.6, -1.0), 2.2, 2.2]], H.m[2], { cols: 10 }); f.tube(r.addPart('dot' + i, { mat: f.mat('setPad'), group: 'dot' + i, line: 0.2 }), [[at(i * 9.0, 8.6, -1.0), 1.1, 1.1], [at(i * 9.9, 8.6, -1.0), 1.0, 1.0]], H.m[2], { cols: 8 }) }
    }, after(f, N, B) { // the boom: one pixel wide, two at its end
      const H = B.head, k = N.headS, at = (x, y, z) => H.at([x * k, y * k, z * k]), c = f.code('set', 3)
      f.r.stroke([at(-8.4, 6.4, 0.4), at(-7.0, 4.4, 4.2), at(-4.4, 3.6, 7.2)], c, 4); const e = at(-3.6, 3.6, 7.8); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) f.r.put(f.r.sx(e) - 0.5 + a, f.r.sy(e) - 0.5 + b, f.r.sz(e), f.code('set', a ? 0 : 1), 4)
    } }) } },
  tall: { place: 'feet', spare: true, name: 'Tall boots', put(p) { colours(p, { tall: '#4a3630', tallSole: '#2f2a2e', tallRim: '#7a5a44', buckle: '#d8b25c' }); p.wear.shoes = { mat: 'tall', soleMat: 'tallSole', rimMat: 'tallRim', sole: 1.9, toe: 0.5, shaft: 13, wide: 1.6, tones: [0.3, 0.7, 0.93] }; p.wear.pants = { ...p.wear.pants, long: -8, hem: 0.1, bag: p.wear.pants.bag * 0.5 } } },
  coat: { place: 'torso', spare: true, name: 'Long coat', put(p, t) {
    colours(p, { coat: '#3f5a5c', coatIn: '#9a4638', button: '#d8b25c', red: '#c2452f' })
    p.wear.top = [{ ...p.wear.top[0], hem: 3, off: 0.9 }]
    p.wear.top.push({ name: 'coat', mat: 'coat', lining: 'coatIn', open: true, gapLow: 40, gapMid: 26, gapTop: 24, gapNeck: 40, off: 2.0, loose: 0.3, hang: 0.25, bag: 0.22, hem: 31, flare: 3.4, cuff: 1.2, ribMat: 'coat', neckDrop: 1.6, collar: 4.6, collarOut: 2.2, collarGap: 36,
      detail(f, N, B, g, ch) { for (const h of [4, 9, 14]) for (const d of [-1, 1]) f.r.stroke([f.onTop(N, B, g, h, d * (f.gapAt(N, g, h) + 12), ch)], f.code('button', 3), 1.8); for (const d of [-1, 1]) line(f, g, 'coat', 0, [[N.shoulderH - 2, d * 44], [N.chestH + 2.5, d * 62], [N.chestH + 2, d * 50], [N.waistH + 3, d * 32]], N, B, ch); line(f, g, 'coat', 1, [[-1, -64], [-1, -96]], N, B, ch); line(f, g, 'coat', 1, [[-1, 58], [-1, 84]], N, B, ch) } })
    p.wear.extra.push(scarf('red')) } },
  black: { place: 'pants', spare: true, name: 'Black trousers', put(p) { colours(p, { black: '#3c3a44', beltM: '#7a4c34', buckle: '#d8b25c' }); p.wear.pants = { ...p.wear.pants, mat: 'black', cuff: 0, pads: false, thigh: 0.1, knee: 0.1, hem: p.wear.shoes.shaft > 8 ? 0.1 : 0.3, bag: 0.15, sag: 0, belt: true, beltMat: 'beltM' } } },
}
// the pieces of the game, in the order in which this page hands them out
export const FOUND = Object.entries(GEAR).filter(([, g]) => !g.spare).sort((a, b) => a[1].stop - b[1].stop)
export const PLACES = ['head', 'torso', 'pants', 'feet', 'gloves']
