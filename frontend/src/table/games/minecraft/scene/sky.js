import { hash, mixHex, smooth } from './vox.js';

// ── the sky, painted in small squares ───────────────────────────────────────
const no3 = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
// one light for each half turn of the two days and two nights
export const SKY = {
  morning: { sunDir: no3([-.62, .62, .5]), sunCol: [2.5, 2.25, 1.75], skyUp: [.42, .70, .98], skySide: [.70, .80, .84], ground: [.26, .30, .30], haze: [.72, .86, .88], hazeAmt: .55, dark: 0, gain: 1, bands: [0x3f9fc9, 0x6cc0d4, 0xa6dcd6, 0xe2f0cf, 0xfff3c8], ridge: [0x9fd0cf, 0x7dbdbd, 0x5ea6a6], cloud: [0xffffff, 0xe3f0ee, 0xb9d9dd], disc: [0xfff6d0, 0xffe48a], star: 0 },
  day: { sunDir: no3([.48, .74, .55]), sunCol: [2.75, 2.35, 1.7], skyUp: [.40, .68, 1.0], skySide: [.66, .80, .88], ground: [.28, .30, .30], haze: [.60, .82, .88], hazeAmt: .5, dark: 0, gain: 1, bands: [0x2f93c4, 0x58b3d2, 0x8fd2d6, 0xc9e8d2, 0xf4f2cf], ridge: [0x93cbd0, 0x6fb3bd, 0x4f98a4], cloud: [0xffffff, 0xe2f1f0, 0xb3d8df], disc: [0xfffbe0, 0xffe27a], star: 0 },
  dusk: { sunDir: no3([.86, .30, .40]), sunCol: [3.1, 1.35, .72], skyUp: [.36, .34, .66], skySide: [.78, .46, .56], ground: [.26, .18, .24], haze: [.92, .56, .56], hazeAmt: .55, dark: .45, gain: 1.05, bands: [0x4a4f9c, 0x8a63ab, 0xcf7fa6, 0xf5a58f, 0xffd79a], ridge: [0xc27f9f, 0x945f90, 0x67467c], cloud: [0xffc9a8, 0xe88f9c, 0x9a69a6], disc: [0xffe9b0, 0xff9a5c], star: .25 },
  night: { sunDir: no3([-.45, .70, .55]), sunCol: [.20, .34, .62], skyUp: [.050, .095, .235], skySide: [.045, .10, .20], ground: [.03, .04, .09], haze: [.05, .12, .24], hazeAmt: .7, dark: 1, gain: 1.35, bands: [0x0d1440, 0x14235a, 0x1c3a72, 0x2a5a87, 0x4b8494], ridge: [0x24507a, 0x1a3a66, 0x132a52], cloud: [0x3f6a96, 0x2c4f7e, 0x1e3765], disc: [0xf4f8ff, 0xb9d3ee], star: 1 },
};
const css = (h, a = 1) => `rgba(${h >> 16 & 255},${h >> 8 & 255},${h & 255},${a})`;
/** Paint the whole backdrop. `at` is where the sun or moon stands, `px` the size of a square. */
export function paintSky(cv, w, h, s, o) {
  const px = o.px, W = Math.ceil(w / px), H = Math.ceil(h / px), g = cv.getContext('2d'); cv.width = W; cv.height = H;
  const hor = o.horizon / px, B = s.bands, img = g.createImageData(W, H), [sx, sy] = o.at.map((v) => v / px), R = o.r / px;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - sx, (y - sy) * 1.15) / (W * .34), t = Math.max(0, Math.min(.9999, y / hor + (hash(x, y, 3) - .5) * .05 + Math.max(0, .3 - d * .4) * (s.dark > .8 ? .5 : .9))) * (B.length - 1), i = Math.floor(t), f = t - i;
    const c = mixHex(B[i], B[i + 1], Math.round(f * 5) / 5), k = (y * W + x) * 4; img.data[k] = c >> 16; img.data[k + 1] = c >> 8 & 255; img.data[k + 2] = c & 255; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const dot = (x, y, a, b, c, al = 1) => { g.fillStyle = css(c, al); g.fillRect(Math.round(x), Math.round(y), a, b); };
  if (s.star) for (let k = 0; k < 170; k++) { const x = hash(k, 1) * W, y = hash(k, 2) * hor * .92, b = hash(k, 3); if (s.star > .5 || b > .8) dot(x, y, b > .93 ? 2 : 1, b > .93 ? 2 : 1, b > .7 ? 0xffffff : 0x9fc4e6, (.35 + .65 * b) * s.star); }
  // the ring of light, then the disc
  for (const [k, a] of [[3.1, .10], [2.3, .14], [1.6, .22]]) dot(sx - R * k, sy - R * k, Math.round(R * 2 * k), Math.round(R * 2 * k), s.disc[1], a * (s.dark > .8 ? .6 : 1));
  dot(sx - R, sy - R, Math.round(2 * R), Math.round(2 * R), s.disc[1]); dot(sx - R + 1, sy - R + 1, Math.round(2 * R) - 2, Math.round(2 * R) - 2, s.disc[0]);
  if (s.dark > .8) for (const [a, b, c, d] of [[.3, .35, .4, .3], [-.5, -.4, .5, .4], [-.1, .5, .25, .25], [.35, -.55, .25, .25]]) dot(sx + a * R, sy + b * R, Math.max(1, Math.round(c * R)), Math.max(1, Math.round(d * R)), 0xcfdff0);
  // clouds: slabs with a lit top and a shaded belly
  for (const [cx, cy, cw, sd] of o.clouds) { const X = cx / px, Y = cy / px, w1 = cw / px; for (let r = 0; r < 5; r++) { const l = [.34, .72, 1, .86, .5][r], sh = (hash(sd, r) - .5) * .3, hh = 3; for (let q = 0; q < 1; q++) dot(X + w1 * ((1 - l) / 2 + sh * (1 - l)), Y + r * hh, Math.round(w1 * l), hh, s.cloud[r < 2 ? 0 : r < 4 ? 1 : 2], s.dark > .8 ? .55 : .95); } }
  // far country, ridge behind ridge
  s.ridge.forEach((c, i) => { const base = hor - (2 - i) * 7 * (o.far ?? 1) + 4, amp = [26, 19, 11][i] * (o.far ?? 1); for (let x = 0; x < W; x += 2) { const q = x >> 1, t = Math.round((smooth(q / 19, i * 9, 60 + i) * .62 + smooth(q / 6, i * 5, 70 + i) * .28 + hash(q >> 1, i, 80) * .1) * amp / 2) * 2, y = base - t; dot(x, y, 2, H - y, c); if (hash(q, i, 90) > .35) dot(x, y, 2, 2, mixHex(c, s.disc[0], .22)); } });
}
for (const k in SKY) SKY[k].name = k;
