// The two ways a pack keeps cards for its shop, and the two ways it states a fight's range of gold, met in one core
// when the trunk took both (2026-12-20): only-skating's `shopOnly` slots and `goldSpread`, and delve's `fenceOnly`
// second shelf and `gold` ranges. Each game states one; a pack that states both gets each where it says, and a tier that
// states its range both ways is refused. The real rng runs here.

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CardDef, CardId, Game } from "../src/index.ts";
import { cardId, seed } from "../src/ids.ts";
import { goldRange } from "../src/content.ts";
import { fenceOnlyCards, rewardCards, shopOnlyCards } from "../src/run/rewards.ts";
import { rollFenceStock } from "../src/run/fence.ts";
import { resetFakes } from "./run/fakes.ts";
import { economy, sim, world } from "./run/world.ts";

vi.mock("../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).encounterFakes }));
vi.mock("../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).damageFakes }));
vi.mock("../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).logFakes }));
vi.mock("../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

const SLOTS = ["c7", "u4"].map(cardId);
const SHELF = ["c6", "r4"].map(cardId);

/** The test world with SLOTS marked `shopOnly`, SHELF marked `fenceOnly`, two shop-only slots and a second shelf of two. */
function bothWorld(): Game {
  const game = world({ economy: { fence: { ...economy.fence, cards: 6, shopOnly: 2, secondShelf: { cards: 2 } } } });
  const mark = (c: CardDef): CardDef => (c.type === "junk" ? c : SLOTS.includes(c.id) ? { ...c, shopOnly: true } : SHELF.includes(c.id) ? { ...c, fenceOnly: true } : c);
  return { ...game, content: { ...game.content, cards: Object.fromEntries(Object.entries(game.content.cards).map(([id, c]) => [id, mark(c)])) as Game["content"]["cards"] } };
}

describe("a shop's own cards, by slot and by shelf", () => {
  it("each pool holds its own cards and the reward pool holds neither", () => {
    const game = bothWorld();
    const ids = (cs: readonly { readonly id: CardId }[]) => cs.map((c) => c.id).sort();
    expect(ids(shopOnlyCards(game))).toEqual([...SLOTS].sort());
    expect(ids(fenceOnlyCards(game))).toEqual([...SHELF].sort());
    expect(rewardCards(game).filter((c) => SLOTS.includes(c.id) || SHELF.includes(c.id))).toEqual([]);
  });

  it("the first shelf's last slots sell the slot cards, the second shelf the shelf cards, and neither the other's", () => {
    const game = bothWorld();
    for (let n = 1; n <= 100; n++) {
      const stock = rollFenceStock(game, sim(game, { seed: seed(n) }).state.run);
      const first = stock.cards.map((c) => c.offer.card);
      const second = (stock.secondShelf ?? []).map((c) => c.offer.card);
      expect(first.slice(0, 4).filter((c) => SLOTS.includes(c) || SHELF.includes(c)), `seed ${n}`).toEqual([]);
      expect([...first.slice(4)].sort(), `seed ${n}`).toEqual([...SLOTS].sort());
      expect([...second].sort(), `seed ${n}`).toEqual([...SHELF].sort());
    }
  });
});

describe("a tier's range of gold, stated one way", () => {
  it("a range, or a flat sum and its spread, read as the same range", () => {
    const stated = world({ economy: { gold: { normal: { min: 10, max: 20 }, elite: 30, boss: 100 } } });
    const spread = world({ economy: { gold: { normal: 15, elite: 30, boss: 100 }, goldSpread: { normal: 5, elite: 0, boss: 0 } } });
    for (const game of [stated, spread]) {
      expect(goldRange(game.content.economy, "normal")).toEqual({ lo: 10, hi: 20 });
      expect(goldRange(game.content.economy, "elite")).toEqual({ lo: 30, hi: 30 });
    }
  });

  it("a tier that states its range both ways is refused", () => {
    const both = world({ economy: { gold: { normal: { min: 10, max: 20 }, elite: 30, boss: 100 }, goldSpread: { normal: 5, elite: 0, boss: 0 } } });
    expect(() => goldRange(both.content.economy, "normal")).toThrow(/states its range one way/);
    expect(goldRange(both.content.economy, "elite")).toEqual({ lo: 30, hi: 30 });
  });
});
