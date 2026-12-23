// The two halves of what is strongest together are met far apart: a run that finds one in Act 1 has the other still to
// find. Read from runs dealt as the game deals them (packages/wiki's plan), whatever gives a thing: a fight, a stop, the
// Store or the Devil. A half is held back by its own row (content/fittings.ts `from`).

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { rolls } from "../../../packages/wiki/src/plan/held.ts";
import type { Route } from "../../../packages/wiki/src/plan/plan.ts";
import { usualRoute } from "../../../packages/wiki/src/plan/plan.ts";
import { FITTINGS } from "../content/fittings.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { card, fitting } from "../content/keys.ts";
import { wikiData } from "../wiki/index.ts";
import { own } from "../wiki/plan.ts";

/** Each by the keys of its halves. */
const APART: readonly (readonly [FittingKey, FittingKey | CardKey])[] = [
  ["open_gate", "stock_pen"], ["open_gate", "stampede"], ["open_gate", "herd_instinct"], ["open_gate", "brass_bell"], ["open_gate", "calf_bell"],
  ["brass_bell", "buffalo_gun"], ["brass_bell", "crankshaft"], ["bigger_whistle", "ash_hopper"], ["superheater", "steam_hammer"],
];

const source: PlanSource = { game, lastAct: wikiData.lastAct!, wiki: { title: "Last Train" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const thing = (k: FittingKey | CardKey): string => (k in FITTINGS ? `r:${fitting(k as FittingKey)}` : `c:${card(k as CardKey)}`);
const RUNS = 600;

/** What each of so many runs was shown by the end of Act 1. */
function shown(route: Route): readonly ReadonlySet<string>[] {
  return Array.from({ length: RUNS }, (_, run) => {
    const next = rolls(run * 7919 + 17);
    return new Set(deal(run, route, (below) => Math.floor(next() * below)).slice(0, route[0]!.length + 1).flatMap((d) => [...d.free, ...d.sale]));
  });
}

describe("the halves of what is strongest together", () => {
  it.each([
    ["the usual way", usualRoute(plan)],
    ["the way with the most hard fights", plan.acts.map((a) => (a.ways.find((w) => w.name === "Most hard fights") ?? a.ways[0]!).stops)],
  ])("are both shown in Act 1 to one run in forty at most, and one of them to most runs: %s", (_, route) => {
    const runs = shown(route);
    const both = APART.map(([a, b]) => ({ pair: `${a} ${b}`, runs: runs.filter((s) => s.has(thing(a)) && s.has(thing(b))).length }));
    expect(both.filter((p) => p.runs > RUNS / 40)).toEqual([]);
    expect(runs.filter((s) => APART.some(([a, b]) => s.has(thing(a)) || s.has(thing(b)))).length).toBeGreaterThan(RUNS / 2);
  }, 300_000);
});
