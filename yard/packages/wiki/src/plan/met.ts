// How many of several things a run meets by the end of each act of a way, and how often at least one of them: what stands
// over a list for all he has found in it. The page writes it for the whole list along the usual way, and its script
// (browser.ts) again as he searches and as he sets the way, so this file too takes in nothing but types.

import type { Point } from "./odds.ts";
import type { Route } from "./plan.ts";

/** The point each act of a way ends on, among those of `Odds.along`, whose first is what the run opens with. */
export const endsOf = (route: Route): readonly number[] => route.reduce<number[]>((ends, way) => [...ends, (ends.at(-1) ?? 0) + way.length], []);

/** What a run has met of several things: how many of them on average, and how often at least one. */
export type Met = { readonly n: number; readonly any: number };
/** By the end of each act. `each`: the points of every one of them; `any`: those of all of them as one group (`new Odds(plan, ids)`). */
export const metBy = (route: Route, each: readonly (readonly Point[])[], any: readonly Point[], by: "free" | "seen"): readonly Met[] =>
  endsOf(route).map((at) => ({ n: each.reduce((n, points) => n + points[at]![by], 0), any: any[at]![by] }));

/** The two ways a chance is counted, by the words of the press that sets it (`Point`). */
export const COUNTED = { free: "Yours to take", seen: "Seen" } as const;
/** What stands before the count. */
export const metSays = (by: "free" | "seen"): string => `${COUNTED[by]}, on average`;
/** A mean count as a narrow column gives it: "2.1", and from ten on "12". */
export const onAverage = (n: number): string => (n > 0 && n < 0.05 ? "<0.1" : n < 9.95 ? n.toFixed(1).replace(/\.0$/, "") : String(Math.round(n)));
/** A chance as a narrow column gives it; in a sentence it is `percent` (words.ts). */
export const said = (p: number): string => {
  const n = 100 * p;
  return n <= 0 ? "0%" : n < 0.05 ? "<0.1%" : n < 10 ? `${n.toFixed(1).replace(/\.0$/, "")}%` : n > 99.4 && n < 100 ? ">99%" : `${Math.round(n)}%`;
};
