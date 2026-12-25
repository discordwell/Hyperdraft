// A thing that rolls (Runaway Cart, 2026-12-24): each Work it goes on to the next block it can stand on, and `Built.n` holds
// the blocks it has gone, those it jumped too. Off the end it hits every foe for each of them and is gone (ops/row.ts `roll`;
// foes/index.ts `pushes`, where the Mason pushes it). A file of its own, which reads no op: a foe's rule reads it too.

import type { Built, CourseCardData, CourseOp, CourseState, CourseTuning } from "../../types.ts";
import { bare } from "../foes/stones.ts";
import { sizeAt, standingTier } from "../tiers.ts";

type Roll = Extract<CourseOp, { readonly op: "roll" }>;

/** What a card that rolls hits for by the block; undefined for any other card. */
export const rollOf = (d: CourseCardData): Roll | undefined => d.ops.find((o): o is Roll => o.op === "roll");

/** The blocks frozen now (work.ts `freeBlocks`): those the frost names, then from the last block those nothing stands on. */
function frozen(c: CourseState, held: (block: number) => boolean): ReadonlySet<number> {
  const at = c.rime.at ?? [], on = new Set(at);
  const more = Array.from({ length: c.len }, (_, i) => c.len - 1 - i).filter((b) => !held(b) && !on.has(b)).slice(0, Math.max(0, c.rime.n - at.length));
  return new Set([...on, ...more]);
}

/** The next block right of `at` a thing can roll to, or null, off the end: past what stands, a stone, frost, a gap, and a block a foe holds (`shut`). */
export function rollsTo(c: CourseState, at: number, shut: ReadonlySet<number>): number | null {
  const ice = frozen(c, (b) => shut.has(b) || c.built.some((x) => x.at <= b && b < x.at + x.width));
  for (let b = at + 1; b < c.len; b++) if (bare(c, b) && !shut.has(b) && !ice.has(b)) return b;
  return null;
}

/** The thing goes on to block `to`, or off the end (null), which is a block more too; it leaves the course there. */
export function rollOn(c: CourseState, thing: Built, to: number | null): void {
  thing.n += (to ?? c.len) - thing.at;
  if (to === null) c.built.splice(c.built.indexOf(thing), 1);
  else thing.at = to;
}

/** What it hits every foe for as it leaves, at the tier it last fired at. */
export const rollHits = (thing: Pick<Built, "n" | "tier" | "lift">, roll: Roll, t: CourseTuning): number => thing.n * sizeAt(t, roll.per, standingTier(thing));

/** The Works it takes to roll off, over the blocks nothing is on now: the one that rolls it off is the last. */
export const rollsLeft = (c: CourseState, at: number): number => 1 + Array.from({ length: c.len }, (_, b) => b).filter((b) => b > at && bare(c, b)).length;
