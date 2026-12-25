// The places of the wiki's frame that the page under it has to know (wiki/StepBack.tsx) before the frame's own script is
// here: the shelf with the tabs, the line with the search, and the hole in the shelf the page stands in while something is
// read. In the page's own px. wiki/frame/css.ts writes them into its sheet.

import type { Form, Size } from "../layout/screens.ts";
import { textFactor, textShown } from "../theme/text.ts";

/** What the wiki is laid out for: the page's own form, or `tall`, a phone held upright, which the page need not know. */
export type WikiForm = Form | "tall";

/** From so much higher than wide on a narrow box is `tall`, and under so many px it is narrow. */
const TALL = { by: 1.2, under: 620 } as const;

/** The form the wiki takes in a box. A host lays its own page out as it likes; what stands of it under the wiki stands by this (`stoodBack`, `holeOf` ask it themselves). */
export const wikiForm = (box: Size, form: WikiForm): WikiForm => (box.w < TALL.under && box.h >= TALL.by * box.w ? "tall" : form);

/** The shelf stands at the left, `rail` wide (`railOf`), or along the foot, `foot` high. `back`: the hole in it, whose height or width is the page's to say. */
export const ROOM = {
  desk: { rail: 124, foot: 0, line: 68, gut: 28, pad: 10, back: { x: 10, y: 10, w: 104 } },
  phone: { rail: 74, foot: 0, line: 56, gut: 14, pad: 6, back: { x: 6, y: 4, w: 62 } },
  tall: { rail: 0, foot: 66, line: 60, gut: 14, pad: 8, back: { x: 8, y: 7, h: 52 } },
} as const;

/**
 * How wide the shelf at the left is: as much wider as the player has the words larger, for the longest name on it fills it
 * at the normal size, and with that all of them would stay as small. Its hole keeps its size, in the middle.
 */
export const railOf = (as: WikiForm): number => ROOM[as].rail * textFactor(textShown());

/** Where the hole of the way back is, for a page of this shape. */
function backIn(box: Size, form: WikiForm): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  const as = wikiForm(box, form);
  if (as !== "tall") {
    const { back } = ROOM[as];
    return { ...back, x: (railOf(as) - back.w) / 2, h: Math.round((back.w * box.h) / box.w) };
  }
  const { back, foot } = ROOM.tall;
  return { x: back.x, y: box.h - foot + back.y, w: Math.round((back.h * box.w) / box.h), h: back.h };
}
/** How high and how wide that is. */
export const holeOf = (box: Size, form: WikiForm): number => backIn(box, form).h;
export const holeWide = (box: Size, form: WikiForm): number => backIn(box, form).w;

/**
 * Where the page stands while the wiki is open: `table`, a step back between the shelf and the line, everything on it
 * that has an entry still lit; `rail`, a small picture on the shelf, whose press leads back to it. A page that is upright
 * stands at the top, under the line: beside its picture there is no room to read, so it goes to the shelf as soon as
 * something is.
 */
export function stoodBack(how: "table" | "rail", box: Size, form: WikiForm): { readonly x: number; readonly y: number; readonly k: number } {
  const as = wikiForm(box, form), r = ROOM[as];
  if (how === "rail") {
    const { x, y, w } = backIn(box, form);
    return { x, y, k: w / box.w };
  }
  const rail = railOf(as), w = box.w - rail, h = box.h - r.line - r.foot;
  const k = Math.min((w - r.pad) / box.w, (h - r.pad) / box.h, 1);
  return { x: rail + (w - box.w * k) / 2, y: r.line + (as === "tall" ? 0 : (h - box.h * k) / 2), k };
}
