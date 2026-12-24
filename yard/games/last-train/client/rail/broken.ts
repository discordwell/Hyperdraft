// What a carriage breaks into as a blow takes it: its load in a few pieces and what is left of the flatcar under it, all
// cut out of the carriage's own painting along jagged lines, with the same plum line on every broken edge. Cut once for a
// painting, when it comes in (scenery.ts), so that the blow itself only draws them (lost.ts).

import { Rectangle, Texture } from "pixi.js";
import { DRAW } from "../skin.tsx";
import type { Outline } from "./outline.ts";
import { COLS } from "./outline.ts";

/** One cut out: its middle from the painted part's left end and top, how large it is there, and its picture, `Broken.k` px to one of the painting's. */
export type Piece = { readonly texture: Texture; readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Broken = { readonly wreck: Piece; readonly pieces: readonly Piece[]; readonly k: number };

/** No wider than this is it cut, px: it is drawn no larger on any page. */
const WIDEST = 640;
/** Room round each, px of the picture cut. */
const PAD = 6;
/** The most pieces, and the least a piece is long, as a share of the carriage. */
const MOST = 4;
const LEAST = 0.13;
/** How far a break runs to either side of a straight line, and how thick the line on it is, as shares of the carriage's length. */
const JAG = 0.017;
const LINE = 0.007;

type Shape = readonly (readonly [x: number, y: number])[];

/**
 * The outlines of the pieces, px of the painting from its painted part's left end and top: what stands on the deck, from
 * one end of it to the other, in lengths as even as can be. A carriage with nothing on its deck breaks along its middle.
 */
export function shapesOf(o: Pick<Outline, "long" | "tops" | "deck">): readonly Shape[] {
  const high = Math.max(...o.tops);
  const stands = [...o.tops].map((top, i) => (top > o.deck + 0.12 * high ? i / COLS : -1)).filter((u) => u >= 0);
  const [from, to] = stands.length < 4 ? [0.06, 0.94] : [Math.max(0, stands[0]! - 0.02), Math.min(1, stands.at(-1)! + 0.02)];
  const foot = high - (stands.length < 4 ? 0.5 * o.deck : 1.04 * o.deck);
  const n = Math.max(2, Math.min(MOST, Math.floor((to - from) / LEAST)));
  const j = JAG * o.long;
  /** Break `i`, from over the load down to its foot. */
  const breaks = (i: number): Shape => {
    const x = (from + ((to - from) * i) / n) * o.long;
    const way = i % 2 === 0 ? 1 : -1;
    const ends = i === 0 || i === n;
    return [-0.05, 0.3, 0.55, 0.8, 1].map((v, s) => [x + (ends ? 0 : way * (s % 2 === 0 ? 1.6 : -1) * j), v * foot] as const);
  };
  return Array.from({ length: n }, (_, i) => {
    const [a, b] = [breaks(i), breaks(i + 1)];
    const [l, r] = [a.at(-1)![0], b.at(-1)![0]];
    const under = [0.72, 0.4, 0.2].map((v, s) => [l + (r - l) * v, foot + (s % 2 === 0 ? 1.7 : -1.2) * j] as const);
    return [...b, ...under, ...[...a].reverse()];
  });
}

/** Cuts a carriage up; null where there is nothing to draw on. */
export function broken(o: Outline): Broken | null {
  const { art } = o;
  const [w, h] = [art.right - art.left, art.bottom - art.top];
  const k = Math.min(1, WIDEST / w);
  const shapes = shapesOf(o);
  const boxes = shapes.map((s) => {
    const [xs, ys] = [s.map(([x]) => x), s.map(([, y]) => y)];
    const [x, y] = [Math.max(0, Math.min(...xs)), Math.max(0, Math.min(...ys))];
    return { x, y, w: Math.min(w, Math.max(...xs)) - x, h: Math.min(h, Math.max(...ys)) - y };
  });
  const c = document.createElement("canvas");
  c.width = Math.ceil(Math.max(k * w + 2 * PAD, boxes.reduce((sum, b) => sum + k * b.w + 2 * PAD, 0)));
  c.height = Math.ceil(k * h + 2 * PAD + Math.max(...boxes.map((b) => k * b.h)) + 2 * PAD);
  const g = c.getContext("2d");
  if (g === null) return null;
  const trace = (s: Shape): void => {
    g.beginPath();
    for (const [x, y] of s) g.lineTo(x, y);
    g.closePath();
  };
  const paint = (): void => g.drawImage(art.texture.source.resource as HTMLCanvasElement, art.left, art.top, w, h, 0, 0, w, h);
  g.lineJoin = "round";
  g.strokeStyle = DRAW.line;
  // The wreck: the painting without its pieces.
  g.setTransform(k, 0, 0, k, PAD, PAD);
  paint();
  g.globalCompositeOperation = "destination-out";
  g.lineWidth = 2;
  for (const s of shapes) (trace(s), g.fill(), g.stroke());
  g.globalCompositeOperation = "source-atop";
  g.lineWidth = 2 * LINE * w;
  for (const s of shapes) (trace(s), g.stroke());
  // Each piece beside the one before it, under the wreck.
  const row = Math.ceil(k * h + 2 * PAD);
  let left = 0;
  const frames = boxes.map((b, i) => {
    g.setTransform(k, 0, 0, k, left + PAD - k * b.x, row + PAD - k * b.y);
    g.globalCompositeOperation = "source-over";
    g.save();
    trace(shapes[i]!);
    g.clip();
    paint();
    g.restore();
    g.globalCompositeOperation = "source-atop";
    trace(shapes[i]!);
    g.stroke();
    const frame = new Rectangle(left, row, Math.floor(k * b.w + 2 * PAD), Math.floor(k * b.h + 2 * PAD));
    left += k * b.w + 2 * PAD;
    return frame;
  });
  const { source } = Texture.from(c);
  return {
    k,
    wreck: { texture: new Texture({ source, frame: new Rectangle(0, 0, Math.floor(k * w + 2 * PAD), row) }), x: w / 2, y: h / 2, w, h },
    pieces: boxes.map((b, i) => ({ texture: new Texture({ source, frame: frames[i]! }), x: b.x + b.w / 2, y: b.y + b.h / 2, w: b.w, h: b.h })),
  };
}
