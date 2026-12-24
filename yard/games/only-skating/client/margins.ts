// The lines every page of a run hangs on, in design px: how near its edges anything it draws comes, what hangs from its
// top, and where the wall ends over her hand, which lies about the page's middle (hand-row.ts `middle`). What stands at an edge of a page, or hangs
// from its top, takes its place from here, so that one thing stands under the other from page to page.

import { PHONE } from "../../../packages/shell/src/theme/css.ts";

/** How near anything comes to a page's left or right edge; a page under `NARROW` wide keeps less. */
const MARGIN = { desk: 26, narrow: 16, phone: PHONE.edge } as const;
export const NARROW = 1300;
export const marginOf = (wide: number, phone: boolean): number => (phone ? MARGIN.phone : wide < NARROW ? MARGIN.narrow : MARGIN.desk);

/** The same on a desk for the sheet, where a page's width is known to the browser alone: `100%` is the page. */
export const DESK_EDGE = `clamp(${MARGIN.narrow}px, calc((100% - ${NARROW}px) * 99 + ${MARGIN.desk}px), ${MARGIN.desk}px)`;

/** What hangs from a desk's top begins here. */
export const TOP_LINE = 10;
/** How high the place's sign is there (spot-sign.tsx), and where what comes under it begins. */
export const SIGN_H = 44;
export const UNDER_SIGN = TOP_LINE + SIGN_H + 6;

/**
 * The four signs at the top right of every page of a run (corner.tsx), in design px: `sign` the size its pictures go by, the
 * deck's board and its number, what is between them, and the box all four stand in, ending at `foot`. What a page draws up
 * there begins under it, or ends before it.
 */
export type CornerSizes = { readonly sign: number; readonly deck: number; readonly n: number; readonly off: number; readonly gap: number; readonly edge: number; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly foot: number };
/** The width of each and their heights, the map's and the wiki's `paper` and the radio's `high`, in `sign`. */
export const SIGNS = { map: 1.13, wiki: 0.84, paper: 1.08, radio: 1.74, high: 1.24 } as const;
export function cornerSizes(wide: number, phone: boolean): CornerSizes {
  const k = Math.min(1, Math.max(0.8, wide / 1665)), s = phone ? { sign: 24, deck: 40, n: 20, off: 4, gap: 0, h: 38 } : { sign: 38 * k, deck: 104 * k, n: 38 * k, off: 7, gap: 14 * k, h: 48 * k };
  const w = s.deck + s.off + 0.84 * s.n + (phone ? 3 * PHONE.tap : 3 * s.gap + (SIGNS.map + SIGNS.wiki + SIGNS.radio) * s.sign), y = phone ? 0 : 8, edge = phone ? 6 : marginOf(wide, false);
  return { ...s, w, y, edge, x: wide - edge - w, foot: Math.round(y + s.h + (phone ? 2 : 4)) };
}

/** Where what stands under the four signs begins. */
export const underCorner = (wide: number, phone: boolean): number => cornerSizes(wide, phone).foot;

/** The wall's lower edge on a desk, over the page's foot: under it lies her hand. */
export const WALL_FOOT = 240;
