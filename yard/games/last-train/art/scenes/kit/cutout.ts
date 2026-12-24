// Daisy and the Devil as the player meets them everywhere else: cut out of the game's own paintings and stood on the
// stage as flat figures. A painting is made larger here without going soft: what is an edge in it is drawn together
// again after the enlargement, as its flat shapes and its ink allow.

import * as THREE from "three";

export type Spot = readonly [x: number, y: number];
export type Cut = {
  /** The painting, by its art key. */
  readonly panel: string;
  /** Round the figure, px of the painting. It may stand off the ink: what lies between the two is taken away as far as the ink. */
  readonly round: readonly Spot[];
  /** How much bluer or greener than it is red what lies behind the figure is, at least; nothing of the figure's own is. */
  readonly behind: number;
  /** Points in what shows through the figure, under an arm for one. */
  readonly holes?: readonly Spot[];
  /** What each of red, green and blue is multiplied by, to take the painting's own light off. */
  readonly tint?: readonly [number, number, number];
  readonly flip?: boolean;
  /** A head turned on its neck: about which point, by how many degrees (as a clock's hand goes), all that is above the first height and less and less down to the second. What is around the head turns with it. */
  readonly turn?: { readonly about: Spot; readonly by: number; readonly above: readonly [number, number] };
  /** Drawn over the painting before the figure is cut out of it, in px of the painting. */
  readonly over?: (pen: CanvasRenderingContext2D) => void;
};
/** A part of a figure moved a little: what lies within `reach` px of `at` (across, down) goes by `by`, less and less towards its edge. Px of the painting. */
export type Nudge = { readonly at: Spot; readonly reach: Spot; readonly by: Spot };
export type Figure = { readonly map: THREE.Texture; /** Its size, px of the painting. */ readonly w: number; readonly h: number };

/** As dark as the ink is and nothing else in the paintings. */
const INK = 46;
/** The scenes' ink, for the line laid round a figure. */
const OUTLINE = [42, 18, 49] as const;
const luma = (d: Uint8ClampedArray, p: number): number => d[p]! * 0.3 + d[p + 1]! * 0.59 + d[p + 2]! * 0.11;

const canvasOf = (w: number, h: number): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const c = document.createElement("canvas");
  [c.width, c.height] = [w, h];
  return [c, c.getContext("2d", { willReadFrequently: true })!];
};

/** Draws edges together: along each, what is on the dark side of its middle goes darker and the rest lighter, a little at a time. */
function crisp(pen: CanvasRenderingContext2D, w: number, h: number, times: number): void {
  const page = pen.getImageData(0, 0, w, h);
  const d = page.data;
  let from = new Float32Array(w * h * 3);
  for (let p = 0; p < w * h; p++) for (let i = 0; i < 3; i++) from[p * 3 + i] = d[p * 4 + i]!;
  let to = from.slice();
  const lum = new Float32Array(w * h);
  for (let n = 0; n < times; n++) {
    for (let p = 0; p < w * h; p++) lum[p] = from[p * 3]! * 0.3 + from[p * 3 + 1]! * 0.59 + from[p * 3 + 2]! * 0.11;
    for (let y = 2; y < h - 2; y++)
      for (let x = 2; x < w - 2; x++) {
        const p = y * w + x;
        const bend = (lum[p - 2]! + lum[p + 2]! + lum[p - 2 * w]! + lum[p + 2 * w]! - 4 * lum[p]!) / 4;
        const s = Math.max(-1, Math.min(1, -bend / 1.5));
        for (let i = 0; i < 3; i++) {
          const q = p * 3 + i;
          const v = from[q]!;
          const [l, r, u, b] = [from[q - 3]!, from[q + 3]!, from[q - w * 3]!, from[q + w * 3]!];
          // Up the slope on the light side, down it on the dark side.
          const gx = s > 0 ? Math.max(l - v, r - v, 0) : Math.min(l - v, r - v, 0);
          const gy = s > 0 ? Math.max(u - v, b - v, 0) : Math.min(u - v, b - v, 0);
          to[q] = v + 0.35 * Math.abs(s) * (gx + gy);
        }
      }
    [from, to] = [to, from];
  }
  for (let p = 0; p < w * h; p++) for (let i = 0; i < 3; i++) d[p * 4 + i] = from[p * 3 + i]!;
  pen.putImageData(page, 0, 0);
}

