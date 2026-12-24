// A player's own wish at the end of a fight (EvalWeights.wish and `unless`, by `--wish module.path=N` and `--unless module.path=N`): of two wins it takes the one that
// leaves more of what a module shows, where without the wish it takes the one that leaves more health.

import { expect, it } from "vitest";
import type { EncSim, Game, GameState } from "@yard/core";
import { caseId, cloneState, createLog, encSim } from "@yard/core";
import { botOptions, encounterState, evaluate, parseFlags } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

/** The scaffold, whose module shows a light for each energy spent. */
const { defining } = scaffold.rules.mechanics;
const ID = defining.id;
const lit: Game = {
  ...scaffold,
  rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: { ...defining, value: undefined, observe: (es: EncSim) => ({ won: { lights: 3 - es.enc.player.energy } }) } } },
} as unknown as Game;

const won = (energy: number, hp: number): EncSim => {
  const s: GameState = cloneState(encounterState(lit, { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck: [{ card: "scaffold_strike" as never, upgraded: false }], relics: [], flags: [], hp }, 7));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  s.screen.enc.player.energy = energy;
  s.screen.enc.outcome = "victory";
  return encSim({ game: lit, state: s, log: createLog(false) });
};

const weightsOf = (...flags: string[]) => botOptions(parseFlags(["--game", "stub", "--bot", "t2", ...flags]).spec).t2.weights;

it("a win is worth so much more for each of what the module shows, and nothing more without the wish", () => {
  const dark = won(3, 50), bright = won(1, 45), plain = weightsOf(), wishing = weightsOf("--wish", `${ID}.won.lights=4`);
  expect(evaluate(dark, plain) - evaluate(bright, plain)).toBeCloseTo(5);
  expect(evaluate(bright, wishing) - evaluate(dark, wishing)).toBeCloseTo(2 * 4 - 5);
});

it("a win that leaves the module's number at 0 is worth so much less, any other what it was", () => {
  const dark = won(3, 50), bright = won(1, 45), waits = weightsOf("--unless", `${ID}.won.lights=160`);
  expect(evaluate(dark, weightsOf()) - evaluate(dark, waits)).toBeCloseTo(160);
  expect(evaluate(bright, waits)).toBeCloseTo(evaluate(bright, weightsOf()));
});

it("a wish for what the module does not show changes nothing", () => {
  const s = won(1, 45);
  expect(evaluate(s, weightsOf("--wish", `${ID}.won.none=4`, "--wish", "nobody.at.all=4", "--unless", "nobody.at.all=4"))).toBe(evaluate(s, weightsOf()));
});
