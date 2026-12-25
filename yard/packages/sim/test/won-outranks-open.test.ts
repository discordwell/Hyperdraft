// A won encounter outranks every state of it that has not ended (teeth, 2026-12-07). The fight tool's expert stalled in
// the Ledger Cage: once only a way out was left (the case ends with the Ragman since 2026-12-22), it played every card into the Ragpickers that come back each
// time the room clears (rule 182) and spent nothing, Lead Pipe paying 2 Grit a kill, to the turn cap (Grit 228 on turn
// 32), because an open state's Grit, 2 a stack in the evaluation, outgrew a win's 150. The repro is break-unlucky's run
// D build on extra loose, Hard.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import { evaluate } from "../src/eval.ts";
import { simIn } from "../src/model.ts";
import { EVAL_WEIGHTS, applyOverrides, fightState, loadGame, makeBot, mix, NOIR, parseFlags, publicModel, underTheWin } from "../src/index.ts";

/** break-unlucky's run D (dev seed 1000619, extra loose), as it left Act 1's day 11. */
const RUN_D = {
  deck: [
    ...["jab", "jab", "duck", "duck"].map((card) => ({ card, upgraded: false })),
    { card: "rough_up", upgraded: true },
    ...["snoop", "sweet_talk", "shot_of_rye", "case_file", "gumshoe", "hangover"].map((card) => ({ card, upgraded: false })),
    ...["bad_temper", "jimmy", "iron_jaw"].map((card) => ({ card, upgraded: true })),
    ...["needle_beer", "pick_the_lock", "dutch_courage", "needle_beer", "cross_reference", "the_long_con"].map((card) => ({ card, upgraded: false })),
  ],
  relics: ["matchbook", "sleeve_holdout", "lead_pipe"],
};

describe("a won encounter outranks every open state of it (the fight tool's stall)", () => {
  it("an open state's value keeps its order and stays under a win with its HP", () => {
    const win = EVAL_WEIGHTS.win + 60;
    const values = [-500, 0, 100, 150, 180, 209, 260, 400, 600];
    const bent = values.map((v) => underTheWin(v, win));
    expect(bent.slice(0, 4)).toEqual(values.slice(0, 4));
    for (let i = 1; i < bent.length; i++) expect(bent[i]!).toBeGreaterThan(bent[i - 1]!);
    // Grit 228 at 2 a stack, and past where doubles can tell values apart: never at the win.
    expect([...bent, underTheWin(2000, win), underTheWin(1e9, win)].every((v) => v <= win - 1)).toBe(true);
  });

  // 2026-12-23, the Beast's Machine Room: the cage states no worth for a won fight, and was worth 1645 with the fight open and
  // 4.5 with it won. The strongest player stood behind 741 bars and ended 95 turns without a card, where one card won.
  // Stays: the Beast's Machine Room: 95 turns without a card, 23 December 2026.
  it("an open fight stays under a win however much its modules make of what stands in it, where they state no worth for a won one", async () => {
    const noir = await loadGame(NOIR);
    const { wonValue: _none, ...defining } = noir.rules.mechanics.defining;
    const { risk: _off, ...mechanics } = noir.rules.mechanics;
    const game: Game = { ...noir, rules: { ...noir.rules, mechanics: { ...mechanics, defining: { ...defining, value: (es) => (es.enc.outcome === null ? 1645 : 4.5) } } } };
    const open = simIn(game, fightState(game, { seed: 1, difficulty: "hard", build: RUN_D, hp: 56, day: 11, flags: [], caseId: "the_ledger_cage" }));
    expect(evaluate(open)).toBeLessThan(evaluate({ ...open, enc: { ...open.enc, outcome: "victory" } }));
  });

  it("the expert spends the key that closes the Ledger Cage, though Lead Pipe's Grit keeps growing", async () => {
    const flags = parseFlags(["--skill", "expert", "--hard"]);
    const game = applyOverrides(await loadGame(NOIR), flags.overrides);
    const bot = makeBot(game, flags.spec);
    // Sample 3 of the fight tool's run D boards: the shipped evaluation was still in the Cage on turn 32.
    let state: GameState = fightState(game, { seed: mix(1000619, 4, "the_ledger_cage".length), difficulty: "hard", build: RUN_D, hp: 70, day: 11, flags: ["word_out", "ragman_paying"], caseId: "the_ledger_cage" });
    let ended: number | null = null;
    for (let i = 0; i < 4000 && state.screen.screen === "encounter"; i++) {
      const obs = observe(game, state);
      if (obs.screen.view !== "encounter") break;
      const enc = obs.screen;
      if (enc.turn > 12) break;
      ended = enc.turn;
      const d = bot.decide(obs, publicModel(game, state));
      const legal = legalAction(game, state, d.key)!;
      const r = step(game, state, legal.action, { events: false });
      if (!r.ok) throw new Error("rejected");
      state = r.state;
    }
    expect(state.screen.screen).not.toBe("encounter");
    expect(state.run.lastEncounter?.result).toBe("victory");
    expect(ended!).toBeLessThanOrEqual(10);
  });
});
