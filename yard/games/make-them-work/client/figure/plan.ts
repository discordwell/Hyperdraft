// The ground under the map: the city of plans.ts seen from above and a little from the front, on the figure's grid.
// Streets and stops are laid over it by the page (city.tsx). It is as grey as the town is, but for the lawns: round every
// stop where somebody has signed the grass is short and green, and it stays so (letter 700, 2026-12-27).

import { G, MOWN } from "./cities.ts";
import { Pen, lot } from "./pen.ts";

/** One cell of the plan is so many dots wide and high. */
export const CELL = 5;
export type GroundFacts = {
  /** In cells. */
  readonly wide: number;
  readonly high: number;
  readonly block: readonly [w: number, h: number];
  readonly act: number;
  /** The road ends here: hardly a house, but plots staked out with string as far as one can see, and here and there something begun. */
  readonly staked?: true;
  readonly wet: (cx: number, cy: number) => boolean;
  /** Nothing is built here: a street runs over it or a stop stands on it. */
  readonly kept: (cx: number, cy: number) => boolean;
  /** How far from a stop its lawn reaches, and where somebody has signed, in cells. */
  readonly lawn: readonly [x: number, y: number];
  readonly mown: readonly (readonly [cx: number, cy: number])[];
};
/** Quieter than the town is from the street: the stops and the ways between them are what is read here. */
const EDGE = "#5f645f", INKS = ["#83868a", "#868480", "#7b7879", "#767b82"] as const, ROOF = ["#696a6c", "#626366"] as const, PANE = "#666c76";
/** Of a hundred blocks so many are built on, act by act, and how high the houses there may be over the ground, in dots. */
const BUILT = [64, 74, 84, 94] as const, TALL = [0, 5, 9, 24] as const;

/** A house `w` by 10 dots on the ground, its foot at y: a roof with two sides in a small town, and later a flat one, higher and higher. */
function house(p: Pen, x: number, y: number, w: number, over: number, n: number): void {
  const ink = INKS[Math.floor(lot(n, 1) * 4)]!, h = 9 + over;
  p.rect(x + 1, y - h, w - 1, h, EDGE);
  if (over === 0) {
    p.rect(x + 2, y - 5, w - 3, 4, ink);
    p.rect(x + 2, y - h + 1, w - 3, 4, ROOF[0]);
    p.rect(x + 2, y - h + 1, w - 3, 1, ROOF[1]);
    p.rect(x + 3, y - 4, 2, 2, PANE);
    return p.rect(x + w - 4, y - 4, 2, 3, EDGE);
  }
  p.rect(x + 2, y - h + 1, w - 3, h - 2, ink);
  p.rect(x + 2, y - h + 1, w - 3, 2, "#93969a");
  for (let b = y - h + 5; b < y - 3; b += 3) for (let a = x + 3; a < x + w - 3; a += 2) p.rect(a, b, 1, 2, lot(n, a * 31 + b) > 0.94 ? G.stone : PANE);
}

const STAKE = "#c9c4b4", STRING = "#a5a294", EARTH = "#75705f", BEAM = "#a39a80", CLOTH = "#b3b0a6";
/** A plot with its middle at x, y: only its stakes and string, or what has been begun on it, no two beside each other alike. */
function plot(p: Pen, x: number, y: number, w: number, h: number, n: number): void {
  const what = Math.floor(lot(n, 21) * 11), l = x - w / 2, t = y - h / 2;
  for (let a = l; a < l + w; a += 4) (p.rect(a, t, 3, 1, STRING), p.rect(a, t + h, 3, 1, STRING));
  for (let b = t; b < t + h; b += 4) (p.rect(l, b, 1, 3, STRING), p.rect(l + w, b, 1, 3, STRING));
  for (const [a, b] of [[l, t], [l + w, t], [l, t + h], [l + w, t + h]] as const) (p.rect(a - 1, b - 4, 2, 6, EDGE), p.rect(a - 1, b - 4, 1, 5, STAKE));
  // A pit, and the heap that came out of it.
  if (what === 0) (p.box(x - 9, y - 5, 17, 9, EARTH, EDGE), p.rect(x - 7, y - 3, 13, 5, EDGE), p.poly([[x + 11, y + 4], [x + 15, y - 3], [x + 20, y + 4]], EARTH));
  // The frame of a house that has a door already.
  if (what === 1) { for (const a of [-12, -4, 4, 12]) p.rect(x + a, y - 9, 1, 14, BEAM); p.rect(x - 12, y - 9, 25, 1, BEAM); p.line(x - 12, y - 9, x, y - 17, BEAM); p.line(x, y - 17, x + 12, y - 9, BEAM); p.box(x - 3, y - 4, 6, 9, G.white2, EDGE); }
  // A tent with somebody's light in it.
  if (what === 2) (p.poly([[x - 9, y + 4], [x, y - 8], [x + 9, y + 4]], EDGE), p.poly([[x - 7, y + 3], [x, y - 6], [x + 7, y + 3]], CLOTH), p.poly([[x - 2, y + 3], [x, y - 3], [x + 2, y + 3]], EDGE));
  // A wagon that has come a long way.
  if (what === 3) (p.box(x - 9, y - 9, 18, 8, CLOTH, EDGE), p.rect(x - 9, y - 2, 19, 3, BEAM), p.disc(x - 6, y + 2, 3, EDGE), p.disc(x + 6, y + 2, 3, EDGE), p.disc(x - 6, y + 2, 1, STAKE), p.disc(x + 6, y + 2, 1, STAKE));
  // One street lamp, and no street.
  if (what === 4) (p.rect(x, y - 16, 1, 20, EDGE), p.rect(x, y - 16, 5, 1, EDGE), p.rect(x + 4, y - 15, 3, 2, STAKE));
}

