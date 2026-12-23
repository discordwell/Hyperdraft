// The arrow somebody chalked (2026-12-22; content/digs.ts `Arrow`; the Chalk): who drew it, which blocks hide a mark that says
// so, and what each swing round it is worth. As likely as not it is true. Both are rolled by the run's seed, so a search
// that plays futures finds it either way until she knows (`Drew`), and one way after.

import type { RunState } from "../../../../packages/core/src/index.ts";
import { rngKeys, rollBelow } from "../../../../packages/core/src/index.ts";
import type { Arrow } from "../../content/digs.ts";
import type { Drew } from "../types.ts";
import { worth } from "./changes.ts";
import type { Dig } from "./digsite.ts";

/** Whether the arrow is true or leads into a den. */
export const arrowIs = (run: RunState, d: Dig): Drew["is"] => d.drew?.is ?? (rollBelow(run.seed, rngKeys.event(run.act, d.stop, "arrow"), 0, 2) === 0 ? "true" : "den");

/** The blocks a mark may be in that she has not broken. */
const unlooked = (d: Dig): number[] => d.site.kinds.flatMap((k, at) => (k === "mark" && !d.dug.includes(at) ? [at] : []));

/** Whether a block she breaks hides a mark: so many of the blocks do as the site says, and those she broke in vain did not. */
export function hidesMark(run: RunState, d: Dig, at: number): boolean {
  const key = rngKeys.event(run.act, d.stop, "marks");
  const roll = new Map(unlooked(d).map((x) => [x, rollBelow(run.seed, key, x, 1_000_000)] as const));
  return [...roll].sort((a, b) => a[1] - b[1] || a[0] - b[0]).slice(0, d.def.arrow?.marks ?? 0).some(([x]) => x === at);
}

/**
 * The worth of each swing round the arrow, in health: the best she could make of the site by starting with it. A look is
 * worth what knowing changes, by the odds that this block holds a mark. `price`: a swing's noise, and the den's owner in
 * the next fight.
 */
export function arrowWorths(run: RunState, d: Dig, a: Arrow, reach: readonly number[], price: { readonly noise: number; readonly waits: number }): ReadonlyMap<number, number> {
  const hoard = worth(run, a.hoard.gives) - price.noise;
  const known = { true: worth(run, a.gives) - price.noise, den: worth(run, { k: "hp", n: -a.bites }) - price.waits - price.noise + Math.max(0, hoard) };
  const blind = (known.true + known.den) / 2;
  const knows = (Math.max(0, known.true) + Math.max(0, known.den)) / 2;
  // With `n` blocks left to look in, every mark is in one of them.
  const look = (n: number): number => {
    const p = Math.min(1, a.marks / n);
    return p * knows + (1 - p) * Math.max(0, blind, n > 1 ? look(n - 1) : 0) - price.noise;
  };
  const rest = unlooked(d).length;
  return new Map(reach.map((at) => {
    const kind = d.site.kinds[at];
    if (kind === "arrow") return [at, d.drew === undefined ? blind : known[d.drew.is]];
    if (kind === "past") return [at, hoard];
    return [at, d.drew === undefined ? look(rest) : -price.noise];
  }));
}
