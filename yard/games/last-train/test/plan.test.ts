// The plan as data (bible/plan.ts) against the pack it plans (T4 unit pack): what the plan promises a check counts is
// what the probe pack holds. The pack's cards (the hard setting's junk aside: it is the chassis's, not a card the game
// deals), foes, fights and fittings; the two modules by id; the acts; the routes; the scalers the train's `scales` names;
// the growth systems, the promises and the forks.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PROMISES, plan } from "../bible/plan.ts";
import { EAR_TAG, game } from "../content/index.ts";
import { ROUTES } from "../mechanics/types.ts";

const forks = (JSON.parse(readFileSync(new URL("../bible/forks.json", import.meta.url), "utf8")) as { readonly forks: readonly unknown[] }).forks;

describe("the plan against the probe pack", () => {
  const c = game.content;
  const cards = Object.values(c.cards).filter((d) => d.id !== EAR_TAG.id);

  it("counts the pack's cards (the kinds, the Cinder, the boxcar and the bottles), foes, fights, fittings and acts", () => {
    expect({ cards: plan.counts["cards"], enemies: plan.counts["enemies"], encounters: plan.counts["encounters"], relics: plan.counts["relics"], acts: plan.counts["acts"] }).toEqual({
      cards: cards.length,
      enemies: Object.keys(c.enemies).length,
      encounters: Object.keys(c.cases).length,
      relics: Object.keys(c.relics).length,
      acts: c.acts.length,
    });
  });

  it("names the pack's two modules, its routes, and every card the train's scales gives a count", () => {
    const { defining, risk } = game.rules.mechanics;
    expect(plan.mechanics).toEqual({ defining: defining.id, risk: risk?.id });
    expect(plan.archetypes).toEqual(ROUTES);
    expect(plan.counts["archetypes"]).toBe(ROUTES.length);
    expect(plan.counts["routes"]).toBe(ROUTES.length);
    const scalers = cards.filter((d) => (defining.scales?.(game, d) ?? []).length > 0);
    expect(plan.counts["scalers"]).toBe(scalers.length);
  });

  it("counts its own growth systems, promises and forks", () => {
    expect([plan.counts["growth"], plan.counts["promises"], plan.counts["forks"]]).toEqual([plan.growth?.length, PROMISES.length, forks.length]);
    expect(plan.growth?.length).toBeGreaterThanOrEqual(3);
    expect(plan.promises).toEqual([...PROMISES]);
  });
});
