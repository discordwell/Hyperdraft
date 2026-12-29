// Doug. His shape and clothes after look/man/man-3-grid.png, his face after figure/drawn/model-sheet: every number has its first
// day, its last day, and the stretch of the way on which it moves. He wears the same clothes to the end: the belly goes in and the
// hoodie comes down over it, his sleeves creep up. What stays: the nose, the ear, the bars of his brows, the low lids.
import { mix, smooth, clamp } from './math.js'
import { toLab, hexRgb, mixLab, greyLab } from './colour.js'
import { GEAR } from './gear.js'
import { folds, SLEEVE, LEG } from './cloth.js'
import { badge, sign, rucksack, lanyards, TAG, STUFF, RIBBONS, LANYARDS } from './things.js'

export const STOPS = 60
// name: [first, last, from, to] with from and to as shares of the way
const C = {
  yaw: [30, 30, 0, 1], headYaw: [19, 14, 0, 1], headPitch: [3, -2, 0.05, 0.8],
  ankle: [5, 5, 0, 1], straight: [1.7, 2.0, 0.05, 0.6], thigh: [19.4, 20, 0.1, 0.9], shin: [18.4, 19, 0.15, 0.95], slack: [0.012, 0.0015, 0.05, 0.6], foot: [13.4, 13.4, 0, 1],
  hipW: [4.6, 4.1, 0.2, 0.7], stance: [5.2, 6.8, 0.1, 0.9], footOut: [16, 18, 0, 1], kneeOut: [0, 0, 0, 1], hipFwd: [2.4, 0, 0.05, 0.8], pelTilt: [-8, 2, 0.02, 0.75],
  waistH: [7.5, 8, 0.2, 0.8], chestH: [16.5, 18, 0.1, 0.8], shoulderH: [24.4, 25.4, 0.05, 0.9], neckH: [27.4, 28.4, 0.05, 0.9],
  bendLow: [4, -3, 0.0, 0.7], bendMid: [15, 1, 0.05, 0.85], bendUp: [20, 2, 0.1, 0.95], neckF: [70, 12, 0.0, 0.85], neckL: [11.0, 7.4, 0.1, 0.85],
  hipsW: [7.8, 7.0, 0.1, 0.9], waistW: [8.0, 6.6, 0.05, 0.8], chestW: [8.6, 9.6, 0.15, 0.95], chestD: [-0.4, 1.1, 0.2, 0.95], back: [1.2, 0.5, 0.2, 0.9], butt: [0, 0.3, 0.2, 0.7],
  belly: [7.6, 0, 0.0, 0.72], bellyH: [1.4, 4, 0, 0.8], hang: [1, 1, 0, 1], shW: [8.2, 10.0, 0.12, 0.98], shUp: [-2.4, 0.6, 0.05, 0.8], shFwd: [3.0, 0, 0.05, 0.85], delt: [1.08, 1.16, 0.3, 1],
  armU: [14.4, 15, 0, 1], armF: [13, 13.6, 0, 1], armR: [2.8, 3.2, 0.2, 0.9], foreR: [2.3, 2.7, 0.2, 0.9], handS: [1.2, 1.34, 0.3, 0.9], armOut: [0.1, 0.15, 0.2, 0.95], armFwd: [0.2, 0.05, 0.1, 0.8], elbow: [0.02, 0.035, 0.1, 0.9], palmBack: [0.75, 0.1, 0.05, 0.7], curl: [30, 52, 0.3, 0.9],
  thighR: [5.2, 4.3, 0.1, 0.9], kneeR: [3.7, 3.2, 0.1, 0.9], calfR: [3.6, 3.2, 0.2, 0.9], ankleR: [2.6, 2.6, 0, 1], neckR: [3.2, 3.6, 0.15, 0.95], headS: [1.03, 0.98, 0.1, 0.9],
  jawW: [-0.6, 0.1, 0.15, 0.9], chinW: [0, 0.7, 0.25, 0.95], chinF: [-0.7, 0.3, 0.2, 0.9], chinY: [0.2, -0.5, 0.3, 0.9], cheek: [0.1, -0.3, 0.05, 0.75], jowl: [0.1, 0, 0.0, 0.7], browR: [0.2, 0.4, 0.4, 1], nose: [1, 1, 0, 1], noseDrop: [0, 0, 0, 1], noseL: [2.4, 2.2, 0, 1], ear: [1.4, 1.35, 0, 1], heavy: [1, 1, 0, 1],
  lid: [0.72, 0.8, 0.1, 0.7], bags: [1, 0, 0.1, 0.75], browT: [0.95, 0.95, 0, 1], browY: [0.3, 0.1, 0.1, 0.7], browA: [-0.9, 0.05, 0.1, 0.9], mouthW: [1.7, 2.0, 0.3, 0.9], smile: [-0.7, 0.3, 0.15, 0.85], gap: [1, 0, 0.15, 0.6], lipShade: [0, 0, 0, 1],
  beard: [0.04, 1, 0.5, 0.86], beardLow: [1.5, -0.9, 0.2, 0.85], moustache: [0.02, 0.96, 0.58, 0.9], stubble: [0.38, 0.02, 0.45, 0.9], neckBeard: [0.07, 0, 0.0, 0.5],
}
const at = (t, [a, b, f, e]) => mix(a, b, smooth(clamp((t - f) / (e - f))))
const lab = (h) => toLab(hexRgb(h))
const col = (t, a, b, f = 0, e = 0.86) => mixLab(a, b, clamp((t - f) / (e - f)))

