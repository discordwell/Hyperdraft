// Q4a, the stall as the trace's run `expert hard 1063045` (loose) met it in Ashworth's Mirrors (room-again.test.ts holds
// a cut-down room): at turn 8 of the tag's 175 the expert fills the gate, where the tag's leaf spent nothing turn after
// turn; and from the case's first turn the expert closes it within a sane turn count (measured: 10 turns). The tag's own
// count is not replayed: at about two seconds a turn it is the slowest thing this file could do. The Spur, the act's boss,
// as the run on confirm seed 2000255 (Hard, loose) met it under the tag's leaf: it held 4 of 5 boot on the black lamp and
// farmed Grit off the returning Guests (Grit 117 by turn 40, the case open, 122 turns in all); the expert closes it in 14.
// A search of a 40-odd-card deck takes seconds a turn, so these are the slow tier's.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Action, Game, GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { EvalWeights } from "../src/index.ts";
import { EVAL_WEIGHTS, LEAF_AT_THE_TAG, SearchBot, T2_DEFAULTS, BOT_DEFAULTS, publicModel, withNumbers } from "../src/index.ts";

/** The state after `action`, which must be taken. */
function after(game: Game, s: GameState, action: Action): GameState {
  const r = step(game, s, action, { events: false });
  if (!r.ok) throw new Error(`rejected ${action.t}`);
  return r.state;
}

const TAG: EvalWeights = withNumbers(EVAL_WEIGHTS, LEAF_AT_THE_TAG);
const fixture = (name: string): GameState => JSON.parse(readFileSync(new URL(`./fixtures/stall-ashworth-${name}.json`, import.meta.url), "utf8")) as GameState;

/** The cards the bot spends as the turn `s0` stands in ends. */
function spent(s0: GameState, w: EvalWeights): string[] {
  const bot = new SearchBot(noir, { ...BOT_DEFAULTS, t2: { ...T2_DEFAULTS, weights: w } });
  let s = s0;
  for (let guard = 0; guard < 40 && s.screen.screen === "encounter"; guard++) {
    const action: Action = legalAction(noir, s, bot.decide(observe(noir, s), publicModel(noir, s)).key)!.action;
    if (action.t === "endTurn") return action.spend.map((u) => s.run.deck[u]!.card);
    s = after(noir, s, action);
  }
  return [];
}

describe("the stall's position (turn 8: the gate at 4 of 5 keys, one Guest at 5 HP, Ashworth dead, three keys in hand)", () => {
  const s = fixture("turn8");

  it("the expert fills the gate with a key", () => {
    expect(spent(s, EVAL_WEIGHTS).some((c) => ["duck", "pick_the_lock", "sleeve_card", "cross_reference"].includes(c))).toBe(true);
  });

  it("the tag's leaf spent nothing there", () => {
    expect(spent(s, TAG)).toEqual([]);
  });
});

/** Plays the fixture's fight with the expert to its end or past `cap` turns; the last turn it stood in. */
function playOut(s0: GameState, cap: number): { readonly state: GameState; readonly turn: number } {
  const bot = new SearchBot(noir);
  let s = s0;
  let turn = 0;
  for (let guard = 0; guard < 3000 && s.screen.screen === "encounter" && s.screen.enc.turn <= cap; guard++) {
    turn = s.screen.enc.turn;
    s = after(noir, s, legalAction(noir, s, bot.decide(observe(noir, s), publicModel(noir, s)).key)!.action);
  }
  return { state: s, turn };
}

describe("the stall's rooms close", () => {
  it("Ashworth's Mirrors from its first turn, Hard, closes within 20 turns", () => {
    const { state, turn } = playOut(fixture("open"), 20);
    expect(state.screen.screen).not.toBe("encounter");
    expect(state.run.lastEncounter?.result).toBe("victory");
    expect(turn).toBeLessThanOrEqual(20);
  });

  it("the Spur from its first turn, Hard, closes within 25 turns", () => {
    const s0 = JSON.parse(readFileSync(new URL("./fixtures/stall-spur-open.json", import.meta.url), "utf8")) as GameState;
    const { state, turn } = playOut(s0, 25);
    expect(state.screen.screen).not.toBe("encounter");
    expect(turn).toBeLessThanOrEqual(25);
  });
});
