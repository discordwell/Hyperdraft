/** Whoever leads a deck as a relief, hewn out of the painting the browser has: nothing that is made out of a painting lies in the repository
 *  (src/server/pictures.py). What he is light or dark by paint is evened out; folds and edges stay, on a dome that falls to his outline. */
import { SUN, depthOf } from './hewn';

const INK = [22, 26, 46], LIGHT = [255, 253, 242], WHOLE = 624; // the lengths below are in dots of the whole painting
const STEEP = 0.62, HIGH = 17, SLOPE = 52, EVEN = 24;

/** As soft as a bell curve so wide: three boxes, one after the other, each way. */
function blur(from: Float32Array, n: number, wide: number): Float32Array {
  const square = 12 * wide * wide, low = 2 * Math.floor((Math.sqrt(square / 3 + 1) - 1) / 2) + 1, narrow = Math.round((3 * low * low + 12 * low + 9 - square) / (4 * low + 4));
  const out = from.slice(), line = new Float32Array(n);
  for (let turn = 0; turn < 3; turn++) {
    const r = (turn < narrow ? low - 1 : low + 1) / 2;
    if (r) for (const [next, step] of [[n, 1], [1, n]]) for (let row = 0; row < n; row++) {
      const at = row * next, of = (i: number) => line[i < 0 ? 0 : i >= n ? n - 1 : i];
      for (let i = 0; i < n; i++) line[i] = out[at + i * step];
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += of(i);
      for (let i = 0; i < n; i++) {
        out[at + i * step] = sum / (2 * r + 1);
        sum += of(i + r + 1) - of(i - r);
      }
    }
  }
  return out;
}

/** Writes light (white) and shade (ink) over the painting, as much of each as the stone has there, so that it lies on any stone. `px` is a square of
 *  `n` by `n`: his colours, and how much of him is there as the alpha. */
export function carve(px: Uint8ClampedArray, n: number): Uint8ClampedArray {
  const all = n * n, k = n / WHOLE, each = (of: (i: number) => number) => Float32Array.from({ length: all }, (_, i) => of(i));
  const him = each((i) => Math.min(1, Math.max(0, (px[i * 4 + 3] / 255 - 0.5) * 2.2 + 0.5))), grey = each((i) => (px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114) / 255);
  const under = blur(him, n, EVEN * k), sum = blur(each((i) => grey[i] * him[i]), n, EVEN * k), mean = each((i) => sum[i] / (under[i] + 1e-3));
  const spread = blur(each((i) => ((grey[i] - mean[i]) * him[i]) ** 2), n, EVEN * k);
  const paint = each((i) => (him[i] ? Math.min(1.8, Math.max(-1.8, (grey[i] - mean[i]) / (Math.sqrt(spread[i] / (under[i] + 1e-3)) + 0.07))) / 2 : 0));
  const deep = depthOf(px, n, n), edge = (i: number) => Math.min(deep[i], (i % n) + 1, n - (i % n), Math.floor(i / n) + 1, n - Math.floor(i / n)); // the painting's own edge is one of his
  const dome = blur(each((i) => Math.sqrt(Math.min(1, edge(i) / (SLOPE * k)))), n, 2.2 * k), fine = blur(paint, n, 1.2 * k), broad = blur(paint, n, 5 * k);
  const high = each((i) => (dome[i] * HIGH + fine[i] * 4.2 + broad[i] * 7) * him[i] * k * STEEP);
  for (let i = 0; i < all; i++) {
    const x = i % n, y = (i - x) / n, left = x ? 1 : 0, right = x < n - 1 ? 1 : 0, up = y ? 1 : 0, down = y < n - 1 ? 1 : 0;
    const gx = (high[i + right] - high[i - left]) / (left + right), gy = (high[i + down * n] - high[i - up * n]) / (up + down);
    const lit = (-gx * SUN[0] - gy * SUN[1] + SUN[2]) / Math.hypot(gx, gy, 1) - SUN[2], tint = lit > 0 ? LIGHT : INK;
    for (let c = 0; c < 3; c++) px[i * 4 + c] = tint[c];
    px[i * 4 + 3] = (lit > 0 ? lit * 2.6 : -lit * 1.15) * 255;
  }
  return px;
}
