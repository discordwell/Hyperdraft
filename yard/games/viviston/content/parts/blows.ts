// What the parts that answer a blow have in common.

import type { C, Hit } from "../../fight/types.ts";

/** A shot of the very foe that stands there though it is not caught, in a Hostage Line, a Dead Ahead or a Breastbone: it goes past it, and has hit nothing. */
export const passes = (c: C, h: Readonly<Hit>): boolean => h.by === h.id && c.holders(h.id).some((b) => [b, ...b.learned].some((l) => l.card === "dogLead" || l.card === "deadAhead" || l.card === "breastbone"));
/** This part takes the blow whole, unless one like it has it already. Nothing is lost by it, but what a Callus grows by it stays, whichever hand came first (asked for so, 2026-12-24). */
export const meets = (h: Hit, part: string): boolean => {
  if (h.n <= 0 || h.met.has(part)) return false;
  h.met.add(part);
  h.loss = Math.min(0, h.loss);
  h.through = 0;
  return true;
};
