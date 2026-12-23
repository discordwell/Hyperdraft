// The arithmetic of a number that counts (numbers.ts): when one does, for how long, and what it shows on the way. Nothing
// here reads a page.

import type { ReplayProgress, Settings } from "../game.ts";
import { levelOf } from "../stage/level.ts";
import { speedFactor } from "../stage/timing.ts";

/** How long a number counts at Normal, in ms: `each` for every one it changes by, and `most` in all. */
export type Counts = { readonly each: number; readonly most: number };
export const COUNTS: Counts = { each: 45, most: 300 };

/** What a page draws this soon after a step of the game, in ms, that step changed. */
const STEP_MS = 100;

/**
 * A game's counts (`GameClient.counts`) at the player's settings and by the replay that runs; null where a number stands at
 * once, as on a page that draws no two frames of the longest count (`tooSlow`, stage/clock.ts `tooSlowFor`).
 */
export function countsOf(own: false | Partial<Counts> | undefined, settings: Pick<Settings, "motion" | "speed">, now: { readonly replay: Pick<ReplayProgress, "factor" | "rate"> | null; readonly sinceStep: number; readonly tooSlow: (ms: number) => boolean }): Counts | null {
  const k = speedFactor[settings.speed];
  if (own === false || k === 0 || levelOf(settings.motion) === "off" || (now.replay === null && now.sinceStep > STEP_MS)) return null;
  const by = now.replay === null ? k : now.replay.factor / (now.replay.rate ?? 1);
  const c = { ...COUNTS, ...own };
  if (now.tooSlow(c.most * by)) return null;
  return { each: c.each * by, most: c.most * by };
}

/** A whole number as a page writes one, and the mark before it. */
export type Whole = { readonly mark: string; readonly n: number };

/** The whole number that is all of a text; null for any other words. */
export function wholeOf(says: string): Whole | null {
  const m = /^([-+−×]?)(\d{1,7})$/.exec(says);
  return m === null ? null : { mark: m[1]!, n: Number(m[2]) };
}

/** What a count from `a` to `b` shows `f` of the way (0 to 1): never `a` again, quick at first, and `b` at the end. */
export function countAt(a: number, b: number, f: number): number {
  const way = 1 - (1 - Math.min(1, Math.max(0, f))) ** 2;
  return a + Math.sign(b - a) * Math.max(1, Math.round(Math.abs(b - a) * way));
}
