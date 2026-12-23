// The marks a blow leaves over the train and the field, cut the way the game's pictures are: flat inks inside a thick plum
// line, never a glow. Each is drawn from its own moment to its end by the stage's time, so a pass at twice the speed or at
// Fast draws the same ones, sooner (blow.ts, lost.ts, plates.ts).

import { Container, Graphics } from "pixi.js";
import { DRAW } from "../skin.tsx";

export type Point = { readonly x: number; readonly y: number };
/** An ink with its share of cover, or a plain one. */
type Ink = string;
const LINE = DRAW.line;

/** Draws shapes laid out round a point of their own, turned and sized as a whole. */
export class Pen {
  private readonly g: Graphics;
  private x = 0;
  private y = 0;
  private cos = 1;
  private sin = 0;
  private k = 1;
  constructor(g: Graphics) {
    this.g = g;
  }
  /** From here on round (`x`, `y`), turned by `turn` radians, `k` times the size. */
  at(x: number, y: number, turn = 0, k = 1): this {
    this.x = x;
    this.y = y;
    this.cos = Math.cos(turn);
    this.sin = Math.sin(turn);
    this.k = k;
    return this;
  }
  /** A shape by its corners, x and y by turns; `line` px of plum round it, on the page. */
  poly(corners: readonly number[], fill: Ink, line = 0): this {
    const out: number[] = [];
    for (let i = 0; i < corners.length; i += 2) {
      const [x, y] = [corners[i]! * this.k, corners[i + 1]! * this.k];
      out.push(this.x + x * this.cos - y * this.sin, this.y + x * this.sin + y * this.cos);
    }
    this.g.poly(out).fill({ color: fill });
    if (line > 0) this.g.poly(out).stroke({ color: LINE, width: line, join: "round" });
    return this;
  }
  dot(x: number, y: number, r: number, fill: Ink, line = 0): this {
    const [px, py] = [this.x + (x * this.cos - y * this.sin) * this.k, this.y + (x * this.sin + y * this.cos) * this.k];
    if (line > 0) this.g.circle(px, py, r * this.k + line).fill({ color: LINE });
    this.g.circle(px, py, r * this.k).fill({ color: fill });
    return this;
  }
  /** Round shapes run together into one, with one line round them all: a puff. */
  puff(rounds: readonly (readonly [x: number, y: number, r: number])[], fill: Ink, line: number): this {
    for (const [x, y, r] of rounds) this.dot(x, y, r + line / this.k, LINE);
    for (const [x, y, r] of rounds) this.dot(x, y, r, fill);
    return this;
  }
}

/** A star's corners round the point: `n` spikes `r` long, `inner` of that between them. */
export function star(r: number, inner: number, n: number, turn = 0): number[] {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = turn + (i * Math.PI) / n;
    const d = i % 2 === 0 ? r : r * inner;
    return [Math.cos(a) * d, Math.sin(a) * d];
  }).flat();
}

/** A scrap of iron or wood, `n` picking its shape, about `r` across. */
export function scrap(n: number, r: number): readonly number[] {
  const shapes = [
    [-1, -0.35, 0.6, -0.55, 1, 0.1, -0.2, 0.5],
    [-0.8, -0.6, 0.9, -0.2, 0.5, 0.6, -0.6, 0.4],
    [-1.1, -0.22, 1.1, -0.3, 1, 0.24, -1, 0.3],
    [-0.5, -0.7, 0.7, -0.4, 0.2, 0.8],
  ] as const;
  return shapes[n % shapes.length]!.map((v) => v * r);
}

/** 0 to 1 over a time, by its own kind of move. */
export const over = (t: number, from: number, ms: number): number => Math.max(0, Math.min(1, (t - from) / ms));
export const out = (u: number): number => 1 - (1 - u) ** 3;

export type Draw = (pen: Pen, t: number) => void;
/** What a weight coming down knocks out of the ground, to either side of `at`, which stands `w` wide on it; `n` strokes a side. */
export function thud(marks: Marks, t: number, at: () => { readonly x: number; readonly y: number; readonly w: number } | null, n: number, k: number): void {
  const ms = 180;
  marks.add(t, t + ms, (pen, now) => {
    const p = at();
    if (p === null) return;
    const u = over(now, t, ms);
    for (const side of [-1, 1] as const)
      for (let i = 0; i < n; i++) pen.at(p.x + side * (0.36 * p.w + (10 + 30 * out(u)) * k), p.y - (3 + i * 8) * k, side < 0 ? Math.PI + 0.28 * i : -0.28 * i).poly([0, -3.6 * k * (1 - u), (28 - 6 * i) * k * (1 - u), 0, 0, 3.6 * k * (1 - u)], DRAW.white, 2.2 * k);
  });
}

type Mark = { readonly from: number; readonly to: number; readonly draw: Draw };

/** The marks under way, in one layer. */
export class Marks {
  readonly root = new Container();
  private readonly g = new Graphics();
  private readonly pen = new Pen(this.g);
  private list: Mark[] = [];
  private drawn = false;
  constructor() {
    this.root.addChild(this.g);
  }
  /** Draws `draw` from `from` to `to`, by the stage's time. */
  add(from: number, to: number, draw: Draw): void {
    this.list.push({ from, to, draw });
  }
  clear(): void {
    this.list = [];
  }
  draw(t: number, moving: boolean): void {
    if (!moving) this.list = [];
    else if (this.list.length > 0) this.list = this.list.filter((m) => t < m.to);
    if (this.drawn) this.g.clear();
    this.drawn = this.list.length > 0;
    for (const m of this.list) if (t >= m.from) m.draw(this.pen, t);
  }
}
