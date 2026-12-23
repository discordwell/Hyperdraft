// A look of the page that is being tried, off for everybody: `?look=frame` draws the picture as his camera's own, with no
// strip on top (asked for so, 2026-12-23: "NO STRIP ON TOP. The four corners of a viewfinder"). Here is the switch and where the corners stand; finder.tsx draws them. Pure.

import type { DesignBox, Rect, Size } from "../../../packages/shell/src/game.ts";

const asked = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("look");
/** The look asked for in the address, or null: the page as everybody has it. */
export const LOOK: "frame" | null = asked === "frame" ? asked : null;

/** How far the bright angles stand in from the picture's edge, how long each arm is, and how thick. */
export const ANGLE = { inset: 8, arm: 38, w: 3 } as const;

/** The picture from edge to edge. */
export const wholePicture = (box: DesignBox): Rect => ({ x: 0, y: 0, w: box.size.w, h: box.size.h });

/** How far down the two top corners reach: a sign over a head stays under it. */
export const HEAD = 88;

/** Where a page between fights stands in the picture: as large as it was in the window, under the corners. */
export const underCorners = (size: Size): Rect => ({ x: 10, y: 66, w: size.w - 20, h: size.h - 76 });

/**
 * The shade behind the words at the top: how much of the place's dark lies over the picture there (`most`), how far down
 * it goes, in heights of the words' room (`down`, each with its share of `most`), and how much is left over the middle.
 */
export const SHADE = { most: 0.68, melts: 1.9, middle: 0.35, down: [[0, 1], [1, 0.92], [1.25, 0.6], [1.55, 0.22], [1.9, 0]] } as const;

const SIDE = 20;
/** The battery's body; its nub stands out to its right. */
const BATTERY = { w: 244, h: 40, nub: 9 } as const;
/** The tape's counter, and the stack of tapes under it. */
const TAPE = { w: 102, h: 36, gap: 9 } as const;

/** Where the things of the four corners stand on a desk: the same on every page. */
export function corners(size: Size): { readonly battery: Rect; readonly money: Rect; readonly deck: Rect; readonly route: Rect } {
  const foot = size.h - ANGLE.inset - ANGLE.w - 9;
  const deck: Rect = { x: SIDE, y: foot - TAPE.h, w: TAPE.w, h: TAPE.h };
  return {
    battery: { x: size.w - SIDE - BATTERY.nub - BATTERY.w, y: 15, w: BATTERY.w, h: BATTERY.h },
    money: { ...deck, y: deck.y - TAPE.gap - TAPE.h },
    deck,
    route: { x: ANGLE.inset + ANGLE.arm + 10, y: size.h - ANGLE.inset - ANGLE.w - 1, w: size.w - 2 * (ANGLE.inset + ANGLE.arm + 10), h: 5 },
  };
}

/**
 * What the hand's band gives the corner at its left, and takes back at its right, so that a hand of eleven hangs as wide
 * as it did; and the gap between many.
 */
export const HAND = { left: SIDE + TAPE.w + 6, right: 8, tight: 2, many: 8 } as const;

/** On a phone: everything along the top edge, a finger high. The deck's label is as wide as its count needs. */
export function phoneCorners(size: Size, deckLetters: number): { readonly rec: { readonly x: number }; readonly money: Rect; readonly deck: Rect; readonly battery: Rect } {
  const money: Rect = { x: 76, y: 7, w: 88, h: 34 };
  const w = 166;
  return { rec: { x: 13 }, money, deck: { x: money.x + money.w + 6, y: 7, w: 44 + 9 * deckLetters, h: 34 }, battery: { x: size.w - 12 - 9 - w, y: 2, w, h: 44 } };
}
