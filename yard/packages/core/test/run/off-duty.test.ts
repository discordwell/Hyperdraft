// Off duty: Rest, Study and the Fence (rules 11, 110, 126, 127, 135).
// Unit: run layer (U5).

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FenceStock } from "../../src/index.ts";
import { cardId, cardUid, relicId, seed } from "../../src/ids.ts";
import { boardAction } from "../../src/run/days.ts";
import { fenceAction, fenceActions, keptNames, rollFenceStock } from "../../src/run/fence.ts";
import { studyAction, studyActions } from "../../src/run/off-duty.ts";
import { resetFakes, rolls } from "./fakes.ts";
import { sim, world } from "./world.ts";
import type { TestSim } from "./world.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

const deck = (...ids: string[]) => ids.map((id) => ({ card: cardId(id), upgraded: false }));

function onBoard(s: TestSim, day = 5): TestSim {
  s.state.run.day = day;
  return s;
}

function stockOf(s: TestSim): FenceStock {
  const screen = s.state.screen;
  if (screen.screen !== "fence") throw new Error(`expected the Fence, got ${screen.screen}`);
  return screen.stock;
}

describe("Rest and Study (rules 11, 110)", () => {
  it("rule 110: Rest heals 30% of max HP rounded down, uses an off-duty action and ends the day", () => {
    const s = onBoard(sim(world(), { hp: 40 }));
    boardAction(s, { t: "offDuty", what: "rest" });
    expect(s.state.run).toMatchObject({ hp: 61, offDutyLeft: 3, day: 6 });
  });

  it("rule 110: Rest never heals above max HP", () => {
    const s = onBoard(sim(world(), { hp: 60 }));
    boardAction(s, { t: "offDuty", what: "rest" });
    expect(s.state.run.hp).toBe(70);
  });

  it("rule 110: Study upgrades 2 cards, then the day ends", () => {
    const s = onBoard(sim(world(), { deck: deck("jab", "duck", "c1") }));
    boardAction(s, { t: "offDuty", what: "study" });
    expect(s.state.run.offDutyLeft).toBe(3);
    studyAction(s, { t: "upgrade", card: cardUid(1) });
    expect(s.state.screen).toEqual({ screen: "study", left: 1 });
    studyAction(s, { t: "upgrade", card: cardUid(3) });
    expect(Object.values(s.state.run.deck).map((c) => c.tier > 0)).toEqual([true, false, true]);
    expect(s.state.run.day).toBe(6);
  });

  it("rule 11: a card is upgraded once, and Junk has no upgrade", () => {
    const s = onBoard(sim(world(), { deck: [{ card: cardId("jab"), upgraded: true }, ...deck("duck", "hangover")] }));
    boardAction(s, { t: "offDuty", what: "study" });
    expect(studyActions(s.game, s.state)).toEqual([{ t: "upgrade", card: cardUid(2) }, { t: "finishStudy" }]);
    // With nothing left to upgrade, the day ends after one upgrade.
    studyAction(s, { t: "upgrade", card: cardUid(2) });
    expect(s.state.run.day).toBe(6);
  });

  it("finishStudy ends the day with upgrades unused", () => {
    const s = onBoard(sim(world()));
    boardAction(s, { t: "offDuty", what: "study" });
    studyAction(s, { t: "finishStudy" });
    expect(s.state.run.day).toBe(6);
    expect(Object.values(s.state.run.deck).every((c) => c.tier === 0)).toBe(true);
  });

  // Regression (X4c; delve T4 r1's integrator): with studyUpgrades 0 the Study still opened, its first upgrade took
  // `left` below 0, and the count never reached 0 again, so it raised card after card and the day did not end.
  it("a Study of no upgrades raises nothing and ends the day as it opens", () => {
    const base = world();
    const game = { ...base, content: { ...base.content, economy: { ...base.content.economy, studyUpgrades: 0 } } };
    const s = onBoard(sim(game, { deck: deck("jab", "duck", "c1") }));
    boardAction(s, { t: "offDuty", what: "study" });
    expect([s.state.screen.screen, s.state.run.day, s.state.run.offDutyLeft]).toEqual(["board", 6, 3]);
    expect(Object.values(s.state.run.deck).every((c) => c.tier === 0)).toBe(true);
  });

  it("a Study lists no upgrade once its count is spent", () => {
    const s = onBoard(sim(world(), { deck: deck("jab", "duck", "c1") }));
    s.state.screen = { screen: "study", left: 0 };
    expect(studyActions(s.game, s.state)).toEqual([{ t: "finishStudy" }]);
  });
});

