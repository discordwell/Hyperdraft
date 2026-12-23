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

/** The wall's lower edge on a desk, over the page's foot: under it lies her hand. */
export const WALL_FOOT = 240;
