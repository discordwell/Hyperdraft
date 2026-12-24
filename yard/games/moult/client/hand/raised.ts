// Where a card of the hand is raised on a desk, and what its words mean beside it. Nothing here reads a page.

import type { Rect } from "../../../../packages/shell/src/game.ts";
import { GAP } from "../plates.ts";
import type { Layout } from "../table.tsx";
import type { Measure } from "./lay.ts";
import { linesOf } from "./lay.ts";

/** How far a card taken up stands out of its row (packages/shell/src/ui/hand/Hand.tsx `LIFT`), and what is left over it. */
const LIFT = 12, CLEAR = 2;
/** The highest a card of the hand is raised: taken up it still stands under everybody's health, which a player weighs it against. */
export const raisedTo = (l: Layout): number => Math.max(l.hand.h, l.hand.y + l.hand.h - LIFT - CLEAR - Math.max(...l.figures.filter((f) => f.face === undefined).map((f) => f.plate.y + f.plate.h)));

/** How what a card's words mean is written: its letters, and how wide it may be, the narrowest first. */
export const MEANS = { px: 16, pad: "6px 13px 11px", wide: [260, 300, 340, 400, 460] } as const;
/**
 * Where that stands: beside the raised card (`by`), at the foot of the hand and under every name in it (`under`, from its top), on
 * the card's right or, with no room there, on its left; null where there is none. Of the card furthest right it stood half a
 * screen away, over her feet (a player, 2026-12-23).
 */
export function meansBeside(by: Rect, hand: Rect, under: number, said: readonly string[], measure: Measure): { readonly x: number; readonly w: number; readonly foot: number } | null {
  const high = (w: number): number => said.reduce((h, x) => h + linesOf(x, MEANS.px, w - 28, "book", measure) * MEANS.px * 1.25 + 5, 20), fits = MEANS.wide.filter((w) => high(w) <= hand.h - under);
  const right = by.x + by.w + GAP, w = fits.find((w) => right + w <= hand.x + hand.w), left = w ?? fits.find((w) => by.x - GAP - w >= hand.x);
  return left === undefined ? null : { x: w === undefined ? by.x - GAP - left : right, w: left, foot: hand.y + hand.h };
}

/** The cards a hand is laid out for: those in it, and while it is being dealt those still to come, so that nobody moves as they do. */
export function withComing<T extends { readonly uid: unknown }>(now: readonly T[], all: readonly T[]): readonly T[] {
  const here = all.filter((c) => now.some((x) => x.uid === c.uid));
  return all.length > now.length && here.length === now.length && here.every((c, i) => c.uid === now[i]!.uid) ? all : now;
}
