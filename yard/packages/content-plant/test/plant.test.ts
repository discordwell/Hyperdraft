// The planted game is a game the engine runs, and its answers name what it hides.

import { describe, expect, it } from "vitest";
import type { ActionCardDef } from "@yard/core";
import { legalActions, newRun, seed, step } from "@yard/core";
import { PLANT_FIGHTS, answers, plantGame } from "../src/index.ts";

describe("the planted game", () => {
  it("is drawn anew by its seed: the roles sit on different cards", () => {
    const seen = new Set([1, 2, 3, 4, 5, 6].map((s) => JSON.stringify(answers(s))));
    expect(seen.size).toBeGreaterThan(3);
  });

  it("is the same game for the same seed", () => {
    expect(plantGame(4).game.content).toEqual(plantGame(4).game.content);
  });

  it("hides what its answers say", () => {
    for (const s of [1, 2, 3, 4, 5, 6]) {
      const { game, answers: a } = plantGame(s);
      const card = (id: string): ActionCardDef => game.content.cards[id as never] as ActionCardDef;
      // The spend card and the quiet decoy both have a text on being spent.
      expect(card(a.spend).base.spent).toBeDefined();
      expect(card(a.decoys.quiet).base.spent).toBeDefined();
      // The upgrade plant gets cheaper; the flat decoy's upgrade changes nothing.
      expect(card(a.upgrade).upgraded.cost).toBeLessThan(card(a.upgrade).base.cost);
      expect(card(a.decoys.flat).upgraded).toEqual(card(a.decoys.flat).base);
      // The pair: one card names no damage, the other repeats a small hit.
      expect(card(a.pair[0]).base.effect.some((op) => op.op === "damage")).toBe(false);
      expect(card(a.pair[1]).base.effect.some((op) => op.op === "damage" && typeof op.times === "number" && op.times >= 5)).toBe(true);
      // The loud decoy prints the biggest single hit in the pool.
      const hits = Object.values(game.content.cards).flatMap((c) => (c.type === "junk" ? [] : c.base.effect.flatMap((op) => (op.op === "damage" && typeof op.amount === "number" && op.times === 1 ? [{ id: c.id as string, n: op.amount, cost: c.base.cost }] : []))));
      const biggest = hits.filter((h) => h.cost <= 1).sort((x, y) => y.n - x.n)[0]!;
      expect(biggest.id).toBe(a.decoys.loud);
      expect(Object.keys(game.content.cards).filter((id) => id.startsWith("c"))).toHaveLength(13);
    }
  });

  it("plays: a run starts in a fight with legal actions", () => {
    const { game } = plantGame(1);
    let state = newRun(game, { seed: seed(1), difficulty: "regular" });
    expect(state.screen.screen).toBe("encounter");
    for (let i = 0; i < 30 && state.screen.screen === "encounter"; i++) {
      const legal = legalActions(game, state);
      expect(legal.length).toBeGreaterThan(0);
      const r = step(game, state, legal[0]!.action);
      expect(r.ok).toBe(true);
      if (r.ok) state = r.state;
    }
    expect(PLANT_FIGHTS).toHaveLength(4);
  });
});
