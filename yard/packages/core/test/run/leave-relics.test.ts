// Every relic choice can be left where the game says so (asks delve G2-keepsake-leave, beast T5-trophy-leave; content
// `leaveRelics` "any"): an elite's and a boss's relic choice list `leaveRelic` beside each relic, and leaving takes none.
// Absent, only a prize stop's choice can be left.

import { describe, expect, it } from "vitest";
import type { Game, GameState, RelicId } from "../../src/index.ts";
import { cloneState, legalActions, newRun, seed, step } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const game = noir as unknown as Game;
const any: Game = { ...game, content: { ...game.content, leaveRelics: "any" } };
const { leaveRelics: _, ...asked } = game.content;
const silent: Game = { ...game, content: asked };

/** A run standing on a reward page whose open choice is `choice` of two relics. */
function offered(g: Game, choice: "eliteRelic" | "bossRelic"): GameState {
  const s = cloneState(newRun(g, { seed: seed(2), difficulty: "regular" }));
  const options = Object.keys(g.content.relics).slice(0, 2) as RelicId[];
  return { ...s, screen: { screen: "reward", queue: [{ choice, options }], later: [], followUps: [], bossClosed: false } };
}

describe("a relic choice", () => {
  for (const choice of ["eliteRelic", "bossRelic"] as const) {
    it(`of a ${choice === "eliteRelic" ? "harder fight" : "boss"} can be left, taking none, where the game says every one can`, () => {
      const s = offered(any, choice);
      expect(legalActions(any, s).map((l) => l.action.t)).toContain("leaveRelic");
      const r = step(any, s, { t: "leaveRelic" });
      expect(r.ok && r.state.run.relics).toEqual(s.run.relics);
    });

    it(`of a ${choice === "eliteRelic" ? "harder fight" : "boss"} cannot be left where the game does not say so`, () => {
      const s = offered(silent, choice);
      expect(legalActions(silent, s).map((l) => l.action.t)).not.toContain("leaveRelic");
      expect(step(silent, s, { t: "leaveRelic" }).ok).toBe(false);
    });
  }
});
