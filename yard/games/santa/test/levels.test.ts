// The list after nights won (content/levels.ts). A line that names a number the pack no longer has, or sets one to what it is already, throws as
// the next night begins, and only for who has won: nobody else would see it.

import { expect, it } from "vitest";
import { gameForRun, legalActions, newRun, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { LINES, tuningAfter } from "../content/levels.ts";

it("a night begins under every line of the list, with all the lines above it", () => {
  const base = game.content.economy;
  for (let won = 0; won <= LINES.length + 1; won++) {
    const state = newRun(game, { seed: seed(5), difficulty: "regular", tuning: tuningAfter(won) }), under = gameForRun(game, state.run), eco = under.content.economy;
    expect(legalActions(under, state).length).toBeGreaterThan(0);
    expect(eco.restHeal < base.restHeal).toBe(won >= 2);
    expect(state.run.hp < base.maxHp).toBe(won >= 4);
    expect(under.content.enemies["heisenbug" as never]!.hp > game.content.enemies["heisenbug" as never]!.hp).toBe(won >= 3);
  }
});