describe("the Fence (rules 126, 127, 135)", () => {
  it("rule 126: 6 different cards, one at half price, 3 different relics, one removal, with new stock on each visit", () => {
    const game = world();
    for (let n = 0; n < 30; n++) {
      const run = sim(game, { seed: seed(n), relics: [relicId("rc1")] }).state.run;
      run.fenceVisits = 1;
      const stock = rollFenceStock(game, run);
      expect(new Set(stock.cards.map((c) => c.offer.card)).size).toBe(6);
      const full = stock.cards.map((c) => game.content.economy.cardPrice[rarityOf(game, c.offer.card)]);
      const half = stock.cards.filter((c, i) => c.price !== full[i]);
      expect(half).toHaveLength(1);
      expect(half[0]!.price).toBe(full[stock.cards.indexOf(half[0]!)]! >> 1);
      expect(new Set(stock.relics.map((r) => r.relic)).size).toBe(3);
      expect(stock.relics.some((r) => r.relic === "rc1" || r.relic.startsWith("rb"))).toBe(false);
      expect(stock.removalUsed).toBe(false);
    }
    const s = onBoard(sim(game));
    boardAction(s, { t: "offDuty", what: "fence" });
    fenceAction(s, { t: "leaveFence" });
    boardAction(s, { t: "offDuty", what: "fence" });
    expect([...new Set(rolls.map((r) => r.key).filter((k) => k.startsWith("fence")))]).toEqual(["fence/a1/1", "fence/a1/2"]);
    expect(s.state.run.offDutyLeft).toBe(2);
  });

  it("rule 127: cards cost 50, 75 or 150 by rarity, relics 150, 250 or 300, and a Fence-only relic 150", () => {
    const game = world();
    const run = sim(game, { seed: seed(3) }).state.run;
    for (let visit = 1; visit <= 20; visit++) {
      run.fenceVisits = visit;
      const stock = rollFenceStock(game, run);
      for (const c of stock.cards) expect([50, 75, 150, 25, 37]).toContain(c.price);
      const price = { rc1: 150, rc2: 150, ru1: 250, rr1: 300, rf1: 150 } as Record<string, number>;
      for (const r of stock.relics) expect(r.price).toBe(price[r.relic]);
    }
  });

  it("rule 127: a removal costs 75 plus 25 for each removal already bought this run", () => {
    const s = onBoard(sim(world(), { gold: 500 }));
    boardAction(s, { t: "offDuty", what: "fence" });
    expect(stockOf(s).removalPrice).toBe(75);
    fenceAction(s, { t: "removeCard", card: cardUid(1) });
    expect(s.state.run).toMatchObject({ gold: 425, removals: 1 });
    expect(Object.keys(s.state.run.deck)).toEqual(["2", "3"]);
    // One removal a visit.
    expect(fenceActions(s.game, s.state).some((a) => a.t === "removeCard")).toBe(false);
    fenceAction(s, { t: "leaveFence" });
    boardAction(s, { t: "offDuty", what: "fence" });
    expect(stockOf(s).removalPrice).toBe(100);
  });

  it("rule 135: Hangover can never be removed; Junk that leaves with the act can", () => {
    const s = onBoard(sim(world(), { deck: deck("jab", "hangover", "chalked_palm"), gold: 500 }));
    boardAction(s, { t: "offDuty", what: "fence" });
    const removals = fenceActions(s.game, s.state).filter((a) => a.t === "removeCard");
    expect(removals).toEqual([{ t: "removeCard", card: cardUid(1) }, { t: "removeCard", card: cardUid(3) }]);
    expect(() => fenceAction(s, { t: "removeCard", card: cardUid(2) })).toThrow();
  });

  // Ruling 11 (2026-12-04): "no beat that only a kill can pass for a deck that may hold no Attack".
  it("rule 126: the Fence never removes your last Attack card; with two, either may go", () => {
    const base = world();
    const hook = { id: cardId("hook"), name: "Hook", rarity: "common", archetype: "neutral", symbols: ["boot"], type: "attack", base: { cost: 1, keywords: [], effect: [] }, upgraded: { cost: 1, keywords: [], effect: [] } } as const;
    const game = { ...base, content: { ...base.content, cards: { ...base.content.cards, [hook.id]: hook } } } as typeof base;
    const removals = (d: string[]) => {
      const s = onBoard(sim(game, { deck: deck(...d), gold: 500 }));
      boardAction(s, { t: "offDuty", what: "fence" });
      return fenceActions(s.game, s.state).filter((a) => a.t === "removeCard");
    };
    expect(removals(["hook", "jab", "duck"])).toEqual([{ t: "removeCard", card: cardUid(2) }, { t: "removeCard", card: cardUid(3) }]);
    expect(removals(["hook", "hook", "jab"])).toEqual([1, 2, 3].map((n) => ({ t: "removeCard", card: cardUid(n) })));
  });

  // Regression (ask beast T7-keep-answer, 2026-12-12): the third game's one calming card could be taken out at the
  // shop, so a deck could lose its answer to a thing frightened past its nerve.
  it("never removes a card its def keeps, and removes the same card without the mark", () => {
    const base = world();
    const duck = base.content.cards[cardId("duck")]!;
    const game = { ...base, content: { ...base.content, cards: { ...base.content.cards, [duck.id]: { ...duck, kept: true } } } } as typeof base;
    const removals = (g: typeof base) => {
      const s = onBoard(sim(g, { deck: deck("jab", "jab", "duck"), gold: 500 }));
      boardAction(s, { t: "offDuty", what: "fence" });
      return { s, removals: fenceActions(s.game, s.state).filter((a) => a.t === "removeCard") };
    };
    expect(removals(base).removals).toEqual([1, 2, 3].map((n) => ({ t: "removeCard", card: cardUid(n) })));
    const kept = removals(game);
    expect(kept.removals).toEqual([1, 2].map((n) => ({ t: "removeCard", card: cardUid(n) })));
    expect(() => fenceAction(kept.s, { t: "removeCard", card: cardUid(3) })).toThrow(/cannot be removed/);
  });

  // Beast T5 r5 (LN255): kept by kind, six of the starter's ten could never leave and the remover thinned only the rest.
  it("removes a kept card beside another copy of it, never its last, and the shop's view names it", () => {
    const base = world();
    const duck = base.content.cards[cardId("duck")]!;
    const game = { ...base, content: { ...base.content, cards: { ...base.content.cards, [duck.id]: { ...duck, kept: true } } } } as typeof base;
    const s = onBoard(sim(game, { deck: deck("jab", "jab", "duck", "duck"), gold: 500 }));
    boardAction(s, { t: "offDuty", what: "fence" });
    expect(fenceActions(s.game, s.state).filter((a) => a.t === "removeCard")).toEqual([1, 2, 3, 4].map((n) => ({ t: "removeCard", card: cardUid(n) })));
    expect(keptNames(s.game, s.state.run)).toEqual([duck.name]);
    fenceAction(s, { t: "removeCard", card: cardUid(3) });
    expect(Object.values(s.state.run.deck).filter((c) => c.card === duck.id)).toHaveLength(1);
  });

  it("offers only what the player can afford, and a purchase pays and adds the card or relic", () => {
    const s = onBoard(sim(world(), { gold: 60 }));
    boardAction(s, { t: "offDuty", what: "fence" });
    const stock = stockOf(s);
    const affordable = stock.cards.filter((c) => c.price <= 60).map((c) => c.offer.card);
    const actions = fenceActions(s.game, s.state);
    expect(actions.filter((a) => a.t === "buyCard").map((a) => (a.t === "buyCard" ? a.card : ""))).toEqual(affordable);
    expect(actions.some((a) => a.t === "buyRelic" || a.t === "removeCard")).toBe(false);
    expect(actions.at(-1)).toEqual({ t: "leaveFence" });
    const buy = actions[0]!;
    if (buy.t !== "buyCard") throw new Error("expected a card to buy");
    const price = stock.cards.find((c) => c.offer.card === buy.card)!.price;
    fenceAction(s, buy);
    expect(s.state.run.gold).toBe(60 - price);
    expect(Object.values(s.state.run.deck).at(-1)!.card).toBe(buy.card);
    expect(fenceActions(s.game, s.state).some((a) => a.t === "buyCard" && a.card === buy.card)).toBe(false);
  });
});

function rarityOf(game: ReturnType<typeof world>, card: string): "common" | "uncommon" | "rare" {
  const r = game.content.cards[cardId(card)]!.rarity;
  if (r !== "common" && r !== "uncommon" && r !== "rare") throw new Error(`${card} is not a reward card`);
  return r;
}
