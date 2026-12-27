// The hero as curves: every number has its own first day, last day, and the stretch of the way on which it moves.
import { mix, smooth, clamp, add, mul, apply, norm, sub } from './math.js'
import { toLab, hexRgb, mixLab, greyLab } from './colour.js'
import { GEAR } from './gear.js'
import { badge, sign, TAG, STUFF } from './things.js'

export const STOPS = 60
// name: [first, last, from, to] with from and to as shares of the way
const C = {
  yaw: [30, 30, 0, 1], headYaw: [2, 0, 0, 1], headPitch: [7, -3, 0.12, 0.85],
  ankle: [5, 5, 0, 1], thigh: [20, 21, 0.1, 0.9], shin: [19, 20, 0.15, 0.95], slack: [0.035, 0.008, 0.05, 0.6], foot: [12.5, 12.5, 0, 1],
  hipW: [4.4, 4.7, 0.2, 0.7], stance: [4.6, 7.2, 0.1, 0.9], footOut: [17, 20, 0, 1], kneeOut: [0, 5, 0, 1], hipFwd: [2.2, 0, 0.05, 0.8], pelTilt: [-9, 2, 0.02, 0.75],
  waistH: [7.5, 8, 0.2, 0.8], chestH: [16.5, 18, 0.1, 0.8], shoulderH: [24.5, 27, 0.05, 0.9], neckH: [28, 30.5, 0.05, 0.9],
  bendLow: [3, -3, 0.0, 0.7], bendMid: [14, 1, 0.05, 0.85], bendUp: [16, 3, 0.1, 0.95], neckF: [42, 12, 0.0, 0.9], neckL: [6.2, 6.6, 0.2, 0.9],
  hipsW: [8.4, 7.9, 0.1, 0.9], waistW: [8.0, 7.1, 0.05, 0.8], chestW: [8.6, 10.6, 0.15, 0.95], chestD: [-0.4, 1.4, 0.2, 0.95], back: [0.6, 0.9, 0.2, 0.9], butt: [0, 0.4, 0.2, 0.7],
  belly: [3.4, 0, 0.0, 0.85], bellyH: [5, 8, 0, 0.8], shW: [8.4, 11.2, 0.12, 0.98], shUp: [-1.0, 1.0, 0.05, 0.8], shFwd: [2.6, 0.2, 0.05, 0.85], delt: [1.12, 1.24, 0.3, 1],
  armU: [14.6, 15.2, 0, 1], armF: [13, 13.6, 0, 1], armR: [2.7, 3.6, 0.2, 1], foreR: [2.2, 2.7, 0.2, 1], handS: [1.2, 1.32, 0.3, 1], armOut: [0.1, 0.26, 0.2, 0.95], armFwd: [0.16, 0.04, 0.1, 0.8], elbow: [0.02, 0.035, 0.1, 0.9], palmBack: [0.75, 0.1, 0.05, 0.7], curl: [22, 58, 0.3, 0.9],
  thighR: [5.3, 5.2, 0, 1], kneeR: [3.7, 3.7, 0, 1], calfR: [3.6, 3.8, 0.2, 0.9], ankleR: [2.6, 2.6, 0, 1],
  neckR: [3.2, 4.0, 0.15, 0.95], headS: [1, 1, 0, 1],
  jawW: [-0.5, 0.75, 0.15, 0.9], chinW: [-0.2, 0.9, 0.25, 0.95], chinF: [-0.9, 0.5, 0.2, 0.9], chinY: [0.5, -0.2, 0.3, 0.9], cheek: [0.45, -0.1, 0.05, 0.75], jowl: [0.8, 0, 0.0, 0.7], browR: [0, 0.4, 0.4, 1], nose: [0.3, 0.6, 0.2, 0.9], noseDrop: [0.2, -0.7, 0.2, 0.8],
  lid: [0.72, 1, 0.1, 0.7], bags: [1, 0, 0.05, 0.8], browT: [0.2, 0.5, 0.2, 0.9], browY: [0.45, 0.6, 0.1, 0.7], browA: [-1.1, 0.62, 0.15, 0.95], mouthW: [1.7, 2.1, 0.3, 0.9], smile: [-0.8, 0.45, 0.2, 0.9], lipShade: [0, 1, 0.3, 0.9],
  beard: [0.12, 0.96, 0.08, 0.92], beardLow: [1.6, -0.6, 0.1, 0.9], moustache: [0.1, 0.9, 0.3, 0.95], stubble: [0.3, 0.04, 0.2, 0.95], neckBeard: [0.4, 0, 0.0, 0.5],
}
const at = (t, [a, b, f, e]) => mix(a, b, smooth(clamp((t - f) / (e - f))))
const lab = (h) => toLab(hexRgb(h))
const col = (t, a, b, f = 0, e = 1) => mixLab(a, b, clamp((t - f) / (e - f)))

