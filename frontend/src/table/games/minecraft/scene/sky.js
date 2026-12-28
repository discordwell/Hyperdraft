import { hash, mixHex, smooth } from './vox.js';

// ── the sky, painted in small squares ───────────────────────────────────────
const no3 = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
// one light for each half turn of the two days and two nights
export const SKY = {
  morning: { sunDir: no3([-.62, .62, .5]), sunCol: [2.5, 2.25, 1.75], skyUp: [.42, .70, .98], skySide: [.70, .80, .84], ground: [.26, .30, .30], haze: [.72, .86, .88], hazeAmt: .55, dark: 0, gain: 1, rim: [1, .95, .8], rimAmt: 0, bands: [0x3f9fc9, 0x6cc0d4, 0xa6dcd6, 0xe2f0cf, 0xfff3c8], ridge: [0x9fd0cf, 0x7dbdbd, 0x5ea6a6], cloud: [0xffffff, 0xe3f0ee, 0xb9d9dd], disc: [0xfff6d0, 0xffe48a], star: 0 },
  day: { sunDir: no3([.48, .74, .55]), sunCol: [2.75, 2.35, 1.7], skyUp: [.40, .68, 1.0], skySide: [.66, .80, .88], ground: [.28, .30, .30], haze: [.60, .82, .88], hazeAmt: .5, dark: 0, gain: 1, rim: [1, .95, .8], rimAmt: 0, bands: [0x2f93c4, 0x58b3d2, 0x8fd2d6, 0xc9e8d2, 0xf4f2cf], ridge: [0x93cbd0, 0x6fb3bd, 0x4f98a4], cloud: [0xffffff, 0xe2f1f0, 0xb3d8df], disc: [0xfffbe0, 0xffe27a], star: 0 },
  dusk: { sunDir: no3([.86, .30, .40]), sunCol: [3.1, 1.35, .72], skyUp: [.36, .34, .66], skySide: [.78, .46, .56], ground: [.26, .18, .24], haze: [.92, .56, .56], hazeAmt: .55, dark: .45, gain: 1.05, rim: [1, .72, .5], rimAmt: 0.6, bands: [0x4a4f9c, 0x8a63ab, 0xcf7fa6, 0xf5a58f, 0xffd79a], ridge: [0xc27f9f, 0x945f90, 0x67467c], cloud: [0xffc9a8, 0xe88f9c, 0x9a69a6], disc: [0xffe9b0, 0xff9a5c], star: .25 },
  night: { sunDir: no3([-.45, .70, .55]), sunCol: [.20, .34, .62], skyUp: [.050, .095, .235], skySide: [.045, .10, .20], ground: [.03, .04, .09], haze: [.05, .12, .24], hazeAmt: .7, dark: 1, gain: 1.35, rim: [.60, .78, 1], rimAmt: 1, bands: [0x0d1440, 0x14235a, 0x1c3a72, 0x2a5a87, 0x4b8494], ridge: [0x24507a, 0x1a3a66, 0x132a52], cloud: [0x3f6a96, 0x2c4f7e, 0x1e3765], disc: [0xf4f8ff, 0xb9d3ee], star: 1 },
};
const css = (h, a = 1) => `rgba(${h >> 16 & 255},${h >> 8 & 255},${h & 255},${a})`;
const dotOn = (g) => (x, y, a, b, c, al = 1) => { g.fillStyle = css(c, al); g.fillRect(Math.round(x), Math.round(y), a, b); };
/** A cloud, slabs with a lit top and a shaded belly: so many squares wide, its left upper corner at `X`, `Y`. */
const SLAB = 3;
function slabs(dot, X, Y, wide, seed, s) {
  for (let r = 0; r < 5; r++) { const l = [.34, .72, 1, .86, .5][r], sh = (hash(seed, r) - .5) * .3; dot(X + wide * ((1 - l) / 2 + sh * (1 - l)), Y + r * SLAB, Math.round(wide * l), SLAB, s.cloud[r < 2 ? 0 : r < 4 ? 1 : 2], s.dark > .8 ? .55 : .95); }
}
/** One cloud by itself, for a sky in which they drift. */
export function paintCloud(cv, w, seed, s, px) {
  const W = Math.round(w / px), g = cv.getContext('2d'); cv.width = W + 2; cv.height = 5 * SLAB;
  slabs(dotOn(g), 1, 0, W, seed, s);
}
/** Far country, ridge behind ridge, down to the foot of a picture `W` by `H` squares large. */
function ridges(dot, W, H, hor, s, far = 1) {
  s.ridge.forEach((c, i) => { const base = hor - (2 - i) * 7 * far + 4, amp = [26, 19, 11][i] * far; for (let x = 0; x < W; x += 2) { const q = x >> 1, t = Math.round((smooth(q / 19, i * 9, 60 + i) * .62 + smooth(q / 6, i * 5, 70 + i) * .28 + hash(q >> 1, i, 80) * .1) * amp / 2) * 2, y = base - t; dot(x, y, 2, H - y, c); if (hash(q, i, 90) > .35) dot(x, y, 2, 2, mixHex(c, s.disc[0], .22)); } });
}
/** The far country by itself: clouds drift behind it. */
export function paintRidges(cv, w, h, s, o) {
  const px = o.px, W = Math.ceil(w / px), H = Math.ceil(h / px); cv.width = W; cv.height = H;
  ridges(dotOn(cv.getContext('2d')), W, H, o.horizon / px, s, o.far);
}
/** Paint the whole backdrop. `at` is where the sun or moon stands, `px` the size of a square. */
export function paintSky(cv, w, h, s, o) {
  const px = o.px, W = Math.ceil(w / px), H = Math.ceil(h / px), g = cv.getContext('2d'); cv.width = W; cv.height = H;
  const hor = o.horizon / px, B = s.bands, img = g.createImageData(W, H), [sx, sy] = o.at.map((v) => v / px), R = o.r / px;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - sx, (y - sy) * 1.15) / (W * .34), t = Math.max(0, Math.min(.9999, y / hor + (hash(x, y, 3) - .5) * .05 + Math.max(0, .3 - d * .4) * (s.dark > .8 ? .5 : .9))) * (B.length - 1), i = Math.floor(t), f = t - i;
    const c = mixHex(B[i], B[i + 1], Math.round(f * 5) / 5), k = (y * W + x) * 4; img.data[k] = c >> 16; img.data[k + 1] = c >> 8 & 255; img.data[k + 2] = c & 255; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const dot = dotOn(g);
  if (s.star) for (let k = 0; k < 170; k++) { const x = hash(k, 1) * W, y = hash(k, 2) * hor * .92, b = hash(k, 3); if (s.star > .5 || b > .8) dot(x, y, b > .93 ? 2 : 1, b > .93 ? 2 : 1, b > .7 ? 0xffffff : 0x9fc4e6, (.35 + .65 * b) * s.star); }
  // the ring of light, then the disc
  for (const [k, a] of [[3.1, .10], [2.3, .14], [1.6, .22]]) dot(sx - R * k, sy - R * k, Math.round(R * 2 * k), Math.round(R * 2 * k), s.disc[1], a * (s.dark > .8 ? .6 : 1));
  dot(sx - R, sy - R, Math.round(2 * R), Math.round(2 * R), s.disc[1]); dot(sx - R + 1, sy - R + 1, Math.round(2 * R) - 2, Math.round(2 * R) - 2, s.disc[0]);
  if (s.dark > .8) for (const [a, b, c, d] of [[.3, .35, .4, .3], [-.5, -.4, .5, .4], [-.1, .5, .25, .25], [.35, -.55, .25, .25]]) dot(sx + a * R, sy + b * R, Math.max(1, Math.round(c * R)), Math.max(1, Math.round(d * R)), mixHex(s.disc[0], s.disc[1], .55));
  for (const [x, y, wide, seed] of o.clouds) slabs(dot, x / px, y / px, wide / px, seed, s);
  ridges(dot, W, H, hor, s, o.far);
}
// the night a Blood Moon brings
SKY.blood = { ...SKY.night, sunCol: [.86, .20, .20], skyUp: [.17, .045, .10], skySide: [.16, .04, .08], ground: [.07, .02, .04], haze: [.22, .04, .09], rim: [1, .52, .48],
  bands: [0x1d0a26, 0x3c1030, 0x661a3a, 0x96293f, 0xc44a45], ridge: [0x7a2440, 0x541a35, 0x34122a], cloud: [0x9a3a4a, 0x6e2540, 0x481934], disc: [0xff6a52, 0xd22a38] };
