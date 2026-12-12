// A module names an end of the turn by what it would do now (ask beast T4-door-heads: "End turn: shut the door on two"):
// core observe's endTurnNames hands the payload's name the fight under way.

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { legalActions, newRun, observe, seed, step } from "@yard/core";
import { fixture } from "./contract/fixture.ts";

const defining = fixture.rules.mechanics.defining;
/** The fixture's cairn, its end of the turn named with the fight's turn and how many foes stand. */
const told: Game = {
  ...fixture,
  rules: {
    ...fixture.rules,
    mechanics: {
      ...fixture.rules.mechanics,
      defining: { ...defining, endTurn: { ...defining.endTurn!, name: (p, card, fight) => (fight === undefined || fight.state.screen.screen !== "encounter" ? "no fight" : `on turn ${fight.state.screen.enc.turn} with ${fight.state.screen.enc.enemies.length} standing`) } },
    },
  },
};

describe("an end of the turn named by the fight under way", () => {
  it("is given the fight on a fight's page, and the module names what the press does now", () => {
    let s = newRun(told, { seed: seed(3), difficulty: "regular" });
    for (let i = 0; i < 200 && s.screen.screen !== "encounter"; i++) {
      const r = step(told, s, legalActions(told, s)[0]!.action, { events: false });
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
    expect(s.screen.screen).toBe("encounter");
    const names = Object.values(observe(told, s).endTurnNames ?? {});
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n).toMatch(/^on turn 1 with \d+ standing$/);
  });
});
