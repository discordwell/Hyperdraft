// The shop's second shelf (LN538, BRIEF 5.56, the owner: "Shops should offer more cards in general; ... the card selection
// is just the same 3 cards you'd get after a fight but you're also paying money"). A game may mark cards as sold only at
// the shop (CardDef `fenceOnly`, the card side of the relic rarity `fence`) and give the Fence a second shelf of them
// (content `Fence.secondShelf`): how many, and a price mark-up or a table of its own. No fight's reward and no other offer
// draws such a card; the second shelf draws on a key of its own, so the first shelf is the same with it or without it;
// either shelf's card is bought with `buyCard`; the stock survives a save, and a save without the shelf loads as a shop
// with none. Unit: run layer (U5). The real rng runs here (no rng fake).

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CardDef, Content, FenceStock, Game, GameState, SecondShelf } from "../../src/index.ts";
import { cardId, seed } from "../../src/ids.ts";
import { SCHEMA } from "../../src/state.ts";
import { rngKeys } from "../../src/rng-keys.ts";
import { cloneState } from "../../src/engine/clone.ts";
import { boardAction } from "../../src/run/days.ts";
import { economyFaults } from "../../src/run/economy.ts";
import { cardsForSale, fenceAction, fenceActions, rollFenceStock } from "../../src/run/fence.ts";
import { observe } from "../../src/observe.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { fenceOnlyCards, rewardCards, rollCardOffer } from "../../src/run/rewards.ts";
import { migrateSave } from "../../src/run/save.ts";
import { resetFakes } from "./fakes.ts";
import { economy, sim, world } from "./world.ts";
import type { TestSim } from "./world.ts";

vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

const face = { cost: 1, keywords: [], effect: [] };
const shopCard = (id: string, rarity: "starter" | "common" | "uncommon" | "rare"): CardDef => ({ id: cardId(id), name: id, rarity, archetype: "neutral", symbols: ["boot"], type: "skill", base: face, upgraded: face, fenceOnly: true });

/** The shop's own cards: one common, two uncommon, two rare. */
const SHOP_CARDS = [shopCard("s_c1", "common"), shopCard("s_u1", "uncommon"), shopCard("s_u2", "uncommon"), shopCard("s_r1", "rare"), shopCard("s_r2", "rare")];
const SHOP_IDS: ReadonlySet<string> = new Set(SHOP_CARDS.map((c) => c.id));

/** The test world with the shop's own cards in its content and, where given, a second shelf. */
function shopWorld(shelf?: SecondShelf, extra: Partial<Content> = {}): Game {
  const base = world();
  const fence = shelf === undefined ? economy.fence : { ...economy.fence, secondShelf: shelf };
  const cards = { ...base.content.cards, ...Object.fromEntries(SHOP_CARDS.map((c) => [c.id, c])) };
  return { ...base, content: { ...base.content, cards, economy: { ...base.content.economy, fence }, ...extra } as Content };
}

const rarityOf = (g: Game, card: string) => g.content.cards[cardId(card)]!.rarity as "common" | "uncommon" | "rare";

function stockAt(g: Game, n: number, visit = 1): FenceStock {
  const run = initialRun(g, { seed: seed(n), difficulty: "regular" });
  run.fenceVisits = visit;
  return rollFenceStock(g, run);
}

function atFence(g: Game, gold: number): TestSim {
  const s = sim(g, { gold });
  s.state.run.day = 5;
  boardAction(s, { t: "offDuty", what: "fence" });
  return s;
}

function stockOf(s: { readonly state: GameState }): FenceStock {
  const screen = s.state.screen;
  if (screen.screen !== "fence") throw new Error(`expected the Fence, got ${screen.screen}`);
  return screen.stock;
}

