// Where things stand in his camera's picture, which goes to the window's edges with no strip on top (asked for so,
// 2026-12-23: "NO STRIP ON TOP. The four corners of a viewfinder"). finder.tsx draws them; a phone's are laid in phone/bar.tsx. Pure.

import type { DesignBox, DressItem, Rect, Size } from "../../../packages/shell/src/game.ts";
import { LOUD_FS, SPARE, widthOf } from "./letters.ts";

/** How far the bright angles stand in from the picture's edge, how long each arm is, and how thick. */
export const ANGLE = { inset: 8, arm: 38, w: 3 } as const;

/** The picture from edge to edge. */
export const wholePicture = (box: DesignBox): Rect => ({ x: 0, y: 0, w: box.size.w, h: box.size.h });

/** How far down the two top corners reach: a sign over a head stays under it. */
export const HEAD = 88;

/** What the two top corners take of the picture's width, and the least room between them that a line is laid in. */
const WORDS = { left: 390, right: 520, least: 320 } as const;
/** Where a line said over the picture stands: between its two top corners, or under them (`under`) where that is too narrow for one. */
export const lineRoom = (w: number): { readonly left: number; readonly right: number; readonly under: boolean } =>
  w - WORDS.left - WORDS.right < WORDS.least ? { left: 24, right: 24, under: true } : { left: WORDS.left, right: WORDS.right, under: false };

/** Where a page between fights stands in the picture: as large as it was in the window, under the corners. */
export const underCorners = (size: Size): Rect => ({ x: 10, y: 66, w: size.w - 20, h: size.h - 76 });
/** Where a story's picture stands: under the words of both rows, which a bright one would take, inside the four angles. */
export const underWords = (size: Size): Rect => ({ x: 10, y: HEAD, w: size.w - 20, h: size.h - HEAD - 10 });

/**
 * The shade behind the words at the top: how much of the place's dark lies over the picture there (`most`), how far down
 * it goes, in heights of the words' room (`down`, each with its share of `most`), and how much is left over the middle.
 */
export const SHADE = { most: 0.68, melts: 1.9, middle: 0.35, down: [[0, 1], [1, 0.92], [1.25, 0.6], [1.55, 0.22], [1.9, 0]] } as const;

/** How far the corners' things stand from the picture's edge, in a wide picture and in one that is short of room for the hand. */
const SIDE = { wide: 20, narrow: 12 } as const;
const sideOf = (size: Size): number => (size.w < 1200 ? SIDE.narrow : SIDE.wide);
/** His health: its number and its battery. */
const BATTERY = { w: 253, h: 40 } as const;
/** The tape's counter, and the stack of tapes under it; as wide as his piles over them. */
const TAPE = { w: 118, h: 36, gap: 8 } as const;

/** Where the things of the four corners stand on a desk: the same on every page. `after`: what a card held would leave him of his health and his Block (fight.tsx `HeroAfter`), a row under his health where nothing else ever stands. */
export function corners(size: Size): { readonly battery: Rect; readonly after: Rect; readonly money: Rect; readonly deck: Rect; readonly route: Rect } {
  const foot = size.h - ANGLE.inset - ANGLE.w - 9;
  const side = sideOf(size);
  const deck: Rect = { x: side, y: foot - TAPE.h, w: TAPE.w, h: TAPE.h };
  const battery: Rect = { x: size.w - side - BATTERY.w, y: 15, w: BATTERY.w, h: BATTERY.h };
  return {
    battery,
    after: { x: battery.x, y: battery.y + battery.h + 1, w: battery.w, h: 30 },
    money: { ...deck, y: deck.y - TAPE.gap - TAPE.h },
    deck,
    route: { x: ANGLE.inset + ANGLE.arm + 10, y: size.h - ANGLE.inset - ANGLE.w - 1, w: size.w - 2 * (ANGLE.inset + ANGLE.arm + 10), h: 5 },
  };
}

/** What the hand's band gives the corner at its left, and takes back of the turn's end at its right, so that a hand hangs as wide as it did. */
export const handSides = (size: Size): { readonly left: number; readonly right: number } => ({ left: sideOf(size) + TAPE.w + 6, right: size.w < 1200 ? 36 : 8 });

