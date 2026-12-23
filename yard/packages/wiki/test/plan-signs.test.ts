// The signs a game's map draws its stops by, on the plan of a run (src/plan/core.ts `OwnPlan.signs`): a game states them by
// the map's own kinds, and the plan's stops, which are fewer, each wear the one the map shows there. How the page draws
// them: plan-page.test.ts.

import { describe, expect, it } from "vitest";
import { LAST_STOP, UNKNOWN_STOP } from "@yard/core";
import { game } from "../../../games/beast/content/index.ts";
import { own } from "../../../games/beast/wiki/plan.ts";
import type { PlanSource } from "../src/plan/core.ts";
import { corePlan } from "../src/plan/core.ts";
import { BOSS } from "../src/plan/core-stops.ts";

const source: PlanSource = { game, wiki: { title: "Everybody Back In" }, art: { card: (id) => id, relic: (id) => id } };
const { kinds } = game.content.map!;

describe("a game's own signs on the plan of a run", () => {
  const signs = Object.fromEntries([...Object.keys(kinds), LAST_STOP, UNKNOWN_STOP].map((kind) => [kind, `<g id="${kind}"/>`]));
  const stops = corePlan(source, { ...own, signs }).stops;

  it("stand at every stop: the last fight by the map's own, and what the map hides by its one sign", () => {
    const hidden = Object.keys(kinds).filter((k) => kinds[k]!.hidden === true);
    expect(hidden.length).toBeGreaterThan(0);
    for (const s of stops) expect([s.name, s.sign]).toEqual([s.name, signs[s.id === BOSS ? LAST_STOP : hidden.includes(s.id) ? UNKNOWN_STOP : s.id]]);
  });

  it("are left out where the game states none", () => {
    expect(corePlan(source, own).stops.filter((s) => s.sign !== undefined)).toEqual([]);
  });
});
