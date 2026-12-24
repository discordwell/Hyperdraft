// The phone form's measures (the YARD kit, delve stage 1, 2026-12-19; DESIGN 1.1, 1.2): the box a phone gives the game
// is the viewport at scale 1, landscape, the shell's phone range (layout/screens.ts `FORMS.phone`: 712 by 300 to 932 by
// 430; a phone's Chrome under its toolbar is about 300 tall), so a design pixel is a CSS pixel. Every page's phone
// arrangement (fight.tsx, pages.tsx in this folder) is built from these numbers and these helpers, and the tests hold
// every rectangle to them. Pure: no React, no DOM; the shell's measures are read from its own tables.

import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { FORMS } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { DIGIT_EM, capsEms, ems } from "../type.ts";

/** The smallest and the largest phone box the arrangement is drawn for (DESIGN 1.2: the shell's narrow to wide). */
export const PHONE_NARROW: Size = FORMS.phone.narrow;
export const PHONE_WIDE: Size = FORMS.phone.wide;

/** The phone sizes the kit tests by name: three phones held sideways and a real iOS Safari viewport (DESIGN 1.2). */
export const PHONE_SIZES: readonly Size[] = [
  { w: 844, h: 390 },
  { w: 932, h: 430 },
  { w: 800, h: 360 },
  { w: 750, h: 340 },
];

/** The least side of anything a finger presses (DESIGN 1.1: 44 CSS px). */
export const TAP = PHONE.tap;
/** The least text on a phone, and the least rules text (DESIGN 1.1). */
export const TEXT_LEAST = PHONE.text;
export const RULES_LEAST = PHONE.rules;

/** The room kept at the box's left and right edges, where a phone's corners round and a notch may stand. */
export const SIDE = PHONE.edge;
/** The room kept under the lowest control, over the home bar's strip. */
export const FOOT = 4;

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

/** What is kept to spare over the measure of a line: a browser rounds each word, and this page's own never runs wider. */
const SPARE = 1.03;
/** How many letters stand at `px` where only their number is known: a sentence's, generous (the widest of the game's comes to 0.44 of its size a letter), or a count's figures. */
const EM = { body: 0.47, digits: DIGIT_EM } as const;
export const textW = (chars: number, px: number, of: keyof typeof EM = "body"): number => chars * px * EM[of];

/** The face a line stands in: a title's or a button's, in capitals, or the words'. */
export type Face = "display" | "body";
/** How wide `text` stands in one line at `px`. */
export const lineW = (text: string, px: number, face: Face = "body"): number => (face === "display" ? capsEms(text) : ems(text, "words")) * px * SPARE;

/**
 * The lines `text` takes in `w` at `px`, broken at spaces as a browser breaks them, and whether every word fits a line
 * (a word wider than the line would be cut: never allowed).
 */
export function wrap(text: string, px: number, w: number, face: Face = "body"): { readonly lines: number; readonly fits: boolean } {
  const space = lineW(" ", px, face);
  let lines = 0, used = 0, fits = true;
  for (const word of text.split(/\s+/).filter((x) => x !== "")) {
    const wide = lineW(word, px, face);
    if (wide > w) fits = false;
    if (lines > 0 && used + space + wide <= w) used += space + wide;
    else (lines++, (used = wide));
  }
  return { lines: Math.max(1, lines), fits };
}

/** A line's height at `px`: the shell's body leading, generous. */
export const lineH = (px: number): number => Math.ceil(px * 1.32);

/** The largest size from `px` up to what the player has it at (`more`: larger by that share, theme/text.ts `TEXT_MORE`) that `holds`, or null where not even `px` does. */
export function mostPx(px: number, more: number, holds: (px: number) => boolean): number | null {
  for (const share of more > 0 ? [1, 0.75, 0.5, 0.25, 0] : [0]) if (holds(px * (1 + more * share))) return px * (1 + more * share);
  return null;
}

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
 * share no area unless one stands in the other; a higher layer (a raised card, a popout) stands over a lower one.
 * `rules`: a card's own words, held to 12 px.
 */
export type Part = { readonly name: string; readonly kind: PartKind; readonly r: Rect; readonly in?: string; readonly layer?: number; readonly px?: number; readonly rules?: boolean };

/** A page's arrangement: its size and its parts. */
export type Page = { readonly size: Size; readonly parts: readonly Part[] };

/** A part of a page. */
export const part = (name: string, kind: PartKind, r: Rect, more: Omit<Part, "name" | "kind" | "r"> = {}): Part => ({ name, kind, r, ...more });
