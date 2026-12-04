// Where a spot on the picture stands a figure (encounter v2 2.6; core's
// `Mark`): x as a share of the picture's width as it is shown (a reverse
// shot's spots are already on the side the camera turned to: Augie's always
// lie left of the enemies' row, lint 20), and `lift` raising the feet, as a
// share of the picture's height, for stairs and sills.
//
// A raised spot stands further back, so the figure there is drawn smaller, as
// the picture's own perspective makes it: with the heads at the ruling's 40%
// line and the feet at 82% (the maintainer's ruling, 2026-12-03), a figure
// whose feet rise by r is drawn at 1 - r / 0.42 of its size, and its head stays
// on the 40% line, so a figure on the stairs or behind the fight line never
// rises into the case band. Bystanders and waiting figures stand a step
// upstage of the fight line at 85% (encounter v2 2.6: "behind the fight line
// at about 85% scale"; ui-v2 D12 and D15), so their feet rise by `UPSTAGE`
// before their own lift.

import type { Mark } from "@yard/core";
import type { Rect } from "./screens.ts";

/**
 * The whole-picture stage as shares of the picture (tools/art/finals.ts `STAGE`, the maintainer's ruling 2026-12-03;
 * review.py stands the detective at 0.17 of the width and one to three enemies at 0.62, 0.77 and 0.92). A plate is
 * 1672 by 941.
 */
export const STAGE = { head: 0.4, feet: 0.82, detectiveX: 0.17, enemyX: [0.62, 0.77, 0.92], aspect: 941 / 1672 } as const;

/** The picture's height from the heads' line to the feet's: a figure's size, as a share of the picture. */
const DEPTH = STAGE.feet - STAGE.head;

/** How far a bystander's or a waiting figure's feet rise behind the fight line: 85% of a figure's size. */
export const UPSTAGE = 0.15 * DEPTH;

/** The smallest a raised figure is drawn, so a sill's spot never draws a speck. */
const MIN_SCALE = 0.3;

export const markX = (m: Mark): number => (typeof m === "number" ? m : m.x);
export const markLift = (m: Mark): number => (typeof m === "number" ? 0 : m.lift);

/** A figure's place on screen: its feet, and its size as a share of what it would be on the fight line. */
export type Stand = { readonly x: number; readonly y: number; readonly scale: number };

/** Where `mark` stands a figure on `picture`, `rise` more of the picture's height upstage (bystanders: `UPSTAGE`). */
export function standAt(picture: Rect, mark: Mark, rise = 0): Stand {
  const up = markLift(mark) + rise;
  return { x: picture.x + markX(mark) * picture.w, y: picture.y + (STAGE.feet - up) * picture.h, scale: Math.max(MIN_SCALE, 1 - up / DEPTH) };
}

/**
 * A standing figure's box on screen from its feet and drawn height: the art's canvas shape where the manifest has
 * one (its alpha is about the middle 80% of the canvas's width), else a figure 0.4 as wide as tall.
 */
export function figureBox(feet: { readonly x: number; readonly y: number }, height: number, canvas: readonly [number, number] | null, anchor: number | null): Rect {
  const aspect = canvas === null ? 0.4 : (canvas[0] / canvas[1]) * 0.8;
  const w = height * aspect;
  const left = canvas === null || anchor === null ? 0.5 : anchor / canvas[0];
  return { x: feet.x - w * left, y: feet.y - height, w, h: height };
}
