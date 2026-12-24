// A figure with no picture yet: the plain dark outline of what it is, feet on the ground line, drawn once on a canvas of its
// own. The shapes are in outlines/ (Hanger Wood, the Hasp, the King, Perkin Loy), and each foe's height against hers is here till its picture brings one.

import { HASP } from "./outlines/hasp.ts";
import { KING } from "./outlines/king.ts";
import { LOY } from "./outlines/loy.ts";
import { WOOD } from "./outlines/wood.ts";
import type { Draw, Piece } from "./outlines/pen.ts";
import { Pen } from "./outlines/pen.ts";
import { PICTURES, TALL } from "./pictures.ts";

/** What a painted picture has too (pictures.ts `Pic`), and the canvas it is on, made when it is first asked for. */
export type Outline = { readonly canvas: HTMLCanvasElement; readonly w: number; readonly h: number; readonly foot: readonly [number, number]; readonly tall: number };

export const INK = "#20282b";
const DRAWS: Readonly<Record<string, Draw>> = { ...WOOD, ...HASP, ...KING, ...LOY };

/** How high each foe stands against her, hers 1. */
const SIZES: Readonly<Record<string, number>> = {
  dor: 1.3, "forty-legs": 0.9, upholsterer: 1.35, porter: 1.3,
  "victuallers-man": 1, "sabre-wasp": 1.3, chinch: 0.6, dubber: 0.8, spitter: 0.9, "long-legs": 1.5, blackbeetle: 0.7, "chucker-out": 1.2, earwig: 1, "earwig-young": 0.3,
  "thumb-splitter": 1.3, "queue-1": 1.3, "queue-2": 1.15, "queue-3": 1, "queue-4": 0.85, "death-watch": 1.4, "number-nine": 1.5, robber: 1.8, victualler: 1.6,
  vinegaroon: 1.1, "seam-louse": 0.6, courser: 0.9, doorhead: 1.2, "master-gunner": 1, "barber-surgeon": 1.4, taster: 0.8, headsman: 1.5, petitioner: 0.6,
  "sir-aubrey": 1.2, sac: 0.5, "bet-hannaway": 0.9, stinger: 0.4, "lord-left": 0.8, "lord-right": 0.7, "lord-nape": 0.95, "kings-leg": 3, "kings-tongue": 1.8,
  "dowager-1": 1.2, "dowager-2": 1.8, "dowager-3": 2.4, "dowager-empty-1": 1.2, "dowager-empty-2": 1.8, "king-at-nineteen": 3, "lord-claw": 0.7, "lord-legs": 0.7, "lord-head": 0.7,
  "loy-king": 3, "loy-number-nine": 1.5, "loy-robber": 1.6, "loy-victualler": 1.5, "loy-stag": 1.4, "loy-wallfish": 1.5, "loy-hornet": 1.25, "loy-dor": 1.35, "loy-forty-legs": 1.25, "loy-upholsterer": 1.35, "loy-porter": 1.35, "loy-her": 1.1, "loy-you": 1.1, "loy-cast": 1, "loy-open": 0.8, "loy-squire": 1, "loy-dressed": 1.03, loy: 0.55,
};
/** Those that reach far beyond the place they take: how much of their height they are given before their feet and behind them. */
const REACH: Readonly<Record<string, readonly [number, number]>> = {
  "long-legs": [0.62, 0.62], "death-watch": [0.75, 0.75], blackbeetle: [0.95, 0.95], "sabre-wasp": [0.6, 0.68], vinegaroon: [0.95, 0.93], "barber-surgeon": [0.42, 0.34], "kings-leg": [0.24, 0.24],
};

