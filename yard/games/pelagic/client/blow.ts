// How hard a blow is felt, by what it takes: one measure for its picture (board/blows.ts), the time each part of it has
// (beats.tsx) and its sound (audio/cues.ts). A blow has a wind-up, a contact and a consequence (the owner, 2026-12-23);
// a speed or a motion level shortens the three and leaves none out.

import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import type { One } from "../audio/cues.ts";

/** From here on a blow is a heavy one. */
export const HEAVY = 7;

/** How hard, 0 to 1: a nip of 1 is a sixth of it, 3 a third, 8 two thirds, 14 and more all of it. */
export const force = (n: number): number => Math.min(1, Math.max(0, n) / 14) ** 0.7;

/** What a strike of the hunt's takes to draw back and get there, in ms at Normal: `nth` of the same one's in a row, which follow close on one another. */
export const windMs = (n: number, nth: number): number => (nth === 0 ? 440 : 290) + 110 * force(n);
/** The part of that in which it is on its way. */
export const GOES = { first: 0.38, next: 0.46 } as const;
/** What a blow of theirs holds where it lands, and is felt. */
export const feltMs = (n: number): number => 170 + 170 * force(n);
/** How long of that the water holds its breath. */
export const holdMs = (n: number): number => feltMs(n) * (0.2 + 0.16 * force(n));
/** What it takes where it meets one of `n` and goes on past it with what is left of it, to land on the next: it is hardly held up. */
export const throughMs = (n: number): number => holdMs(n) + 190;

/** One of hers draws back and gets there, in ms at Normal: a row of them goes `k` as long each (beats.tsx `pace`). */
export const RUSH = 330;
/** The part of that in which it is on its way. */
export const RUSHES = 0.55;

/** A strike of the hunt's as it draws back and comes: the first of a turn, and each that follows close on it. `ms`: how long each is as it was made. */
const COMES = { first: { sound: "hunt.winds", ms: 460 }, next: { sound: "hunt.comes", ms: 280 } } as const satisfies Record<string, { readonly sound: One; readonly ms: number }>;
/** What is heard of one of hers of `n` that is there in `ms`. */
export const heardGoing = (n: number, ms: number): SoundAsk => ({ sound: "strike.goes" satisfies One, rate: Math.round((RUSH / ms) * 100) / 100, gain: Math.round((force(n) * 8 - 5) * 10) / 10 });
/** What is heard of a strike of `n` of theirs that lands in `ms`: the harder, the louder, and over as it lands. */
export function heardComing(n: number, nth: number, ms: number): SoundAsk {
  const q = nth === 0 ? COMES.first : COMES.next;
  return { sound: q.sound, rate: Math.round((q.ms / ms) * 100) / 100, gain: Math.round((force(n) * 8 - 5) * 10) / 10 };
}
