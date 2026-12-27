// Hands that hang together: a hand on a hand, and so on down to the one that holds something else.

import type { C, Hand } from "../../fight/types.ts";

export const isHand = (id: string): boolean => id[0] === "a";
/** The hand that a chain hangs on: it holds what is no hand. */
const down = (c: C, a: Hand): Hand => {
  let b = a;
  for (let i = 0; i < 60; i++) { const next = c.held(b).flatMap((id) => (isHand(id) ? (c.hand(id) ?? []) : []))[0]; if (next === undefined) return b; b = next; }
  return b;
};
const up = (c: C, first: Hand): readonly Hand[] => {
  const all = [first];
  for (let i = 0; i < all.length && i < 60; i++) for (const b of c.holders((all[i] as Hand).id)) if (!all.includes(b)) all.push(b);
  return all;
};
/** Who hangs with whom, by their places among her hands. It is asked for hundreds of times in every picture and every look ahead, and is the same until somebody takes hold or lets go. */
let known: { readonly who: string; readonly of: Map<string, readonly number[]> } = { who: "", of: new Map() };
const row = (c: C, a: Hand): readonly number[] => {
  const { arms } = c.s; let who = ""; for (const b of arms) who += b.also.length === 0 ? `${b.id}${b.on} ` : `${b.id}${b.on}+${b.also.join("+")} `;
  if (who !== known.who) known = { who, of: new Map() };
  let it = known.of.get(a.id); if (it === undefined) { const first = down(c, a); known.of.set(a.id, (it = up(c, first).map((b) => arms.findIndex((q) => q.id === b.id)))); }
  return it;
};
export const foot = (c: C, a: Hand): Hand => c.s.arms[row(c, a)[0] as number] ?? a;
/** All hands that hang together with this one, the one it hangs on first and the last to join it at the end of the longest way up; none, if it hangs with nobody. */
export const chainOf = (c: C, a: Hand): readonly Hand[] => { const all = row(c, a); return all.length > 1 ? all.map((i) => c.s.arms[i] as Hand) : []; };
/** Whether these two hang together, or this one with any other. */
export const together = (c: C, a: Hand, b: Hand): boolean => { const all = row(c, a); return all.length > 1 && all.some((i) => c.s.arms[i]?.id === b.id); };
/** What the chain holds in the end. */
export const holdsOf = (c: C, a: Hand): string | null => c.held(foot(c, a)).find((id) => !isHand(id)) ?? null;
