// What moves in the place a fight stands in: the bells, the posters, the pots. Each spot names its own (spots.ts `moves`)
// and its set draws them (skin/spots/); whoever holds the trick says how far along one is, from the page or a beat, and
// the stage draws it so on its next frame. Off the 3D, or in a place without that thing, a call does nothing.

import type { Share } from "./shape.tsx";

/** Where on the stage a thing's move is done, as shares: at somebody's feet, and then `high`, how high he is. */
export type Where = Share & { readonly high?: number };

/** One thing's moment: how far along, or how long it is to take by the stage's own clock, from where to where; and where, for one that goes to somebody. */
export type Played = { readonly at: number; readonly where?: Where } | { readonly seconds: number; readonly from: number; readonly to: number; readonly where?: Where; /** How long ago it was due, ms at Normal, asked as it is first drawn. */ readonly since?: () => number };

const now = new Map<string, Played>();
const hear = new Set<() => void>();

/** Draws the thing `at` of the way through its move, 0 as it rests, 1 done. `where`: the point of the stage it is done at (a man's feet), as shares. */
export function play(name: string, at: number, where?: Where): void {
  now.set(name, where === undefined ? { at } : { at, where });
  for (const f of hear) f();
}

/** For what the page writes of a thing: how far along the stage was told to have it (`farOf`), so that both turn at one moment. */
export const onPlay = (f: () => void): (() => void) => (hear.add(f), () => void hear.delete(f));
export const farOf = (name: string): number | null => ((x) => (x !== undefined && "at" in x ? x.at : null))(now.get(name));

/**
 * Plays the thing's move by the stage's clock till it is `to` of the way through: on from where it stands, or down where it stands past that; what has gone all the way begins again. A stage that stands still (motion off) shows it there.
 * `since`: how long ago it was due. Regression (filmed, 2026-12-25): it began when the page had been written, and what fell on her was still over her head as she was hit by it.
 */
export function run(name: string, seconds: number, where?: Where, to = 1, since?: () => number): void {
  const last = now.get(name), stood = last === undefined ? 0 : "at" in last ? last.at : last.to;
  const way = { seconds, from: stood === to ? 0 : stood, to, ...(since === undefined ? {} : { since }) };
  now.set(name, where === undefined ? way : { ...way, where });
}

/** What was asked of each thing last, for the stage. */
export const asked: ReadonlyMap<string, Played> = now;

/** Every thing at rest: a fight begins. */
export function rest(): void {
  now.clear();
  chalked.struck = null;
  for (const f of hear) f();
}

/**
 * How the chalk on the thing the trick is done to stands (skin/chalk.ts): not there, where the place has no trick; as it was left; awake, while the line
 * in her hand would do the trick; wiped across, once it can't be done any more; done.
 */
export type Chalk = "off" | "plain" | "lit" | "gone" | "done";

/** The same for the stage: `struck` is new each time the trick is done. */
export const chalked: { state: Chalk; struck: object | null } = { state: "off", struck: null };

export function chalk(state: Chalk): void {
  chalked.state = state;
}

/** The trick is done: the chalk is struck through. */
export function strike(): void {
  chalked.struck = {};
}
