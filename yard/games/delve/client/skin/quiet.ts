// The page's music in the game's own hand. The quiet after a fight's last blow (2026-12-23): its music ends with the blow that fells a boss, with the one that fells
// the last foe of any other fight, and with the one that fells her. What falls is heard alone, and the next page's music
// begins as that page comes. The track played on, fast drums and all, over the fall and after it.

import type { BedHand, SoundAsk } from "../../../../packages/shell/src/game.ts";
import type { DelveSound } from "../../audio/cues.ts";
import { NEARS } from "../foe-looks.ts";

/** How long (ms) the music takes to go: with the blow, and no click. */
const GOES = 180;
let hand: BedHand | null = null;

/** The page's music, given once as its sound is installed (audio.ts `bedHand`); none where nothing is heard. */
export const takeBeds = (given: BedHand): void => void (hand = given);
export const endMusic = (): void => hand?.end(GOES);
/** The page after a fight asks for its act's music as the fight did, and what is over stays over while it is asked for: it begins again as that page has come. */
export const nextMusic = (): void => queueMicrotask(() => hand?.again());
/** And as a page comes that has nothing to play yet. */
const noMusic = (): void => queueMicrotask(() => hand?.end(0));
let climb: "under" | "up" | null = null;
/**
 * Where a run's last page is that climbs out of her dig (climb.tsx): "under" the grass, "up", or gone (null). 2026-12-23, as
 * asked: "The climb is heard: her steps on the ladders …, with the wind of the meadow coming as the grass comes. Nothing sad
 * on top." So its music begins once she is up, and the loss has no sound of its own there; the win (`won`) has its own then.
 */
export function climbs(at: typeof climb, won = false): void {
  const was = climb;
  climb = at;
  if (was !== "under" || at === "under") return;
  if (won) hand?.play({ sound: "run.won" });
  nextMusic();
}
export const climbing = (): typeof climb => climb;
/** The music of the page after a fight. */
export const musicAfter = (): void => (climb === "under" ? noMusic() : nextMusic());
let hush: { readonly act: number; readonly from: number; readonly ends: ReturnType<typeof setTimeout> } | null = null;
/**
 * The quiet before the boss of `act` (foe-looks.ts `NEARS`), as the page of his fight comes: whatever plays goes, and his music
 * begins with him (`bossComes`), or by itself where he comes unseen.
 */
export function bossNears(act: number): void {
  const quiet = NEARS[act - 1];
  if (quiet === undefined) return;
  if (hush !== null) clearTimeout(hush.ends);
  hand?.end(GOES);
  hush = { act, from: performance.now(), ends: setTimeout(bossComes, quiet.ms * 1.5) };
}
/** The act whose boss is on his way in that quiet, and how long it has been (ms), or null. */
export const nearing = (): { readonly act: number; readonly gone: number } | null => (hush === null ? null : { act: hush.act, gone: performance.now() - hush.from });
export function bossComes(): void {
  if (hush === null) return;
  clearTimeout(hush.ends);
  hush = null;
  hand?.again();
}
/** One of the sounds of Wren near death (skin/hurt.ts `heardAt`). */
export const nearDeath = (sound: DelveSound): void => hand?.play({ sound });
/** What a foe is heard by at a moment that the stage has and no beat (stage.ts `homeward`, `boardOn`). */
export const hearFoe = (ask: SoundAsk): void => hand?.play(ask);
/** What lives at the stall, as it is seen to stir (stall-life.tsx). */
export const stirs = (ask: { readonly sound: DelveSound; readonly rate?: number; readonly gain?: number }): void => hand?.play(ask);
/** The time (ms) of the fight's stage, by which she is seen to breathe (skin/theatre.tsx gives it). */
let time = (): number => performance.now();
export const keepsTime = (now: () => number): void => void (time = now);
export const stageTime = (): number => time();
/** How far the title's music steps back under a knock (dB), and how long before it, ms. */
const STEPS_BACK = { dB: 12, before: 50 } as const;
/**
 * The page's knocker (skin/title.ts): its two blows on the shut gate, the first in `blows[0]` ms. 2026-12-23, as asked: "It is
 * what starts everything, so let it be heard for what it is: at least 6 dB over the title's bed". It lay 2 to 22 dB under it, as the harp played.
 */
export function knocks(blows: readonly number[]): void {
  for (const [i, after] of blows.entries()) {
    hand?.sink(STEPS_BACK.dB, Math.max(0, after-STEPS_BACK.before));
    hand?.play({ sound: "gate.knock", after, gain: -i, dip: STEPS_BACK.dB });
  }
}
