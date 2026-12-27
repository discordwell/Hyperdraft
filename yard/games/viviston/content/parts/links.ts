// Hands that hang together: a hand on a hand, and so on down to the one that holds something else.

import type { C, Hand } from "../../fight/types.ts";

export const isHand = (id: string): boolean => id[0] === "a";
/** The hand that a chain hangs on: it holds what is no hand. */
export const foot = (c: C, a: Hand): Hand => {
  let b = a;
  for (let i = 0; i < 60; i++) { const next = c.held(b).flatMap((id) => (isHand(id) ? (c.hand(id) ?? []) : []))[0]; if (next === undefined) return b; b = next; }
  return b;
};
/** All hands that hang together with this one, the one it hangs on first and the last to join it at the end of the longest way up; none, if it hangs with nobody. */
export const chainOf = (c: C, a: Hand): readonly Hand[] => {
  const all = [foot(c, a)];
  for (let i = 0; i < all.length && i < 60; i++) for (const b of c.holders((all[i] as Hand).id)) if (!all.includes(b)) all.push(b);
  return all.length > 1 ? all : [];
};
/** Whether these two hang together, or this one with any other. Asked for every hand many times a picture: with 21 in one chain the whole of it, told anew each time, took half of that (2026-12-27). */
export const together = (c: C, a: Hand, b: Hand): boolean => (a.id === b.id ? c.held(a).some(isHand) || c.holders(a.id).length > 0 : foot(c, a).id === foot(c, b).id);
/** What the chain holds in the end. */
export const holdsOf = (c: C, a: Hand): string | null => c.held(foot(c, a)).find((id) => !isHand(id)) ?? null;
