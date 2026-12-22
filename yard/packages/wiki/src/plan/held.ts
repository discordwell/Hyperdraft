// The plan's odds held against the game itself: ten thousand runs dealt by the game's own rules along a way, and for
// each thing the share of them that had met it by each act's end, beside the chance the plan page gives (odds.ts). A
// plan that says a rule wrongly, or leaves one out, shows here as a chance that is off.

import { alike, Odds } from "./odds.ts";
import type { Route, RunPlan } from "./plan.ts";
import { usualRoute } from "./plan.ts";

/** What one stop of a dealt run laid before him: what was his to choose or simply given, and what stood for sale. */
export type Dealt = { readonly free: readonly string[]; readonly sale: readonly string[] };

/**
 * One run dealt by the game's own rules along a way: what the run opens with, then each stop, act after act. `run` counts
 * the runs, for the seed. Wherever he may take something he takes any of it: `pick(n)` is a number below n, each as likely.
 * He buys nothing.
 */
export type Deal = (run: number, route: Route, pick: (below: number) => number) => readonly Dealt[];

export type Held = {
  /** Where the plan and the game part, worst first, a line each; none when they agree. */
  readonly apart: readonly string[];
  /** The widest gap between a group of things alike and the plan, in points. */
  readonly widest: number;
};

/** A stream of numbers below 1 that is the same for the same seed (mulberry32). */
export function rolls(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const points = (p: number): string => `${(100 * p).toFixed(1)}%`;

/**
 * Deals the runs and says where they part from the plan. Things alike are held together and must agree within a point;
 * each alone within a point and what so many runs stray by chance.
 */
export function held(plan: RunPlan, deal: Deal, how: { readonly route?: Route; readonly runs?: number } = {}): Held {
  const route = how.route ?? usualRoute(plan);
  const runs = how.runs ?? 10_000;
  // Where each act ends among the points, the run's opening being the first.
  const ends: number[] = [];
  route.reduce((at, way) => (ends.push(at + way.length), at + way.length), 0);
  const met = new Map<string, { readonly seen: number[]; readonly free: number[] }>();
  for (const t of plan.things) met.set(t.id, { seen: ends.map(() => 0), free: ends.map(() => 0) });
  const strange = new Set<string>();
  for (let run = 0; run < runs; run++) {
    const next = rolls(run * 7919 + 17);
    const seen = new Set<string>();
    const free = new Set<string>();
    deal(run, route, (below) => Math.floor(next() * below)).forEach((d, i) => {
      for (const id of d.free) (seen.add(id), free.add(id));
      for (const id of d.sale) seen.add(id);
      ends.forEach((end, act) => {
        if (end !== i) return;
        for (const id of seen) {
          const at = met.get(id);
          if (at === undefined) strange.add(id);
          else at.seen[act]!++;
        }
        for (const id of free) if (met.has(id)) met.get(id)!.free[act]!++;
      });
    });
  }
  const apart: { readonly by: number; readonly line: string }[] = [...strange].map((id) => ({ by: 1, line: `the game dealt ${id}, which is no thing of the plan` }));
  let widest = 0;
  const hold = (name: string, act: number, what: string, said: number, was: number, may: number): void => {
    const by = Math.abs(said - was);
    if (by > may) apart.push({ by, line: `${name}, ${what} by the end of ${plan.acts[act]!.name}: the plan says ${points(said)}, ${runs} runs say ${points(was)}` });
  };
  for (const kind of plan.kinds) {
    const pooled = new Set<string>();
    for (const group of alike(plan, kind.id)) {
      const odds = new Odds(plan, group.ids[0]!).along(route);
      ends.forEach((end, act) => {
        const said = odds[end]!;
        for (const what of ["seen", "free"] as const) {
          const name = what === "seen" ? "seen" : "his to have";
          const was = group.ids.map((id) => met.get(id)![what][act]! / runs);
          const mean = was.reduce((a, b) => a + b, 0) / was.length;
          widest = Math.max(widest, Math.abs(said[what] - mean) * 100);
          hold(`the ${group.ids.length} alike with ${group.ids[0]}`, act, name, said[what], mean, 0.01 + (group.ids.length > 8 ? 0 : stray(said[what], runs * group.ids.length)));
          group.ids.forEach((id, i) => hold(id, act, name, said[what], was[i]!, 0.01 + stray(said[what], runs)));
        }
      });
      group.ids.forEach((id) => pooled.add(id));
    }
    // What the plan says no offer brings, the game must never have dealt.
    for (const t of plan.things) {
      if (t.kind !== kind.id || pooled.has(t.id)) continue;
      const seen = met.get(t.id)!.seen.at(-1) ?? 0;
      if (seen > 0) apart.push({ by: 1, line: `${t.id} is in no pool of the plan, and ${seen} of ${runs} runs met it` });
    }
  }
  return { apart: apart.sort((a, b) => b.by - a.by).map((a) => a.line), widest };
}

/** How far a share of so many runs strays from its chance: hardly ever further (four parts in a hundred thousand). */
const stray = (p: number, runs: number): number => 4.1 * Math.sqrt((p * (1 - p)) / runs);