// in fog nothing is lit
SKY.fog = { ...SKY.day, sunCol: [.55, .56, .52], skyUp: [.46, .53, .58], skySide: [.44, .50, .53], ground: [.22, .24, .25], haze: [.62, .69, .72], hazeAmt: 1.35, dark: .3, rimAmt: 0,
  bands: [0x8b9ca8, 0x9caab4, 0xafbbc2, 0xc0cacf, 0xcfd6d8], ridge: [0xb3bfc5, 0xa3b1b9, 0x93a3ac], cloud: [0xc9d2d6, 0xb7c2c8, 0xa7b4bc], disc: [0xdde3e2, 0xc8d1d3], star: 0 };
SKY.fognight = { ...SKY.night, sunCol: [.09, .13, .20], skyUp: [.075, .105, .17], skySide: [.07, .10, .15], haze: [.10, .14, .20], hazeAmt: 1.5, rim: [.55, .64, .74],
  bands: [0x141b2c, 0x1b2538, 0x243044, 0x2e3c50, 0x3a495c], ridge: [0x2f3e52, 0x283549, 0x202c3f], cloud: [0x3a485b, 0x2f3c4f, 0x263244], disc: [0x6f7f92, 0x4c5b70], star: 0 };
for (const k in SKY) SKY[k].name = k;

