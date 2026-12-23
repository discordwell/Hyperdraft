// The quiet a boss leaves (2026-12-23): the music of his fight ends with the blow that fells him, his fall is heard alone,
// and the next page's music begins as that page comes. His track played on, fast drums and all, over his fall and after it.

import type { BedHand } from "../../../../packages/shell/src/game.ts";

/** How long (ms) his music takes to go: with the blow, and no click. */
const GOES = 180;
let hand: BedHand | null = null;

/** The page's music, given once as its sound is installed (audio.ts `bedHand`); none where nothing is heard. */
export const takeBeds = (given: BedHand): void => void (hand = given);
export const bossIsDown = (): void => hand?.end(GOES);
