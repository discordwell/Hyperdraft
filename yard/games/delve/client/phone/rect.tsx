// The phone form's measures (the YARD kit, delve stage 1, 2026-12-19; DESIGN 1.1, 1.2): the box a phone gives the game
// is the viewport at scale 1, landscape, the shell's phone range (layout/screens.ts `FORMS.phone`: 712 by 300 to 932 by
// 430; a phone's Chrome under its toolbar is about 300 tall), so a design pixel is a CSS pixel. Every page's phone
// arrangement (fight.tsx, pages.tsx in this folder) is built from these numbers and these helpers, and the tests hold
// every rectangle to them. Pure: no React, no DOM; the shell's measures are read from its own tables.

import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { FORMS } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";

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
/** The run bar's height on a phone: the shell's (ui/RunBar.tsx draws it never shorter than `PHONE.bar`). */
export const BAR_H = PHONE.bar;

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

/**
 * A letter's width as a share of the type's size, generous: the display face is set in capitals (Arial Rounded MT Bold,
 * its tracking included), the body face in Avenir Next or its fallbacks (skin.tsx `ROUND`, `SANS`). The wireframes'
 * browser measures what a fallback face really takes, and these stand above it (the notes' measure). `caps` is a hand
 * tab's name, a word in the display face's capitals at 12 px: drawn, they took up to 0.75 ("THROUGH"), over `display`,
 * and the tabs measured in the body face cut names mid-letter (verify-r1: "LAMPSTOI", "CHISEI").
 */
export const EM = { display: 0.74, body: 0.56, digits: 0.62, caps: 0.78 } as const;
export type Face = keyof typeof EM;

/** How wide `chars` letters stand at `px` in `face`. */
export const textW = (chars: number, px: number, face: Face = "body"): number => chars * px * EM[face];

/**
 * The lines `text` takes in `w` at `px`, broken at spaces as a browser breaks them, and whether every word fits a line
 * (a word wider than the line would be cut: never allowed).
 */
export function wrap(text: string, px: number, w: number, face: Face = "body"): { readonly lines: number; readonly fits: boolean } {
  const per = Math.floor(w / (px * EM[face]));
  if (per <= 0) return { lines: Infinity, fits: false };
  let lines = 0;
  let used = -1;
  let fits = true;
  for (const word of text.split(/\s+/).filter((x) => x !== "")) {
    if (word.length > per) fits = false;
    if (used >= 0 && used + 1 + word.length <= per) used += 1 + word.length;
    else {
      lines++;
      used = word.length;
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
 * share no area unless one stands in the other; a higher layer (a raised card, a popout) stands over a lower one.
 * `rules`: a card's own words, held to 12 px.
 */
export type Part = { readonly name: string; readonly kind: PartKind; readonly r: Rect; readonly in?: string; readonly layer?: number; readonly px?: number; readonly rules?: boolean };

/** A page's arrangement: its size and its parts. */
export type Page = { readonly size: Size; readonly parts: readonly Part[] };

/** A part of a page. */
export const part = (name: string, kind: PartKind, r: Rect, more: Omit<Part, "name" | "kind" | "r"> = {}): Part => ({ name, kind, r, ...more });
