// The measuring player uses the run's growth (growth.ts; WHY.md ask 2), and a game tells its players what the run's
// resource is worth (core Tuning.runWorth, Mechanic.value's runWorth). The second game's shipped expert priced its ore
// at the leaf's one-step price, raised its cards 3 times a run against a person's 16, took no card, and won 0 of 200
// Hard runs against the person's 2 of 5: the reading fails such a player.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { caseId, encSim, createLog, mechValue } from "@yard/core";
import { NO_CONTEXT, NO_GROWTH, RUN_DEFAULTS, T2_DEFAULTS, encounterState, growthSide, judgeGrowth, leafValue, makeBot, newStats, peopleRuns, playMeasuredRun, runGrowthOf, wilsonLow } from "../src/index.ts";
import type { CairnState } from "./contract/fixture.ts";
import { cairn, fixture, stackOf, stateOf } from "./contract/fixture.ts";

const DIR = fileURLToPath(new URL("./fixtures/runlogs-growth", import.meta.url));

describe("a run's growth, read from its action keys", () => {
  it("counts each kind; the skip apart; nothing in a fight", () => {
    expect(runGrowthOf(["takeCard:a", "skipCard", "mech:course:raise:7", "mech:course:raise:8", "upgrade:3", "buyCard:b", "tradeCard:c:5", "removeCard:4", "takeRelic:r", "endTurn:1,2", "play:3"])).toEqual({ taken: 1, skipped: 1, bought: 1, traded: 1, removed: 1, upgraded: 1, hub: 2, relics: 1 });
  });

  it("a person's runs: finished, played by a human, of the game and the difficulty", () => {
    const runs = peopleRuns(DIR, "grower", "hard");
    expect(runs.map((r) => r.result)).toEqual(["won", "lost", "won"]);
    const side = growthSide("a person", runs);
    expect([side.runs, side.won, side.use.hub]).toEqual([3, 2, 3]);
    expect(side.acts).toBeCloseTo(17 / 3, 9);
    expect(peopleRuns(DIR, "grower", "regular")).toHaveLength(1);
    expect(peopleRuns(`${DIR}/none`, "grower", "hard")).toEqual([]);
  });

  // The HT check: the owner's runs of the second game were of a build nobody won on any more, and sim:growth read them
  // beside today's player as if they were of the same game.
  it("a person's runs of the build the player is read on, and no other, the rest counted", () => {
    const same = peopleRuns(DIR, "grower", "hard", "b1");
    expect(same.map((r) => r.result)).toEqual(["won", "won"]);
    expect(same.other).toBe(1);
    expect(peopleRuns(DIR, "grower", "hard", "another build")).toHaveLength(0);
  });

  it("a sim run records its growth: the run policy's acts between fights", () => {
    const row = playMeasuredRun(fixture, 4, makeBot(fixture, { bot: "greedy" }), newStats(), RUN_DEFAULTS);
    expect(row.growth).toBeDefined();
    expect(row.growth!.taken + row.growth!.skipped).toBeGreaterThan(0);
  });
});

describe("the reading", () => {
  const person = growthSide("a person", peopleRuns(DIR, "grower", "hard"));
  const bot = (won: number, hub: number) => growthSide("the expert", Array.from({ length: 100 }, (_, i) => ({ result: i < won ? "won" : "lost", growth: { ...NO_GROWTH, hub } })));

  it("fails a player that wins less than the person did, by the person's rate's lower bound", () => {
    const r = judgeGrowth("grower", "hard", bot(0, 6), person);
    expect(r.verdict).toBe("player");
    expect(r.reasons).toHaveLength(1);
    expect(r.reasons[0]).toContain("won 0 of 100 runs");
    expect(wilsonLow(2, 3)).toBeGreaterThan(0.2);
  });

  it("fails a player that uses under half the person's growth a run, naming each kind", () => {
    const r = judgeGrowth("grower", "hard", bot(60, 1), person);
    expect(r.verdict).toBe("player");
    expect(r.reasons[0]).toContain("hub 1.0 against 3.0");
  });

  it("trusts a player that wins and grows as the person does; is blind without the person's runs", () => {
    expect(judgeGrowth("grower", "hard", bot(60, 6), person).verdict).toBe("trusted");
    expect(judgeGrowth("grower", "hard", bot(60, 6), null).verdict).toBe("blind");
  });
});

describe("a game tells its players what the run's resource is worth (Tuning.runWorth)", () => {
  // The cairn's stones stacked are carried out of the fight, and its height is paid in gold: the run's resource.
  const s0 = encounterState(fixture, { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck: ["scaffold_strike", "scaffold_guard", "scaffold_guard", "scaffold_strike", "scaffold_guard"].map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 }, 7);
  const at = (runWorth: number): Game => ({ ...fixture, content: { ...fixture.content, tuning: { ...fixture.content.tuning, runWorth } } });

  it("the leaf prices the module's carry at the game's runWorth times its own price", () => {
    const es = encSim({ game: at(3), state: s0, log: createLog(false) });
    stateOf<CairnState>(es, cairn).stacked = 4;
    const three = mechValue(es);
    const one = mechValue(encSim({ game: fixture, state: s0, log: createLog(false) }));
    expect(three).toBeCloseTo(3 * one, 9);
    expect(one).toBeGreaterThan(0);
  });

  it("a player that prices the carry higher stacks more of it: the run's growth bought over the fight's blow", () => {
    const stones = (g: Game) => {
      const p = leafValue(g, s0, T2_DEFAULTS.weights, { steps: 0 }, false, NO_CONTEXT, 10).payload;
      return stackOf(p)!.filter((u) => s0.run.deck[u]!.card === "scaffold_guard").length;
    };
    expect(stones(at(0))).toBeLessThan(stones(at(40)));
  });
});