/** A line through its points, rounded; closed unless `open`. */
export function round(pen: CanvasRenderingContext2D, points: readonly Spot[], open = false): void {
  const n = points.length;
  const at = (i: number): Spot => points[open ? Math.max(0, Math.min(n - 1, i)) : (i + n) % n]!;
  pen.beginPath();
  pen.moveTo(...at(0));
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const [a, p, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    pen.bezierCurveTo(p[0] + (c[0] - a[0]) / 6, p[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - p[0]) / 6, c[1] - (d[1] - p[1]) / 6, ...c);
  }
  if (!open) pen.closePath();
}

/** A shape or a line of the pen, through its points, px of a painting. */
export type Stroke = { readonly at: readonly Spot[]; readonly fill?: string; /** How thick its ink is. */ readonly line?: number; /** A line, not a shape: its ends stay apart. */ readonly open?: boolean };

export function paint(pen: CanvasRenderingContext2D, strokes: readonly Stroke[], ink = "#2b1433"): void {
  [pen.lineCap, pen.lineJoin, pen.strokeStyle] = ["round", "round", ink];
  for (const s of strokes) {
    round(pen, s.at, s.open);
    if (s.fill !== undefined) (pen.fillStyle = s.fill), pen.fill();
    if (s.line !== undefined) (pen.lineWidth = s.line), pen.stroke();
  }
}

function turned(pen: CanvasRenderingContext2D, t: NonNullable<Cut["turn"]>, by: number, x0: number, y0: number): void {
  const page = pen.getImageData(0, 0, pen.canvas.width, pen.canvas.height);
  const { width: w, height: h, data } = page;
  const was = data.slice();
  const [cx, cy] = [(t.about[0] - x0) * by, (t.about[1] - y0) * by];
  const [y1, y2] = [(t.above[0] - y0) * by, (t.above[1] - y0) * by];
  for (let y = 0; y < Math.min(h, y2); y++) {
    const s = Math.min(1, (y2 - y) / (y2 - y1));
    const a = ((-t.by * Math.PI) / 180) * s * s * (3 - 2 * s);
    const [c, d] = [Math.cos(a), Math.sin(a)];
    for (let x = 0; x < w; x++) {
      const fx = Math.max(0, Math.min(w - 1.001, cx + (x - cx) * c - (y - cy) * d));
      const fy = Math.max(0, Math.min(h - 1.001, cy + (x - cx) * d + (y - cy) * c));
      const [i, j] = [fx | 0, fy | 0];
      const [u, v] = [fx - i, fy - j];
      const p = (j * w + i) * 4;
      for (let k = 0; k < 3; k++) data[(y * w + x) * 4 + k] = (was[p + k]! * (1 - u) + was[p + 4 + k]! * u) * (1 - v) + (was[p + w * 4 + k]! * (1 - u) + was[p + w * 4 + 4 + k]! * u) * v;
    }
  }
  pen.putImageData(page, 0, 0);
}

function nudge(page: ImageData, n: Nudge, by: number, x0: number, y0: number): void {
  const { width: w, data } = page;
  const was = data.slice();
  const [cx, cy, rx, ry] = [(n.at[0] - x0) * by, (n.at[1] - y0) * by, n.reach[0] * by, n.reach[1] * by];
  for (let y = Math.max(0, Math.ceil(cy - ry)); y < Math.min(page.height, cy + ry); y++)
    for (let x = Math.max(0, Math.ceil(cx - rx)); x < Math.min(w, cx + rx); x++) {
      const far = 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2;
      if (far <= 0) continue;
      const much = far * far * (3 - 2 * far) * by;
      const from = Math.max(0, Math.min(page.height - 1, Math.round(y - n.by[1] * much))) * w + Math.max(0, Math.min(w - 1, Math.round(x - n.by[0] * much)));
      for (let i = 0; i < 4; i++) data[(y * w + x) * 4 + i] = was[from * 4 + i]!;
    }
}

