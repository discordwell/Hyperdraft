// The page's music in the game's own hand. The quiet after a fight's last blow (2026-12-23): its music ends with the blow that fells a boss, with the one that fells
// the last foe of any other fight, and with the one that fells her. What falls is heard alone, and the next page's music
// begins as that page comes. The track played on, fast drums and all, over the fall and after it.

import type { BedHand } from "../../../../packages/shell/src/game.ts";
import type { DelveSound } from "../../audio/cues.ts";

/** How long (ms) the music takes to go: with the blow, and no click. */
const GOES = 180;
let hand: BedHand | null = null;

/** The page's music, given once as its sound is installed (audio.ts `bedHand`); none where nothing is heard. */
export const takeBeds = (given: BedHand): void => void (hand = given);
export const endMusic = (): void => hand?.end(GOES);
/** The page after a fight asks for its act's music as the fight did, and what is over stays over while it is asked for: it begins again as that page has come. */
export const nextMusic = (): void => queueMicrotask(() => hand?.again());
let hush: ReturnType<typeof setTimeout> | null = null;
/** The quiet before a boss: whatever plays goes, and his music begins with him (`bossComes`), or by itself where he comes unseen, `ms` from now. */
export function hushFor(ms: number): void {
  if (hush !== null) clearTimeout(hush);
  hand?.end(GOES);
  hush = setTimeout(bossComes, ms);
}
export function bossComes(): void {
  if (hush === null) return;
  clearTimeout(hush);
  hush = null;
  hand?.again();
}
/** One of the sounds of Wren near death (skin/hurt.ts `heardAt`). */
export const nearDeath = (sound: DelveSound): void => hand?.play({ sound });
/** The time (ms) of the fight's stage, by which she is seen to breathe (skin/theatre.tsx gives it). */
let time = (): number => performance.now();
export const keepsTime = (now: () => number): void => void (time = now);
export const stageTime = (): number => time();
/** The page's knocker (skin/title.ts), low under the title's own music: its two blows on the shut gate (2026-12-23). */
export function knocks(blows: readonly number[]): void {
  for (const [i, after] of blows.entries()) {
    hand?.play({ sound: "fire.wood", after, rate: 0.45, gain: -15-3*i });
    hand?.play({ sound: "blow.deep", after, rate: 0.7, gain: -17-3*i });
  }
}
