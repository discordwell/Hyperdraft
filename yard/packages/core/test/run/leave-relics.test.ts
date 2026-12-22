// Every relic offered can be left, in every game: a hard fight's and a boss's choice list `leaveRelic` beside each relic,
// and leaving takes none. The owner, 2026-12-22, of gifts with drawbacks: "it would be nice to be able to avoid taking them
// if we desire". It was a line of content a game had to ask for, and three of six had not.

import { describe, expect, it } from "vitest";
import type { Game, GameState, RelicId } from "../../src/index.ts";
import { cloneState, legalActions, newRun, seed, step } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const game = noir as unknown as Game;

/** A run standing on a reward page whose open choice is `choice` of two relics. */
function offered(choice: "eliteRelic" | "bossRelic"): GameState {
  const s = cloneState(newRun(game, { seed: seed(2), difficulty: "regular" }));
  const options = Object.keys(game.content.relics).slice(0, 2) as RelicId[];
  return { ...s, screen: { screen: "reward", queue: [{ choice, options }], later: [], followUps: [], bossClosed: false } };
}

describe("a relic choice", () => {
  it.each([["a hard fight", "eliteRelic"], ["a boss", "bossRelic"]] as const)("of %s can be left, taking none", (_, choice) => {
    const s = offered(choice);
    expect(legalActions(game, s).map((l) => l.action.t)).toEqual(expect.arrayContaining(["takeRelic", "leaveRelic"]));
    const r = step(game, s, { t: "leaveRelic" });
    expect(r.ok && r.state.run.relics).toEqual(s.run.relics);
  });
});