export function paintFog(cv, w, h, px, rows, stand = []) {
  const W = Math.ceil(w / px), H = Math.ceil(h / px), g = cv.getContext('2d'); if (!g) return; cv.width = W; cv.height = H;
  rows.forEach((y, n) => {
    for (let x = -hash(n, 1) * 40, k = 0; x < W; k++) { // bank beside bank, with gaps
      const wide = 34 + Math.round(hash(n, k, 2) * 60), top = Math.round(y / px) + Math.round((hash(n, k, 3) - .5) * 8);
      [[.55, .20], [.86, .34], [1, .42], [.9, .34], [.6, .18]].forEach(([l, a], r) => {
        g.fillStyle = css(r < 2 ? 0xe9eff1 : 0xd3dde1, a);
        g.fillRect(Math.round(x + wide * (1 - l) * (.3 + hash(n, k, r, 4) * .5)), top + r * 3, Math.round(wide * l), 3);
      });
      x += wide * (.75 + hash(n, k, 5) * .7);
    }
  });
  g.globalCompositeOperation = 'destination-out'; // who stands where was not to be seen in it (27 December 2026): around each it gives way, in steps
  for (const box of stand) [[4, .4], [2, .5], [0, .7]].forEach(([more, a]) => {
    const x = Math.round(box.left / px) - more, y = Math.round(box.top / px) - more, wide = Math.round(box.width / px) + more * 2, high = Math.round(box.height / px) + more * 2;
    g.fillStyle = `rgba(0, 0, 0, ${a})`;
    g.beginPath(); g.rect(x + 2, y, wide - 4, high); g.rect(x, y + 2, wide, high - 4); g.fill();
  });
}