describe("the shop's second shelf (LN538)", () => {
  it("a game that says nothing gets today's shop: no second shelf in the stock", () => {
    const stock = stockAt(world(), 1);
    expect("secondShelf" in stock).toBe(false);
    expect(Object.keys(stock)).toEqual(["cards", "relics", "removalPrice", "removalUsed"]);
    // Shop-only cards with no shelf for them: the stock is still today's, and none of them is on it.
    const unshelved = stockAt(shopWorld(), 1);
    expect("secondShelf" in unshelved).toBe(false);
  });

  it("holds only the shop's own cards, each different, priced as the first shelf with the mark-up", () => {
    const g = shopWorld({ cards: 2, price: { markup: 2000 } });
    const markedUp = { common: 60, uncommon: 90, rare: 180 };
    const seen = new Set<string>();
    for (let n = 1; n <= 40; n++) {
      const shelf = stockAt(g, n).secondShelf!;
      expect(shelf).toHaveLength(2);
      expect(new Set(shelf.map((c) => c.offer.card)).size).toBe(2);
      for (const c of shelf) {
        expect(SHOP_IDS.has(c.offer.card)).toBe(true);
        expect(c.price).toBe(markedUp[rarityOf(g, c.offer.card)]);
        expect(c.sold).toBe(false);
        expect(c.offer.tier).toBe(0);
        seen.add(c.offer.card);
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(4);
  });

  it("prices by a table of its own, or as the first shelf where it says no price", () => {
    const table = shopWorld({ cards: 3, price: { byRarity: { common: 11, uncommon: 22, rare: 33 } } });
    const plain = shopWorld({ cards: 3 });
    for (let n = 1; n <= 10; n++) {
      for (const c of stockAt(table, n).secondShelf!) expect(c.price).toBe({ common: 11, uncommon: 22, rare: 33 }[rarityOf(table, c.offer.card)]);
      for (const c of stockAt(plain, n).secondShelf!) expect(c.price).toBe(economy.cardPrice[rarityOf(plain, c.offer.card)]);
    }
  });

  it("holds fewer when the shop's own cards run out, and none when the game has none", () => {
    expect(stockAt(shopWorld({ cards: 9 }), 1).secondShelf!.map((c) => c.offer.card).sort()).toEqual([...SHOP_IDS].sort());
    const noneToSell = { ...world(), content: { ...world().content, economy: { ...economy, fence: { ...economy.fence, secondShelf: { cards: 2 } } } } };
    expect(stockAt(noneToSell, 1).secondShelf).toEqual([]);
  });

  it("no fight's reward and no first shelf ever offers a card only the shop sells", () => {
    const g = shopWorld({ cards: 2 }, { economy: { ...economy, fence: { ...economy.fence, secondShelf: { cards: 2 } }, powers: [cardId("r1")] } });
    expect(rewardCards(g).some((c) => SHOP_IDS.has(c.id))).toBe(false);
    expect(fenceOnlyCards(g).map((c) => c.id)).toEqual([...SHOP_IDS]);
    for (let n = 1; n <= 40; n++) {
      const run = initialRun(g, { seed: seed(n), difficulty: "regular" });
      for (const tier of ["normal", "elite", "boss", "rare", "power"] as const) {
        const offer = rollCardOffer(g, run, rngKeys.offer(`c${n}${tier}` as never), tier);
        expect(offer.filter((o) => SHOP_IDS.has(o.card)), `seed ${n}, ${tier}`).toEqual([]);
      }
      expect(stockAt(g, n).cards.filter((c) => SHOP_IDS.has(c.offer.card))).toEqual([]);
    }
  });

  it("adding the shop's own cards and a second shelf leaves the first shelf, its half price, its relics and every reward as they were", () => {
    const before = world();
    const after = shopWorld({ cards: 2, price: { markup: 2000 } });
    for (let n = 1; n <= 25; n++) {
      for (const visit of [1, 2, 3]) {
        const { secondShelf, ...first } = stockAt(after, n, visit);
        expect(secondShelf).toHaveLength(2);
        expect(first, `seed ${n}, visit ${visit}`).toEqual(stockAt(before, n, visit));
      }
      const runBefore = initialRun(before, { seed: seed(n), difficulty: "regular" });
      const runAfter = initialRun(after, { seed: seed(n), difficulty: "regular" });
      const key = rngKeys.offer(`case${n}` as never);
      expect(rollCardOffer(after, runAfter, key, "normal")).toEqual(rollCardOffer(before, runBefore, key, "normal"));
      expect(runAfter.rarePity).toBe(runBefore.rarePity);
    }
  });

  it("sells either shelf's cards with buyCard: the price is paid, the card joins the deck, and its slot is sold", () => {
    const g = shopWorld({ cards: 2, price: { markup: 2000 } });
    const s = atFence(g, 1000);
    const stock = stockOf(s);
    const second = stock.secondShelf!;
    const buys = fenceActions(g, s.state).filter((a) => a.t === "buyCard").map((a) => (a.t === "buyCard" ? a.card : null));
    expect(buys).toEqual([...stock.cards, ...second].map((c) => c.offer.card));

    const own = second[1]!;
    fenceAction(s, { t: "buyCard", card: own.offer.card });
    expect(s.state.run.gold).toBe(1000 - own.price);
    expect(stockOf(s).secondShelf![1]!.sold).toBe(true);
    expect(Object.values(s.state.run.deck).filter((c) => c.card === own.offer.card)).toHaveLength(1);
    expect(s.log.events.filter((e) => e.e === "cardGained").map((e) => (e.e === "cardGained" ? e.def : null))).toEqual([own.offer.card]);
    expect(fenceActions(g, s.state).some((a) => a.t === "buyCard" && a.card === own.offer.card)).toBe(false);
    expect(() => fenceAction(s, { t: "buyCard", card: own.offer.card })).toThrow(/not for sale/);

    const first = stock.cards[0]!;
    fenceAction(s, { t: "buyCard", card: first.offer.card });
    expect(s.state.run.gold).toBe(1000 - own.price - first.price);
    expect(stockOf(s).cards[0]!.sold).toBe(true);
    // Each card bought is named by its own slot (rule 129's origin), the second shelf's after the first's.
    const origins = Object.values(s.state.run.deck).filter((c) => c.card === own.offer.card || c.card === first.offer.card).map((c) => c.origin);
    expect(origins).toEqual([`a1d5/fence/${stock.cards.length + 1}/${own.offer.card}#0`, `a1d5/fence/0/${first.offer.card}#0`]);
  });

  it("offers a second-shelf card only when it can be afforded", () => {
    const g = shopWorld({ cards: 2, price: { byRarity: { common: 500, uncommon: 500, rare: 500 } } });
    const s = atFence(g, 499);
    const second = stockOf(s).secondShelf!;
    const buys = fenceActions(g, s.state).flatMap((a) => (a.t === "buyCard" ? [a.card] : []));
    expect(buys.some((c) => second.some((x) => x.offer.card === c))).toBe(false);
    expect(() => fenceAction(s, { t: "buyCard", card: second[0]!.offer.card })).toThrow(/cannot afford/);
  });
});

describe("every card on sale, both shelves, in one row (core `cardsForSale`; LN538)", () => {
  it("reads a stock's two shelves in order, each card with its shelf and its place on it, and a view's alike", () => {
    const g = shopWorld({ cards: 2, price: { markup: 2000 } });
    const s = atFence(g, 1000);
    const stock = stockOf(s);
    const row = cardsForSale(stock);
    expect(row.map((c) => [c.shelf, c.index])).toEqual([...stock.cards.map((_, i) => ["first", i]), ["second", 0], ["second", 1]]);
    // The stock's own slots, so a reader that marks one sold marks the stock's.
    expect(row.map((c) => c.slot)).toEqual([...stock.cards, ...stock.secondShelf!]);
    expect(row[stock.cards.length]!.slot).toBe(stock.secondShelf![0]);
    const view = observe(g, s.state).screen;
    if (view.view !== "fence") throw new Error("expected the Fence's view");
    expect(cardsForSale(view).map((c) => [c.shelf, c.index, c.slot.card.card, c.slot.price])).toEqual(row.map((c) => [c.shelf, c.index, c.slot.offer.card, c.slot.price]));
  });

  it("is the first shelf alone where the game has no second", () => {
    const s = atFence(world(), 1000);
    expect(cardsForSale(stockOf(s)).map((c) => [c.shelf, c.slot])).toEqual(stockOf(s).cards.map((c) => ["first", c]));
  });
});

describe("the second shelf in a save (LN538)", () => {
  it("survives a save and a copy: read back equal, and a copy's purchase leaves the original unsold", () => {
    const g = shopWorld({ cards: 2, price: { markup: 2000 } });
    const s = atFence(g, 1000);
    const back = migrateSave(JSON.parse(JSON.stringify(s.state)));
    expect(back).toEqual(s.state);
    expect(stockOf({ state: back }).secondShelf).toHaveLength(2);
    const copy = cloneState(s.state);
    const card = stockOf({ state: copy }).secondShelf![0]!;
    fenceAction({ ...s, state: copy }, { t: "buyCard", card: card.offer.card });
    expect(stockOf({ state: copy }).secondShelf![0]!.sold).toBe(true);
    expect(stockOf(s).secondShelf![0]!.sold).toBe(false);
  });

  it("a save written before the second shelf loads as a shop with none, and its shelf sells as before", () => {
    const g = shopWorld({ cards: 2, price: { markup: 2000 } });
    const s = atFence(g, 1000);
    const json = JSON.parse(JSON.stringify(s.state)) as { screen: { stock: Record<string, unknown> } };
    delete json.screen.stock["secondShelf"];
    const old = migrateSave(json);
    expect(old.schema).toBe(SCHEMA);
    expect(stockOf({ state: old }).secondShelf).toBeUndefined();
    const first = stockOf({ state: old }).cards.map((c) => c.offer.card);
    expect(fenceActions(g, old).flatMap((a) => (a.t === "buyCard" ? [a.card] : []))).toEqual(first);
    const loaded = { ...s, state: old };
    fenceAction(loaded, { t: "buyCard", card: first[0]! });
    expect(stockOf(loaded).cards[0]!.sold).toBe(true);
    expect(stockOf({ state: cloneState(old) }).secondShelf).toBeUndefined();
  });

  it("a schema-12 save at the Fence (cards with `upgraded`) loads as this build's shop with no second shelf", () => {
    const s = atFence(world(), 1000);
    const json = JSON.parse(JSON.stringify(s.state)) as Record<string, unknown> & { run: { deck: Record<string, Record<string, unknown>> }; screen: { stock: { cards: { offer: Record<string, unknown> }[] } } };
    const old = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, v]) => (k === "tier" ? ["upgraded", (v as number) > 0] : [k, v])));
    json["schema"] = 12;
    json.run.deck = Object.fromEntries(Object.entries(json.run.deck).map(([u, c]) => [u, old(c)]));
    for (const c of json.screen.stock.cards) c.offer = old(c.offer);
    const back = migrateSave(json);
    expect(back).toEqual(s.state);
    expect(stockOf({ state: back }).secondShelf).toBeUndefined();
  });
});

