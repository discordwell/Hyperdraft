// Until a ship is painted: a stand-in with its own outline, drawn as layers, blown up round or flat, and lit like the paintings.
// A layer: { on: shapes, off: shapes cut out of it, ramp, thick (how high at the most, in pixels), light, plates (their size), tint, glow, soft }.
const TAU = Math.PI * 2;
const poly = (...p) => `stroke none fill white polygon ${p.map(([x, y]) => `${x},${y}`).join(' ')} `;
export const ball = (x, y, rx, ry = rx) => `stroke none fill white ellipse ${x},${y} ${rx},${ry} 0,360 `;
const line = (w, ...p) => `stroke white stroke-width ${w} stroke-linecap round stroke-linejoin round fill none polyline ${p.map(([x, y]) => `${x},${y}`).join(' ')} `;
const path = (d) => `stroke none fill white path '${d}' `;
const curve = (p, t) => { const n = p.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i, g = (k) => p[Math.max(0, Math.min(n, k))]; return [0, 1].map((k) => { const [a, b, c, d] = [g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3); }); };
/** A limb through these points, as thick as `r` says at each share of its way. */
const limb = (r, ...p) => { let s = ''; for (let i = 0; i <= 90; i++) { const [x, y] = curve(p, i / 90); s += ball(x.toFixed(1), y.toFixed(1), Math.max(0.8, r(i / 90)).toFixed(1)); } return s; };
const taper = (a, b, by = 1) => (t) => a + (b - a) * t ** by;
const round = (n, f, from = 0) => Array.from({ length: n }, (_, i) => f(from + (i / n) * TAU, i));

/** `skin`: a painted piece of her, { w, h, l }: its light over the light round it, which the stand-ins' flesh is made of. */
export function forge({ im, inflate, blur, RAMP, noise, smooth, clamp, skin }) {
  const mask = (w, h, on) => { const b = im(['-size', `${w}x${h}`, 'xc:black', '-draw', on, '-colorspace', 'Gray', '-depth', '8', 'gray:-']); return Float32Array.from(b, (x) => x / 255); };
  /** Lays the layers on a picture, the first at the bottom. */
  return (p, layers) => {
    const { w, h, d } = p;
    layers.forEach(({ on, off, ramp = 'steel', thick = 26, light = 1, plates = 0, tint = [1, 1, 1], glow, soft = 0, rough = 1 }, n) => {
      let m = mask(w, h, on); if (off) { const o = mask(w, h, off); m = m.map((x, i) => x * (1 - o[i])); } if (soft) m = blur(m, w, h, soft);
      const up = blur(inflate(m.map((x) => (x > 0.5 ? 1 : 0)), w, h), w, h, 1.2), Z = up.map((z) => thick * (1 - Math.exp((-z * 1.5) / thick))), shade = blur(m, w, h, 7), R = RAMP[ramp];
      // What lies under it is darker beside it.
      if (n > 0 || d.some((x, i) => (i & 3) === 3 && x > 0)) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, s = shade[Math.max(0, y - 7) * w + Math.max(0, x - 4)] * 0.75; if (s > 0.01) for (let k = 0; k < 3; k++) d[i * 4 + k] *= 1 - s; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, a = m[i]; if (a <= 0) continue;
        const gx = (Z[y * w + Math.min(w - 1, x + 1)] - Z[y * w + Math.max(0, x - 1)]) / 2, gy = (Z[Math.min(h - 1, y + 1) * w + x] - Z[Math.max(0, y - 1) * w + x]) / 2, grit = noise(x / 5 + n * 9, y / 5) - 0.5, big = noise(x / 46 + n * 5, y / 38) - 0.5, l = Math.hypot(gx, gy, 1);
        const nx = -gx / l + grit * 0.12 * rough, ny = gy / l + (noise(x / 4, y / 11 + n * 7) - 0.5) * 0.14 * rough, nz = 1 / l, dif = Math.max(0, nx * -0.42 + ny * 0.68 + nz * 0.6), spec = Math.max(0, nx * -0.25 + ny * 0.42 + nz * 0.87) ** (ramp === 'steel' ? 26 : 14) * (rough > 1.9 ? 0 : 1);
        let v = (0.10 + 0.40 * dif + (ramp === 'steel' ? 0.42 : 0.22) * spec + (ramp === 'steel' ? 0.05 : 0.24)) * light * (1 + big * 0.5 * rough) + grit * 0.06 * rough;
        // Flesh has the painted arm's own sinew in it, running along her.
        if (ramp === 'flesh' && skin) { const su = Math.abs(((y * 1.3 + n * 97 + big * 30) % (2 * skin.w)) - skin.w + 0.5) | 0, sv = Math.abs(((x * 0.8 + n * 41 + big * 26) % (2 * skin.h)) - skin.h + 0.5) | 0; v = v * 0.80 * skin.l[Math.round(skin.h * (0.24 + 0.52 * clamp(sv / skin.h))) * skin.w + Math.min(skin.w - 1, su)] ** 1.15 + 0.01; }
        if (plates) { const s = plates * 1.7, row = Math.floor((y + 6 * big) / (s * 0.62)), px = (((x + (row % 2) * s * 0.5) % s) + s) % s, py = (((y + 6 * big) % (s * 0.62)) + s * 0.62) % (s * 0.62), e = Math.min(px, py); v *= 0.86 + 0.28 * noise(row * 7.3 + n, Math.floor((x + (row % 2) * s * 0.5) / s) * 3.7); if (e < 1.5) v *= 0.55; else if (e < 3) v += 0.08; if (Math.hypot(px - 7, py - 7) < 1.7) v += 0.22; }
        if (ramp !== 'flesh') v -= 0.10 * rough * smooth(0.62, 0.9, noise(x / 3.5 + n * 11, y / 60)); const q = clamp(v) * 3.999, j = Math.floor(q), f = q - j;
        for (let k = 0; k < 3; k++) { let c = (R[j][k] * (1 - f) + R[j + 1][k] * f) * tint[k]; if (glow) c = Math.max(c, glow[k] * (0.45 + 0.55 * nz) * (0.8 + 0.4 * noise(x / 9, y / 9))); const b = d[i * 4 + 3] / 255, t = b <= 0 ? 1 : a; d[i * 4 + k] = d[i * 4 + k] * (1 - t) + c * t; }
        d[i * 4 + 3] = 255 * (a + d[i * 4 + 3] / 255 - (a * d[i * 4 + 3]) / 255);
      }
    });
    return p;
  };
}

