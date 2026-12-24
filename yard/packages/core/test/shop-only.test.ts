// Cards sold only at the shop (content `CardDef.shopOnly`, `Economy.fence.shopOnly`; ask only-skating T3-coin-shop,
// LN538: "the card selection is just the same 3 cards you'd get after a fight but you're also paying money"), the
// shop's own odds (`fence.odds`), and rule 127's removal that costs more each time. The real rng runs here.

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CardDef, CardId, Economy, Game } from "../src/index.ts";
import { cardId, seed } from "../src/ids.ts";
import { encounterKey, rngKeys } from "../src/rng-keys.ts";
import { openFirstChoice, rewardCards, rollCardOffer, shopOnlyCards } from "../src/run/rewards.ts";
import { removalPrice, rollFenceStock, shelfParts } from "../src/run/fence.ts";
import { resetFakes } from "./run/fakes.ts";
import { C, cards, economy, sim, world } from "./run/world.ts";

vi.mock("../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).encounterFakes }));
vi.mock("../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).damageFakes }));
vi.mock("../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).logFakes }));
vi.mock("../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

/** The cards the test world marks as sold only at the shop: one of each rarity. */
const ONLY = ["c7", "u4", "r4"].map(cardId);
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

/** The test world with ONLY marked `shopOnly` and the shop's economy as given (only-skating's: seven cards, two shop-only). */
function shopWorld(fence: Partial<Economy["fence"]> = { cards: 7, shopOnly: 2 }, only: readonly CardId[] = ONLY, more: Partial<Economy> = {}): Game {
  const game = world({ economy: { fence: { ...economy.fence, ...fence }, ...more } });
  const marked = Object.fromEntries(Object.entries(game.content.cards).map(([id, c]): [string, CardDef] => [id, only.includes(c.id) && c.type !== "junk" ? { ...c, shopOnly: true } : c]));
  return { ...game, content: { ...game.content, cards: marked as Game["content"]["cards"] } };
}

function stockOn(game: Game, n: number): CardId[] {
  return rollFenceStock(game, sim(game, { seed: seed(n) }).state.run).cards.map((c) => c.offer.card);
}

describe("cards the shop sells a tier up (`fence.fixed`)", () => {
  it("the slots just before the shop's own come a tier up at the markup, the rest as a fight offers them", () => {
    const game = shopWorld({ cards: 8, shopOnly: 2, fixed: 2, fixedMarkup: 5000, halfPrice: 0 });
    const part = shelfParts(game.content.economy.fence);
    expect(Array.from({ length: 8 }, (_, i) => part(i))).toEqual(["offered", "offered", "offered", "offered", "fixed", "fixed", "shopOnly", "shopOnly"]);
    for (const n of SEEDS.slice(0, 40)) {
      const stock = rollFenceStock(game, sim(game, { seed: seed(n) }).state.run);
      expect(stock.cards.map((c) => c.offer.tier), `seed ${n}`).toEqual([0, 0, 0, 0, 1, 1, 0, 0]);
      stock.cards.forEach((c, i) => {
        const base = game.content.economy.cardPrice[game.content.cards[c.offer.card]!.rarity as "common"];
        expect(c.price, `seed ${n}, slot ${i}`).toBe(part(i) === "fixed" ? base + Math.floor(base / 2) : base);
      });
    }
  });

  it("a card at half price keeps what it would have cost", () => {
    const game = shopWorld({ cards: 7, shopOnly: 2, halfPrice: 1 });
    const halved = rollFenceStock(game, sim(game, { seed: seed(3) }).state.run).cards.filter((c) => c.full !== undefined);
    expect(halved).toHaveLength(1);
    expect(halved[0]!.price).toBe(Math.floor(halved[0]!.full! / 2));
  });
});

describe("cards sold only at the shop (ask only-skating T3-coin-shop)", () => {
  it("a fight's card offer never draws a shop-only card, at any tier", () => {
    const game = shopWorld();
    expect(rewardCards(game).filter((c) => ONLY.includes(c.id))).toEqual([]);
    expect(shopOnlyCards(game).map((c) => c.id)).toEqual(ONLY);
    for (const n of SEEDS) {
      const run = sim(game, { seed: seed(n) }).state.run;
      for (const tier of ["normal", "elite", "boss", "rare"] as const) {
        const offered = rollCardOffer(game, run, rngKeys.offer(encounterKey(C(`x${n}`), null)), tier).map((o) => o.card);
        expect(offered.filter((c) => ONLY.includes(c)), `seed ${n}, ${tier}`).toEqual([]);
      }
    }
  });

  it("the shop's last slots sell shop-only cards and its first slots never do", () => {
    const game = shopWorld();
    const seen = new Set<CardId>();
    for (const n of SEEDS) {
      const stock = stockOn(game, n);
      expect(stock, `seed ${n}`).toHaveLength(7);
      expect(stock.slice(0, 5).filter((c) => ONLY.includes(c)), `seed ${n}`).toEqual([]);
      expect(stock.slice(5).every((c) => ONLY.includes(c)), `seed ${n}: ${stock.join(",")}`).toBe(true);
      stock.slice(5).forEach((c) => seen.add(c));
    }
    expect([...seen].sort()).toEqual([...ONLY].sort());
  });

  it("a shop-only slot whose cards are spent stays empty and never sells a reward card in their place", () => {
    const game = shopWorld({ cards: 7, shopOnly: 2 }, [cardId("r4")]);
    for (const n of SEEDS.slice(0, 30)) expect(stockOn(game, n).filter((c) => c === cardId("r4"))).toHaveLength(1);
    for (const n of SEEDS.slice(0, 30)) expect(stockOn(game, n)).toHaveLength(6);
  });

  it("a game with none sells as before, and a shop-only count past the stock is refused", () => {
    const plain = world();
    expect(shopOnlyCards(plain)).toEqual([]);
    expect(rewardCards(plain)).toHaveLength(cards.filter((c) => c.rarity === "common" || c.rarity === "uncommon" || c.rarity === "rare").length);
    expect(() => stockOn(shopWorld({ cards: 3, shopOnly: 4 }), 1)).toThrow(/no room for 4 shopOnly/);
  });

  it("the opening choice lists what the content lists, a shop-only card too: the mark keeps a card out of the drawn offers alone", () => {
    const game = shopWorld();
    const listed = { ...game, content: { ...game.content, firstChoice: { at: "start" as const, cards: [cardId("c1"), ONLY[0]!] } } };
    const s = sim(listed, { seed: seed(1) });
    openFirstChoice(s);
    const screen = s.state.screen;
    expect(screen.screen === "reward" ? screen.queue[0]?.options : null).toEqual([
      { card: cardId("c1"), tier: 0 },
      { card: ONLY[0], tier: 0 },
    ]);
  });

  it("the shop rolls its rarities at the odds it names, a hard fight's where it says elite", () => {
    const odds = { normal: { common: 10000, uncommon: 0, rare: 0 }, elite: { common: 0, uncommon: 0, rare: 10000 } };
    const rarity = (id: CardId) => cards.find((c) => c.id === id)!.rarity;
    const atNormal = shopWorld({ cards: 3, shopOnly: 0 }, [], { offerOdds: odds });
    const atElite = shopWorld({ cards: 3, shopOnly: 0, odds: "elite" }, [], { offerOdds: odds });
    for (const n of SEEDS.slice(0, 30)) {
      expect(stockOn(atNormal, n).map(rarity)).toEqual(["common", "common", "common"]);
      expect(stockOn(atElite, n).map(rarity)).toEqual(["rare", "rare", "rare"]);
    }
  });
});

describe("rule 127: the removal costs more each time it is bought", () => {
  it("75, then 25 more for each removal already bought", () => {
    const game = world();
    const run = sim(game).state.run;
    expect([0, 1, 2, 3].map((removals) => removalPrice(game, { ...run, removals }))).toEqual([75, 100, 125, 150]);
  });
});
