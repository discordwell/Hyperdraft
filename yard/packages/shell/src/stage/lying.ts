// Where a figure that lies on the ground (StageFigure.lies) is drawn, for the stage's canvas and the page's own drawing of
// it (actors.ts, fallback.tsx).

import type { Lies } from "../game.ts";

/**
 * How deep its shadow is, how much of that is behind the line it lies on, how much shorter it is at each end than what
 * casts it, all as shares of the drawing's height, and how far it goes under what of it lies nearer, as a share of that.
 */
const SHADOW = { deep: 0.13, behind: 0.22, in: 0.03, nearer: 0.35 } as const;

export type Lying = {
  /** The turn about its feet, clockwise in radians, and how far its feet are then from where it lies. */
  readonly turn: number;
  readonly x: number;
  readonly y: number;
  /** Its shadow's middle from where it lies, and its half width and half depth. */
  readonly shadow: { readonly x: number; readonly y: number; readonly wide: number; readonly deep: number };
};

/**
 * A figure `over` of the way over, whose drawing is `h` high with its feet's middle at `x`, `y` from the drawing's own
 * middle. Its feet are at the point it stands on as it begins, and its middle is over that point once it lies.
 */
export function lyingAt(lies: Lies & { readonly over: number }, side: 1 | -1, drawn: { readonly h: number; readonly x: number; readonly y: number }): Lying {
  const u = lies.over;
  const turn = -side * lies.turn * u;
  const cos = Math.cos(turn), sin = Math.sin(turn);
  const middle = { x: -drawn.x * (1 - u), y: -(drawn.y * (1 - u) + lies.foot * drawn.h * u) };
  const across = -side * (lies.from + lies.to) * 0.5;
  const nearer = SHADOW.nearer * (lies.nearer ?? 0);
  return {
    turn,
    x: middle.x + cos * drawn.x - sin * drawn.y,
    y: middle.y + sin * drawn.x + cos * drawn.y,
    shadow: { x: across * drawn.h, y: (nearer / 2 - SHADOW.behind * SHADOW.deep) * drawn.h, wide: ((lies.to - lies.from) / 2 - SHADOW.in) * drawn.h, deep: ((SHADOW.deep + nearer) / 2) * drawn.h },
  };
}

/** The outline of what one that lies is drawn without (`Lies.cut`), corner by corner in shares of its drawing, on the side it faces. */
export const cutOf = (cut: readonly number[], side: 1 | -1): readonly (readonly [x: number, y: number])[] =>
  Array.from({ length: cut.length / 2 }, (_, i) => [side === 1 ? 1 - cut[2 * i]! : cut[2 * i]!, cut[2 * i + 1]!] as const);
