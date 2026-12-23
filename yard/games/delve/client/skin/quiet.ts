// The quiet after a fight's last blow (2026-12-23): its music ends with the blow that fells a boss, with the one that fells
// the last foe of any other fight, and with the one that fells her. What falls is heard alone, and the next page's music
// begins as that page comes. The track played on, fast drums and all, over the fall and after it.

import type { BedHand } from "../../../../packages/shell/src/game.ts";

/** How long (ms) the music takes to go: with the blow, and no click. */
const GOES = 180;
let hand: BedHand | null = null;

/** The page's music, given once as its sound is installed (audio.ts `bedHand`); none where nothing is heard. */
export const takeBeds = (given: BedHand): void => void (hand = given);
export const endMusic = (): void => hand?.end(GOES);
/** One beat of her heart (skin/hurt.ts). */
export const heartBeats = (): void => hand?.play({ sound: "hero.heart" });
