// T2 and C3 keep playing the plan they searched while the real state is what
// the search expected, and search again after a chance play (bots.ts, turn-
// search.ts, encounter-search.ts). A play that meets no chance (no card leaves
// the unseen pile, no reshuffle, no arrival) leaves the state the search
// expected, so the next decision must come from the plan, with no search.
// Review findings R25 and R43.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Bot } from "../src/index.ts";
import { BOT_DEFAULTS, C3_DEFAULTS, EncounterSearchBot, SearchBot, publicModel, seedsOf } from "../src/index.ts";

type Tally = { afterQuietPlay: number; searchedAgain: number };

const mark = (s: GameState) => (s.screen.screen === "encounter" ? `${s.screen.enc.piles.unseen.length}/${s.screen.enc.shuffles}/${s.screen.enc.nextEnemyUid}` : "");
const quietTurn = (s: GameState) => s.screen.screen === "encounter" && s.screen.enc.phase === "player" && s.screen.enc.pending === null && s.screen.enc.outcome === null;

/** Plays the cold open of `runs` dev-seed runs (the starter deck) with the bot on the true state for `decisions` decisions each, and counts searches right after a play that met no chance. */
function tally(bot: Bot, runs: number, decisions: number): Tally {
  const t: Tally = { afterQuietPlay: 0, searchedAgain: 0 };
  for (const runSeed of seedsOf("dev", runs)) {
    let state = newRun(noir, { seed: seed(runSeed), difficulty: "regular" });
    bot.reset();
    let quietPlayBefore = false;
    for (let d = 0; d < decisions && state.screen.screen === "encounter"; d++) {
      const decision = bot.decide(observe(noir, state), publicModel(noir, state));
      if (quietPlayBefore && quietTurn(state)) {
        t.afterQuietPlay++;
        if (decision.search !== null) t.searchedAgain++;
      }
      const legal = observe(noir, state).legal.find((l) => l.key === decision.key)!;
      const before = state;
      const res = step(noir, state, legal.action, { events: false });
      if (!res.ok) throw new Error("rejected");
      state = res.state;
      quietPlayBefore = legal.action.t === "play" && mark(before) === mark(state) && quietTurn(state);
    }
  }
  return t;
}

describe("the plan cache", () => {
  // R25/R43: the cache compares the plan's next key with nodeKey of a fresh
  // sample, and nodeKey holds the unseen pile's order, which every sample
  // draws again from a public key that changes with each play.
  it.fails("R25/R43: T2 plays on from its plan after a play that met no chance", () => {
    const t = tally(new SearchBot(noir, BOT_DEFAULTS), 6, 16);
    expect(t.afterQuietPlay).toBeGreaterThan(20);
    expect(t.searchedAgain).toBe(0);
  });

  it.fails("R25/R43: C3 plays on from its plan after a play that met no chance", () => {
    const t = tally(new EncounterSearchBot(noir, BOT_DEFAULTS, { ...C3_DEFAULTS(BOT_DEFAULTS.t2), width: 2, rollouts: 1, horizon: 1 }), 3, 12);
    expect(t.afterQuietPlay).toBeGreaterThan(10);
    expect(t.searchedAgain).toBe(0);
  });
});