// hair: how far it grows down (degrees from the crown) and how thick, at the front, half front, side, half back, back
const hair = (t) => {
  const k = smooth(clamp((t - 0.06) / 0.88)), m = (a, b) => a.map((x, i) => mix(x, b[i], k)), p = (a, b) => a.map((q, i) => q.map((x, j) => mix(x, b[i][j], k)))
  const lock = (a, b, ra, rb, o = {}) => ({ p: p(a, b), r: m(ra, rb), ...o })
  return {
    ext: m([58, 66, 96, 124, 132], [56, 62, 90, 124, 134]), thick: m([0.5, 0.9, 1.7, 1.6, 1.5], [2.4, 2.4, 1.3, 2.4, 2.6]), top: mix(0.9, 2.6, k), strand: mix(0.05, 0.12, k), back: mix(0, 1.5, k),
    locks: [
      lock([[-1.5, 16.6, 4.5], [-3.2, 16.2, 6.6], [-4.6, 14.0, 7.0], [-5.0, 11.6, 6.4]], [[-2.0, 16.8, 5.2], [-3.6, 20.4, 5.4], [-5.2, 20.4, 1.0], [-6.4, 17.4, -4.0]], [1.2, 1.3, 0.4], [1.6, 2.0, 0.7]),
      lock([[-0.5, 17.0, 4.6], [1.6, 16.8, 6.8], [3.2, 14.6, 7.3], [3.6, 12.6, 6.8]], [[0.6, 16.8, 5.4], [0.6, 21.2, 6.0], [-0.6, 21.8, 1.0], [-1.8, 19.4, -5.0]], [1.2, 1.4, 0.4], [1.8, 2.2, 0.8]),
      lock([[1.0, 17.2, 3.0], [4.6, 16.8, 4.4], [6.4, 14.2, 4.2], [6.8, 11.0, 3.2]], [[3.0, 16.4, 4.8], [4.0, 20.2, 4.6], [4.4, 20.0, 0.0], [3.6, 17.4, -5.0]], [1.2, 1.4, 0.5], [1.5, 1.9, 0.7]),
      lock([[-5.8, 13.4, 1.6], [-7.6, 11.6, 1.8], [-7.6, 9.0, 1.2], [-7.0, 6.4, 0.8]], [[-5.8, 13.6, 2.0], [-7.8, 13.0, -1.0], [-8.0, 9.6, -4.2], [-6.6, 5.4, -6.4]], [1.0, 1.2, 0.4], [1.3, 1.7, 0.7]),
      lock([[5.8, 13.4, 1.6], [7.6, 11.6, 1.8], [7.6, 9.0, 1.2], [7.0, 6.4, 0.8]], [[5.8, 13.6, 2.0], [7.8, 13.0, -1.0], [8.0, 9.6, -4.2], [6.6, 5.4, -6.4]], [1.0, 1.2, 0.4], [1.3, 1.7, 0.7]),
      lock([[-4.0, 7.0, -5.8], [-5.2, 4.6, -7.0], [-5.6, 3.0, -6.8], [-6.8, 2.0, -6.0]], [[-4.0, 7.0, -6.2], [-5.4, 3.4, -8.0], [-5.0, 0.6, -7.8], [-5.8, -1.6, -6.6]], [1.5, 1.3, 0.4], [2.0, 2.0, 0.6]),
      lock([[3.0, 7.0, -6.2], [3.6, 4.4, -7.6], [4.0, 2.6, -7.0], [5.4, 1.6, -6.4]], [[3.0, 7.0, -6.6], [3.6, 3.0, -8.4], [3.4, 0.2, -8.2], [4.4, -2.0, -7.0]], [1.5, 1.3, 0.4], [2.0, 2.0, 0.6]),
      lock([[-1.0, 17.0, -3.4], [-1.6, 20.0, -4.4], [-3.0, 21.2, -5.4], [-3.8, 20.6, -6.2]], [[-1.0, 17.0, -3.4], [-1.6, 19.8, -4.0], [-2.6, 19.4, -6.6], [-3.2, 16.6, -8.4]], [0.8, 0.8, 0.3], [1.4, 1.6, 0.6]),
    ],
  }
}