/** The figure, `by` times as large as it is painted. */
export async function cutOut(cut: Cut, by: number, nudges: readonly Nudge[] = []): Promise<Figure> {
  const image = new Image();
  image.src = `/art/${cut.panel}.webp`;
  await image.decode();
  const pad = 4;
  const [xs, ys] = [cut.round.map((p) => p[0]), cut.round.map((p) => p[1])];
  const [x0, y0] = [Math.floor(Math.min(...xs)) - pad, Math.floor(Math.min(...ys)) - pad];
  const [w, h] = [Math.ceil(Math.max(...xs)) + pad - x0, Math.ceil(Math.max(...ys)) + pad - y0];

  const [small, pen] = canvasOf(w, h);
  pen.drawImage(image, -x0, -y0);
  const over = (on: CanvasRenderingContext2D, times: number): void => {
    on.save();
    on.scale(times, times);
    on.translate(-x0, -y0);
    cut.over?.(on);
    on.restore();
  };
  if (cut.turn !== undefined) turned(pen, cut.turn, 1, x0, y0);
  over(pen, 1);
  const seen = pen.getImageData(0, 0, w, h).data;
  const [mask, mpen] = canvasOf(w, h);
  mpen.translate(-x0, -y0);
  mpen.fillStyle = "#fff";
  round(mpen, cut.round);
  mpen.fill();
  const m = mpen.getImageData(0, 0, w, h);
  // From outside the line round it and from its holes, what lies behind it goes, as far as the ink.
  const gone = new Uint8Array(w * h);
  const next: number[] = [];
  const take = (x: number, y: number): void => {
    const p = y * w + x;
    if (x < 0 || y < 0 || x >= w || y >= h || gone[p] === 1) return;
    if (luma(seen, p * 4) < INK || Math.max(seen[p * 4 + 1]!, seen[p * 4 + 2]!) - seen[p * 4]! < cut.behind) return;
    gone[p] = 1;
    next.push(p);
  };
  for (let p = 0; p < w * h; p++) if (m.data[p * 4 + 3]! <= 127) (gone[p] = 1), next.push(p);
  for (const [x, y] of cut.holes ?? []) take(Math.round(x - x0), Math.round(y - y0));
  while (next.length > 0) {
    const p = next.pop()!;
    const [x, y] = [p % w, (p / w) | 0];
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) take(x + i, y + j);
  }
  for (let p = 0; p < w * h; p++) m.data[p * 4 + 3] = gone[p] === 1 ? 0 : 255;
  mpen.putImageData(m, 0, 0);

  const [W, H] = [Math.round(w * by), Math.round(h * by)];
  const [large, lpen] = canvasOf(W, H);
  lpen.imageSmoothingQuality = "high";
  // Softened by as much as a pixel of the painting is wide first: its own squares would be drawn together as well.
  lpen.filter = `blur(${(by * 0.42).toFixed(2)}px)`;
  lpen.drawImage(image, x0, y0, w, h, 0, 0, W, H);
  lpen.filter = "none";
  crisp(lpen, W, H, Math.round(by * 5));
  // What was drawn together stands in steps now, one of its pixels each: they are smoothed.
  const [even, evpen] = canvasOf(W, H);
  evpen.filter = `blur(${(by * 0.24).toFixed(2)}px)`;
  evpen.drawImage(large, 0, 0);
  lpen.drawImage(even, 0, 0);
  if (cut.turn !== undefined) turned(lpen, cut.turn, by, x0, y0);
  over(lpen, by);
  const [edge, epen] = canvasOf(W, H);
  epen.imageSmoothingQuality = "high";
  epen.filter = `blur(${(by * 1.9).toFixed(1)}px)`;
  epen.drawImage(mask, 0, 0, W, H);
  const a = epen.getImageData(0, 0, W, H).data;
  const page = lpen.getImageData(0, 0, W, H);
  const tint = cut.tint ?? [1, 1, 1];
  for (let p = 0; p < W * H; p++) {
    // Her tag is lemon by any light.
    const [r, , b] = [page.data[p * 4]!, 0, page.data[p * 4 + 2]!];
    if (r < b * 1.75) for (let i = 0; i < 3; i++) page.data[p * 4 + i] = page.data[p * 4 + i]! * tint[i]!;
    const inside = a[p * 4 + 3]! / 255;
    page.data[p * 4 + 3] = inside > 0.5 ? 255 : 0;
    // Its outermost line is laid anew: in the painting it is a pixel or two wide and stepped.
    const line = Math.min(1, Math.max(0, (0.8 - inside) / 0.12));
    for (let i = 0; i < 3; i++) page.data[p * 4 + i] = page.data[p * 4 + i]! * (1 - line) + OUTLINE[i]! * line;
  }
  for (const n of nudges) nudge(page, n, by, x0, y0);
  lpen.putImageData(page, 0, 0);
  const [out, open] = canvasOf(W, H);
  if (cut.flip === true) (open.translate(W, 0), open.scale(-1, 1));
  open.drawImage(large, 0, 0);
  const map = new THREE.CanvasTexture(out);
  map.generateMipmaps = false;
  map.minFilter = THREE.LinearFilter;
  return { map, w, h };
}