describe("the shop's own cards are checked as a run starts (LN538)", () => {
  it("a card only the shop sells must have a reward's rarity and may not be named by a list of offered cards", () => {
    const starter = shopCard("s_st", "starter");
    const base = shopWorld({ cards: 2 });
    const bad = {
      ...base,
      content: {
        ...base.content,
        cards: { ...base.content.cards, [starter.id]: starter },
        firstChoice: { at: "start", cards: [cardId("c1"), cardId("s_u1")] },
        economy: { ...base.content.economy, fence: { ...economy.fence, secondShelf: { cards: -1, price: { byRarity: { common: 10, uncommon: 2.5, rare: 30 } } } } },
      } as Content,
    };
    expect(economyFaults(bad.content)).toEqual([
      "economy.fence.secondShelf.cards is -1, not a whole number of 0 or more",
      "economy.fence.secondShelf.price.byRarity.uncommon is 2.5, not a whole number of 0 or more",
      "card s_st is sold only at the shop and is starter: such a card is common, uncommon or rare",
      "firstChoice.cards offers s_u1, which only the shop sells",
    ]);
    expect(() => initialRun(bad, { seed: seed(1), difficulty: "regular" })).toThrow(/economy cannot run/);
    expect(economyFaults(base.content)).toEqual([]);
  });

  it("a card only the shop sells may not start in the deck or be a deck's power", () => {
    const base = shopWorld({ cards: 2 });
    const bad = { ...base, content: { ...base.content, starterDeck: [...base.content.starterDeck, cardId("s_c1"), cardId("s_c1")], economy: { ...base.content.economy, powers: [cardId("r1"), cardId("s_r1")] } } as Content };
    expect(economyFaults(bad.content)).toEqual(["economy.powers offers s_r1, which only the shop sells", "starterDeck holds s_c1, which only the shop sells"]);
  });

  it("a price table that leaves out a rarity is a fault, not a crash", () => {
    const g = shopWorld({ cards: 2, price: { byRarity: { common: 10, rare: 30 } } } as unknown as SecondShelf);
    expect(economyFaults(g.content)).toEqual(["economy.fence.secondShelf.price.byRarity.uncommon is missing: a whole number of 0 or more"]);
  });

  it("a price names one of markup and byRarity: the type refuses both and neither, and the check says so of content built without it", () => {
    const table = { common: 10, uncommon: 20, rare: 30 };
    // @ts-expect-error both ways to price at once
    const both: SecondShelf = { cards: 2, price: { markup: 2000, byRarity: table } };
    // @ts-expect-error neither
    const neither: SecondShelf = { cards: 2, price: {} };
    expect(economyFaults(shopWorld(both).content)).toEqual(["economy.fence.secondShelf.price names both of markup and byRarity: it names one"]);
    expect(economyFaults(shopWorld(neither).content)).toEqual(["economy.fence.secondShelf.price names neither of markup and byRarity: it names one"]);
    expect(() => initialRun(shopWorld(neither), { seed: seed(1), difficulty: "regular" })).toThrow(/economy cannot run/);
    // A mark-up is a whole number of basis points, not a range.
    expect(economyFaults(shopWorld({ cards: 2, price: { markup: { min: 1, max: 2 } } } as unknown as SecondShelf).content)).toEqual(["economy.fence.secondShelf.price.markup is [object Object], not a whole number of 0 or more"]);
  });
});
