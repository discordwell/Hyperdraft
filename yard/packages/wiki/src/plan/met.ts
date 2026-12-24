// What a way brings, summed: how many of several things a run meets by the end of each act and how often at least one of
// them, which stands over a list for all he has found in it, and what its stops pay in all. The page writes the first for
// the whole list along the usual way, and its script (browser.ts) both as he searches and as he sets the way, so this
// file too takes in nothing but types, and the odds.

import { standsAt } from "./odds.ts";
import type { Point } from "./odds.ts";
import type { Pay, Route, RunPlan } from "./plan.ts";

/** The point each act of a way ends on, among those of `Odds.along`, whose first is what the run opens with. */
export const endsOf = (route: Route): readonly number[] => route.reduce<number[]>((ends, way) => [...ends, (ends.at(-1) ?? 0) + way.length], []);

/** What a run has met of several things: how many of them on average, and how often at least one. */
export type Met = { readonly n: number; readonly any: number };
/** By the end of each act. `each`: the points of every one of them; `any`: those of all of them as one group (`new Odds(plan, ids)`). */
export const metBy = (route: Route, each: readonly (readonly Pick<Point, "free" | "seen">[])[], any: readonly Pick<Point, "free" | "seen">[], by: "free" | "seen"): readonly Met[] =>
  endsOf(route).map((at) => ({ n: each.reduce((n, points) => n + points[at]![by], 0), any: any[at]![by] }));

/** The two ways a chance is counted, by the words of the press that sets it (`Point`). */
export const COUNTED = { free: "Yours to take", seen: "Seen" } as const;
/** Where a thing stands in a list that is likeliest first: by its chance; then what no stop offers, from the rarest to the starting deck. */
export const orderOf = (odds: number | undefined, rank: number): number => (odds === undefined ? 2 - rank / 100 : -odds);
/** What stands before the count. */
export const metSays = (by: "free" | "seen"): string => `${COUNTED[by]}, on average`;
/** A mean count as a narrow column gives it: "2.1", and from ten on "12". */
export const onAverage = (n: number): string => (n > 0 && n < 0.05 ? "<0.1" : n < 9.95 ? n.toFixed(1).replace(/\.0$/, "") : String(Math.round(n)));
/** A chance as a narrow column gives it; in a sentence it is `percent` (words.ts). */
export const said = (p: number): string => {
  const n = 100 * p;
  return n <= 0 ? "0%" : n < 0.05 ? "<0.1%" : n < 10 ? `${n.toFixed(1).replace(/\.0$/, "")}%` : n > 99.4 && n < 100 ? ">99%" : `${Math.round(n)}%`;
};

/** What the stops of a way pay in all, each thing on its own in the order he first meets it; `beside`: the stops on it, by name, that may pay what the plan cannot say, and `without`: what else pays there, by the game's name for it (`Stop.mayPay`). */
export type Paid = { readonly pays: readonly Pay[]; readonly beside: readonly string[]; readonly without: readonly string[] };
export function paidAlong(plan: Pick<RunPlan, "acts" | "stops">, route: Route): Paid {
  const sums = new Map<string, Pay>();
  const beside = new Set<string>();
  const without = new Set<string>();
  route.forEach((way, act) => {
    for (const { kind } of way.map(standsAt)) {
      const stop = plan.stops.find((s) => s.id === kind);
      if (stop?.mayPay === true) beside.add(stop.name);
      else if (stop?.mayPay !== undefined) without.add(stop.mayPay);
      for (const p of plan.acts[act]?.pays?.[kind] ?? []) {
        const had = sums.get(p.what) ?? { what: p.what, least: 0, most: 0 };
        sums.set(p.what, { ...had, ...(p.but === undefined ? {} : { but: p.but }), least: had.least + p.least, most: had.most + p.most });
      }
    }
  });
  return { pays: [...sums.values()].filter((p) => p.most > 0), beside: [...beside], without: [...without] };
}
/** That sum in a line or two, then what is not in it: "Pays 245 to 355 gold and 3 to 21 bluesilver ore in all. Unknown stops can pay more, by what you do there." */
export function paidSays({ pays, beside, without }: Paid): string {
  if (pays.length === 0) return "";
  const each = pays.map((p) => `${p.least === p.most ? p.most : p.least === 0 ? `up to ${p.most}` : `${p.least} to ${p.most}`} ${p.what}`);
  const and = (of: readonly string[]): string => (of.length < 2 ? of.join("") : `${of.slice(0, -1).join(", ")} and ${of.at(-1)!}`);
  const all = `Pays ${and(each)} in all${without.length === 0 ? "" : `, not counting ${and(without)}`}.`;
  return [all, ...(beside.length === 0 ? [] : [`${and(beside)} stops can pay more, by what you do there.`]), ...(pays.some((p) => p.but === true) ? ["Some fights pay otherwise, each named under What each stop gives."] : [])].join(" ");
}
