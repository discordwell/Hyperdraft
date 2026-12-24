// A first shelf that is traded for (content `FenceDef.trade`; 2026-12-22, BRIEF 5.103: Delve's trader). A card of the deck
// pays for one on the shelf of the same rarity; a starting card counts below a common and pays for one with money on top;
// what is got stands at the tier of the card given; the deck is as big after a trade as before it. No money buys from
// that shelf. A shop written while it was sold for money opens as a trade shelf. Unit: run layer (U5). The real rng runs
// here (no rng fake).

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Action, Content, FenceStock, Game } from "../../src/index.ts";
import { cardId } from "../../src/ids.ts";
import { boardAction } from "../../src/run/days.ts";
import { economyFaults } from "../../src/run/economy.ts";
import { fenceAction, fenceActions, tradeWorth } from "../../src/run/fence.ts";
import { observe } from "../../src/observe.ts";
import { resetFakes } from "./fakes.ts";
import { economy, sim, world } from "./world.ts";
import type { TestSim } from "./world.ts";

vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

const FENCE = { ...economy.fence, halfPrice: 0, trade: { starter: 60 } };
const tradeWorld = (fence: object = FENCE): Game => {
  const base = world();
  return { ...base, content: { ...base.content, economy: { ...base.content.economy, fence } } as Content };
};

/** A shop holding `shelf` and a deck of `deck` (each `<card>@<tier>`), with `gold`. */
function shop(gold: number, deck: readonly string[], shelf: readonly string[], game = tradeWorld()): TestSim {
  const s = sim(game, { gold });
  s.state.run.day = 5;
  boardAction(s, { t: "offDuty", what: "fence" });
  const of = (x: string) => ({ card: cardId(x.split("@")[0]!), tier: Number(x.split("@")[1] ?? 0) });
  const proto = Object.values(s.state.run.deck)[0]!;
  s.state.run.deck = Object.fromEntries(deck.map((x, i) => [900 + i, { ...proto, uid: 900 + i, ...of(x) }])) as unknown as typeof s.state.run.deck;
  stockOf(s).cards = shelf.map((x) => ({ offer: of(x), price: 0, sold: false }));
  return s;
}

function stockOf(s: TestSim): FenceStock {
  const { screen } = s.state;
  if (screen.screen !== "fence") throw new Error(`expected the shop, got ${screen.screen}`);
  return screen.stock;
}

const tradesOf = (s: TestSim): string[] => fenceActions(s.game, s.state).flatMap((a) => (a.t === "tradeCard" ? [`${s.state.run.deck[a.give]!.card} for ${a.card}`] : []));
const deckOf = (s: TestSim): string[] => Object.values(s.state.run.deck).map((c) => `${c.card}@${c.tier}`).sort();
const trade = (give: number, card: string): Action => ({ t: "tradeCard", give, card: cardId(card) }) as unknown as Action;

describe("a shelf that is traded for", () => {
  it("takes a card for one of its own rarity, and a starting card and money for a common", () => {
    expect(tradesOf(shop(60, ["jab", "c1", "u1", "r1", "hangover"], ["c2", "c3", "u2", "r2"]))).toEqual(["jab for c2", "jab for c3", "c1 for c2", "c1 for c3", "u1 for u2", "r1 for r2"]);
    // Without the money a starting card pays for nothing, and a card never pays for another of itself.
    expect(tradesOf(shop(59, ["jab", "c1"], ["c1", "c2"]))).toEqual(["c1 for c2"]);
    expect(tradeWorth(tradeWorld(), "hangover")).toBeNull();
    expect(tradeWorth(world(), "c1")).toBeNull();
  });

  it("gives the card at the tier of the one given, takes that one, and leaves the deck as big as it was", () => {
    const s = shop(60, ["jab", "c1@1", "u1"], ["c2", "u2"]);
    fenceAction(s, trade(901, "c2") as never);
    expect(deckOf(s)).toEqual(["c2@1", "jab@0", "u1@0"]);
    expect(s.state.run.gold).toBe(60);
    fenceAction(s, trade(902, "u2") as never);
    expect(deckOf(s)).toEqual(["c2@1", "jab@0", "u2@0"]);
    expect(stockOf(s).cards.map((c) => c.sold)).toEqual([true, true]);
  });

  it("takes the money with a starting card, and refuses a trade that does not pay", () => {
    const s = shop(60, ["jab", "jab", "u1"], ["c2", "c3", "u2"]);
    expect(() => fenceAction(s, trade(902, "c2") as never)).toThrow();
    fenceAction(s, trade(900, "c2") as never);
    expect([s.state.run.gold, deckOf(s)]).toEqual([0, ["c2@0", "jab@0", "u1@0"]]);
    expect(() => fenceAction(s, trade(901, "c3") as never)).toThrow();
    expect(() => fenceAction(s, trade(902, "c2") as never)).toThrow();
  });

  it("sells nothing on that shelf for money, and a second shelf as before", () => {
    const s = shop(999, ["jab"], ["c2", "u2"]);
    stockOf(s).secondShelf = [{ offer: { card: cardId("r4"), tier: 0 }, price: 180, sold: false }];
    expect(fenceActions(s.game, s.state).flatMap((a) => (a.t === "buyCard" ? [a.card] : []))).toEqual(["r4"]);
    expect(() => fenceAction(s, { t: "buyCard", card: cardId("u2") } as never)).toThrow();
  });

  it("rolls and shows the shelf with no price, at the found tier, and opens one written while it was sold for money so", () => {
    const s = shop(0, ["jab"], ["c2"]);
    expect(stockOf(sim2(s)).cards.every((c) => c.price === 0 && c.offer.tier === 0)).toBe(true);
    stockOf(s).cards = [{ offer: { card: cardId("c2"), tier: 1 }, price: 50, sold: false }, { offer: { card: cardId("u2"), tier: 0 }, price: 75, sold: true }];
    const { screen } = observe(s.game, s.state);
    if (screen.view !== "fence") throw new Error("not at the shop");
    expect(screen.trade).toEqual({ starter: 60 });
    expect(screen.cards.map((c) => [c.card.card, c.card.tier, c.price, c.sold])).toEqual([["c2", 0, 0, false], ["u2", 0, 0, true]]);
  });

  it("refuses content that prices a shelf no money buys from", () => {
    const faults = (fence: object) => economyFaults(tradeWorld(fence).content).filter((f) => f.includes("fence"));
    expect(faults(FENCE)).toEqual([]);
    expect(faults({ ...FENCE, halfPrice: 1 })).toHaveLength(1);
    expect(faults({ ...FENCE, trade: { starter: 1.5 } })).toHaveLength(1);
  });
});

/** A shop opened afresh in the same world, its stock as rolled. */
function sim2(s: TestSim): TestSim {
  const t = sim(s.game, { gold: 0 });
  t.state.run.day = 5;
  boardAction(t, { t: "offDuty", what: "fence" });
  return t;
}
