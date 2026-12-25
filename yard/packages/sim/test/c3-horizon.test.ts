// C3 compares its candidate plans by the value each reaches after the same
// stretch of the fight: the plan's turn, then `horizon` more turns of the
// rollout policy (encounter-search.ts). A candidate that stops at a chance
// play must be valued as far into the fight as one that ends the turn.
// Review finding R29.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { caseId, legalAction, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { PublicModel } from "../src/index.ts";
import { BOT_DEFAULTS, C3_DEFAULTS, EncounterSearchBot, encounterState, publicModel, seedsOf } from "../src/index.ts";

/** A PublicModel that keeps every rollout sample it hands out (k >= 1); C3 plays each rollout on its sample in place. */
function spy(game: typeof noir, truth: GameState): { model: PublicModel; rollouts: GameState[] } {
  const inner = publicModel(game, truth);
  const rollouts: GameState[] = [];
  return {
    rollouts,
    model: {
      game,
      key: inner.key,
      sample: (k) => {
        const s = inner.sample(k);
        if (k >= 1) rollouts.push(s);
        return s;
      },
    },
  };
}

describe("C3's rollouts", () => {
  // A favor is played from the rack, not the hand: a rollout that took it for a card not come would find the same plan
  // again for ever, and a run with somebody owing it one never made its first decision.
  // Stays: Harrow: a run never made its first decision, 22 December 2026.
  it("play a favor from the rack", () => {
    const p = { ...C3_DEFAULTS(BOT_DEFAULTS.t2), width: 3, rollouts: 1, horizon: 1 };
    const bot = new EncounterSearchBot(noir, BOT_DEFAULTS, p);
    const thrown = Object.values(noir.content.favors!).filter(({ id }) => {
      let state = encounterState(noir, { caseId: caseId("the_undertaker"), act: 3, difficulty: "hard", soured: false, deck: noir.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 40, favors: [id] }, 7);
      bot.reset();
      for (let d = 0; d < 12 && state.screen.screen === "encounter" && state.screen.enc.turn === 1; d++) {
        const r = step(noir, state, legalAction(noir, state, bot.decide(observe(noir, state), publicModel(noir, state)).key)!.action, { events: false });
        if (!r.ok) throw new Error(`the bot's own choice was refused: ${r.rejected.reason}`);
        state = r.state;
      }
      return state.run.favors!.length === 0;
    });
    expect(thrown.length).toBeGreaterThan(0);
  });

  // R29: playPlan ends the turn only for a plan that does not stop at a chance
  // play, and rollout() then played `horizon` ends of turn from there. A
  // chance candidate's first rollout turn only finishes the current turn, so
  // it was valued one turn earlier than a candidate that ends the turn. The
  // rollout now plays until the same turn starts for every candidate.
  it("R29: every candidate's rollouts that are still in the fight end on the same turn", () => {
    const p = { ...C3_DEFAULTS(BOT_DEFAULTS.t2), width: 4, rollouts: 2, horizon: 2 };
    const bot = new EncounterSearchBot(noir, BOT_DEFAULTS, p);
    let compared = 0;
    const uneven: string[] = [];
    for (const runSeed of seedsOf("dev", 4)) {
      let state = newRun(noir, { seed: seed(runSeed), difficulty: "regular" });
      bot.reset();
      for (let d = 0; d < 14 && state.screen.screen === "encounter"; d++) {
        const { model, rollouts } = spy(noir, state);
        const now = state.screen.enc.turn;
        const decision = bot.decide(observe(noir, state), model);
        // A candidate whose plan leaves a sample as another's left it takes that rollout's value, and its own sample stays
        // where the plan left it, this turn or the next (A5 r2, 2026-12-21; encounter-search.ts). A rollout played even
        // one turn short of the others (R29) stands at least two turns on, so it is still read.
        const turns = new Set(rollouts.flatMap((s) => (s.screen.screen === "encounter" && s.screen.enc.outcome === null && s.screen.enc.turn > now + 1 ? [s.screen.enc.turn] : [])));
        if (decision.search !== null && rollouts.length > p.rollouts) {
          compared++;
          if (turns.size > 1) uneven.push(`seed ${runSeed} decision ${d}: rollouts end on turns ${[...turns].join(", ")}`);
        }
        const legal = legalAction(noir, state, decision.key)!;
        const res = step(noir, state, legal.action, { events: false });
        if (!res.ok) throw new Error("rejected");
        state = res.state;
      }
    }
    expect(compared).toBeGreaterThan(10);
    expect(uneven).toEqual([]);
  });
});
