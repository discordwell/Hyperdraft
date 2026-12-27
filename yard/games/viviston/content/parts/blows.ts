// What the parts that answer a blow have in common.

import type { C, Hit } from "../../fight/types.ts";

const past = new WeakMap<Hit["met"], boolean>();
/**
 * A shot of the very foe that stands there though it is not caught, in a Hostage Line, a Dead Ahead or a Keel Clamp: it goes past it, and has hit nothing.
 * One that is caught needs none of them to stand there, and its own blow meets it as it does without them (reported 2026-12-27: the Ambush, caught before the bay it strikes, struck us as soon as one of the hands on it was a Hostage Line).
 * Asked once for each blow: what it does to the hands on that ship may set it loose.
 */
export function passes(c: C, h: Readonly<Hit>): boolean {
  let it = past.get(h.met); if (it !== undefined) return it;
  const f = h.by === h.id ? c.foe(h.id) : undefined;
  it = f !== undefined && !c.caught(f) && c.holders(h.id).some((b) => [b, ...b.learned].some((l) => l.card === "dogLead" || l.card === "deadAhead" || l.card === "breastbone"));
  past.set(h.met, it); return it;
}
/** This part takes the blow whole, unless one like it has it already. Nothing is lost by it, but what a Callus grows by it stays, whichever hand came first (asked for so, 2026-12-24). */
export const meets = (h: Hit, part: string): boolean => {
  if (h.n <= 0 || h.met.has(part)) return false;
  h.met.add(part);
  h.loss = Math.min(0, h.loss);
  h.through = 0;
  return true;
};
