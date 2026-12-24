// The open cage's bars past the sixth: they stand at its back and down its side, behind whoever is in it, a little darker,
// and no face is behind a mesh (asked for so, 2026-12-24: with twenty up, four men in the cage could not be seen for them).
// The stage draws them into the room (steel-behind.ts), which it draws before anybody in it. No three here: the page says
// where the cage is and how it stands.

import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { CageBent, Rods } from "../shape.tsx";

/** So many stand in the cage's front, as even as a cell's; the next at its back; and the last down its side, away from the gate. */
export const FRONT = 6, BACK = 14, SIDE = 10;
/** As many as are drawn: what more there is, the number says. */
export const MOST = FRONT + BACK + SIDE;

/** `n` places, each new one far from those before it, so that few stand as evenly as all of them. */
function spread(n: number): readonly number[] {
  const out: number[] = [];
  const far = (i: number): number => Math.min(i + 1, n - i, ...out.map((o) => Math.abs(o - i)));
  while (out.length < n) out.push(Array.from({ length: n }, (_, i) => i).filter((i) => !out.includes(i)).reduce((a, b) => (far(b) > far(a) ? b : a)));
  return out.map((i) => (i + 1) / (n + 1));
}
const AT_BACK = spread(BACK), AT_SIDE = spread(SIDE);

/** What a strip is of: steel, a rod that does not count yet (cage.ts `pale`), or one a held card would put up. */
export type Ink = "steel" | "pale" | "held";
/** A strip along `line`, in the cage's px from its left and top; `dark`: how much of its light it keeps. */
export type Strip = { readonly line: readonly (readonly [number, number])[]; readonly width: number; readonly ink: Ink; readonly dark: number; readonly alpha: number };

/** Where the cage stands on the stage, in the stage's px, which is `stage` big: the lens is over the stage's middle. */
export type Stood = { readonly x: number; readonly y: number; readonly stage: Size };

/** How deep the cage is, in shares of its body's width; how much of its light the steel keeps there; and what a bent bar is drawn in. */
const DEEP = 0.36, DARK = { near: 0.78, back: 0.6 }, BENDS = 8;

