// What the plan of a run says (wiki/plan.ts, drawn on the wiki's plan page), held against the game.

import { expect, it } from "vitest";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { planFaults } from "../../../packages/wiki/src/plan/plan.ts";
import { game } from "../content/index.ts";
import { wikiData } from "../wiki/index.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, lastAct: wikiData.lastAct!, wiki: { title: "Last Train" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);

// A player, 23 December: a Pick-up, an Unknown and a Wreck were one question mark.
it("can be drawn, leaves out no card and no fitting, and draws each kind of stop by a sign of its own", () => {
  expect(planFaults(plan)).toEqual([]);
  expect(unplanned(source, plan)).toEqual([]);
  expect(new Set(plan.stops.map((s) => s.sign ?? "")).size).toBe(plan.stops.length);
});

// The owner: the Devil's last act stays hidden before it is reached.
it("keeps Act 3's own fights, the last boss and The Offer shut", () => {
  const shut = [...plan.acts.at(-1)!.hidden!.flatMap((h) => h.lines), "The Offer"];
  const open = JSON.stringify({ ...plan, acts: plan.acts.map(({ hidden: _h, ...a }) => a), stops: plan.stops.map(({ hidden: _h, ...s }) => s) });
  expect(shut.length).toBeGreaterThan(1);
  expect(shut.filter((name) => open.includes(name))).toEqual([]);
});

// A promise: the wiki is true. The plan's odds are 6 points off these runs where they part most; a Wreck said to offer one
// thing too many is 13 off. packages/wiki/src/plan/held.ts deals ten thousand, for a smaller fault.
it("gives the odds that four hundred runs dealt by the game's own rules come to", () => {
  expect(held(plan, coreDeal(source, own), { runs: 400 }).widest).toBeLessThan(9);
});
