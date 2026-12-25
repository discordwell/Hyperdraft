// A fight set up by hand (src/position.ts) is the one that is named.

import { expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { cardName } from "../src/kit-record.ts";
import { stateOf } from "../src/position.ts";
import { game as delve } from "../../../games/delve/content/index.ts";

// 2026-12-23: a crowd that grows with the days was set up as on the first of them.
it("on a later day it has the health that day gives", () => {
  const id = "union_hall_the_last_rally";
  const people = (day: number): number[] => {
    const s = stateOf(noir, { id: "rally", case: id, act: 2, deck: noir.content.starterDeck, day }, 5, "hard");
    return s.screen.screen === "encounter" ? s.screen.enc.enemies.map((e) => e.maxHp) : [];
  };
  const { days } = noir.content.cases[id as never]!.grows!;
  const first = people(days[0]);
  expect(first.length).toBeGreaterThan(0);
  expect(people(days[1]).every((hp, i) => hp > first[i]!)).toBe(true);
});

// 2026-12-24: in the game whose starting cards stand at tier 1, a deck named as a run's row names it was laid with every
// improved card at tier 1, so its fights were played with weaker cards than the runs had.
it("a deck named as a run's row names it holds the cards the run held, tier by tier", () => {
  const start = delve.content.tuning.starterTier!, card = delve.content.starterDeck[0]!, tiers = [0, 1, 2, 3].map((up) => start + up);
  const boss = Object.values(delve.content.cases).find((c) => c.tier === "boss")!.id;
  const state = stateOf(delve, { id: "row", case: boss, deck: tiers.map((tier) => cardName(delve, { card, tier })) }, 5, "hard");
  expect(Object.values(state.run.deck).filter((c) => c.card === card).map((c) => c.tier)).toEqual(tiers);
});
