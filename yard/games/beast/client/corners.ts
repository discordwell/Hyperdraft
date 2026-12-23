// Where things stand in his camera's picture, which goes to the window's edges with no strip on top (asked for so,
// 2026-12-23: "NO STRIP ON TOP. The four corners of a viewfinder"). finder.tsx draws them; a phone's are laid in phone/bar.tsx. Pure.

import type { DesignBox, DressItem, Rect, Size } from "../../../packages/shell/src/game.ts";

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
export const HAND = { left: SIDE + TAPE.w + 6, right: 8, tight: 2, many: 7 } as const;

// ---- the words at the top ---------------------------------------------------------------------------------------------

/**
 * How wide words stand at most, in design px, `px` high: the display face in capitals, by the widest face of its stack
 * (Arial's; DIN Alternate is narrower), the tracking in it.
 */
export const wordsWide = (s: string, px = 16): number => ([...s].reduce((a, c) => a + (c === " " ? 5 : /[\p{L}&]/u.test(c) ? 12 : 9.5), 0) * px) / 16;

/** The rows' own measures: from the picture's edge, the gap between two things of a row, a sign before its number, a key of the camera and its gap, his face. */
export const ROW = { edge: 24, gap: 14, sign: 23, key: 44, keyGap: 8, face: 54, chapter: 20, words: 16 } as const;

/** What the words at the top left say now. */
export type HeadNeeds = {
  /** The act and its place as they stand at this width, or "" for none. */
  readonly chapter: string;
  readonly items: readonly Pick<DressItem, "n" | "word">[];
  /** The run's deal by name (a tuning's reckoned the same), or null for a plain run. */
  readonly deal: string | null;
  /** The browser will not keep the save, which the second row says. */
  readonly unsaved: boolean;
};
/** What is said of a save the browser will not keep. */
export const NOT_SAVING = "Not saving: this browser blocked storage.";

/**
 * How the words at the top left give way in a picture `w` wide: a deal's name folds into its mark where it would reach
 * the keys, the bell loses its one word where the row under it is short; and where that row's left part ends (`to`),
 * for the counts and the trophies at its right, which fold by themselves (fight.tsx `Held`).
 */
export function headOf(w: number, need: HeadNeeds): { readonly dealNamed: boolean; readonly word: boolean; readonly first: number; readonly to: number } {
  const keys = corners({ w, h: 768 }).battery.x - 10 - ROW.face - 3 * (ROW.key + ROW.keyGap) - ROW.keyGap;
  const chapter = need.chapter === "" ? 0 : ROW.gap + wordsWide(need.chapter, ROW.chapter);
  const first = (named: boolean): number => ROW.edge + ROW.sign + wordsWide("REC", ROW.chapter) + chapter + (need.deal === null ? 0 : ROW.gap + ROW.sign + (named ? wordsWide(need.deal, ROW.chapter) : 0));
  const row = (word: boolean): number =>
    ROW.edge + need.items.reduce((a, it) => a + ROW.gap + ROW.sign + wordsWide(String(it.n)) + (word && it.word !== "" ? 5 + wordsWide(it.word) : 0), 0) + (need.unsaved ? ROW.gap + wordsWide(NOT_SAVING) : 0);
  const dealNamed = first(true) <= keys;
  const word = row(true) <= w * (need.unsaved ? 0.6 : 0.5);
  return { dealNamed, word, first: first(dealNamed), to: row(word) };
}
