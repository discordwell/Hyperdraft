// What moves in the place a fight stands in: the bells, the posters, the pots. Each spot names its own (spots.ts `moves`)
// and its set draws them (skin/spots/); whoever holds the trick says how far along one is, from the page or a beat, and
// the stage draws it so on its next frame. Off the 3D, or in a place without that thing, a call does nothing.

import type { Share } from "./shape.tsx";

/** One thing's moment: how far along, or how long it is to take by the stage's own clock; and where, for one that goes to somebody. */
export type Played = { readonly at: number; readonly where?: Share } | { readonly seconds: number; readonly where?: Share };

const now = new Map<string, Played>();

/** Draws the thing `at` of the way through its move, 0 as it rests, 1 done. `where`: the point of the stage it is done at (a man's feet), as shares. */
export function play(name: string, at: number, where?: Share): void {
  now.set(name, where === undefined ? { at } : { at, where });
}

/** Plays the thing's whole move by the stage's clock. A stage that stands still (motion off) shows it done. */
export function run(name: string, seconds: number, where?: Share): void {
  now.set(name, where === undefined ? { seconds } : { seconds, where });
}

/** What was asked of each thing last, for the stage. */
export const asked: ReadonlyMap<string, Played> = now;

/** Every thing at rest: a fight begins. */
export const rest = (): void => now.clear();
