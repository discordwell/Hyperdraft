// The probe game is a game the engine runs, and its answers name what it hides.

import { describe, expect, it } from "vitest";
import type { ActionCardDef } from "@yard/core";
import { legalActions, newRun, seed, step } from "@yard/core";
import { PROBE_FIGHTS, probeAnswers, probeGame } from "../src/index.ts";

describe("the probe game", () => {
  it("is drawn anew by its seed: the roles sit on different cards", () => {
    const seen = new Set([1, 2, 3, 4].map((s) => JSON.stringify(probeAnswers(s))));
    expect(seen.size).toBeGreaterThan(2);
  });

  it("is the same game for the same seed", () => {
    expect(probeGame(3).game.content).toEqual(probeGame(3).game.content);
  });

  it("hides what its answers say", () => {
    for (const s of [1, 2, 3, 4]) {
      const { game, answers: a } = probeGame(s);
      const card = (id: string): ActionCardDef => game.content.cards[id as never] as ActionCardDef;
      const reward = Object.values(game.content.cards).filter((c) => c.type !== "junk" && c.rarity !== "starter") as ActionCardDef[];
      expect(reward).toHaveLength(14);
      // The lock costs more than a turn's energy, and only the key gives energy.
      const [key, lock] = a.lock;
      expect(card(lock).base.cost).toBeGreaterThan(game.content.economy.energy);
      expect(card(key).base.effect.some((op) => op.op === "gainEnergy")).toBe(true);
      expect(reward.filter((c) => JSON.stringify(c.base).includes("gainEnergy")).map((c) => c.id)).toEqual([key]);
      // The three-copy card is the only one played once a fight, and its bonus waits for two gone before it.
      expect(reward.filter((c) => c.base.keywords.includes("exhaust")).map((c) => c.id)).toEqual([a.trio]);
      const wait = card(a.trio).base.effect.find((op) => op.op === "if");
      expect(wait?.op === "if" && wait.cond.cond === "compare" && "atLeast" in wait.cond && wait.cond.atLeast).toBe(2);
      // The trap prints the biggest hit a card of cost 1 or less deals.
      const hits = reward.flatMap((c) => c.base.effect.flatMap((op) => (op.op === "damage" && typeof op.amount === "number" && op.times === 1 && c.base.cost <= 1 ? [{ id: c.id as string, n: op.amount }] : [])));
      expect(hits.sort((x, y) => y.n - x.n)[0]!.id).toBe(a.trap);
      expect(a.economy.dominant.split(":")[0]).toBe("offDuty");
      expect(new Set([...a.lock, a.trio, a.trap, ...a.plain]).size).toBe(14);
    }
  });

  it("plays: a run starts in a fight with legal actions", () => {
    const { game } = probeGame(1);
    let state = newRun(game, { seed: seed(1), difficulty: "regular" });
    expect(state.screen.screen).toBe("encounter");
    for (let i = 0; i < 30 && state.screen.screen === "encounter"; i++) {
      const legal = legalActions(game, state);
      expect(legal.length).toBeGreaterThan(0);
      const r = step(game, state, legal[0]!.action);
      expect(r.ok).toBe(true);
      if (r.ok) state = r.state;
    }
    expect(PROBE_FIGHTS).toHaveLength(4);
  });
});