// hair: it stands off on every side; later it goes back from the brow and only the nape stays wild
const hair = (t) => {
  const k = smooth(clamp((t - 0.05) / 0.85)), m = (a, b) => a.map((x, i) => mix(x, b[i], k)), p = (a, b) => a.map((q, i) => q.map((x, j) => mix(x, b[i][j], k)))
  const lock = (a, b, ra, rb) => ({ p: p(a, b), r: m(ra, rb) })
  return {
    ext: m([50, 58, 90, 122, 130], [48, 54, 88, 122, 132]), thick: m([1.2, 1.7, 2.0, 2.2, 2.2], [1.7, 1.7, 1.3, 1.9, 2.0]), top: mix(2.0, 1.9, k), strand: mix(0.16, 0.14, k), back: mix(0, 0.8, k), tones: [0.34, 0.86, 2], streaks: true,
    locks: [
      // the fringe, then the top
      lock([[-1.8, 17.8, 4.2], [-3.6, 18.0, 6.8], [-5.0, 15.8, 7.4], [-5.4, 13.2, 6.8]], [[-2.2, 16.6, 5], [-3.4, 19.0, 6.2], [-5.2, 18.6, 1.6], [-6.6, 15.8, -3.0]], [1.2, 1.0, 0.2], [1.3, 1.5, 0.4]),
      lock([[0, 18, 4.4], [0.6, 18.8, 7.6], [0.4, 16.8, 8.8], [-0.6, 14.2, 8.4]], [[0.4, 16.6, 5.4], [0.8, 19.8, 7.0], [-0.8, 20.2, 1.4], [-2.2, 18.2, -4.6]], [1.2, 1.1, 0.2], [1.4, 1.6, 0.4]),
      lock([[1.6, 17.8, 3.8], [3.6, 18.4, 6.4], [5.2, 17.0, 7.2], [5.8, 14.8, 6.8]], [[2.8, 16.2, 4.8], [4.0, 19.0, 5.6], [4.6, 18.6, 0], [4.0, 16.6, -4.8]], [1.2, 1.1, 0.2], [1.4, 1.6, 0.4]),
      // over the ears
      lock([[-5.8, 14.6, 1.6], [-7.4, 14.0, 1.0], [-8.0, 12.8, 0.0], [-8.4, 11.6, -0.6]], [[-5.9, 14.4, 1], [-7.2, 13.8, -1], [-7.6, 12.6, -3.0], [-8.0, 11.4, -4.8]], [1.0, 0.9, 0.2], [1.0, 1.0, 0.2]),
      lock([[5.8, 14.6, 1.6], [7.4, 14.0, 1.0], [8.0, 12.8, 0.0], [8.4, 11.6, -0.6]], [[5.9, 14.4, 1], [7.2, 13.8, -1], [7.6, 12.6, -3.0], [8.0, 11.4, -4.8]], [1.0, 0.9, 0.2], [1.0, 1.0, 0.2]),
      // the nape and the back of the head, ragged
      lock([[-4.4, 8, -5.4], [-5.8, 6.2, -7.0], [-6.4, 5.4, -7.8], [-7.2, 5.0, -8.8]], [[-4.4, 7.6, -5.6], [-5.8, 5.4, -7.2], [-6.4, 4.2, -8.0], [-7.4, 3.4, -9.0]], [1.5, 1.2, 0.2], [1.5, 1.3, 0.2]),
      lock([[-1, 8, -6.6], [-1.6, 5.8, -8.2], [-2.2, 4.8, -9.0], [-3.0, 4.2, -10.2]], [[-1, 7.6, -7], [-1.6, 5.0, -8.4], [-2.2, 3.6, -9.2], [-3.0, 2.6, -10.4]], [1.5, 1.2, 0.2], [1.6, 1.4, 0.2]),
      lock([[-3.6, 11.4, -6.4], [-4.6, 11.2, -8.4], [-5.2, 11.0, -9.4], [-6.0, 11.2, -10.6]], [[-3.6, 11.4, -6.4], [-4.8, 10.4, -8.4], [-5.4, 9.4, -9.4], [-6.2, 8.8, -10.6]], [1.3, 1.0, 0.2], [1.4, 1.2, 0.2]),
      // the crown
      lock([[-2.6, 15.8, -4], [-3.8, 17.4, -6.0], [-4.6, 17.6, -7.4], [-5.6, 17.6, -8.6]], [[-2.4, 16.4, -3], [-3.6, 18.2, -5.0], [-4.4, 17.0, -7.4], [-5.4, 15.4, -9.0]], [1.3, 1.0, 0.2], [1.4, 1.3, 0.3]),
      lock([[0.6, 17.8, -1], [0.0, 19.8, -2.2], [-0.8, 20.6, -3.4], [-1.6, 21.0, -4.8]], [[1.0, 17.2, -1], [1.0, 19.2, -2.6], [0.4, 18.8, -5.6], [-0.4, 17.0, -8]], [1.2, 1.0, 0.2], [1.4, 1.4, 0.3]),
    ],
  }
}

