// A shop that sells trays (content `FenceDef.trays`; the owner, 2026-12-22, BRIEF 5.103: our games stop sharing one way
// of selling): two things on each, a relic or one of the shop's own cards with a reward card beside it, one price for
// both, bought whole or not at all. The real rng runs here (no rng fake).

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CardDef, Content, FenceStock, Game } from "../../src/index.ts";
import { cardId, seed } from "../../src/ids.ts";
import { boardAction } from "../../src/run/days.ts";
import { cardsBeside, fenceAction, fenceActions, rollFenceStock } from "../../src/run/fence.ts";
import { observe } from "../../src/observe.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { rewardCards } from "../../src/run/rewards.ts";
import { resetFakes } from "./fakes.ts";
import { economy, sim, world } from "./world.ts";

vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

const face = { cost: 1, keywords: [], effect: [] };
const own = (id: string, rarity: "uncommon" | "rare"): CardDef => ({ id: cardId(id), name: id, rarity, archetype: "neutral", symbols: ["boot"], type: "skill", base: face, upgraded: face, fenceOnly: true });
const OWN = [own("s_u1", "uncommon"), own("s_u2", "uncommon"), own("s_r1", "rare")];

/** The test world with a shop of trays: every second reward card is of the kind the shop's own cards are of. */
function trayWorld(): Game {
  const base = world();
  const kinds = Object.fromEntries([...rewardCards(base).filter((_, i) => i % 2 === 0).map((c) => c.id as string), ...OWN.map((c) => c.id as string)].map((id) => [id, "loud"]));
  const fence = { ...economy.fence, cards: 5, relics: 3, halfPrice: 1, secondShelf: { cards: 2, price: { markup: 2000 } }, trays: { kinds } };
  return { ...base, content: { ...base.content, cards: { ...base.content.cards, ...Object.fromEntries(OWN.map((c) => [c.id, c])) }, economy: { ...base.content.economy, fence } } as Content };
}

const stockAt = (g: Game, n: number): FenceStock => rollFenceStock(g, { ...initialRun(g, { seed: seed(n), difficulty: "regular" }), fenceVisits: 1 });
const price = (g: Game, card: string): number => g.content.economy.cardPrice[g.content.cards[cardId(card)]!.rarity as "common" | "uncommon" | "rare"];

describe("a shop's trays", () => {
  it("each hold a relic or one of the shop's own cards with a reward card beside it, never two cards of one kind, and nothing is sold alone", () => {
    const g = trayWorld();
    const kinds = g.content.economy.fence.trays!.kinds;
    const fights = new Set(rewardCards(g).map((c) => c.id as string));
    for (let n = 1; n <= 40; n++) {
      const stock = stockAt(g, n);
      expect(stock.cards, `seed ${n}`).toEqual([]);
      const trays = [...stock.relics, ...stock.secondShelf!];
      expect(trays.length, `seed ${n}`).toBe(5);
      const beside = cardsBeside(stock).map((c) => c.card as string);
      expect([beside.length, new Set(beside).size, beside.every((c) => fights.has(c))], `seed ${n}`).toEqual([5, 5, true]);
      for (const t of stock.secondShelf!) expect(kinds[t.with!.card], `seed ${n}: ${t.offer.card} beside ${t.with!.card}`).not.toBe(kinds[t.offer.card]);
    }
  });

  it("cost what the dearer of their two things would, and one of them half", () => {
    const g = trayWorld();
    for (let n = 1; n <= 40; n++) {
      const stock = stockAt(g, n);
      const relicPrice = (r: string): number => g.content.economy.relicPrice[g.content.relics[r as never]!.rarity === "fence" ? "common" : (g.content.relics[r as never]!.rarity as "common")];
      const whole = [...stock.relics.map((r) => Math.max(relicPrice(r.relic), price(g, r.with!.card))), ...stock.secondShelf!.map((c) => Math.max((price(g, c.offer.card) * 6) / 5, price(g, c.with!.card)))];
      const trays = [...stock.relics, ...stock.secondShelf!];
      expect(trays.map((t) => t.full ?? t.price), `seed ${n}`).toEqual(whole);
      const half = trays.filter((t) => t.full !== undefined);
      expect(half.map((t) => t.price), `seed ${n}`).toEqual(half.map((t) => Math.floor(t.full! / 2)));
      expect(half.length, `seed ${n}`).toBe(1);
    }
  });

  it("are bought whole: one act a tray, one price, both things his, and the page says what comes with what", () => {
    const g = trayWorld();
    const s = sim(g, { gold: 5000 });
    s.state.run.day = 5;
    boardAction(s, { t: "offDuty", what: "fence" });
    if (s.state.screen.screen !== "fence") throw new Error("not at the shop");
    const { stock } = s.state.screen;
    const screen = observe(g, s.state).screen;
    if (screen.view !== "fence") throw new Error("not at the shop");
    expect([...screen.relics, ...screen.secondShelf!].map((t) => t.with?.card)).toEqual([...stock.relics, ...stock.secondShelf!].map((t) => t.with!.card));
    expect(fenceActions(g, s.state).filter((a) => a.t === "buyCard" || a.t === "buyRelic").length).toBe(5);

    const cardsNow = (): string[] => Object.values(s.state.run.deck).map((c) => c.card as string);
    const relic = stock.relics[0]!;
    const mine = stock.secondShelf![0]!;
    const [gold, had] = [s.state.run.gold, cardsNow().length];
    fenceAction(s, { t: "buyRelic", relic: relic.relic });
    expect([s.state.run.gold, s.state.run.relics.includes(relic.relic), cardsNow().slice(had)]).toEqual([gold - relic.price, true, [relic.with!.card]]);
    fenceAction(s, { t: "buyCard", card: mine.offer.card });
    expect([s.state.run.gold, cardsNow().slice(had + 1)]).toEqual([gold - relic.price - mine.price, [mine.offer.card, mine.with!.card]]);
    expect(fenceActions(g, s.state).filter((a) => a.t === "buyCard" || a.t === "buyRelic").length).toBe(3);
    // The card beside a thing is not sold without it.
    expect(() => fenceAction(s, { t: "buyCard", card: stock.relics[1]!.with!.card })).toThrow(/not for sale/);
  });
});
