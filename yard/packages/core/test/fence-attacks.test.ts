// The shop's first slots kept for attacks (content `Economy.fence.attacks`; a player's run of the fourth game, 2026-12-22: his
// first two shops sold ten cards and none that hits).

import { describe, expect, it } from "vitest";
import type { Game } from "../src/index.ts";
import { newRun, seed } from "../src/index.ts";
import { rollFenceStock } from "../src/run/fence.ts";
import { noir } from "../../content-noir/src/index.ts";

const plain = noir as unknown as Game;
const withAttacks = (attacks: number): Game => ({ ...plain, content: { ...plain.content, economy: { ...plain.content.economy, fence: { ...plain.content.economy.fence, attacks } } } });
const typesOn = (g: Game, n: number): string[] => rollFenceStock(g, newRun(g, { seed: seed(n), difficulty: "regular" }).run).cards.map((c) => g.content.cards[c.offer.card]!.type);

describe("the shop's attacks", () => {
  it("stand in its first slots, as many as the game asks for, and its other cards are still any", () => {
    const g = withAttacks(2);
    let others = 0;
    for (let n = 1; n <= 60; n++) {
      const types = typesOn(g, n);
      expect(types.slice(0, 2), `seed ${n}`).toEqual(["attack", "attack"]);
      expect(types).toHaveLength(g.content.economy.fence.cards);
      if (types.slice(2).some((t) => t !== "attack")) others++;
    }
    expect(others).toBeGreaterThan(30);
  });

  it("are not asked for where the game says nothing: some shops sell none", () => {
    expect(Array.from({ length: 200 }, (_, n) => typesOn(plain, n + 1)).some((t) => t[0] !== "attack")).toBe(true);
    expect(() => typesOn(withAttacks(99), 1)).toThrow(/fence\.attacks/);
  });
});
