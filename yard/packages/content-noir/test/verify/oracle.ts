// An independent oracle for rules 26, 27, 28 and 29: brute force over where
// each spent symbol goes, written from the rules alone, not from place.ts.

import type { Sym } from "@yard/core";

export type OStep = { accepts: Sym[]; count: number; placed: number };
export type OSym = Sym | "wild";

/** Rule 27's score of the best placement: steps finished, then progress on the step left current. */
export function bestPlacement(steps: OStep[], pool: OSym[]): { filled: number; progress: number; used: number } {
  const k = steps.length;
  let best = { filled: -1, progress: -1, used: 0 };
  const dest = new Array<number>(pool.length).fill(k);
  const recurse = (i: number): void => {
    if (i === pool.length) {
      const counts = new Array<number>(k).fill(0);
      for (const d of dest) if (d < k) counts[d]! += 1;
      // Rule 31/33: a step gets symbols only once every step before it is full.
      let filled = 0;
      while (filled < k && steps[filled]!.placed + counts[filled]! >= steps[filled]!.count) filled++;
      for (let j = filled + 1; j < k; j++) if (counts[j]! > 0) return;
      for (let j = 0; j < k; j++) if (steps[j]!.placed + counts[j]! > steps[j]!.count) return;
      const progress = filled < k ? steps[filled]!.placed + counts[filled]! : 0;
      const used = counts.reduce((a, b) => a + b, 0);
      if (filled > best.filled || (filled === best.filled && progress > best.progress)) best = { filled, progress, used };
      return;
    }
    const s = pool[i]!;
    for (let d = 0; d <= k; d++) {
      if (d < k && s !== "wild" && !steps[d]!.accepts.includes(s)) continue;
      dest[i] = d;
      recurse(i + 1);
    }
    dest[i] = k;
  };
  recurse(0);
  return best;
}

/** Rule 26: wilds from the kinds of non-wild symbols shown. */
export function hunch(cards: OSym[][]): number {
  const kinds = new Set<string>();
  for (const c of cards) for (const s of c) if (s !== "wild") kinds.add(s);
  return kinds.size >= 5 ? 2 : kinds.size === 4 ? 1 : 0;
}

/** Rules 26-29 for one end of turn: Hunch, placement, then the Floor. */
export function endOfTurn(steps: OStep[], cards: OSym[][]): { filled: number; progress: number } {
  const pool: OSym[] = [...cards.flat(), ...new Array<OSym>(hunch(cards)).fill("wild")];
  const first = bestPlacement(steps, pool);
  if (first.used > 0 || cards.length < 2) return first;
  // Rule 28 (ruling 10): with nothing placed the first step is the open one, and a symbol a later step takes is held,
  // which is something on the case, so no Floor.
  if (pool.some((s) => steps.slice(1).some((st) => st.placed < st.count && (s === "wild" || st.accepts.includes(s))))) return first;
  // Rule 29: nothing went onto the case, so 1 wild is placed on it.
  return bestPlacement(steps, ["wild"]);
}
