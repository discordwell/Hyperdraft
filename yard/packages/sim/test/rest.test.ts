// Resting and the day (Q4a; the owner, BRIEF 5.11: "Rest is something that you do when you have to"; teeth-check: no
// sim line ever rested, 0.00 a run, and the routes that took elites reached the boss with 25 to 37 HP and lost 6 to 23
// points of Act 1 to attrition a rest would have saved; a hand-played run that rested twice won). The run policy prices
// a Rest by what the act's fights still to come would cost at this HP against what they cost after it (policy.ts
// actRisk), at the price of a death the table already sets on an elite, so it rests when it must and studies or goes to
// the Fence when it can. Each test shows the policy a board and reads its choice.

import { describe, expect, it } from "vitest";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Action, Game, GameState, Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import { BOT_DEFAULTS, RUN_POLICY, SearchBot, actRisk, boardInput, publicModel, runChoice, seedsOf } from "../src/index.ts";

/** The state after `action`, which must be taken. */
function after(game: Game, s: GameState, action: Action): GameState {
  const r = step(game, s, action, { events: false });
  if (!r.ok) throw new Error(`rejected ${action.t}`);
  return r.state;
}

/** The first board of a greedy run on Hard on or after `day` that offers a Rest, with no lead that must be followed. */
function lateBoard(day: number): Observation {
  const bot = new SearchBot(noir, BOT_DEFAULTS, true);
  for (const s of seedsOf("dev", 20, 4100)) {
    let state: GameState = newRun(noir, { seed: seed(s), difficulty: "hard" });
    bot.reset();
    for (let i = 0; i < 20_000 && state.screen.screen !== "over" && state.run.act === 1; i++) {
      const obs = observe(noir, state);
      if (obs.screen.view === "board" && obs.run.day >= day && obs.screen.mustFollow === null && obs.legal.some((l) => l.action.t === "offDuty" && l.action.what === "rest")) return obs;
      state = after(noir, state, legalAction(noir, state, bot.decide(obs, publicModel(noir, state)).key)!.action);
    }
  }
  throw new Error("no late board with a Rest on it");
}

const at = (obs: Observation, hp: number): Observation => ({ ...obs, run: { ...obs.run, hp } });
const choice = (obs: Observation): string => {
  const a = runChoice(noir, obs, RUN_POLICY)[0]!.legal.action;
  return a.t === "offDuty" ? a.what : a.t;
};

describe("the run policy rests when it must", () => {
  const board = lateBoard(8);

  it("late in Act 1 at a sixth of its HP, with the boss to come, it rests", () => {
    expect(choice(at(board, Math.ceil(board.run.maxHp / 6)))).toBe("rest");
  });

  it("at full HP it does not", () => {
    expect(choice(at(board, board.run.maxHp))).not.toBe("rest");
  });

  it("prices the fights to come by the HP it meets them with: lower HP, more of a death; never more than full HP buys", () => {
    const b = boardInput(board);
    const risk = (hp: number) => actRisk(noir, b, hp, RUN_POLICY.rates);
    expect(risk(10)).toBeGreaterThan(risk(30));
    expect(risk(30)).toBeGreaterThanOrEqual(risk(board.run.maxHp));
    expect(risk(board.run.maxHp + 40)).toBe(risk(board.run.maxHp));
  });
});
