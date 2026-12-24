// How tall a foe stands in a fight, on a desk and on a phone (table.tsx, phone/fight.tsx). As asked, 2026-12-24: "A boss
// stands taller than any ordinary foe of its act". The marks over a head leave only so much of the stage's height, and
// all who would be taller stood at that one height: a watchman as tall as the Mason, and taller than the Toad.

import type { FigureShapes } from "./table.tsx";

export type FoeRoom = {
  /** As tall as anyone may stand under the marks over his head. */
  readonly tallest: number;
  /** Wren's height, and that of one nobody has built. */
  readonly her: number;
  readonly standIn: number;
};

/** An ordinary foe has so much of the height there is, about Wren's own on a desk. An elite and a boss have all of it. */
const ORDINARY = 0.86;

/**
 * The least width an ordinary foe counts with, for its height. Where the page is narrow the others are as wide as their
 * places and lower than Wren: one as thin as the Ravine Climber stood over them all there, and over the Toad (2026-12-24).
 */
const THIN = 0.7;

export const isHeavy = (shapes: FigureShapes, i: number): boolean => shapes.heavy?.[i] === true;

/** The `i`-th of them, whose figure may be `wide`. */
export function foeHeight(shapes: FigureShapes, i: number, wide: number, { tallest, her, standIn }: FoeRoom): number {
  const tall = shapes.tall?.[i], full = Math.min(tallest * (isHeavy(shapes, i) ? 1 : ORDINARY), tall === undefined ? standIn : her * tall);
  return Math.round(Math.min(full, wide / Math.max(isHeavy(shapes, i) ? 0.1 : THIN, shapes.foes?.[i] ?? 1)));
}
