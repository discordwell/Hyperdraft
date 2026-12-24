/** Whoever leads a deck as a relief, hewn out of the painting the browser has: nothing that is made out of a painting lies in the repository
 *  (src/server/pictures.py). What he is light or dark by paint is evened out; folds and edges stay, on a dome that falls to his outline, or on the
 *  forms that are drawn for him (forms.ts). */
import { SUN, depthOf } from './hewn';
import type { Drawn } from './forms';

const INK = [22, 26, 46], LIGHT = [255, 253, 242], WHOLE = 624; // the lengths below, and those of the forms, are in dots of the whole painting
const STEEP = 0.62, PLAIN: Drawn = { high: 17, keep: 1, forms: [] }, SLOPE = 52, RIM = 16, EVEN = 24;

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

type Box = [left: number, top: number, right: number, foot: number];
/** A dome over what is `inside`, 0 at its edge and 1 from `slope` on; the picture's own edge is an edge too. */
function raise(n: number, [left, top, right, foot]: Box, slope: number, inside: (i: number) => boolean, put: (i: number, up: number) => void) {
  const w = right - left, at = (i: number) => {
    const x = left + (i % w), y = top + Math.floor(i / w);
    return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x;
  };
  depthOf((i) => at(i) >= 0 && inside(at(i)), w, foot - top).forEach((deep, i) => deep && put(at(i), Math.sqrt(Math.min(1, deep / slope))));
}

/** An outline without its corners. */
const softened = (line: number[], turns = 2): number[] => (turns ? softened(line.flatMap((_, i) => {
  if (i % 2) return [];
  const [x, y, u, v] = [0, 1, 2, 3].map((k) => line[(i + k) % line.length]);
  return [x * 0.75 + u * 0.25, y * 0.75 + v * 0.25, x * 0.25 + u * 0.75, y * 0.25 + v * 0.75];
}), turns - 1) : line);

/** Which dots lie within an outline, and the box round them. */
function within(outline: number[], n: number, k: number): { dots: Uint8Array; box: Box } {
  const line = softened(outline).map((v) => v * k), dots = new Uint8Array(n * n), xs = line.filter((_, i) => !(i % 2)), ys = line.filter((_, i) => i % 2);
  for (let y = 0; y < n; y++) {
    const cuts = ys.flatMap((v, i) => {
      const j = (i + 1) % ys.length, at = y + 0.5;
      return v <= at !== ys[j] <= at ? [xs[i] + ((at - v) / (ys[j] - v)) * (xs[j] - xs[i])] : [];
    }).sort((a, b) => a - b);
    for (let c = 0; c < cuts.length; c += 2) dots.fill(1, y * n + Math.min(n, Math.max(0, Math.round(cuts[c]))), y * n + Math.min(n, Math.max(0, Math.round(cuts[c + 1]))));
  }
  const side = (v: number) => Math.min(n + 1, Math.max(-1, Math.round(v)));
  return { dots, box: [side(Math.min(...xs) - 2), side(Math.min(...ys) - 2), side(Math.max(...xs) + 2), side(Math.max(...ys) + 2)] };
}

/** Writes light (white) and shade (ink) over the painting, as much of each as the stone has there, so that it lies on any stone. `px` is a square of
 *  `n` by `n`: his colours, and how much of him is there as the alpha. */
export function carve(px: Uint8ClampedArray, n: number, { high, keep, forms } = PLAIN): Uint8ClampedArray {
  const all = n * n, k = n / WHOLE, whole: Box = [-1, -1, n + 1, n + 1], each = (of: (i: number) => number) => Float32Array.from({ length: all }, (_, i) => of(i));
  const him = each((i) => Math.min(1, Math.max(0, (px[i * 4 + 3] / 255 - 0.5) * 2.2 + 0.5))), grey = each((i) => (px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114) / 255);
  const under = blur(him, n, EVEN * k), sum = blur(each((i) => grey[i] * him[i]), n, EVEN * k), mean = each((i) => sum[i] / (under[i] + 1e-3));
  const spread = blur(each((i) => ((grey[i] - mean[i]) * him[i]) ** 2), n, EVEN * k);
  const paint = each((i) => (him[i] ? Math.min(1.8, Math.max(-1.8, (grey[i] - mean[i]) / (Math.sqrt(spread[i] / (under[i] + 1e-3)) + 0.07))) / 2 : 0));
  const mass = new Float32Array(all), kept = new Float32Array(all).fill(keep), inside = (i: number) => px[i * 4 + 3] > 127;
  raise(n, whole, SLOPE * k, inside, (i, up) => { mass[i] = high * up; });
  for (const [level, over, slope, its, outline] of forms) {
    const { dots, box } = within(outline, n, k);
    raise(n, box, slope * k, (i) => dots[i] > 0, (i, up) => {
      mass[i] = over < 0 ? mass[i] + over * up : level + over * up;
      kept[i] = its;
    });
  }
  if (forms.length) raise(n, whole, RIM * k, inside, (i, up) => { mass[i] *= up; }); // no form stands like a wall at his outline
  const dome = blur(mass, n, 2.2 * k), stays = blur(kept, n, 2 * k), fine = blur(paint, n, 1.2 * k), broad = blur(paint, n, 5 * k);
  const up = each((i) => (dome[i] + (fine[i] * 4.2 + broad[i] * 7) * stays[i]) * him[i] * k * STEEP);
  for (let i = 0; i < all; i++) {
    const x = i % n, y = (i - x) / n, left = x ? 1 : 0, right = x < n - 1 ? 1 : 0, above = y ? 1 : 0, below = y < n - 1 ? 1 : 0;
    const gx = (up[i + right] - up[i - left]) / (left + right), gy = (up[i + below * n] - up[i - above * n]) / (above + below);
    const lit = (-gx * SUN[0] - gy * SUN[1] + SUN[2]) / Math.hypot(gx, gy, 1) - SUN[2], tint = lit > 0 ? LIGHT : INK;
    for (let c = 0; c < 3; c++) px[i * 4 + c] = tint[c];
    px[i * 4 + 3] = (lit > 0 ? lit * 2.6 : -lit * 1.15) * 255;
  }
  return px;
}
