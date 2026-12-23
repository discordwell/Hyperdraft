// The tally read (2026-12-22, the foes' rule 11): what each laid card and each thing that stands took from the foes this
// Work, their health and the Guard it struck off. Harm past a foe's last health is not in it. The Cracks a card lays
// count for it, by the health they take as the foe's turn starts. The foes' part of the Work writes it, hit by hit
// (foes/index.ts), and the Cracks as the Work ends; the King, the Shield-bearer and the Lamp-thief read it.

import type { FoeRef, Tallied } from "../types.ts";

/** What one card took this Work, from `foe` alone or from all of them. */
export const harmOf = (tally: readonly Tallied[], card: number, foe?: FoeRef): number =>
  tally.reduce((sum, h) => (h.card === card && (foe === undefined || h.foe === foe) ? sum + h.health + h.guard : sum), 0);

/**
 * How much more the right half of a course of `len` blocks did than the left this Work, to any foe; below 0 the left did
 * more. A wide card's harm is shared evenly between its blocks. The middle block of an odd course is in both halves, so
 * in neither.
 */
export function rightOverLeft(tally: readonly Tallied[], len: number): number {
  const side = (block: number): number => Math.sign(2 * block - (len - 1));
  return tally.reduce((sum, h) => {
    if (h.block < 0) return sum;
    const sides = Array.from({ length: h.width }, (_, i) => side(h.block + i)).reduce((a, b) => a + b, 0);
    return sum + ((h.health + h.guard) * sides) / h.width;
  }, 0);
}