/** The strips behind whoever is in a cage of `size` whose bars stand in `body` of its width (cage.ts `openCage`'s own measures). */
export function behind({ w: whole, h }: Size, bent: CageBent, body: number, bars: Rods, at: Stood): readonly Strip[] {
  const w = whole * body, thick = Math.max(5, h * 0.075), wide = Math.max(5, whole * 0.075), thin = Math.max(2.5, wide * 0.3), deep = w * DEEP;
  const first = thick / 2 + 1, last = h - thick / 2 - 1, left = w * 0.07, right = w * 0.93;
  // Seen from over the stage's middle, but from no higher than its top: over the top rail are the fists, the locks and their signs.
  const eye = [at.stage.w / 2 - at.x, Math.max(first, at.stage.h / 2 - at.y)] as const, lens = at.stage.h;
  /** Where a point `z` behind the front is seen, and how much smaller. */
  const near = (z: number): number => lens / (lens + z);
  const seen = (x: number, y: number, z: number): readonly [number, number] => [eye[0] + (x - eye[0]) * near(z), eye[1] + (y - eye[1]) * near(z)];
  const dark = (z: number): number => DARK.near + (DARK.back - DARK.near) * (z / deep);
  const lift = (x: number): number => h * 0.4 * bent.bow * (x / w) * (1 - x / w);
  const bulge = (x: number): number => w * 0.32 * (x / w - 0.5) * bent.bow;
  const out: Strip[] = [];
  const shows = (off: number): number => Math.min(1, 2.6 * (1.3 - Math.abs(off)));
  const post = (x: number, z: number, off: number, as: "up" | "held" | "missing", counts: boolean): void => {
    const y0 = first - lift(x), y1 = last, n = bent.bow === 0 ? 1 : BENDS;
    const line = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, [a, b] = seen(x + 4 * bulge(x) * u * (1 - u), y0 + (y1 - y0) * u, z); return [a, b + off * h] as const; });
    const strip = { width: thin * near(z), dark: dark(z), alpha: shows(off) };
    if (as === "held") for (const part of dashed(line, thin * 0.9, thin * 0.6)) out.push({ ...strip, line: part, ink: "held" });
    // The place of a rod that a wall needs and does not have: the two ends it would sit in.
    else if (as === "missing") for (const part of [cut(line, 0, 0.13), cut(line, 0.87, 1)]) out.push({ ...strip, line: part, ink: "steel" });
    else out.push({ ...strip, line, ink: counts ? "steel" : "pale" });
  };
  const up = Math.min(bars.up, MOST), held = Math.min(MOST, bars.up + (bars.more ?? 0)), wall = Math.min(MOST, bars.wall ?? 0);
  // The frame they stand in comes and goes with the first of them, and is there from the start where a wall asks for them.
  const frame = wall > FRONT ? 0 : up <= FRONT ? null : bars.dropped === undefined ? 0 : bars.dropped(FRONT);
  if (frame !== null) {
    const rail = (from: readonly [number, number, number], to: readonly [number, number, number], bows: boolean): void => {
      const n = bows && bent.bow !== 0 ? BENDS : 1;
      const line = Array.from({ length: n + 1 }, (_, i) => { const k = i / n, x = from[0] + (to[0] - from[0]) * k, [a, b] = seen(x, from[1] - (bows ? lift(x) : 0), from[2] + (to[2] - from[2]) * k); return [a, b + frame * h] as const; });
      const z = (from[2] + to[2]) / 2;
      out.push({ line, width: thick * 0.62 * near(z), ink: "steel", dark: dark(z), alpha: shows(frame) });
    };
    for (const y of [last, first]) {
      rail([left, y, deep], [right, y, deep], y === first);
      for (const x of [left, right]) rail([x, y, 0], [x, y, deep], false);
    }
  }
  const all = Math.max(up, held, wall);
  // The far ones first: the back, then the side from the back to the front.
  const order = Array.from({ length: Math.max(0, all - FRONT) }, (_, i) => i + FRONT).map((k) => (k < FRONT + BACK ? { k, x: left + (right - left) * AT_BACK[k - FRONT]!, z: deep } : { k, x: left, z: deep * AT_SIDE[k - FRONT - BACK]! }));
  for (const { k, x, z } of order.sort((a, b) => b.z - a.z)) {
    const off = k < up && bars.dropped !== undefined ? bars.dropped(k) : 0;
    if (off !== null) post(x, z, off, k < up ? "up" : k < held ? "held" : "missing", k < (bars.old ?? Infinity));
  }
  return out.filter((s) => s.alpha > 0);
}

type Line = Strip["line"];
/** The part of a line from `a` to `b` of its way, by its points. */
function cut(line: Line, a: number, b: number): Line {
  const at = (u: number): readonly [number, number] => { const k = u * (line.length - 1), i = Math.min(line.length - 2, Math.floor(k)), f = k - i, [p, q] = [line[i]!, line[i + 1]!]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
  return [at(a), ...line.slice(1, -1).filter((_, i) => (i + 1) / (line.length - 1) > a && (i + 1) / (line.length - 1) < b), at(b)];
}
function dashed(line: Line, on: number, off: number): readonly Line[] {
  const [p, q] = [line[0]!, line.at(-1)!], long = Math.max(1, Math.hypot(q[0] - p[0], q[1] - p[1])), step = (on + off) * 2;
  return Array.from({ length: Math.ceil(long / step) }, (_, i) => cut(line, (i * step) / long, Math.min(1, (i * step + on * 2) / long)));
}

// ---- where the page has it now, for the stage: one stage is drawn at a time --------------------------------------------------

/** The open cage as it is drawn at this moment. `moved`: how far it is off its place as it rings, shakes or comes down, in px. */
export type CageNow = Stood & { readonly size: Size; readonly body: number; readonly bent: CageBent; readonly bars: Rods; readonly moved: readonly [number, number] };

let now: CageNow | null = null, told = 0;
export function cageIs(is: CageNow | null): void {
  if (is === null && now === null) return;
  now = is;
  told++;
}
export const cageDrawn = (): CageNow | null => now;
/** Goes up each time the page says it anew. */
export const cageTold = (): number => told;
/** Its place on the page, on a stage at `on`. */
export const stoodOn = (cage: Rect, on: Rect): Stood => ({ x: cage.x - on.x, y: cage.y - on.y, stage: { w: on.w, h: on.h } });
