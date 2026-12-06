// T2 and C3 keep playing the plan they searched while the real state is what
// the search expected, and search again after a chance play (bots.ts, turn-
// search.ts, encounter-search.ts). A play that meets no chance (no card leaves
// the unseen pile, no reshuffle, no arrival) leaves the state the search
// expected, so the next decision must come from the plan, with no search.
// Review findings R25 and R43.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cloneState, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Bot, Decision } from "../src/index.ts";
import { BOT_DEFAULTS, C3_DEFAULTS, EncounterSearchBot, SearchBot, publicModel, seedsOf } from "../src/index.ts";

type Tally = { afterQuietPlay: number; searchedAgain: number };

const mark = (s: GameState) => (s.screen.screen === "encounter" ? `${s.screen.enc.piles.unseen.length}/${s.screen.enc.shuffles}/${s.screen.enc.arrived.length}` : "");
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
  // R25/R43: the cache compared the plan's next key with nodeKey of a fresh
  // sample, and nodeKey holds the unseen pile's order, which every sample
  // draws again from a public key that changes with each play, so the plan
  // almost never matched. The key is now planKey (model.ts), which reads only
  // what the player can see.
  it("R25/R43: T2 plays on from its plan after a play that met no chance", () => {
    const t = tally(new SearchBot(noir, BOT_DEFAULTS), 6, 16);
    expect(t.afterQuietPlay).toBeGreaterThan(20);
    expect(t.searchedAgain).toBe(0);
  }, 60_000);

  it("R25/R43: C3 plays on from its plan after a play that met no chance", () => {
    const t = tally(new EncounterSearchBot(noir, BOT_DEFAULTS, { ...C3_DEFAULTS(BOT_DEFAULTS.t2), width: 2, rollouts: 1, horizon: 1 }), 3, 12);
    expect(t.afterQuietPlay).toBeGreaterThan(10);
    expect(t.searchedAgain).toBe(0);
  }, 60_000);

  it("drops the plan when a play leaves a state the plan did not expect", () => {
    let checked = 0;
    for (const runSeed of seedsOf("dev", 12)) {
      if (checked >= 5) break;
      const start = newRun(noir, { seed: seed(runSeed), difficulty: "regular" });
      if (!quietTurn(start)) continue;
      // A fresh T2 that has searched the turn start: the same plan every time.
      const planned = (): { bot: SearchBot; first: Decision } => {
        const bot = new SearchBot(noir, BOT_DEFAULTS);
        return { bot, first: bot.decide(observe(noir, start), publicModel(noir, start)) };
      };
      const legal = observe(noir, start).legal.find((l) => l.key === planned().first.key)!;
      if (legal.action.t !== "play") continue;
      const res = step(noir, start, legal.action, { events: false });
      if (!res.ok) throw new Error("rejected");
      const after = res.state;
      if (mark(after) !== mark(start) || !quietTurn(after) || after.screen.screen !== "encounter") continue;
      expect(planned().bot.decide(observe(noir, after), publicModel(noir, after)).search, `seed ${runSeed}: the expected state`).toBeNull();
      // The same play, but an enemy is left with 1 HP less than the plan expected.
      const off = cloneState(after);
      if (off.screen.screen !== "encounter") continue;
      const enemy = off.screen.enc.enemies.find((e) => e.hp > 1);
      if (enemy === undefined) continue;
      enemy.hp -= 1;
      expect(planned().bot.decide(observe(noir, off), publicModel(noir, off)).search, `seed ${runSeed}: an enemy off by 1 HP`).not.toBeNull();
      checked++;
    }
    expect(checked).toBe(5);
  }, 60_000);
});
