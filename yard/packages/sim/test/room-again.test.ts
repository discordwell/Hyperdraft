// Q4a, the stall (trunk.notes, "The trace, re-recorded for both tunings"): in an elite's or boss's room the last wave
// comes again each time the room is cleared (rule 182), and Act 3's Tenants, the Guests from Below, go back into the
// dark whenever any step fills (rule 140). So every fill brings the wave back fresh, and the tag's leaf, comparing that
// with the weak Guest left on the board, never filled: the expert held 4 of 5 keys on Ashworth's gate for 175 turns,
// killing Guests that came back, and an extra-loose run hit the 20,000-action cap. The room it is in until that fill is
// the fresh wave, so that is what the leaf compares the fill with now (eval.ts roomAgain). The positions the trace's run
// met, and the fight played out from them, are in room-again.soak.test.ts.

import { describe, expect, it } from "vitest";
import type { Action, CaseDef, Game, GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import { caseOf, edit, enc, gameWith, start } from "../../content-noir/test/verify/helpers.ts";
import type { EvalWeights } from "../src/index.ts";
import { BOT_DEFAULTS, EVAL_WEIGHTS, LEAF_AT_THE_TAG, SearchBot, T2_DEFAULTS, publicModel, withNumbers } from "../src/index.ts";

/** The state after `action`, which must be taken. */
function after(game: Game, s: GameState, action: Action): GameState {
  const r = step(game, s, action, { events: false });
  if (!r.ok) throw new Error(`rejected ${action.t}`);
  return r.state;
}

const TAG: EvalWeights = withNumbers(EVAL_WEIGHTS, LEAF_AT_THE_TAG);
const GUEST = "guest_from_below";

/**
 * Ashworth's Mirrors cut to its shape: an elite room whose only wave is two Guests from Below, the last wave, and two
 * beats of keys and then lenses, so no fill but the last closes the case.
 */
function mirrors(): Game {
  const base = caseOf("q4a_mirrors", {
    enemies: [GUEST as never],
    waves: [{ enemies: [{ enemy: GUEST, cast: null, ownStep: null }, { enemy: GUEST, cast: null, ownStep: null }], turn: 2 }] as unknown as CaseDef["waves"],
    steps: [
      { key: "the_gate", goals: [{ goal: "symbols", accepts: ["key"], count: 5 }] },
      { key: "the_glass", goals: [{ goal: "symbols", accepts: ["lens"], count: 4 }] },
    ],
  });
  return gameWith({ cases: [{ ...base, tier: "elite" }] });
}

/** Keys, lenses and the starter's attacks, top first: the first hand is a Duck (a key), two Jabs, a Snoop and a Rough Up. */
const DECK = ["duck", "jab", "jab", "snoop", "rough_up", "duck", "snoop", "jab", "pick_the_lock", "snoop", "gumshoe", "jab", "duck", "snoop", "case_file"];

/** The stall's position: the wave has come and gone once and come back; one Guest is left at 5 HP; the gate holds 4 of 5. */
function stalled(game: Game): GameState {
  return edit(start(game, { case: "q4a_mirrors", deck: DECK }), (s) => {
    const e = enc(s);
    e.enemies = e.enemies.slice(0, 1);
    e.enemies[0]!.hp = 5;
    for (const w of e.waves) w.came = 2;
    e.progress.beats[0]!.steps[0]!.placed = 4;
  });
}

const botOf = (game: Game, w: EvalWeights) => new SearchBot(game, { ...BOT_DEFAULTS, t2: { ...T2_DEFAULTS, weights: w } });

/** The cards the bot spends as the turn `s0` stands in ends. */
function spentOnTurnOne(game: Game, s0: GameState, w: EvalWeights): string[] {
  const bot = botOf(game, w);
  let s = s0;
  for (let guard = 0; guard < 40 && s.screen.screen === "encounter"; guard++) {
    const action: Action = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action;
    if (action.t === "endTurn") return action.spend.map((u) => s.run.deck[u]!.card);
    s = after(game, s, action);
  }
  return [];
}

/** The turn the case closes on, played by the leaf `w`, or null if it is still open after `cap` turns. */
function closesOn(game: Game, s0: GameState, w: EvalWeights, cap: number): number | null {
  const bot = botOf(game, w);
  let s = s0;
  for (let guard = 0; guard < 4000 && s.screen.screen === "encounter"; guard++) {
    if (enc(s).turn > cap) return null;
    s = after(game, s, legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action);
  }
  return s.run.lastEncounter?.result === "victory" ? s.run.lastEncounter.turns ?? 0 : null;
}

describe("a fight that cannot be won without filling a step is filled", () => {
  const game = mirrors();
  const s = stalled(game);

  it("with the gate one key short and a weak Guest on the board, the expert spends the key, though the fill brings the wave back", () => {
    expect(spentOnTurnOne(game, s, EVAL_WEIGHTS)).toContain("duck");
  });

  it("the tag's leaf, comparing the fresh wave with the Guest before, kept the key", () => {
    expect(spentOnTurnOne(game, s, TAG)).not.toContain("duck");
  });

  it("the room closes within a few turns, sooner than under the tag's leaf (measured: 3 turns against 8)", () => {
    const turns = closesOn(game, s, EVAL_WEIGHTS, 40);
    expect(turns).not.toBeNull();
    expect(turns!).toBeLessThanOrEqual(5);
    expect(closesOn(game, s, TAG, 40) ?? Infinity).toBeGreaterThan(turns!);
  });
});
