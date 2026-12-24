// Delve!'s own frame round the fight and the map in place of the strip on top (a round of stills, 2026-12-23): on the page
// that asks for it with `?look=frame`, and on no other.

export const FRAMED: boolean = typeof location !== "undefined" && new URLSearchParams(location.search).get("look") === "frame";

/** How high her belt lies along the page's foot, by the page's form: no higher than the strip was. */
export const BELT = { desk: 36, phone: 44 } as const;
/** How far the rock at the right edge stands into the page. */
export const WALL = { desk: 48, phone: 20 } as const;
/** The ground seen under the cards' feet, about 10 px of it on a desk (as asked, 2026-12-23). */
export const LIP = { desk: 12, phone: 5 } as const;

/** What a phone's page leaves free at its right for the two stones, the page's own edge beside it. */
const STONES = 30;
/**
 * A phone's page inside the frame: the pages keep a strip's height free at their top (phone/rect.tsx `BAR_H`), so they lay
 * themselves out in a box as much taller as the strip is higher than the belt, narrower by the stones, and are drawn that far up.
 */
export const insideFrame = (s: { readonly w: number; readonly h: number }, bar: number): { readonly w: number; readonly h: number } => ({ w: s.w - STONES, h: s.h + bar - BELT.phone });
/** The whole box again, of a size `insideFrame` gave. */
export const wholeOf = (s: { readonly w: number; readonly h: number }, bar: number): { readonly w: number; readonly h: number } => ({ w: s.w + STONES, h: s.h - bar + BELT.phone });
