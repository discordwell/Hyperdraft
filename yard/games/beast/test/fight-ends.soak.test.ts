// S21 (T5 r4 looker-screen; LN43), played: the reference player from the board where the pen burst at every press and
// no fight end came. A soak test, since the searching player takes about ten seconds to play it out; the rule's own
// tests and the board's are probes-t7.test.ts's, in the fast tier.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { read } from "./helpers/pen-fixture.ts";
import { s21Board } from "./helpers/t7-boards.ts";

/** The reference player plays the fight from `s0` for at most `turns` of its turns: whether the fight ended by then. */
function referencePlays(s0: GameState, turns: number, game: Game = pack): boolean {
  const player = makeBot(game, { bot: "t2" });
  player.reset();
  const first = read(s0, game).enc.turn;
  let s = s0;
  while (s.screen.screen === "encounter" && read(s, game).enc.turn - first < turns) {
    const d = player.decide(observe(game, s), publicModel(game, s));
    const l = legalAction(game, s, d.key);
    if (l === null) throw new Error(`the reference player chose ${d.key}, which is not legal`);
    const r = step(game, s, l.action);
    if (!r.ok) throw new Error(`${d.key} was refused`);
    s = r.state;
  }
  return s.screen.screen !== "encounter";
}

describe("S21: a fight ends by its own rules, played", () => {
  it("from the board after step [123] of Hard seed 1001515, the reference player ends the fight within eight of its turns", () => {
    // Before the mend the pen burst at every press for thirty turns and his Block took every riled hit: no end. With
    // each burst riling more than the last it ends, lost, on the fifth turn (the unit's reading).
    expect(referencePlays(s21Board(), 8)).toBe(true);
  }, 300_000);
});