// the same hair after a night. Lying on his left side at 7:00 (up is +x, the pillow is at -x) it falls over his brow and spills on
// the pillow; at 11:40 it is the late hair, slept in.
const locks = (l) => l.map(([p, r]) => ({ p, r }))
export const bedHair = (late) => late ? {
  ...hair(1), ext: [50, 58, 96, 126, 134], thick: [2.0, 2.2, 1.9, 2.3, 2.4], top: 2.4, strand: 0.2,
  locks: locks([
    [[[-2.6, 16.4, 5], [-4.0, 19.4, 6.6], [-6.2, 19.6, 2.6], [-8.6, 18.0, -0.6]], [1.4, 1.6, 0.3]], [[[0.2, 16.8, 5.4], [0.2, 20.8, 7.4], [-1.8, 22.4, 2.2], [-4.2, 21.8, -2.4]], [1.5, 1.7, 0.3]], [[[2.8, 16.4, 4.8], [4.4, 20.0, 6.2], [5.4, 20.8, 1.4], [6.4, 20.6, -2.6]], [1.4, 1.6, 0.3]],
    [[[-1.4, 17.0, 5.2], [-2.4, 17.8, 8.6], [-3.8, 15.6, 9.0], [-4.4, 13.4, 8.2]], [1.0, 0.8, 0.2]], [[[1.0, 17.0, 5.2], [1.4, 18.4, 8.2], [0.8, 16.4, 9.2], [-0.4, 14.6, 8.8]], [0.8, 0.7, 0.2]],
    [[[-5.8, 14.6, 1.4], [-8.0, 14.2, 0.6], [-9.0, 11.6, -0.8], [-9.6, 9.4, -1.8]], [1.3, 1.4, 0.3]], [[[5.8, 14.6, 1.4], [8.0, 14.2, 0.6], [9.0, 11.6, -0.8], [9.6, 9.4, -1.8]], [1.3, 1.4, 0.3]],
    [[[-5.0, 12, -3], [-8.0, 12.6, -4], [-9.6, 13.4, -5], [-11.2, 13.0, -5.6]], [1.4, 1.2, 0.2]], [[[-4.4, 7.6, -5.6], [-6.6, 5.6, -6.6], [-8.0, 4.4, -7.0], [-9.8, 4.2, -7.2]], [1.5, 1.3, 0.2]], [[[-4.2, 15.6, -3], [-6.4, 17.8, -4.0], [-8.4, 18.0, -5.0], [-10.0, 19.0, -5.4]], [1.4, 1.2, 0.2]],
    [[[3.4, 7.6, -5.8], [5.2, 5.2, -7], [6.6, 4.0, -7.4], [8.2, 3.8, -7.6]], [1.5, 1.3, 0.2]], [[[0.6, 17.4, -1], [0.0, 20.8, -2.0], [-1.6, 21.4, -4.6], [-3.6, 20.6, -7.0]], [1.5, 1.5, 0.3]],
  ]) } : {
  ...hair(0), ext: [52, 62, 102, 126, 134], thick: [1.5, 1.9, 2.0, 2.0, 2.0], strand: 0.2,
  locks: locks([
    // over the brow, all falling the same way
    [[[4.6, 16.2, 4.0], [4.8, 16.4, 7.6], [3.2, 13.8, 8.8], [1.6, 11.8, 8.4]], [1.2, 1.1, 0.2]], [[[2.4, 17.2, 4.6], [2.0, 17.6, 8.4], [-0.4, 15.2, 9.2], [-1.6, 12.6, 8.8]], [1.4, 1.3, 0.2]], [[[-0.6, 17.4, 4.6], [-2.0, 17.2, 8.2], [-4.2, 15.0, 8.4], [-5.6, 12.2, 7.4]], [1.4, 1.3, 0.2]], [[[-2.8, 16.8, 4.2], [-5.0, 16.4, 7.0], [-6.6, 13.6, 7.0], [-7.8, 11.0, 6.0]], [1.3, 1.2, 0.2]],
    // up, from the side he has not slept on, and over that ear
    [[[5.6, 14.4, 1.6], [8.2, 14.8, 2.2], [9.4, 12.2, 2.4], [9.6, 9.4, 2.2]], [1.4, 1.4, 0.3]], [[[5.8, 13.4, -0.6], [8.8, 13.0, -0.4], [9.8, 10.0, 0.2], [10.4, 7.2, 0.4]], [1.4, 1.4, 0.2]], [[[5.4, 15.2, 0], [8.0, 17.2, 0.4], [9.8, 16.4, 1.0], [10.8, 17.4, 1.2]], [1.4, 1.3, 0.3]], [[[4.8, 9.0, -5], [7.6, 7.4, -5], [8.8, 5.2, -4.6], [9.2, 3.8, -4.6]], [1.4, 1.3, 0.3]],
    // off the crown, no two alike, the tips bent down by their weight
    [[[3.4, 16.8, 0.4], [5.4, 19.4, 1.0], [7.4, 19.6, 1.4], [8.2, 21.4, 1.6]], [1.5, 1.4, 0.3]], [[[1.4, 17.8, 1.0], [3.0, 20.6, 2.0], [4.6, 21.0, 2.4], [4.4, 23.0, 2.6]], [1.5, 1.4, 0.3]], [[[-0.6, 17.8, 1.4], [0.6, 20.4, 3.0], [1.0, 22.6, 4.0], [-1.0, 23.6, 4.6]], [1.6, 1.4, 0.3]],
    // on the pillow
    [[[-2.6, 17.0, 2.0], [-2.6, 20.4, 7.4], [-2.8, 22.6, 11.0], [-5.2, 23.0, 13.0]], [1.6, 1.4, 0.3]], [[[-4.6, 15.8, 3.4], [-6.0, 18.6, 10.0], [-7.2, 20.4, 14.0], [-9.4, 20.0, 15.2]], [1.5, 1.2, 0.3]], [[[-6.0, 13.6, 4.0], [-8.2, 15.2, 10.0], [-9.2, 16.2, 14.4], [-11.0, 14.8, 15.6]], [1.3, 1.1, 0.3]],
  ]) }

