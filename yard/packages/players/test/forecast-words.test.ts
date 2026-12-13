// The text game's forecast line in the game's own words (ask delve A1-forecast-words): it said "HP" and numbered every
// foe, where the game says its own word for health and numbers only a foe with a twin, as the screen's run line and foe
// rows do.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { cloneState, legalActions, newRun, seed, step } from "@yard/core";
import { forecastText } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const game = { ...scaffold, words: { ...scaffold.words, heroHealth: "grit", foeNumbers: "twins" } } as Game;
/** A forecast that takes the step on a copy: enough for its last line. */
const work = (g: Game, s: GameState, payload: string) => {
  const r = step(g, cloneState(s), { t: "endTurn", payload }, { events: true });
  return r.ok ? { events: r.events, after: r.state } : null;
};

describe("the forecast's last line", () => {
  it("says the game's word for health and names a lone foe with no number", () => {
    const s = newRun(game, { seed: seed(1), difficulty: "regular" });
    const end = legalActions(game, s).find((l) => l.action.t === "endTurn")!;
    const last = forecastText(game, s, end.key, work).find((l) => l.includes("After it:"));
    expect(last).toMatch(/After it: grit \d+\/\d+; foes Scaffold Dummy \d+\/\d+\./);
  });
});
