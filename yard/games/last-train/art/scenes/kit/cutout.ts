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
  /** Drawn over the figure, in px of the painting. */
  readonly over?: (pen: CanvasRenderingContext2D) => void;
};
export type Figure = { readonly map: THREE.Texture; /** Its size, px of the painting. */ readonly w: number; readonly h: number };

/** As dark as the ink is and nothing else in the paintings. */
const INK = 46;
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

/** A closed line through its points, rounded. */
export function round(pen: CanvasRenderingContext2D, points: readonly Spot[]): void {
  const n = points.length;
  pen.beginPath();
  points.forEach((p, i) => {
    const [a, c, d] = [points[(i + n - 1) % n]!, points[(i + 1) % n]!, points[(i + 2) % n]!];
    if (i === 0) pen.moveTo(...p);
    pen.bezierCurveTo(p[0] + (c[0] - a[0]) / 6, p[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - p[0]) / 6, c[1] - (d[1] - p[1]) / 6, ...c);
  });
  pen.closePath();
}

/** The figure, `by` times as large as it is painted. */
export async function cutOut(cut: Cut, by: number): Promise<Figure> {
  const image = new Image();
  image.src = `/art/${cut.panel}.webp`;
  await image.decode();
  const pad = 4;
  const [xs, ys] = [cut.round.map((p) => p[0]), cut.round.map((p) => p[1])];
  const [x0, y0] = [Math.floor(Math.min(...xs)) - pad, Math.floor(Math.min(...ys)) - pad];
  const [w, h] = [Math.ceil(Math.max(...xs)) + pad - x0, Math.ceil(Math.max(...ys)) + pad - y0];

  const [small, pen] = canvasOf(w, h);
  pen.drawImage(image, -x0, -y0);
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
  lpen.drawImage(small, 0, 0, W, H);
  crisp(lpen, W, H, Math.round(by * 4));
  if (cut.over !== undefined) {
    lpen.save();
    lpen.scale(by, by);
    lpen.translate(-x0, -y0);
    cut.over(lpen);
    lpen.restore();
  }
  const [edge, epen] = canvasOf(W, H);
  epen.imageSmoothingQuality = "high";
  epen.filter = `blur(${(by * 0.7).toFixed(1)}px)`;
  epen.drawImage(mask, 0, 0, W, H);
  const a = epen.getImageData(0, 0, W, H).data;
  const page = lpen.getImageData(0, 0, W, H);
  const tint = cut.tint ?? [1, 1, 1];
  for (let p = 0; p < W * H; p++) {
    for (let i = 0; i < 3; i++) page.data[p * 4 + i] = page.data[p * 4 + i]! * tint[i]!;
    page.data[p * 4 + 3] = a[p * 4 + 3]! > 140 ? 255 : 0;
  }
  lpen.putImageData(page, 0, 0);
  const [out, open] = canvasOf(W, H);
  if (cut.flip === true) (open.translate(W, 0), open.scale(-1, 1));
  open.drawImage(large, 0, 0);
  const map = new THREE.CanvasTexture(out);
  map.generateMipmaps = false;
  map.minFilter = THREE.LinearFilter;
  return { map, w, h };
}
