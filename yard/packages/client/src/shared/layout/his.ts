// Where what goes with him from page to page lies: today's leaf at the top left, the block of cards at the bottom left,
// the corner's paper tabs at the top right (ui/Corner.tsx). They take a page's left column and leave its top to the painting.

import type { Form, Rect, Size } from "./screens.ts";
import { WIDE } from "./screens.ts";

/** The leaf's, the block's and a tab's sizes, and how far from the edges they lie, in px of a page 1728 wide. */
const LEAF = { x: 26, w: 212, h: 232 } as const;
const BLOCK = { x: 30, w: 200, h: 130, foot: 20 } as const;
const TAB = { w: 60, h: 62, gap: 8, right: 26 } as const;

export type His = {
  /** How large they are drawn: 1 on a page 1728 wide. */
  readonly k: number;
  readonly leaf: Rect;
  readonly block: Rect;
  readonly tab: Size & { readonly gap: number; readonly right: number };
  /** The width of the column the leaf and the block take, and the height the tabs take. */
  readonly column: number;
  readonly head: number;
  /** What the five signs every page has take of the top's right end, and what they take with the casebook beside them. */
  readonly signs: number;
  readonly tabs: number;
};

export function hisPlaces(size: Size, form: Form = "desk"): His {
  const phone = form === "phone";
  const k = phone ? 0.52 : Math.min(1.1, Math.max(0.7, size.w / 1728));
  const b = phone ? 0.44 : k;
  // A finger presses them on a phone: none is under 44 px wide, and they hang close, for there are five.
  const t = phone ? 0.735 : Math.max(0.74, k);
  const x = phone ? 12 : LEAF.x * k;
  const foot = phone ? 10 : BLOCK.foot * k;
  const tab = { w: TAB.w * t, h: TAB.h * t, gap: phone ? 2 : TAB.gap * t, right: phone ? 4 : TAB.right * k };
  const wide = (n: number) => n * tab.w + (n - 1) * tab.gap + tab.right;
  return {
    k,
    leaf: { x, y: 0, w: LEAF.w * k, h: LEAF.h * k },
    block: { x: phone ? 14 : BLOCK.x * k, y: size.h - foot - BLOCK.h * b, w: BLOCK.w * b, h: BLOCK.h * b },
    tab,
    column: phone ? 130 : (LEAF.x + LEAF.w + 14) * k,
    head: tab.h,
    signs: wide(5),
    tabs: wide(6),
  };
}

/** The lengths his things are drawn by, and those a page makes room for them with, for the stylesheets. */
export const hisStyle = (h: His): Readonly<Record<`--${string}`, string | number>> => ({
  "--his-k": h.k,
  "--his-column": `${h.column}px`,
  "--his-head": `${h.head}px`,
  "--his-signs": `${h.signs}px`,
  "--his-tabs": `${h.tabs}px`,
  "--tab-w": `${h.tab.w}px`,
  "--tab-h": `${h.tab.h}px`,
  "--tab-gap": `${h.tab.gap}px`,
  "--tabs-right": `${h.tab.right}px`,
});

/** The page a part drawn outside an app stands on (a test that renders it alone). */
export const NO_PAGE: Size = { w: WIDE.w, h: 900 };