// ---- what he wears of his own, and what he finds ------------------------------------------
const seam = (f, g, name, tone, pts, N, B, ch, near = 1.6) => f.r.stroke(pts.map(([h, d]) => f.onTop(N, B, g, h, d, ch)), f.code(name, tone), near, g.name)
const own = (t) => {
  const s = (a, b, f = 0, e = 1) => mix(a, b, smooth(clamp((t - f) / (e - f))))
  return {
    shirt: { name: 'shirt', mat: 'shirt', off: 0.3, loose: s(0.7, 0.2), hang: s(0.6, 0.3), bag: 0, hem: 2, flare: 0, noSleeves: false, sleeve: 0.34, neckDrop: 1.6 },
    hoodie: {
      name: 'hoodie', mat: 'hoodie', ribMat: 'hoodie', off: s(1.0, 0.8), loose: s(1.7, 0.4, 0.05, 0.9), hang: s(0.85, 0.35, 0, 0.8), bag: s(1.35, 0.4, 0.1, 0.9), hem: s(7.5, 4.5, 0.1, 0.8), rib: 0.9, flare: 0, hood: s(1.5, 1.2), cuff: 0.35, neckDrop: 0.8,
      detail(f, N, B, g, ch) {
        // pocket, strings, and a stain that washes out
        const lo = -g.hem + 2.6, hi = lo + 6.5
        seam(f, g, 'hoodie', 1, [[lo, -44], [lo + 2.5, -44], [hi, -26], [hi, 26], [lo + 2.5, 44], [lo, 44]], N, B, ch)
        const L = f.onTop(N, B, g, N.neckH - 6, -15, ch), R = f.onTop(N, B, g, N.neckH - 6, 15, ch), both = Math.abs(L[0] - R[0]) > 3, near = L[2] > R[2]
        if (both || near) seam(f, g, 'string', 3, [[N.neckH - 3.4, -16], [N.neckH - 9, -15]], N, B, ch); if (both || !near) seam(f, g, 'string', 3, [[N.neckH - 3.4, 16], [N.neckH - s(10, 9), 15]], N, B, ch)
        if (t < 0.55) { const h = N.chestH - 1.5; for (const [a, d] of [[0, 20], [0, 27], [-1.1, 20], [-1.1, 27], [-1.1, 34], [-2.2, 27]]) seam(f, g, 'stain', 2, [[h + a, d]], N, B, ch) }
      },
    },
    pants: { mat: 'sweats', off: 0.7, thigh: s(1.0, 0.3), knee: s(1.0, 0.6, 0.1, 0.9), hem: s(1.1, 0.8, 0.1, 0.9), bag: s(1.1, 0.3, 0.05, 0.85), sag: s(2.2, 0, 0, 0.7), long: s(2.4, 0, 0, 0.8), cuff: 1.8, cuffMat: 'sweats', cuffBias: -0.2 },
    shoes: { mat: 'slipper', soleMat: 'sole', sole: 1.3, toe: 0.5, low: true, tones: [0.22, 0.8, 2] },
  }
}
const COLOURS = (t) => ({
  skin: col(t, '#d3a083', '#c98a62', 0.05, 0.95), hair: col(t, '#6d5642', '#4a3226', 0.05, 0.9), beard: col(t, '#7a5e48', '#4a3226', 0.05, 0.9), stubble: col(t, '#b08a73', '#a06f51', 0, 1),
  hoodie: col(t, '#8a94a6', '#5b6a86', 0.0, 1), string: lab('#d9d4c4'), stain: col(t, '#8a7a72', '#7a86a0', 0, 0.5), shirt: col(t, '#c9c0aa', '#ddd3bc', 0, 1),
  sweats: col(t, '#9a8f86', '#5d5a60', 0, 1), slipper: col(t, '#8f5563', '#7a4a58', 0, 1), sock: lab('#d9d2c2'), sole: lab('#d8d2c0'), lace: lab('#e6e0d0'),
  eye: lab('#cfc7bc'), iris: lab('#5d3f28'), lash: lab('#4a3428'), brow: col(t, '#7a5e48', '#4a3226', 0.05, 0.9), lip: lab('#a5604e'), mouth: lab('#6a2f30'), phone: lab('#59677c'),
  bags: col(t, '#a97a70', '#c98a62', 0.0, 0.8),
})
// The curves crowd in the middle of the way. PACE sets the stops so far apart that each changes about the same number of pixels
// (tools/pace.mjs works it out from the pictures and writes it here).
export const PACE = [0, 0.144, 0.198, 0.241, 0.278, 0.311, 0.341, 0.37, 0.399, 0.428, 0.458, 0.488, 0.52, 0.551, 0.585, 0.621, 0.658, 0.699, 0.747, 0.812, 1]
export const pace = (t) => { const x = clamp(t) * (PACE.length - 1), i = Math.min(PACE.length - 2, Math.floor(x)); return mix(PACE[i], PACE[i + 1], x - i) }
export function hero(when, gear = {}, grey = false) {
  const t = pace(when)
  const N = {}; for (const k in C) N[k] = at(t, C[k])
  const o = own(t), wear = { top: [o.shirt, o.hoodie], pants: o.pants, shoes: o.shoes, extra: [] }, colours = COLOURS(t), hisOwn = Object.keys(colours)
  const person = { N, wear, colours, contrast: { skin: 0.9 }, hair: hair(t) }
  for (const place of ['feet', 'pants', 'torso', 'gloves', 'head']) if (gear[place]) GEAR[gear[place]].put(person, t)
  // always with him: the tag with the photo of the first day, and the sign
  person.after = badge; person.sign = sign(smooth(clamp((when - 0.12) / 0.6)), when > 0.24); person.shoulder = smooth(clamp((when - 0.12) / 0.6))
  // on the first day only the hoodie has colour; the rest of him gets it with the days. What he finds is loud from the start
  if (grey) { const k = 0.8 * (1 - smooth(clamp(when / 0.7))); for (const m of hisOwn) if (!/^(hoodie|string|stain)$/.test(m)) colours[m] = greyLab(colours[m], /^(skin|bags|lip|stubble|beard)$/.test(m) ? k * 0.55 : k) }
  for (const [k, v] of Object.entries({ ...TAG, ...STUFF })) colours[k] ||= lab(v)
  return person
}
