// Nothing is heard twice alike in a row: a sound is played a little faster or slower than it was the last time. What would
// be wrong at another pitch has takes instead, two at the least, which the player gives in turn.

import type { Sound } from "./sounds.ts";

/** What has notes of the song in it, which would be out of tune with the bed. */
const TUNED: ReadonlySet<Sound> = new Set<Sound>(["letGo", "wound", "drifts", "shut", "seal", "eat", "grow", "aboard", "home", "day", "word", "choice", "absolute"]);
/** Those, and the Court's: its one tone is the same in every sound and every bed. A fruit of the Orchard is known by its note. And the doors of her back, whose ten strikes are seen: faster or slower, the last of them would be 70 ms beside its leaf (2026-12-23). */
export const steady = (id: Sound): boolean => TUNED.has(id) || id.endsWith(".court") || id.startsWith("doors.") || id.startsWith("fruit.") || id.startsWith("appeal.") || id.startsWith("sentence.");

/** The slowest and the fastest, and how far a sound is from the last time at the least: half a semitone. */
const LOW = 0.95, HIGH = 1.05, APART = 0.025;
/** Within one moment it is the same, for the shell makes one sound of two that are alike. ms */
const MOMENT = 40;
const last = new Map<Sound, { readonly at: number; readonly rate: number }>();
const within = (rate: number): number => Math.max(LOW, Math.min(HIGH, rate));
/** How fast this is played that is asked for at `rate`, so many ms from now. */
export function varied(id: Sound, rate: number = 1, after: number = 0, now: number = performance.now() + after): number {
  if (steady(id)) return rate;
  const was = last.get(id);
  if (was !== undefined && Math.abs(now - was.at) < MOMENT) return was.rate;
  let by = 1;
  if (was !== undefined) {
    // Anywhere but near the last time: what is left under it, and over it.
    const there = was.rate / rate, under = within(there - APART) - LOW, over = HIGH - within(there + APART), at = Math.random() * (under + over);
    by = at < under ? LOW + at : HIGH - (under + over - at);
  }
  last.set(id, { at: now, rate: rate * by });
  return rate * by;
}