const LAMP = [255, 214, 150], FIRE = [255, 120, 38], BRASS = [1.5, 1.05, 0.62], RED = [2.1, 0.62, 0.55], PAPER = [1.05, 1, 0.88];
/** The Orders' ships of the first act: [width, height, layers, where it fires from]. */
export const SHIPS = {
  picket: [430, 720, [
    { on: poly([40, 640], [390, 640], [330, 712], [100, 712]), plates: 70 }, { on: line(12, [215, 470], [80, 650]) + line(12, [215, 470], [350, 650]), thick: 9 },
    { on: poly([180, 150], [250, 150], [268, 660], [162, 660]), plates: 54, thick: 30 }, { on: [230, 520, 590].map((y) => poly([158, y], [272, y], [272, y + 16], [158, y + 16])).join(''), thick: 8, light: 1.3 },
    { on: line(40, [200, 372], [30, 420]) + ball(28, 420, 27), thick: 20 }, { on: poly([140, 318], [306, 318], [320, 352], [306, 430], [140, 430], [118, 380]), plates: 60, thick: 26, light: 1.15 }, { on: ball(24, 421, 12), light: 0.1 },
    { on: poly([130, 150], [300, 150], [270, 176], [160, 176]) + poly([150, 40], [280, 40], [215, 2]) + line(9, [152, 44], [146, 150]) + line(9, [278, 44], [284, 150]), thick: 10, light: 1.2 }, { on: ball(215, 98, 47), glow: LAMP, thick: 40, tint: BRASS }, { on: line(6, [215, 44], [215, 150]) + line(6, [168, 98], [262, 98]), thick: 5 }], [24, 421]],
  greaser: [780, 380, [
    { on: poly([570, 170], [764, 30], [722, 178], [772, 330], [566, 216]), thick: 14, light: 0.9 }, { on: poly([250, 120], [330, 36], [470, 50], [430, 130]), thick: 12 },
    { on: path('M 14,196 C 90,84 380,62 610,180 C 640,196 640,204 610,214 C 400,300 110,300 14,196 Z') + [[120, 330], [196, 290], [262, 364], [338, 300], [402, 345], [470, 280], [530, 310]].map(([x, y]) => line(15, [x, 225], [x, y]) + ball(x, y, 13, 18)).join(''), thick: 46, light: 1.2, rough: 0.35, tint: [0.92, 1.02, 0.96] },
    { on: line(5, [250, 140], [300, 200], [250, 255]) + line(5, [340, 132], [388, 198], [340, 256]) + line(5, [430, 140], [470, 196], [430, 246]), thick: 4, light: 0.5 }, { on: path('M 20,206 C 70,226 110,232 158,222 L 150,238 C 100,250 60,236 20,206 Z'), light: 0.05 }, { on: ball(130, 164, 27), thick: 12, light: 1.3 }, { on: ball(130, 164, 15), glow: [190, 205, 170] }], [24, 214]],
  bailiff: [800, 520, [
    { on: poly([30, 350], [400, 350], [350, 490], [100, 490]), plates: 64, thick: 26 }, { on: poly([110, 230], [250, 230], [270, 356], [96, 356]), plates: 50, light: 1.1 }, { on: poly([92, 214], [268, 214], [256, 236], [104, 236]), thick: 8, light: 1.3 }, { on: poly([132, 262], [172, 262], [172, 300], [132, 300]) + poly([190, 262], [230, 262], [230, 300], [190, 300]), glow: [150, 160, 140] },
    { on: line(38, [312, 350], [388, 74]) + line(30, [388, 74], [690, 128]), thick: 18, light: 1.15 }, { on: line(7, [334, 250], [396, 40], [560, 92]), thick: 5 }, { on: ball(388, 74, 36) + ball(690, 128, 28) + ball(312, 346, 38), thick: 20, light: 1.25 },
    { on: poly([604, 236], [752, 214], [786, 408], [636, 432]), thick: 14, ramp: 'bone', tint: [0.55, 0.42, 0.36] }, { on: poly([622, 250], [746, 232], [772, 394], [648, 412]), thick: 5, ramp: 'bone', tint: PAPER }, { on: [280, 304, 328, 352, 376].map((y, i) => line(4, [640 + i * 4, y], [742 + i * 4, y - 14])).join(''), light: 0.25, thick: 2 },
    { on: limb(taper(12, 6), [690, 140], [640, 190], [634, 260]) + limb(taper(12, 6), [690, 140], [700, 200], [694, 256]) + limb(taper(12, 6), [690, 140], [752, 182], [758, 250]), thick: 9, light: 1.2 }], [152, 281]],
  tagalong: [780, 500, [
    { on: poly([70, 372], [420, 372], [366, 476], [128, 476]), plates: 52, thick: 26 }, { on: poly([170, 300], [300, 300], [330, 390], [140, 390]), thick: 16, light: 0.9 },
    { on: poly([84, 236], [150, 190], [640, 62], [672, 206], [190, 350], [110, 330]), plates: 92, thick: 60, light: 1.15 }, { on: poly([606, 34], [716, 6], [766, 196], [654, 226]), thick: 34, light: 1.3 }, { on: ball(92, 286, 46) + ball(46, 300, 24), thick: 34, light: 1.1 }, { on: poly([254, 156], [284, 148], [322, 312], [292, 322]) + poly([446, 106], [476, 98], [512, 254], [482, 264]), thick: 11, light: 1.45 }, { on: ball(738, 102, 26, 78), light: 0.04 }, { on: ball(236, 352, 44), thick: 14 }, { on: ball(236, 352, 15), light: 1.5, thick: 9 }], [738, 102]],
  bumboat: [720, 640, [
    { on: line(15, [350, 90], [350, 560]) + line(10, [90, 262], [636, 250]) + line(12, [100, 252], [110, 560]) + line(12, [628, 246], [618, 560]), thick: 9 }, { on: path('M 168,176 C 190,40 300,10 352,10 C 404,10 516,40 536,176 C 508,146 470,146 444,176 C 420,146 378,146 352,176 C 326,146 284,146 260,176 C 234,146 196,146 168,176 Z'), thick: 40, light: 0.95, tint: RED, rough: 0.5 }, { on: line(4, [352, 12], [260, 172]) + line(4, [352, 12], [444, 172]), light: 0.4, thick: 3, tint: RED },
    { on: [[160, 372, 46], [262, 344, 34], [448, 348, 38], [552, 372, 48]].map(([x, y, r]) => line(9, [x, 258], [x, y - r]) + ball(x, y, r)).join(''), thick: 22, light: 1.25, tint: BRASS }, { on: [[160, 372, 31], [262, 344, 22], [448, 348, 25], [552, 372, 33]].map(([x, y, r]) => ball(x, y, r)).join(''), thick: 6, light: 0.5, tint: BRASS },
    { on: poly([220, 420], [330, 420], [330, 540], [220, 540]) + poly([384, 446], [500, 446], [500, 540], [384, 540]), thick: 12, ramp: 'bone', tint: [0.6, 0.48, 0.4] }, { on: poly([14, 540], [706, 540], [690, 570], [30, 570]), thick: 9, ramp: 'bone', tint: [0.55, 0.46, 0.4] }, { on: [70, 164, 258, 352, 446, 540, 640].map((x) => ball(x, 594, 45, 36)).join(''), thick: 30, light: 1.1 }], [552, 372]],
  wrecker: [820, 500, [
    { on: [[380, 180, 78, 0.3], [470, 120, 90, 1.1], [590, 170, 96, 0.7], [690, 230, 70, 0.2], [530, 236, 92, 0.5], [420, 258, 80, 1.3], [640, 280, 84, 0.9]].map(([x, y, r, a], i) => poly(...round(i % 2 ? 4 : 5, (t, k) => [Math.round(x + Math.cos(t) * r * (0.7 + 0.3 * ((k * 7 + i) % 3))), Math.round(y + Math.sin(t) * r * 0.8)], a))).join('') + line(18, [470, 190], [560, 26]) + line(14, [610, 200], [738, 84]) + line(12, [500, 180], [430, 40]), plates: 46, thick: 18, light: 0.95 },
    { on: ball(600, 236, 62), off: ball(600, 236, 26), thick: 12, light: 1.3 }, { on: poly([484, 200], [560, 176], [584, 262], [500, 280]) + poly([660, 250], [752, 262], [738, 330], [650, 322]), thick: 12, light: 1.2, tint: [1.3, 0.95, 0.78] },
    { on: path('M 392,180 C 300,120 150,120 8,300 C 60,268 90,262 118,262 C 190,226 270,262 352,336 L 420,336 Z'), plates: 70, thick: 40, light: 1.2 }, { on: path('M 92,296 C 160,268 250,290 340,356 L 300,374 C 230,330 160,310 92,296 Z'), thick: 20, light: 0.9 }, { on: ball(322, 214, 20), glow: LAMP },
    { on: poly([240, 340], [806, 340], [776, 460], [300, 460]), plates: 84, thick: 26, light: 1.1 }], [322, 214]],
  limpet: [700, 430, [
    { on: path('M 60,356 C 70,120 210,20 350,20 C 490,20 630,120 640,356 Z'), thick: 120, light: 1.05 }, { on: [-0.86, -0.56, -0.28, 0, 0.28, 0.56, 0.86].map((s) => line(9, [350 + s * 40, 40 + Math.abs(s) * 16], [350 + s * 190, 180], [350 + s * 300, 350])).join(''), thick: 8, light: 1.3 }, { on: poly([12, 340], [688, 340], [662, 404], [38, 404]), thick: 18, plates: 60, light: 1.2 }, { on: ball(350, 34, 40, 26), thick: 16, light: 1.3 }, { on: poly([270, 206], [430, 206], [422, 236], [278, 236]), light: 0.05 }, { on: ball(350, 221, 11), glow: LAMP }], [350, 221]],
  fireship: [800, 620, [
    { on: [[330, 110, 62], [276, 66, 54], [220, 92, 44], [560, 150, 58], [620, 104, 62], [690, 128, 48], [430, 176, 54], [470, 120, 44]].map(([x, y, r]) => ball(x, y, r)).join(''), soft: 9, thick: 60, light: 0.72, rough: 2.2, tint: [1.25, 1.12, 1.05] },
    { on: poly([330, 130], [404, 124], [420, 330], [340, 330]), plates: 50, thick: 24, light: 1.1 }, { on: poly([322, 116], [412, 110], [414, 142], [324, 148]), thick: 8, light: 1.4, tint: RED }, { on: poly([190, 260], [620, 260], [640, 412], [180, 412]), plates: 74, thick: 16 }, { on: poly([172, 244], [640, 244], [630, 268], [184, 268]), thick: 8, light: 1.3 },
    { on: poly([10, 344], [150, 400], [650, 400], [790, 360], [724, 580], [130, 580]), plates: 88, thick: 34, light: 1.1 }, { on: [220, 292, 460, 532].map((x) => poly([x, 292], [x + 46, 292], [x + 46, 348], [x, 348])).join('') + [190, 290, 390, 490, 590].map((x) => ball(x, 468, 21)).join(''), glow: FIRE, thick: 10 }, { on: [243, 315, 483, 555].map((x) => line(5, [x, 292], [x, 348])).join(''), light: 0.4, thick: 3 },
    { on: [[238, 246, 30], [262, 214, 24], [486, 244, 30], [520, 212, 26], [196, 436, 20], [598, 436, 22]].map(([x, y, r]) => ball(x, y, r)).join(''), soft: 7, thick: 40, light: 0.6, rough: 2, tint: [1.4, 1.1, 0.95] }], [290, 468]],
  usualChannels: [820, 560, [
    { on: poly([20, 130], [800, 130], [800, 540], [20, 540]) + [20, 130, 240, 350, 460, 570, 680, 760].map((x) => poly([x, 84], [Math.min(800, x + 62), 84], [Math.min(800, x + 62), 140], [x, 140])).join(''), plates: 98, thick: 16 }, { on: [6, 270, 536, 760].map((x) => poly([x, 60], [x + 54, 60], [x + 62, 556], [x - 6, 556])).join(''), plates: 62, thick: 20, light: 1.2 },
    { on: path('M 88,540 L 88,340 C 88,250 238,250 238,340 L 238,540 Z'), thick: 10, light: 1.5 }, { on: path('M 106,540 L 106,346 C 106,276 220,276 220,346 L 220,540 Z'), light: 0.03 }, { on: [128, 163, 198].map((x) => line(8, [x, 300], [x, 540])).join('') + line(8, [106, 380], [220, 380]) + line(8, [106, 450], [220, 450]), thick: 6, light: 1.1 },
    { on: poly([612, 246], [746, 246], [746, 366], [612, 366]), glow: [214, 178, 118] }, { on: poly([586, 366], [780, 366], [768, 400], [598, 400]) + poly([594, 222], [766, 222], [752, 250], [606, 250]), thick: 12, light: 1.4, tint: BRASS }, { on: ball(662, 318, 18) + poly([634, 366], [642, 334], [682, 334], [690, 366]), light: 0.05 }], [163, 440]],
  seenAndNotHeard: [900, 580, [
    { on: line(12, [260, 20], [260, 300]) + line(13, [450, 4], [450, 300]) + line(12, [640, 30], [640, 300]) + line(7, [196, 90], [324, 90]) + line(7, [376, 80], [524, 80]) + line(7, [580, 100], [700, 100]) + line(4, [30, 250], [260, 26], [450, 8], [640, 34], [860, 250]), thick: 7 },
    { on: poly([330, 130], [386, 130], [396, 260], [322, 260]) + poly([516, 130], [572, 130], [582, 260], [508, 260]), plates: 40, thick: 22, light: 1.2 }, { on: poly([180, 214], [720, 214], [752, 330], [150, 330]), plates: 86, thick: 16, light: 1.05 },
    { on: path('M 2,214 C 80,300 160,312 240,312 L 700,312 C 780,310 850,290 898,238 C 880,390 820,480 760,544 L 190,544 C 110,480 40,380 2,214 Z'), plates: 96, thick: 44, light: 1.15 }, { on: [214, 290, 366, 484, 560, 636].map((x) => poly([x, 240], [x + 50, 240], [x + 50, 290], [x, 290])).join('') + [200, 296, 392, 488, 584, 680].map((x) => ball(x, 372, 23)).join(''), ramp: 'bone', thick: 5, light: 0.95, tint: [0.72, 0.76, 0.78], rough: 1.8 },
    { on: round(17, (_, i) => { const t = i / 16, x = 130 + t * 640, y = 520 - t * 170 + 34 * Math.sin(t * 3.1); return i % 2 ? line(11, [x - 17, y + 5], [x + 17, y - 5]) : ball(x, y, 24, 15); }).join(''), off: round(17, (_, i) => { const t = i / 16, x = 130 + t * 640, y = 520 - t * 170 + 34 * Math.sin(t * 3.1); return i % 2 ? '' : ball(x, y, 12, 5); }).join(''), thick: 11, light: 1.6 }, { on: line(20, [770, 350], [770, 470]) + line(18, [716, 430], [738, 476], [770, 488], [802, 476], [824, 430]) + line(14, [742, 376], [798, 376]), thick: 13, light: 1.5 }], [392, 372]],
  ifEveryoneDidThat: [720, 720, [
    { on: ball(360, 360, 292), off: ball(360, 360, 262), thick: 10, light: 0.8 }, { on: round(12, (a) => line(5, [360 + Math.cos(a) * 60, 360 + Math.sin(a) * 60], [360 + Math.cos(a) * 270, 360 + Math.sin(a) * 270])).join(''), thick: 4, light: 0.9 },
    { on: round(12, (a) => { const q = (r, t) => [Math.round(360 + Math.cos(a + t) * r), Math.round(360 + Math.sin(a + t) * r)]; return poly(q(204, -0.19), q(212, 0), q(204, 0.19), q(350, 0.215), q(358, 0), q(350, -0.215)); }, 0.13).join(''), thick: 22, light: 1.7, rough: 0.35 }, { on: round(12, (a) => ball(Math.round(360 + Math.cos(a) * 232), Math.round(360 + Math.sin(a) * 232), 6), 0.13).join(''), thick: 5, light: 0.6 },
    { on: ball(360, 262, 34) + poly([316, 308], [404, 308], [390, 424], [330, 424]) + line(22, [326, 320], [262, 380]) + line(22, [394, 320], [458, 380]) + line(26, [344, 420], [332, 508]) + line(26, [376, 420], [388, 508]), thick: 20, light: 1.15 }], [360, 360]],
  handsToYourself: [720, 720, [
    { on: round(22, (a, i) => { const r = 352, x = 360 + Math.cos(a) * r, y = 360 + Math.sin(a) * r, b = 15, s = Math.sin(a), c = Math.cos(a); return poly([360 + s * b, 360 - c * b], [Math.round(x), Math.round(y)], [360 - s * b, 360 + c * b]); }).join(''), thick: 12, light: 1.35, rough: 0.5 },
    { on: round(16, (a) => { const r = 250, s = Math.sin(a), c = Math.cos(a), b = 15; return poly([360 + s * b, 360 - c * b], [360 + c * r, 360 + s * r], [360 - s * b, 360 + c * b]); }, 0.14).join(''), thick: 13, light: 1.6, rough: 0.5 }, { on: ball(360, 360, 118), thick: 80, light: 1.0, plates: 46 }, { on: round(9, (a) => { const s = Math.sin(a), c = Math.cos(a), b = 13; return poly([360 + s * b + c * 40, 360 - c * b + s * 40], [360 + c * 158, 360 + s * 158], [360 - s * b + c * 40, 360 + c * b + s * 40]); }, 0.3).join(''), thick: 12, light: 1.7 }], [360, 360]],
};
