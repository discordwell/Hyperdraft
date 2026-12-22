// The foes of an act the wiki holds back (ask.ts `foldsFrom`) are named on the page a run is planned from only behind a
// press, as they are folded on the wiki: the last act's in every game, and an earlier act's where the game says so.

import { describe, expect, it } from "vitest";
import { game } from "../../../games/mothlight/content/index.ts";
import type { PlanSource } from "../src/plan/core.ts";
import { corePlan } from "../src/plan/core.ts";
import type { RunPlan } from "../src/plan/plan.ts";
import { planFaults } from "../src/plan/plan.ts";

const source: PlanSource = { game, wiki: { title: "Mothlight" }, art: { card: (id) => id, relic: (id) => id } };
const acts = game.content.acts.map((a) => a.act);
const named = Object.values(game.content.cases).map((c) => ({ name: c.name, act: c.act as number }));
/** What the page shows before he opens a drawer; the cards and what they say stand apart. */
const openOf = (plan: RunPlan): string => JSON.stringify([plan.acts.map(({ hidden: _h, ...a }) => a), plan.stops.map(({ hidden: _h, ...s }) => s)]);

describe("who waits in an act the wiki holds back", () => {
  it.each([{ of: "the last act's alone, as every wiki has them" }, { of: "Act 2's too, where the game says so", foldsFrom: 2 }])("stands behind a press: $of", ({ foldsFrom }) => {
    const plan = corePlan({ ...source, ...(foldsFrom === undefined ? {} : { foldsFrom }) });
    const from = foldsFrom ?? acts.at(-1)!;
    expect(planFaults(plan)).toEqual([]);
    const open = openOf(plan);
    for (const act of acts) {
      const shut = (plan.acts[act - 1]!.hidden ?? []).map((h) => h.title);
      expect(shut.some((t) => t.startsWith("Who stands at")), `Act ${act}: ${shut.join(", ")}`).toBe(act >= from);
      expect(shut.includes(act === acts.at(-1) ? "The last boss" : "Its boss"), `Act ${act}: ${shut.join(", ")}`).toBe(act >= from);
    }
    const early = named.filter((c) => c.act < from).map((c) => c.name);
    const late = named.filter((c) => c.act >= from && !early.includes(c.name)).map((c) => c.name);
    expect(late.length).toBeGreaterThan(0);
    for (const name of late) expect(open, `${name} is told openly`).not.toContain(JSON.stringify(name));
    expect(early.some((name) => open.includes(JSON.stringify(name)))).toBe(true);
  });
});
