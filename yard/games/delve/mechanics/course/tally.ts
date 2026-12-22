// The tally (2026-12-22, the foes' rule 11): what each laid card and each thing that stands took from the foes this Work,
// their health and the Guard it struck off. Harm past a foe's last health is not counted, and what Cracks do belongs to
// no card. The King, the Shield-bearer and the Lamp-thief read it, and a foe that needs it reads it here.
//
// It opens as the Work starts, with where each card lies then, so a thing that leaves its block in that Work, or a course
// that grows by it, changes nothing of what was counted. It is gone as Wren's next turn starts, so no save holds one.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import type { CourseState, FoeRef, LaidCard, Tallied } from "../types.ts";
import { COURSE, FROM_HAND } from "../types.ts";

/** The tally of a new Work: every laid card and everything built, each where it lies, with nothing taken yet. */
export function openTally(c: CourseState, row: readonly LaidCard[]): void {
  const at = (x: { readonly uid: number; readonly at: number; readonly width: number }): Tallied => ({ uid: x.uid, at: x.at, width: x.width, took: {} });
  c.tally = { len: c.len, of: [...c.built.map(at), ...row.map(at)] };
}

/**
 * `card` took `n` from `foe` in the Work. One not in the row and not built fired from the hand, and has no block. What a
 * card does in the foes' turn (Buttress hits back) is no part of the Work.
 */
export function credit(es: EncSim, card: number, foe: FoeRef, n: number): void {
  const of = (es.enc.mech?.[COURSE] as unknown as CourseState | undefined)?.tally?.of;
  if (of === undefined || n <= 0 || es.enc.phase === "enemy") return;
  let own = of.find((x) => x.uid === card);
  if (own === undefined) of.push((own = { uid: card, at: FROM_HAND, width: 0, took: {} }));
  own.took[foe] = (own.took[foe] ?? 0) + n;
}

/** What one card took this Work, from `foe` alone or from all of them. */
export const harmOf = (x: Tallied, foe?: FoeRef): number => (foe === undefined ? Object.values(x.took).reduce((a, n) => a + n, 0) : (x.took[foe] ?? 0));

/**
 * How much more the right half of the course did than the left this Work, to any foe; below 0 the left did more. A wide
 * card's harm is shared evenly between its blocks. The middle block of an odd course is in both halves, so in neither.
 */
export function rightOverLeft(c: CourseState): number {
  const t = c.tally;
  if (t === undefined) return 0;
  const side = (block: number): number => Math.sign(2 * block - (t.len - 1));
  return t.of.reduce((sum, x) => sum + (harmOf(x) * Array.from({ length: x.width }, (_, i) => side(x.at + i)).reduce((a, s) => a + s, 0)) / Math.max(1, x.width), 0);
}
