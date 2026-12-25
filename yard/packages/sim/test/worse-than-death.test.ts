// A death is the worst a search can come to (2026-12-24). Delve!'s King in Gold has a number that grows each turn, which its
// module counts against the player: 6,000 to 8,800 health's worth, where a death cost 1,000. The strongest player, 61 health
// and a full row in hand, laid nothing on turn 5 and died of it. Only Skating's last bosses, of three thousand health and
// more, stood as low.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import { evaluate } from "../src/eval.ts";
import { aboveTheLoss, lossUnder } from "../src/loss.ts";
import { simIn } from "../src/model.ts";
import { EVAL_WEIGHTS, fightState, loadGame, makeBot, NOIR, parseFlags, publicModel } from "../src/index.ts";

const BLOCKS = { deck: Array.from({ length: 10 }, () => ({ card: "duck", upgraded: false })), relics: [] };

/** The first game with a fight that its modules hold for worse each turn, as the King's number is. */
async function growing(): Promise<Game> {
  const noir = await loadGame(NOIR);
  const { defining } = noir.rules.mechanics;
  return { ...noir, rules: { ...noir.rules, mechanics: { ...noir.rules.mechanics, defining: { ...defining, value: (es) => (es.enc.outcome === null ? -3000 * es.enc.turn : 0) } } } };
}

const begun = (game: Game): GameState => fightState(game, { seed: 1, difficulty: "hard", build: BLOCKS, hp: 8, day: 11, flags: [], caseId: "the_ledger_cage" });

describe("a death is worth less than any state the run lives in", () => {
  it("however low such a state is: it keeps its place among the low ones and stays over the death", () => {
    const loss = EVAL_WEIGHTS.loss;
    const values = [-1e6, -8801, -5994, -1001, -999, -951, -950, -400, 0, 150];
    const kept = values.map((v) => aboveTheLoss(v, loss));
    for (let i = 1; i < kept.length; i++) expect(kept[i]!).toBeGreaterThan(kept[i - 1]!);
    expect(kept[0]!).toBeGreaterThan(loss);
    expect(kept.slice(-4)).toEqual(values.slice(-4));
  });

  it("and at a leaf, whatever the game's modules make of the fight", async () => {
    const game = await growing();
    const open = simIn(game, begun(game));
    const dead = { ...open, enc: { ...open.enc, outcome: "loss" as const }, run: { ...open.run, hp: 0 } };
    expect(evaluate(open)).toBeGreaterThan(evaluate(dead));
  });

  it("and it costs a search that begins low at least half its price more than that, and one that does not what it always did", () => {
    const params = { weights: EVAL_WEIGHTS };
    expect(lossUnder(params, () => -400)).toBe(params);
    expect(lossUnder(params, () => -3000).weights).toEqual({ ...EVAL_WEIGHTS, loss: -3500 });
  });

  // Stays: Delve!'s King in Gold: the player let itself die, 24 December 2026.
  it("so a player with a hand of blocks lives through the blows that would kill it, in a fight it is held to be losing", async () => {
    const game = await growing();
    for (const flags of ["--bot t2", "--bot t2 --ahead 4,4,600"]) {
      const bot = makeBot(game, parseFlags(flags.split(" ")).spec);
      let state = begun(game);
      for (let i = 0; i < 40 && state.screen.screen === "encounter" && state.screen.enc.turn < 6; i++) {
        const d = bot.decide(observe(game, state), publicModel(game, state));
        const r = step(game, state, legalAction(game, state, d.key)!.action, { events: false });
        if (!r.ok) throw new Error("rejected");
        state = r.state;
      }
      expect(state.run.hp, flags).toBeGreaterThan(0);
    }
  });
});