/** Px of a canvas for a hundredth of a figure's height: enough for the largest on a wide window. */
const FINE = 6;
/** Draws the shapes in their turn, gaps out of what is there already. */
export function lay(c: CanvasRenderingContext2D, pieces: readonly Piece[], ink: string, x0: number, y1: number, k: number): void {
  c.fillStyle = c.strokeStyle = ink;
  c.lineJoin = "round";
  for (const { pts, ink: is, grow } of pieces) {
    c.globalCompositeOperation = is ? "source-over" : "destination-out";
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo((pts[i]! - x0) * k, (y1 - pts[i + 1]!) * k);
    c.closePath();
    c.fill();
    if (grow > 0) { c.lineWidth = 2 * grow * k; c.stroke(); }
  }
}

type Shape = { readonly pieces: readonly Piece[]; readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number };
const shapes = new Map<string, Shape>();
function shapeOf(key: string): Shape {
  const had = shapes.get(key);
  if (had !== undefined) return had;
  const p = new Pen();
  DRAWS[key]!(p);
  const xs: number[] = [], ys: number[] = [0];
  for (const { pts, ink } of p.pieces) if (ink) pts.forEach((n, i) => (i % 2 === 0 ? xs : ys).push(n));
  const out = { pieces: p.pieces, x0: Math.min(...xs) - 1, x1: Math.max(...xs) + 1, y0: Math.min(...ys) - 1, y1: Math.max(...ys) + 1 };
  shapes.set(key, out);
  return out;
}

/** The shape a picture's name (`foe/<id>/<pose>`) has: the pose's own, else how it rests; null where nothing is drawn of it. */
function keyOf(pic: string): string | null {
  const [kind, id = "", pose = ""] = pic.split("/");
  return kind !== "foe" ? null : `${id}/${pose}` in DRAWS ? `${id}/${pose}` : id in DRAWS ? id : null;
}

const made = new Map<string, Outline>();
function make(key: string): Outline {
  const had = made.get(key);
  if (had !== undefined) return had;
  const { pieces, x0, x1, y0, y1 } = shapeOf(key), w = Math.ceil((x1 - x0) * FINE), h = Math.ceil((y1 - y0) * FINE);
  let on: HTMLCanvasElement | null = null;
  const out: Outline = {
    w, h, foot: [-x0 / (x1 - x0), y1 / (y1 - y0)], tall: (y1 - y0) / 100,
    get canvas() {
      if (on !== null) return on;
      on = document.createElement("canvas");
      on.width = w;
      on.height = h;
      lay(on.getContext("2d")!, pieces, INK, x0, y1, FINE);
      return on;
    },
  };
  made.set(key, out);
  return out;
}

/** The outline for a picture's name. A foe nobody has drawn yet stands as the Queue's last man. */
export const standIn = (pic: string): Outline => make(keyOf(pic) ?? "queue-4");
/** The outline of just this pose; undefined where it has none of its own. Touches no canvas. */
export function outlineOf(pic: string): Outline | undefined {
  const [kind, id = "", pose = "rest"] = pic.split("/"), key = pose === "rest" ? id : `${id}/${pose}`;
  return kind === "foe" && key in DRAWS ? make(key) : undefined;
}
/** The pieces of an outline as they are laid, for a page of all of them (tools/outlines.mjs). */
export const piecesOf = (key: string): Shape => shapeOf(key);
export const OUTLINES: readonly string[] = Object.keys(DRAWS);

const named = (foe: string): string => foe.replaceAll("_", "-");
export const tallOf = (foe: string): number => TALL[named(foe)] ?? SIZES[named(foe)] ?? 0.8;
/** How far a foe stands out before its feet and behind them, for its height: its painted picture's, else its outline's. */
export function reachOf(foe: string): readonly [before: number, behind: number] {
  const id = named(foe), pic = PICTURES[`foe/${id}/rest`], p = pic ?? standIn(`foe/${id}/rest`), wide = (p.w / p.h) * p.tall;
  // A painting has bare paper at its sides. An outline has none, and two of them side by side would be one dark shape.
  const bare = pic === undefined ? 0.04 : 0;
  return (pic === undefined ? REACH[id] : undefined) ?? [wide * p.foot[0] + bare, wide * (1 - p.foot[0]) + bare];
}
