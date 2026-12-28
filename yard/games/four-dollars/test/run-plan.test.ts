// What a run of Harrow, 1931 is planned from (wiki/plan.ts): the chances a player reads there, held against runs dealt by the
// game itself. Laying the plan out takes most of the time this file has, for it plays the boards of some hundred runs.

import { expect, it } from "vitest";
import { noir as game } from "../../../packages/content-noir/src/index.ts";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { planFaults } from "../../../packages/wiki/src/plan/plan.ts";
import { own } from "../wiki/plan.ts";

it("the plan of a run says the chances the game deals by, names everything it gives, and keeps the last act's own fights shut", () => {
  const source: PlanSource = { game, wiki: { title: "Harrow, 1931" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
  const plan = corePlan(source, own);
  expect(planFaults(plan)).toEqual([]);
  // Favors nobody owes yet, and the drink a crowd puts in his hand.
  const special = new Set(Object.values(game.content.cards).filter((c) => c.rarity === "special").map((c) => `c:${c.id}`));
  expect(unplanned(source, plan).filter((id) => !special.has(id))).toEqual([]);

  const last = plan.acts.at(-1)!, before = plan.acts.slice(0, -1).flatMap((a) => Object.values(a.who ?? {}).flat().map((w) => w.name));
  const shut = last.hidden!.flatMap((h) => h.lines).filter((name) => !before.includes(name) && !last.name.includes(name));
  const open = JSON.stringify({ ...plan, things: [], acts: plan.acts.map(({ hidden: _h, ...a }) => a), stops: plan.stops.map(({ hidden: _h, ...s }) => s) });
  expect(shut.length).toBeGreaterThan(0);
  expect(shut.filter((name) => open.includes(name))).toEqual([]);

  // The plan leaves the road's finds out and says so (wiki/plan.ts), so the game deals none here.
  const { finds: _, ...economy } = game.content.economy, relics = Object.fromEntries(Object.entries(game.content.relics).map(([id, { found: _, ...r }]) => [id, r]));
  expect(held(plan, coreDeal({ ...source, game: { ...game, content: { ...game.content, economy, relics } } }, own), { runs: 400 }).apart).toEqual([]);
}, 200_000);