/** How far down the five signs of the corner reach with the battery beside them (run-corner.tsx): a desk's drawer hangs under them. */
export const SIGNS_H = 64;
/** The five signs' row: from its left end to the picture's right edge, and how far the row ends before that. */
export function signsRow(size: Size): { readonly w: number; readonly right: number; readonly y: number; readonly h: number } {
  const { battery } = corners(size), right = size.w - battery.x + 10;
  return { w: right + 5 * ROW.key + 4 * ROW.keyGap, right, y: battery.y, h: battery.h };
}

/** The least room the row of the counts and the trophies takes: every count a run can have, and the trophies' one chip. */
const COUNTS = 300;
/**
 * How far from the picture's right edge that row ends: under the five signs, left of what a card held would leave him
 * (`corners` `after`), which stood on the trophies (seen 2026-12-24). At the edge only where the words at the left, which reach `to`, leave no room for it there.
 */
export function countsEnd(size: Size, to: number, textPx: TextPx = AS_IT_IS): number {
  const { right } = signsRow(size);
  return size.w - right - to - ROW.gap >= COUNTS * textPx(1) ? right : ROW.edge;
}

/** A size in design px as the player has the words. */
type TextPx = (px: number) => number;
const AS_IT_IS: TextPx = (px) => px;

// ---- the words at the top ---------------------------------------------------------------------------------------------

/** How wide words stand at most, in design px, `px` high, in the loud face. */
export const wordsWide = (s: string, px: number = LOUD_FS.md): number => widthOf(s, px, "loud") * SPARE;

/** The rows' own measures: from the picture's edge, the gap between two things of a row, a sign before its number, a key of the camera and its gap. */
export const ROW = { edge: 24, gap: 14, sign: 23, key: 44, keyGap: 8, chapter: LOUD_FS.lg, words: LOUD_FS.md } as const;

/** What the words at the top left say now. */
type HeadNeeds = {
  /** The act and its place as they stand at this width, or "" for none. */
  readonly chapter: string;
  readonly items: readonly Pick<DressItem, "n">[];
  /** The act is shot as a video, which stands before them (video-corner.tsx). Absent: it is not. */
  readonly video?: boolean;
  /** The run's deal by name (a tuning's reckoned the same), or null for a plain run. */
  readonly deal: string | null;
  /** The browser will not keep the save, which the second row says. */
  readonly unsaved: boolean;
};
/** How wide the act's video stands there with its count and its plaques, at the most. */
const VIDEO_W = 190;
/** What is said of a save the browser will not keep, and its size. */
export const NOT_SAVING = "Not saving: this browser blocked storage.", UNSAVED_PX = 16;

/**
 * How the words at the top left give way in a picture `w` wide: a deal's name folds into its mark where it would reach
 * the `n` keys (between fights UNDO's place is a sixth, run-corner.tsx); and where the row under it ends at its left (`to`), for the counts and the trophies at its right (`countsEnd`), which fold by themselves (fight.tsx `Held`).
 */
export function headOf(w: number, need: HeadNeeds, n = 5, textPx: TextPx = AS_IT_IS): { readonly dealNamed: boolean; readonly first: number; readonly to: number } {
  const keys = corners({ w, h: 768 }).battery.x - 10 - n * (ROW.key + ROW.keyGap) - ROW.keyGap;
  const large = textPx(ROW.chapter), small = textPx(ROW.words);
  const chapter = need.chapter === "" ? 0 : ROW.gap + wordsWide(need.chapter, large);
  const first = (named: boolean): number => ROW.edge + ROW.sign + wordsWide("REC", large) + chapter + (need.deal === null ? 0 : ROW.gap + ROW.sign + (named ? wordsWide(need.deal, large) : 0));
  const to = ROW.edge + (need.video === true ? VIDEO_W + ROW.gap : 0) + need.items.reduce((a, it) => a + ROW.gap + ROW.sign + wordsWide(String(it.n), small), 0) + (need.unsaved ? ROW.gap + widthOf(NOT_SAVING, UNSAVED_PX) * SPARE : 0);
  const dealNamed = first(true) <= keys;
  return { dealNamed, first: first(dealNamed), to };
}
