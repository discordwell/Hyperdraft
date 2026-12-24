// The phone form's measures (the YARD kit, beast stage 1, 2026-12-19; DESIGN 1.1, 1.2): the box a phone gives the game
// is the viewport at scale 1, landscape, so a design pixel is a CSS pixel. Every page's phone arrangement (bar.tsx,
// fight.tsx, pages.tsx in this folder) is built from these numbers and these helpers, and the tests hold every rectangle
// to them. Pure: no React, no DOM; the shell is read for its types alone.
//
// Copied from delve's (games/delve/client/phone/rect.tsx: a game imports nothing from another game), names kept. Where
// beast departs from it:
//   BAR_H is 48, not 44: the shell's phone form never draws the run bar shorter than its `PHONE.bar` (48) (the shell-box
//     unit's theme/css.ts), so a bar laid out at 44 would be drawn 4 px taller than its layout;
//   PHONE_SHORT is beast's own: the shell's phone form draws boxes down to 712 by 300 at scale 1 (layout/screens.ts
//     `FORMS.phone` on the shell-box unit's branch: Chrome under its toolbar on a Pixel), shorter than DESIGN 1.2's 340,
//     and the tests hold every page there too;
//   how wide words stand is read out of the font files (letters.ts), not guessed for their face.

import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { SPARE, meanOf, widthOf } from "../letters.ts";

/** The smallest and the largest phone box the arrangement is drawn for (DESIGN 1.2: narrow to wide, landscape). */
export const PHONE_NARROW: Size = { w: 660, h: 340 };
export const PHONE_WIDE: Size = { w: 932, h: 430 };
/** The shortest box the shell's phone form draws at scale 1 (see the head of this file): held too. */
export const PHONE_SHORT: Size = { w: 712, h: 300 };

/** The phone sizes the kit tests by name: three phones held sideways and a real iOS Safari viewport (DESIGN 1.2). */
export const PHONE_SIZES: readonly Size[] = [
  { w: 844, h: 390 },
  { w: 932, h: 430 },
  { w: 800, h: 360 },
  { w: 750, h: 340 },
];

/** The least side of anything a finger presses (DESIGN 1.1: 44 CSS px). */
export const TAP = 44;
/** The size of the words on the ending's buttons. */
export const ENDING_BUTTON_PX = 17;
/** The least text on a phone, and the least rules text (DESIGN 1.1). */
export const TEXT_LEAST = 11;
export const RULES_LEAST = 12;

/**
 * A card of a list that says its words: its least width, and what its name, its words and its sides take. It stands here,
 * where nothing of the client is imported, as a style that is built while a page's file loads reads it. Regression
 * (2026-12-23): in phone/pages.tsx it was read before it was there, where fight.tsx was loaded first (cover-still.test,
 * dress.test).
 */
export const SAID_TAB = { least: 250, name: 18, words: 15, side: 8, count: 44 } as const;

/** The room kept at the box's left and right edges, where a phone's corners round and a notch may stand. */
export const SIDE = 12;
/** The room kept under the lowest control, over the home bar's strip. */
export const FOOT = 4;
/** The run bar's height on a phone: the shell's `PHONE.bar`, so each of its buttons is a finger's size and more. */
export const BAR_H = 48;

/** How far a box stands between the phone's narrow and wide sizes, 0 to 1, by width and by height. */
export const phoneFx = (s: Size): number => clamp01((s.w - PHONE_NARROW.w) / (PHONE_WIDE.w - PHONE_NARROW.w));
export const phoneFy = (s: Size): number => clamp01((s.h - PHONE_NARROW.h) / (PHONE_WIDE.h - PHONE_NARROW.h));

export const clamp01 = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);
export const lerp = (a: number, b: number, f: number): number => a + (b - a) * f;

/** A box wholly inside a `w` by `h` box. */
export const inside = (r: Rect, s: Size): boolean => r.x >= -0.001 && r.y >= -0.001 && r.x + r.w <= s.w + 0.001 && r.y + r.h <= s.h + 0.001;
/** Two boxes that share any area (edges touching do not). */
export const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w - 0.001 && b.x < a.x + a.w - 0.001 && a.y < b.y + b.h - 0.001 && b.y < a.y + a.h - 0.001;
/** A box's smaller side. */
export const least = (r: Rect): number => Math.min(r.w, r.h);

/** A face of a phone's page: the loud one in capitals, the plain one, and the loud one's figures. */
export type Face = "display" | "body" | "digits";
const cutOf = (face: Face) => (face === "body" ? "plain" : "loud");
/** A letter's width as a share of the type's size, with what a page keeps over it, where only the letters' number is known. */
const EACH: Readonly<Record<Face, number>> = { display: meanOf("loud") * SPARE, body: meanOf("plain") * SPARE, digits: widthOf("0", 1, "loud") * SPARE };

/** How wide `words` stand at `px` in `face`: the words themselves, or how many letters of them. */
export const textW = (words: string | number, px: number, face: Face = "body"): number => (typeof words === "number" ? words * px * EACH[face] : widthOf(words, px, cutOf(face)) * SPARE);

/**
 * The lines `text` takes in `w` at `px`, broken at spaces as a browser breaks them, and whether every word fits a line
 * (a word wider than the line would be cut: never allowed).
 */
export function wrap(text: string, px: number, w: number, face: Face = "body"): { readonly lines: number; readonly fits: boolean } {
  if (w <= 0) return { lines: Infinity, fits: false };
  const space = textW(" ", px, face);
  let lines = 0, used = -1, fits = true;
  for (const word of text.split(/\s+/).filter((x) => x !== "")) {
    const at = textW(word, px, face);
    if (at > w) fits = false;
    if (used >= 0 && used + space + at <= w) used += space + at;
    else {
      lines++;
      used = at;
    }
  }
  return { lines: Math.max(1, lines), fits };
}

/** A line's height at `px`: the shell's body leading, generous. */
export const lineH = (px: number): number => Math.ceil(px * 1.32);

/**
 * What a part of a phone page is, for the tests and the wireframes:
 *   "control": acts on a tap (DESIGN 1.1 rule 2), its words on a hold; a finger's size on its smaller side;
 *   "explain": says what it is on a tap (rule 1: a pinned popout); a finger's size too;
 *   "words": text, no tap of its own, at `px` (11 at least, 12 for a card's rules);
 *   "picture": a figure, a face, art; no tap of its own unless a control or an explain part holds it;
 *   "area": a room other parts stand in (`in`), with no tap of its own.
 */
export type PartKind = "control" | "explain" | "words" | "picture" | "area";

/**
 * A labelled part of a phone page. `in` names the part it stands inside (the tests hold it there); parts of one `layer`
 * share no area unless one stands in the other; a higher layer (a raised card, a popout) stands over a lower one, and a
 * layer under 0 (the stage's picture) is under everything.
 * `rules`: a card's own words, held to 12 px.
 */
export type Part = { readonly name: string; readonly kind: PartKind; readonly r: Rect; readonly in?: string; readonly layer?: number; readonly px?: number; readonly rules?: boolean };

/** A page's arrangement: its size and its parts. */
export type Page = { readonly size: Size; readonly parts: readonly Part[] };

/** A part of a page. */
export const part = (name: string, kind: PartKind, r: Rect, more: Omit<Part, "name" | "kind" | "r"> = {}): Part => ({ name, kind, r, ...more });
