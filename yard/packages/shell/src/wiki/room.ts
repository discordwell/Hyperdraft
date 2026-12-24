// The places of the wiki's frame that the page under it has to know (wiki/StepBack.tsx) before the frame's own script is
// here: the rail with the tabs, the line with the search, and the hole in the rail the page stands in while something is
// read. In the page's own px. wiki/frame/css.ts writes them into its sheet.

import type { Form, Size } from "../layout/screens.ts";

export const ROOM = {
  desk: { rail: 124, line: 68, gut: 28, pad: 10, back: { x: 10, y: 10, w: 104 } },
  phone: { rail: 74, line: 56, gut: 14, pad: 6, back: { x: 6, y: 4, w: 62 } },
} as const;

/** How high the hole of the way back is, for a page of this shape. */
export const holeOf = (box: Size, form: Form): number => Math.round((ROOM[form].back.w * box.h) / box.w);

/**
 * Where the page stands while the wiki is open: `table`, a step back between the rail and the line, everything on it
 * that has an entry still lit; `rail`, a small picture over the tabs, whose press leads back to it.
 */
export function stoodBack(how: "table" | "rail", box: Size, form: Form): { readonly x: number; readonly y: number; readonly k: number } {
  const r = ROOM[form];
  if (how === "rail") return { x: r.back.x, y: r.back.y, k: r.back.w / box.w };
  const w = box.w - r.rail, h = box.h - r.line;
  const k = Math.min((w - r.pad) / box.w, (h - r.pad) / box.h, 1);
  return { x: r.rail + (w - box.w * k) / 2, y: r.line + (h - box.h * k) / 2, k };
}
