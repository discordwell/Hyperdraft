// The sim's first-time player (`--bot first`) in Delve!. Regression (2026-12-22): a turn here is one row laid at its end and
// no play, so the player that "lays every card as the hand lays them out" found no play to make and played the greedy
// search's rows: the row meant to stand for a person who does not think ahead was a searching player's.

import { describe, expect, it } from "vitest";
import { legalAction, newRun, observe, payloadsOf, seed, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";

describe("the first-time player lays the hand as it was dealt", () => {
  // Seed 1 dies at its fourth Work (2026-12-22, once the player drafts by this game's own table).
  for (const s of [2, 3, 4])
    it(`seed ${s}: the row is the hand's first cards in the hand's order, over the first Works`, () => {
      const bot = makeBot(game, { bot: "first" });
      bot.reset();
      let state = newRun(game, { seed: seed(s), difficulty: "hard" });
      let works = 0;
      for (let i = 0; i < 200 && works < 6; i++) {
        const obs = observe(game, state);
        const key = bot.decide(obs, publicModel(game, state)).key;
        const legal = legalAction(game, state, key)!;
        if (state.screen.screen === "encounter" && state.screen.enc.pending === null && legal.action.t === "endTurn") {
          // Rubble is never laid.
          const { deck } = state.run;
          const hand = state.screen.enc.piles.hand.map((c) => c.uid).filter((u) => deck[u]!.card !== game.content.hardJunk) as readonly number[];
          const row = payloadsOf(game).cards(legal.action.payload) as readonly number[];
          expect(row.length).toBeGreaterThan(0);
          // Only a card wider than the blocks left is passed over, so the row begins with the first that finds room and keeps the hand's order.
          const room = (u: number): boolean => Array.from({ length: 12 }, (_, b) => `endTurn:${u}@${b}`).some((k) => legalAction(game, state, k) !== null);
          expect(row[0]).toBe(hand.find(room));
          expect(row).toEqual(hand.filter((u) => row.includes(u)));
          works++;
        }
        const r = step(game, state, legal.action, { events: false });
        if (!r.ok) throw new Error(`${key} was rejected`);
        state = r.state;
      }
      expect(works).toBe(6);
    });
});
