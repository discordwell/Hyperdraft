// Which press is the second of two quick ones. Apart from ui/click.ts, for the title that stands before the script
// (app/early.ts), which brings nothing of the app.

/** How soon after a press, and how near to it, another is its second: the time and the room of a double click or of two quick taps. */
export const AGAIN_MS = 350;
export const AGAIN_PX = 24;

/** A press as its second is told from it: where on the window, and when by the page's clock. */
export type PressAt = { readonly x: number; readonly y: number; readonly at: number };

/**
 * Whether a press at `next` is the second of a double click, or of two quick taps, whose first was at `first`. `drawn` is
 * when what the first press brought was drawn: nobody reads a page and aims at it sooner than that after it appears, so
 * a press made meanwhile was meant for what stood there before. `within`: how soon, where it is longer than for two quick ones.
 */
export const isAgain = (first: PressAt, next: PressAt, drawn: number = first.at, within = AGAIN_MS): boolean => next.at >= first.at && next.at - Math.max(first.at, drawn) < within && Math.hypot(next.x - first.x, next.y - first.y) <= AGAIN_PX;
