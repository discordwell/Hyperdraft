// The shop's cheap relic (content `Economy.fence.cheapRelic`; the fourth game's test players, 2026-12-24: most shops of its
// first act sold no relic the purse could pay).

import { describe, expect, it } from "vitest";
import type { FenceDef, Game } from "../src/index.ts";
import { newRun, relicDef, seed } from "../src/index.ts";
import { rollFenceStock } from "../src/run/fence.ts";
import { noir } from "../../content-noir/src/index.ts";

const plain = noir as unknown as Game;
const withShop = (more: Partial<FenceDef>): Game => ({ ...plain, content: { ...plain.content, economy: { ...plain.content.economy, fence: { ...plain.content.economy.fence, ...more } } } });
const { relicPrice } = plain.content.economy;
type Held = (g: Game) => readonly string[];
const shelf = (g: Game, n: number, has: Held = () => []): { readonly rarity: string; readonly price: number }[] => {
  const { run } = newRun(g, { seed: seed(n), difficulty: "regular" });
  return rollFenceStock(g, { ...run, relics: [...run.relics, ...(has(g) as typeof run.relics)] }).relics.map((r) => ({ rarity: relicDef(g.content, r.relic).rarity, price: r.price }));
};
const full = (rarity: string): number => relicPrice[(rarity === "fence" ? "common" : rarity) as keyof typeof relicPrice];

describe("the shop's cheap relic", () => {
  it("is one common in every shop, at its own price, beside others of any rarity at theirs", () => {
    const g = withShop({ cheapRelic: 20 });
    const others = new Set<string>();
    for (let n = 1; n <= 60; n++) {
      const [cheap, ...rest] = shelf(g, n).filter((r) => r.rarity !== "boss");
      expect(cheap, `seed ${n}`).toEqual({ rarity: "common", price: 20 });
      expect(rest).toHaveLength(g.content.economy.fence.relics - 1);
      for (const r of rest) (others.add(r.rarity), expect(r.price, `seed ${n}`).toBe(full(r.rarity)));
    }
    expect([...others]).toEqual(expect.arrayContaining(["common", "uncommon", "rare"]));
  });

  it("is gone with the last common, and nothing else is sold for its price", () => {
    const commons: Held = (g) => Object.values(g.content.relics).filter((r) => r.rarity === "common").map((r) => r.id);
    for (let n = 1; n <= 20; n++) for (const r of shelf(withShop({ cheapRelic: 20 }), n, commons)) if (r.rarity !== "boss") expect(r.price).toBe(full(r.rarity));
  });
});
