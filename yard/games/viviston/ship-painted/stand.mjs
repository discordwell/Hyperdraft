// Until a ship is painted: a stand-in with its own outline, put together from pieces of the painted ships and from drawn layers, blown up round or flat, and lit like the paintings.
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

const LAMP = [255, 214, 150], RED = [225, 40, 34], DARK = { light: 0.05 };
/** Pieces of the painted ships: which one, and the outline to cut it with, both ways in shares of that ship's width. */
export const PIECES = {
  lamp: ['picket', [0.754, 0.158], [0.764, 0.014], [0.88, 0], [1, 0], [1, 0.2], [0.877, 0.311], [0.816, 0.281]], picket: ['picket'],
  cannon: ['tagalong', [0, 0], [0.149, 0], [0.393, 0.149], [0.603, 0.175], [0.656, 0.236], [0.638, 0.323], [0.481, 0.35], [0.253, 0.245], [0.061, 0.201], [0, 0.114]], tug: ['tagalong', [0.12, 0.38], [0.45, 0.385], [0.7, 0.36], [1, 0.44], [1, 0.56], [0.30, 0.72], [0.2, 0.68]],
  arm: ['bailiff', [0.277, 0.363], [0.76, 0.138], [0.757, 0], [1, 0.08], [1, 0.213], [0.843, 0.197], [0.36, 0.438], [0.31, 0.455]], board: ['bailiff', [0.757, 0], [1, 0.08], [1, 0.205], [0.80, 0.135]], boat: ['bailiff', [0, 0.5], [0.1, 0.23], [0.2, 0.22], [0.33, 0.42], [0.33, 0.55], [0.2, 0.65], [0.02, 0.68]],
  dome: ['limpet'], wall: ['usualChannels'], gate: ['usualChannels', [0.42, 0.41], [0.42, 0.25], [0.5, 0.18], [0.6, 0.18], [0.67, 0.25], [0.67, 0.41]], kiosk: ['usualChannels', [0.665, 0.26], [0.84, 0.26], [0.84, 0.40], [0.665, 0.40]],
  prow: ['wrecker', [0, 0.66], [0.17, 0.3], [0.33, 0.24], [0.42, 0.33], [0.4, 0.42], [0.2, 0.5]], barge: ['wrecker'], manta: ['greaser'], liner: ['seenAndNotHeard'], tower: ['seenAndNotHeard', [0.45, 0.27], [0.5, 0.13], [0.6, 0], [0.68, 0.14], [0.8, 0.25], [0.6, 0.33]], coaster: ['fireship'], umbrella: ['bumboat', [0.44, 0], [0.93, 0], [0.93, 0.15], [0.71, 0.21], [0.68, 0.21], [0.44, 0.14]],
};
const chain = (n, a, b, sag, r) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + sag * Math.sin(Math.PI * t); return i % 2 ? line(r * 0.8, [x - r, y], [x + r, y]) : ball(x, y, r * 1.2, r * 0.8); }).join('');
const rows = (nx, ny, x, y, dx, dy, f) => Array.from({ length: nx * ny }, (_, i) => f(x + (i % nx) * dx, y + Math.floor(i / nx) * dy)).join('');
const box = (x, y, w, h) => poly([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
/** A turret that stands `n` drums high. */
const turret = (n) => { const h = 62, top = 560 - n * h; return { parts: [{ on: box(200, 556, 240, 34), thick: 14, light: 1.2 }, { on: Array.from({ length: n }, (_, i) => box(236 - (i % 2) * 7, top + i * h, 168 + (i % 2) * 14, h + 2)).join(''), plates: 40, thick: 40 }, ['dome', 0.5, top / 640 - 0.03, 0.40], ['cannon', 0.33, top / 640 - 0.10, 0.52]], gun: [0.10, top / 640 - 0.20] }; };
/** The Orders' ships that nobody has painted yet, put together from pieces of the painted ones on a square of 640: a piece is [name, x, y of its middle, how wide, turn, mirrored], the rest is drawn.
 * `gun`: where it fires from, when that isn't the point of its bow. `pale`: how white it is. */
export const KITS = {
  boom: { parts: [{ on: chain(19, [190, 420], [470, 250], 90, 13), thick: 9, light: 1.5 }, ['tug', 0.22, 0.68, 0.42], ['tug', 0.79, 0.36, 0.40, 0, -1]] },
  bosun: { parts: [['boat', 0.72, 0.66, 0.34, 0, -1], { on: poly([60, 90], [470, 330], [430, 400], [30, 400]), thick: 60, light: 1.2 }, { on: ball(52, 246, 34, 158), thick: 14, light: 1.5 }, { on: ball(50, 246, 22, 140), ...DARK }], gun: [0.08, 0.40] },
  cutter: { parts: [['prow', 0.34, 0.28, 0.62, 0.72], ['prow', 0.33, 0.62, 0.66], ['tug', 0.78, 0.50, 0.40, 0, -1], { on: ball(372, 300, 34), off: ball(372, 300, 12), thick: 14, light: 1.6 }], gun: [0.05, 0.82] },
  kettle: { parts: [{ on: line(26, [250, 120], [290, 50], [440, 50], [480, 120]), thick: 12, light: 1.3 }, ['cannon', 0.20, 0.40, 0.42], { on: ball(370, 330, 205, 200), plates: 80, thick: 120, light: 1.1 }, ['dome', 0.575, 0.28, 0.50], { on: ball(370, 118, 22), light: 1.5 }, { on: line(12, [170, 372], [370, 412], [570, 372]), thick: 8, light: 1.5 }, { on: box(250, 508, 240, 40), thick: 14 }], gun: [0.03, 0.27] },
  loft: { parts: [{ on: box(170, 110, 300, 460), plates: 70, thick: 22, light: 1.1 }, { on: poly([140, 120], [320, 30], [500, 120]), thick: 14, light: 1.4 }, { on: rows(5, 7, 190, 146, 54, 56, (x, y) => box(x, y, 38, 38)), thick: 5, light: 1.45 }, { on: rows(5, 7, 197, 153, 54, 56, (x, y) => path(`M ${x},${y + 24} L ${x},${y + 10} C ${x},${y - 3} ${x + 24},${y - 3} ${x + 24},${y + 10} L ${x + 24},${y + 24} Z`)), ...DARK }, { on: [[251, 265], [359, 377], [197, 433]].map(([x, y]) => box(x, y, 24, 24)).join(''), glow: LAMP }, ['tug', 0.5, 0.90, 0.60]], gun: [0.41, 0.43] },
  pigeon: { parts: [['manta', 0.5, 0.5, 0.9, 0.25, -1]] },
  bouncer: { parts: [{ on: ball(320, 330, 265, 235), thick: 150, light: 1.0 }, { on: rows(9, 8, 64, 116, 64, 60, (x, y) => { const X = x + (Math.round(y / 60) % 2) * 32; return ((X - 320) / 245) ** 2 + ((y - 330) / 215) ** 2 < 1 ? ball(X, y, 9) : ''; }), thick: 6, light: 1.7 }, ['tower', 0.52, 0.12, 0.34], ['gate', 0.40, 0.62, 0.26]], gun: [0.40, 0.66] },
  tick: { parts: [{ on: [-3, -2, -1, 1, 2, 3].map((k) => line(15, [270 + k * 14, 330], [300 + k * 70, 250 - Math.abs(k) * 6], [300 + k * 108, 480 + Math.abs(k) * 16])).join('') + line(15, [180, 360], [90, 300], [40, 430]) + line(15, [200, 380], [120, 420], [96, 540]), thick: 10, light: 1.3 }, { on: ball(410, 270, 185, 150), thick: 110, light: 1.0 }, { on: ball(420, 262, 138, 104), glow: RED, thick: 90 }, { on: line(9, [420, 158], [420, 366]) + line(9, [330, 180], [322, 346]) + line(9, [510, 180], [518, 346]), thick: 6, light: 1.5 }, ['dome', 0.27, 0.54, 0.26], ['cannon', 0.12, 0.60, 0.20, -0.5]], gun: [0.04, 0.62] },
  pressBoat: { parts: [{ on: Array.from({ length: 9 }, (_, i) => line(8, [150 + i * 46, 340], [70 + i * 46, 520]) + ball(66 + i * 46, 526, 9, 22)).join(''), thick: 6, light: 1.3 }, ['tug', 0.52, 0.50, 0.98], { on: rows(8, 1, 170, 292, 48, 0, (x, y) => box(x, y, 34, 20)), thick: 7, light: 1.4 }, ['tower', 0.82, 0.32, 0.26]] },
  monitor: { parts: [['tug', 0.66, 0.64, 0.50], ['cannon', 0.47, 0.40, 0.92]], gun: [0.10, 0.23] },
  oyster: { parts: [{ on: ball(320, 330, 270, 30), glow: [255, 236, 190], thick: 14 }, ['dome', 0.5, 0.33, 0.92], ['dome', 0.5, 0.70, 0.88, Math.PI, -1], { on: poly([52, 316], [588, 300], [592, 322], [52, 338]), glow: [255, 236, 190], thick: 6 }], gun: [0.48, 0.955] },
  hospital: { parts: [['liner', 0.5, 0.5, 0.96]], pale: 0.8 }, relief: { parts: [['manta', 0.5, 0.62, 0.96, 0, -1], ['tower', 0.52, 0.36, 0.42], ['lamp', 0.20, 0.40, 0.14]], pale: 0.35 },
  blockship: { parts: [{ on: rows(8, 2, 110, 150, 62, 34, (x, y) => ball(x + (y > 160 ? 24 : 0), y, 38 + (x % 9), 31)), ramp: 'bone', thick: 30, light: 0.62, rough: 1.7, tint: [0.62, 0.62, 0.64] }, { on: box(70, 190, 500, 370), plates: 96, thick: 20, light: 1.05 }, { on: box(60, 184, 520, 22) + box(60, 548, 520, 24) + box(60, 190, 24, 370) + box(556, 190, 24, 370), thick: 12, light: 1.5 }, ['gate', 0.36, 0.66, 0.30]], gun: [0.36, 0.70] },
  ram: { parts: [['prow', 0.48, 0.50, 0.98]] }, duellist: { parts: [['picket', 0.5, 0.5, 0.80, -0.92]], gun: [0.32, 0.45] },
  lighter: { parts: [['arm', 0.52, 0.31, 0.66, 0, -1], ['barge', 0.5, 0.64, 0.96]] },
  clerk: { parts: [['kiosk', 0.5, 0.42, 0.78], ['tug', 0.5, 0.74, 0.86]], gun: [0.45, 0.45] }, porter: { parts: [['board', 0.58, 0.24, 0.62, 0.05], { on: line(20, [330, 230], [300, 420]), thick: 9, light: 1.3 }, ['boat', 0.40, 0.64, 0.50]] },
  properDistance: { parts: [['tug', 0.84, 0.32, 0.26], { on: poly([20, 470], [560, 190], [580, 226], [40, 520]), plates: 90, thick: 26, light: 1.15 }, { on: Array.from({ length: 7 }, (_, i) => { const x = 60 + i * 76, y = 462 - i * 39.4; return line(13, [x - 4, y - 24], [x + 20, y + 30]); }).join(''), thick: 9, light: 1.6 }, { on: ball(30, 496, 20, 32), thick: 10, light: 1.6 }, { on: ball(26, 498, 11, 21), ...DARK }], gun: [0.04, 0.78] },
  cable: { parts: [{ on: chain(21, [40, 520], [600, 120], 60, 21), off: Array.from({ length: 11 }, (_, i) => { const t = i / 10; return ball(40 + 560 * t, 520 - 400 * t + 60 * Math.sin(Math.PI * t), 13, 7); }).join(''), thick: 15, light: 1.5 }] },
  everythingInItsPlace: { parts: [['wall', 0.74, 0.44, 0.52], ['wall', 0.27, 0.50, 0.54], { on: rows(16, 2, 44, 300, 35, 42, (x, y) => line(9, [x + 12, y - (x - 300) * 0.05], [x - 10, y + 12 - (x - 300) * 0.05])), thick: 6, light: 1.7 }, { on: rows(16, 1, 40, 274, 35, 0, (x, y) => box(x, y - (x - 300) * 0.05, 16, 13)), ...DARK }, { on: box(212, 278, 20, 16), glow: LAMP, thick: 4 }], gun: [0.35, 0.47] },
  station: { parts: [{ on: box(120, 130, 400, 380), plates: 80, thick: 18 }, { on: box(110, 120, 420, 24) + box(110, 498, 420, 24), thick: 11, light: 1.5 }, { on: box(230, 200, 180, 130), glow: LAMP, thick: 8 }, { on: line(10, [320, 200], [320, 330]) + line(10, [230, 265], [410, 265]), thick: 6 }, ['cannon', 0.36, 0.66, 0.60, -0.35]], gun: [0.10, 0.62] },
  turretA: turret(1), turretB: turret(2), turretC: turret(3), turretD: turret(4), knowYourStation: turret(6),
  thankYouForWaiting: { parts: [['cannon', 0.40, 0.30, 0.66], ['kiosk', 0.76, 0.52, 0.36], ['kiosk', 0.47, 0.545, 0.36], ['kiosk', 0.18, 0.57, 0.36], ['tug', 0.5, 0.80, 0.98], ['board', 0.84, 0.20, 0.28]], gun: [0.13, 0.17] },
  leastSaid: { parts: [{ on: poly([10, 566], [606, 60], [630, 74], [40, 590]), thick: 9, light: 1.35 }, { on: Array.from({ length: 17 }, (_, i) => { const x = 62 + i * 33, y = 524 - i * 28; return line(4, [x, y], [x + (i % 4 ? 7 : 13), y + (i % 4 ? 9 : 16)]); }).join(''), ramp: 'bone', thick: 3, light: 1.6 }, ['lamp', 0.94, 0.12, 0.09]] },
  lightsOutAtNine: { parts: [['arm', 0.52, 0.30, 0.86, 0, -1], { on: poly([96, 60], [124, 60], [176, 196], [44, 196]), thick: 26, light: 1.3 }, { on: ball(110, 196, 66, 14), ...DARK }, ['manta', 0.58, 0.68, 0.82]] },
  wipeYourFeet: { parts: [['wall', 0.5, 0.40, 0.98], { on: rows(38, 1, 20, 400, 15.8, 0, (x, y) => line(8, [x, y], [x - 9, y + 92])), ramp: 'bone', thick: 5, light: 0.8, tint: [0.72, 0.55, 0.40] }, { on: poly([8, 372], [622, 372], [622, 414], [8, 414]), plates: 80, thick: 13, light: 1.4 }] },
  weDontDoThatHere: { parts: [{ on: line(22, [190, 300], [190, 470]) + line(22, [470, 300], [470, 470]), thick: 10 }, ['gate', 0.5, 0.76, 0.52], { on: poly([30, 66], [610, 40], [610, 316], [30, 330]), thick: 15, light: 1.4 }, { on: poly([54, 90], [588, 66], [588, 292], [54, 306]), ramp: 'bone', thick: 5, light: 1.1, rough: 1.3 }, { on: [128, 172, 216, 260].map((y, i) => line(11, [96, y], [540 - i * 60, y - 18 + i * 2])).join(''), light: 0.12, thick: 3 }], gun: [0.5, 0.78] },
};
