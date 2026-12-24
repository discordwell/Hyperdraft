// What Delve!'s own frame takes of a page: her belt along the foot, the rock's layers at the right edge with the two loose
// stones over them, and the stone her cards stand in (2026-12-23, as asked: no strip on top, "her belt" along the foot).

import { CORNER } from "../../../../packages/shell/src/app/corner.ts";
import type { Size } from "../../../../packages/shell/src/game.ts";

type Form = "desk" | "phone";
/** How high her belt lies along the page's foot. On a phone the stone over it makes up a finger's height with it. */
export const BELT = { desk: 32, phone: 34 } as const;
/** The stone seen under the cards' feet over the belt: about 10 px of it (as asked, 2026-12-23). */
export const LIP = { desk: 12, phone: 10 } as const;
/** How far the rock at the right edge stands into the page. */
export const WALL = { desk: 48, phone: 20 } as const;
/** The two stones at the top of that rock, each. On a phone what is pressed of the rock reaches as far left as they do (as asked, 2026-12-23). */
export const STONE = { desk: { w: 48, h: 38 }, phone: { w: 44, h: 44 } } as const;

/**
 * In a fight her three piles stand in a row on her belt beside the pack, each in a place of its own: how wide each place is, and how far from the page's
 * right edge the last one ends, past the widest pack. As asked, 2026-12-24: "The piles' numbers never shrink and never move with the number of keepsakes".
 */
export const PILES = { desk: { w: 78, right: 118 }, phone: { w: 40, right: 74 } } as const;
/** How much of the belt's right end a fight keeps for the piles and the pack. */
export const pilesEnd = (form: Form): number => PILES[form].right + 3 * PILES[form].w;

/** How far down the page the corner's stones reach (corner.tsx). */
export const cornerFoot = (form: Form): number => (form === "phone" ? 1 : 6) + CORNER.length * STONE[form].h;
/** Where the rock under them begins. Between fights UNDO has the place of one more stone over it (as asked, 2026-12-24); in a fight it stands by her hand. */
export const rockFrom = (form: Form, fight: boolean): number => cornerFoot(form) + (fight ? 0 : STONE[form].h);
/** How wide she and her plate are on a phone's page with things across it: the crusher's own width at the stall (../phone/pages.tsx `TAKE_OUT_W`). */
export const NARROW = 90;

/** How far right a phone's page begins with its own things where she stands at its left. */
export const PAST = NARROW + 12;

/** What a phone's page may stand its things in, `past` px from its left: over the belt and its stone, left of the two stones. The pages keep an edge of their own round them (phone/rect.tsx `SIDE`, `FOOT`). */
export const phoneRoom = (s: Size, past = 0): Size => ({ w: s.w - STONE.phone.w + 10 - past, h: s.h - BELT.phone - LIP.phone + 4 });
/** What a page has over her belt, its whole width. */
export const overBelt = (s: Size, form: Form): Size => ({ w: s.w, h: s.h - BELT[form] });
