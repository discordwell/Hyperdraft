// How the Devil's painting goes to a shadow on the moon: the same in the page's own picture (../night.tsx) and on the
// stage (heaven.ts).

import { INK_OF } from "../front.ts";

/** His whole painting's size; where down it he begins to thin out and where he is gone; the plum he goes to, and how much of his light and shade is left in it. */
export const SHADOW = { w: INK_OF["enemy/devil"].w, h: INK_OF["enemy/devil"].h, from: 0.51, to: 0.78, ink: [0.2415, 0.1594, 0.35, 0.184] } as const;