export function paintPlan(to: CanvasRenderingContext2D, g: GroundFacts): void {
  const p = new Pen(to, 0, 0), all = (f: (cx: number, cy: number) => void): void => {
    for (let cy = 0; cy < g.high; cy++) for (let cx = 0; cx < g.wide; cx++) f(cx, cy);
  };
  /** A lawn ends at the water, and its edge is as uneven as a hand with a mower leaves it. */
  const dry = (cx: number, cy: number, x: number, y: number): boolean => [0.15, 0.3, 0.45, 0.6, 0.75, 0.9].every((k) => !g.wet(Math.floor(x + (cx + 0.5 - x) * k), Math.floor(y + (cy + 0.5 - y) * k)));
  const mown = (cx: number, cy: number): boolean => g.mown.some(([x, y]) => ((cx + 0.5 - x) / g.lawn[0]) ** 4 + ((cy + 0.5 - y) / g.lawn[1]) ** 4 < 1.1 - 0.3 * lot(cy * 977 + cx, 11) && dry(cx, cy, x, y));
  all((cx, cy) => {
    const [x, y] = [cx * CELL, cy * CELL], n = cy * 977 + cx;
    if (g.wet(cx, cy)) {
      p.rect(x, y, CELL, CELL, G.water);
      if (cy > 0 && !g.wet(cx, cy - 1)) p.rect(x, y, CELL, 2, G.near);
      return lot(n, 5) > 0.8 ? p.rect(x, y + 3, 4, 1, G.water2) : undefined;
    }
    if (mown(cx, cy)) return p.rect(x, y, CELL, CELL, cx % 4 < 2 ? MOWN[0] : MOWN[1]);
    p.rect(x, y, CELL, CELL, G.grass);
    if (lot(n, 6) > 0.6) p.rect(x + 1 + Math.floor(lot(n, 7) * 3), y + 1 + Math.floor(lot(n, 8) * 3), 1, 2, G.long);
  });
  const taken = new Uint8Array(g.wide * g.high), [bw, bh] = g.block;
  const free = (cx: number, cy: number): boolean => cx >= 0 && cy >= 0 && cx < g.wide && cy < g.high && !g.wet(cx, cy) && !g.kept(cx, cy);
  const built = (cx: number, cy: number): boolean => free(cx, cy) && !mown(cx, cy) && taken[cy * g.wide + cx] === 0 && cx % bw !== 0 && cy % bh !== 0 && lot(Math.floor(cx / bw), Math.floor(cy / bh)) * 100 < BUILT[g.act - 1]!;
  all((cx, cy) => {
    const [x, y] = [cx * CELL, cy * CELL], n = cy * 977 + cx, long = lot(n, 2) > 0.6 ? 3 : 2;
    const fits = (w: number): boolean => Array.from({ length: w }, (_, i) => built(cx + i, cy) && built(cx + i, cy + 1)).every(Boolean);
    const w = fits(long) ? long : fits(2) ? 2 : 0;
    // Where the road ends a house stands alone, and it is no tower.
    if (w > 0 && (g.staked !== true || lot(n, 4) > 0.993)) {
      for (let i = 0; i < w; i++) taken[cy * g.wide + cx + i] = taken[(cy + 1) * g.wide + cx + i] = 1;
      // It stands over what is behind it, but never over a street.
      const clear = [1, 2, 3, 4, 5].findIndex((up) => !Array.from({ length: w }, (_, i) => free(cx + i, cy - up)).every(Boolean)), room = (clear < 0 ? 5 : clear) * CELL;
      return house(p, x, y + 2 * CELL, w * CELL, Math.min(room, Math.round((g.staked === true ? TALL[1] : TALL[g.act - 1]!) * (0.4 + 0.6 * lot(n, 3)))), n);
    }
    if (taken[cy * g.wide + cx] === 0 && free(cx, cy) && !mown(cx, cy) && lot(n, 9) > 0.93) (p.disc(x + 2, y + 1, 2, EDGE), p.disc(x + 2, y + 1, 1, G.grass2), p.rect(x + 2, y + 4, 1, 1, EDGE));
  });
  if (g.staked !== true) return;
  // Plots of three sizes, laid as the ground is free: nobody has agreed on where the streets will be.
  for (let cy = 1; cy < g.high - bh; cy += bh) for (let cx = 1 + ((cy * 3) % 5); cx < g.wide - bw; cx += bw) {
    const n = cy * 977 + cx, w = Math.max(5, bw - 2 - Math.floor(lot(n, 22) * 4)), h = Math.max(3, bh - 2 - Math.floor(lot(n, 23) * 3));
    if (lot(n, 24) > 0.72 || !Array.from({ length: w + 2 }, (_, i) => Array.from({ length: h + 2 }, (_x, j) => free(cx + i, cy + j) && !mown(cx + i, cy + j) && taken[(cy + j) * g.wide + cx + i] === 0).every(Boolean)).every(Boolean)) continue;
    plot(p, Math.round((cx + 1 + w / 2) * CELL), Math.round((cy + 1 + h / 2) * CELL), w * CELL, h * CELL, n);
  }
}
