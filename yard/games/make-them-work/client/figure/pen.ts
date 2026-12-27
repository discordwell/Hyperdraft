// The pen for what is drawn here and not in drawn/: flat dots on the same grid as the figures, no soft edge anywhere.

import { paint, type Picture } from "./drawn/index.js";

/** Three dots wide and five high, a bit for each, row by row. */
const LETTERS: Readonly<Record<string, string>> = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111", F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", J: "001001001101010", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100", Q: "010101101110011", R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", V: "101101101101010",
  W: "101101111111101", X: "101101010101101", Y: "101101010010010", Z: "111001010100111", 0: "111101101101111", 1: "010110010010111", 2: "110001010100111", 3: "110001010001110", 4: "101101111001001", 5: "111100110001110", 6: "011100111101111",
  7: "111001010010010", 8: "111101111101111", 9: "111101111001110", "%": "101001010100101", "-": "000000111000000", ".": "000000000000010", "&": "010101010101011", $: "011110010011110", ":": "000010000010000", "!": "010010010000010",
};
/** How wide a word is in dots. */
export const wide = (s: string, k = 1): number => (s.length * 4 - 1) * k;

type Pt = readonly [x: number, y: number];
/** What a pen writes on: a canvas, or whatever else takes rectangles (cards.ts). */
type Leaf = Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect"> & Partial<Pick<CanvasRenderingContext2D, "drawImage">>;
export class Pen<T extends Leaf = CanvasRenderingContext2D> {
  readonly to: T;
  /** Where the picture's own 0, 0 is on the sheet. */
  readonly x: number;
  readonly y: number;
  constructor(to: T, x: number, y: number) {
    this.to = to;
    this.x = x;
    this.y = y;
  }
  /** The same pen, its 0, 0 so far over. */
  from(x: number, y: number): Pen<T> {
    return new Pen(this.to, this.x + x, this.y + y);
  }
  rect(x: number, y: number, w: number, h: number, ink: string): void {
    this.to.fillStyle = ink;
    this.to.fillRect(Math.round(x) + this.x, Math.round(y) + this.y, Math.round(w), Math.round(h));
  }
  /** A thing with a dark line round it. */
  box(x: number, y: number, w: number, h: number, ink: string, line: string): void {
    this.rect(x - 1, y - 1, w + 2, h + 2, line);
    this.rect(x, y, w, h, ink);
  }
  poly(points: readonly Pt[], ink: string): void {
    this.to.fillStyle = ink;
    const ys = points.map((p) => p[1]);
    for (let y = Math.ceil(Math.min(...ys) - 0.5); y <= Math.floor(Math.max(...ys) - 0.5); y++) {
      const at = y + 0.5, xs = points.flatMap(([x0, y0], i) => (([x1, y1]) => (y0 <= at !== y1 <= at ? [x0 + ((at - y0) / (y1 - y0)) * (x1 - x0)] : []))(points[(i + 1) % points.length]!)).sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) ((l, r) => r > l && this.to.fillRect(l + this.x, y + this.y, r - l, 1))(Math.round(xs[i]!), Math.round(xs[i + 1]!));
    }
  }
  disc(x: number, y: number, r: number, ink: string, flat = 1): void {
    for (let dy = -Math.ceil(r); dy <= r; dy++) ((half) => this.rect(x - half, y + dy * flat, half * 2 + 1, 1, ink))(Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) + 0.3));
  }
  line(x0: number, y0: number, x1: number, y1: number, ink: string): void {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) this.rect(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, 1, 1, ink);
  }
  /** `k`: how many dots of the grid one of its own is. */
  text(s: string, x: number, y: number, ink: string, k = 1): void {
    [...s.toUpperCase()].forEach((c, n) => [...(LETTERS[c] ?? "")].forEach((bit, i) => bit === "1" && this.rect(x + n * 4 * k + (i % 3) * k, y + Math.floor(i / 3) * k, k, k, ink)));
  }
  /** Somebody, or a thing, from drawn/: their feet at x, y. */
  put(p: Picture, x: number, y: number): void {
    scrap ??= document.createElement("canvas");
    paint(scrap, p, 1);
    this.to.drawImage!(scrap, Math.round(x - p.feet[0]) + this.x, Math.round(y - p.feet[1]) + this.y);
  }
}
let scrap: HTMLCanvasElement | null = null;

/** A number from 0 to 1 that is always the same for the same two. */
export const lot = (a: number, b = 0): number => ((x) => ((x ^ (x >>> 15)) >>> 0) / 2 ** 32)(Math.imul(Math.imul(a + 0x9e37, 0x85ebca6b) ^ (b + 0x71), 0xc2b2ae35) ^ 0x5bd1e995);

/** The sheet `w` by `h` dots, and a pen on it whose picture of `size` stands in its middle. */
export function sheet(canvas: HTMLCanvasElement, w: number, h: number, size: { readonly w: number; readonly h: number }): Pen {
  if (canvas.width !== w || canvas.height !== h) ((canvas.width = w), (canvas.height = h));
  return new Pen(canvas.getContext("2d")!, Math.round((w - size.w) / 2), Math.round((h - size.h) / 2));
}