const seam = (f, g, name, tone, pts, N, B, ch, near = 1.6) => f.r.stroke(pts.map(([h, d]) => f.onTop(N, B, g, h, d, ch)), f.code(name, tone), near, g.name)
const own = (t) => {
  const s = (a, b, f = 0, e = 1) => mix(a, b, smooth(clamp((t - f) / (e - f)))), bag = s(1, 0.22, 0.05, 0.85), pt = (a, b) => [mix(a[0], b[0], s(0, 1, 0.45, 0.8)), mix(a[1], b[1], s(0, 1, 0.45, 0.8))]
  return {
    shirt: { name: 'shirt', mat: 'shirt', skip: true, off: 0.3, loose: 0.3, hang: 0.3, bag: 0, hem: 3, flare: 0, noSleeves: false, sleeve: 0.34, neckDrop: 1.4 }, // only where he wears nothing over it
    hoodie: {
      name: 'hoodie', mat: 'hoodie', ribMat: 'rib', off: s(0.8, 0.8), loose: s(1.3, 0.55, 0.05, 0.9), hang: s(0.7, 0.35, 0, 0.8), bag: s(0.55, 0.3, 0.1, 0.9), hem: s(-1.4, 3.4, 0.04, 0.74), ride: s(3.0, 0, 0.0, 0.7), rib: s(0.5, 0.8), flare: 0, hood: s(1.9, 1.5, 0.3, 0.8), cuff: s(0.5, 0.35), over: s(1.6, 0, 0.05, 0.4), sleeve: s(1, 0.62, 0.3, 0.86), push: s(0, 1, 0.3, 0.86), neckDrop: 0.8, ribs: true, tones: [0.1, 0.4, 2],
      sleevePaint: (i, L, z) => folds(SLEEVE[i], s(1, 0.7), 21, L, z),
      detail(f, N, B, g, ch) {
        const lo = -g.hem + 1.8, z = f.r.zoom, two = z > 1.4 ? [0, 0.5] : [0]
        // folds: slack from the arm down to the belly, later drawn tight under the chest
        for (const [a, b, w] of [[[N.chestH - 3, -66], [N.chestH - 6, -44], 0.4], [[lo + 5, -66], [lo + 1.6, -30], 0.62], [[lo + 4, 62], [lo + 1, 28], 0.62], [[lo + 1, -52], [lo - 0.8, -14], 0.5]]) if (bag > w) for (const q of two) seam(f, g, 'hoodie', 1, [[a[0] - q, a[1]], b], N, B, ch)
        const firm = s(0, 1, 0.5, 0.85); if (firm > 0.3) for (const q of two) { seam(f, g, 'hoodie', 1, [[N.chestH - 3 - q, -62], [N.chestH - 4.4 - q, mix(-62, -30, firm)]], N, B, ch); seam(f, g, 'hoodie', 1, [[lo + 3 - q, -70], [lo + 1.4 - q, mix(-70, -44, firm)]], N, B, ch) }
        // the pocket
        const p = [[lo, -40], [lo + 3.4, -40], [lo + 7.6, -24], [lo + 7.6, 24], [lo + 3.4, 40], [lo, 40]]; seam(f, g, 'hoodie', 1, p, N, B, ch); if (z > 1.4) for (const d of [-1, 1]) seam(f, g, 'hoodie', 1, [[lo + 0.6, d * 38], [lo + 3.2, d * 38], [lo + 6.6, d * 26]], N, B, ch)
        if (t < 0.6) { const h = N.chestH - 2.4, n = Math.ceil(5 * (1 - smooth(t / 0.6))); [[0, -34, -25], [-0.6, -33, -26], [0.6, -32, -27], [-1.2, -30, -28], [-2, -37, -36]].slice(0, n).forEach(([a, d, e]) => seam(f, g, 'stain', 2, [[h + a, d], [h + a, e]], N, B, ch, 2)) }
        for (const [d, l] of [[-16, 9.4], [16, 8]]) { seam(f, g, 'string', 3, [[N.neckH - 3.4, d], [N.neckH - 3.4 - l, d * 0.95]], N, B, ch, 2); if (z > 1.4) seam(f, g, 'string', 2, [[N.neckH - 3.4 - l, d * 0.95], [N.neckH - 4.4 - l, d * 0.95]], N, B, ch, 2) }
      },
    },
    pants: { mat: 'sweats', high: 2.4, under: s(4.2, 0, 0, 0.72), off: 0.7, thigh: s(0.7, 0.5, 0.1, 0.9), knee: s(1.7, 1.0, 0.1, 0.9), hem: s(2.2, 1.5, 0.1, 0.9), bag: s(0.7, 0.4, 0.05, 0.85), sag: s(2.4, 0.4, 0, 0.7), long: s(2.8, 1.2, 0.1, 0.88), legPaint: (i, L, z) => folds(LEG[i], s(1, 0.72, 0.05, 0.85), 30, L, z), tones: [0.06, 0.34, 2], cords: 1 },
    slippers: { mat: 'slipper', soleMat: 'sole', sole: 1.3, toe: 0.5, low: true, tones: [0.22, 0.8, 2] },
    shoes: { mat: 'shoe', soleMat: 'sole', sole: 1.8, toe: 0.7, laces: 'lace', rows: true, tones: [0.2, 0.86, 2] },
  }
}
const COLOURS = (t) => ({
  skin: col(t, '#e59d70', '#eaa273'), hair: col(t, '#653e2b', '#6a412c'), beard: col(t, '#6a4531', '#68422e'), stubble: col(t, '#c08a68', '#b47a56'), nosetip: col(t, '#dd8a64', '#e08f68'),
  hoodie: col(t, '#3f5093', '#3d4e94'), rib: col(t, '#3a4a88', '#384889'), string: lab('#e4d3bd'), stain: col(t, '#7a5a4a', '#46568a', 0.2, 0.62), shirt: lab('#e4dace'),
  sweats: col(t, '#706773', '#6c6473'), slipper: lab('#8f5563'), sock: lab('#d9d2c2'), shoe: lab('#5d5668'), sole: lab('#e3ccb4'), lace: lab('#eadccb'),
  eye: lab('#efe4d2'), iris: lab('#3a2820'), lash: lab('#2a1a14'), brow: lab('#3a251b'), lip: col(t, '#b86c50', '#b0644c'), mouth: lab('#4a1e1a'), phone: lab('#59677c'), bags: col(t, '#bb7c5c', '#eaa273', 0.05, 0.8),
  pack: lab('#7c6848'), packDark: lab('#4a4634'), strapD: lab('#38302c'),
})
// The curves crowd in the middle of the way. PACE sets the stops so far apart that each changes about the same number of pixels
// (tools/pace.mjs works it out from the pictures and writes it here).
export const PACE = [0, 0.072, 0.102, 0.125, 0.144, 0.161, 0.175, 0.188, 0.2, 0.213, 0.226, 0.238, 0.248, 0.258, 0.269, 0.28, 0.292, 0.304, 0.314, 0.324, 0.333, 0.343, 0.352, 0.361, 0.371, 0.382, 0.393, 0.403, 0.412, 0.422, 0.433, 0.444, 0.455, 0.465, 0.474, 0.485, 0.495, 0.506, 0.516, 0.526, 0.537, 0.549, 0.562, 0.575, 0.588, 0.602, 0.615, 0.628, 0.641, 0.655, 0.668, 0.681, 0.696, 0.712, 0.73, 0.751, 0.771, 0.793, 0.825, 0.872, 1]
export const pace = (t) => { const x = clamp(t) * (PACE.length - 1), i = Math.min(PACE.length - 2, Math.floor(x)); return mix(PACE[i], PACE[i + 1], x - i) }
// slippers: he left the house in them; from the second city on he has shoes
export function hero(when, gear = {}, grey = false, slippers = when < 0.245, ribbons = null, cards = []) {
  const t = pace(when)
  const N = {}; for (const k in C) N[k] = at(t, C[k])
  const o = own(t), wear = { top: [o.shirt, o.hoodie], pants: o.pants, shoes: slippers ? o.slippers : o.shoes, extra: [] }, colours = COLOURS(t), hisOwn = Object.keys(colours)
  const person = { N, wear, colours, gut: true, contrast: { skin: 0.85, hoodie: { dark: 0.07, light: 0.075 }, rib: { dark: 0.07, light: 0.065 }, sweats: { dark: 0.075, light: 0.055 }, hair: 1.05 }, hair: hair(t) }
  for (const place of ['feet', 'pants', 'torso', 'gloves', 'head']) if (gear[place] && GEAR[gear[place]]) GEAR[gear[place]].put(person, t)
  // always with him: the tag with the photo of the first day, and the sign
  person.shoulder = smooth(clamp((when - 0.12) / 0.6)); person.after = badge; person.pack = ribbons == null ? null : rucksack(ribbons); if (cards.length) { person.loops = lanyards(cards.map((_, i) => ({ band: 'lanBand' + i, skin: 'lanSkin' + i, hair: 'lanHair' + i, shirt: 'lanShirt' + i }))); person.apart = Object.assign(Object.fromEntries(Object.entries(LANYARDS).map(([k, v]) => [k, lab(v)])), ...cards.map((c, i) => ({ ['lanBand' + i]: c.band, ['lanSkin' + i]: c.skin, ['lanHair' + i]: c.hair, ['lanShirt' + i]: c.shirt }))) } person.sign = sign(person.shoulder, when > 0.24)
  // on the first day only the hoodie has colour; the rest of him gets it with the days. What he finds is loud from the start
  if (grey) { const k = 0.8 * (1 - smooth(clamp(when / 0.7))); for (const m of hisOwn) if (!/^(hoodie|rib|string|stain)$/.test(m)) colours[m] = greyLab(colours[m], /^(skin|nosetip|bags|lip|stubble|beard)$/.test(m) ? k * 0.55 : k) }
  for (const [k, v] of Object.entries({ ...TAG, ...STUFF, ...RIBBONS })) colours[k] ||= lab(v)
  return person
}
