import { describe, expect, it } from "vitest";
import type { EncSim, GameState } from "@yard/core";
import { buildExampleState, cardId, legalActions, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { evaluate } from "../src/eval.ts";
import { simOf } from "../src/model.ts";

// A room says what its state is worth to a test player (mechanics case/rooms `value`), and in many it is a cost: cards a man
// keeps, papers signed, a boat that is heavy. It was charged at a win and left out of the bound an open case stands under,
// so the player stood one card short of the end until his deck was gone (the Toll on Hill Road, 34 turns, 2026-12-22).
describe("a case won is worth more to a test player than the same case still open, however strong he is in it", () => {
  const rooms = Object.values(noir.content.cases).filter((c) => (c.mech?.["case"] as { rule?: unknown } | undefined)?.rule !== undefined);
  const deck = ["jab", "duck", "snoop", "rough_up", "sweet_talk", "theory", "gumshoe", "bluff", "roundhouse", "shot_of_rye", "applejack", "shorthand"];

  it.each(rooms.map((c) => [c.id as string, c] as const))("%s", (_id, c) => {
    for (const seed of [3, 8]) {
const cards = deck.map((card, i) => ({ label: `c${i}`, card: cardId(card), upgraded: false }));
      let s: GameState = buildExampleState(noir, { case: c.id, difficulty: "hard", act: c.act, hp: 900, gold: 40, deck: cards, relics: [], flags: [], shuffles: [], picks: [], enemies: {} });
      let r = seed;
      for (let i = 0; i < 60 && s.screen.screen === "encounter"; i++) {
        const open: EncSim = simOf(noir, s), won: EncSim = simOf(noir, s);
        won.enc.outcome = "victory";
        // However strong he has grown in it: this much of anything is as near the win as an open case comes.
        open.enc.player.statuses.grit = 500;
        expect(evaluate(won), `${c.id}, turn ${open.enc.turn}`).toBeGreaterThan(evaluate(open));
        const can = legalActions(noir, s);
        r = (r * 48271) % 2147483647;
        const next = step(noir, s, can[r % can.length]!.action);
        if (!next.ok) throw new Error(next.rejected.reason);
        s = next.state;
      }
    }
  });
});
