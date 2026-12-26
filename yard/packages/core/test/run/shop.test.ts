// The shop (KEPT.md): what stands in it, what it takes, and when it is left.

import { describe, expect, it } from "vitest";
import type { CardDef, CardId, FenceDef, Game, GameState } from "../../src/index.ts";
import { deckCards, economyFaults, openFence, createLog, rngKeys, rollCardOffer } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";
import { game as onMap } from "../../../../games/stub-map/content/index.ts";
import { changed, keys, press, start, withEconomy } from "../play.ts";

const game = noir as unknown as Game;
const shop = (g: Game, more: Partial<FenceDef>): Game => withEconomy(g, { fence: { ...g.content.economy.fence, ...more } });
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);

/** A run in its shop, with this much money. */
function inside(g: Game, n: number, gold = 9999): GameState & { readonly screen: { readonly screen: "fence" } } {
  return changed(start(g, n), (s) => {
    openFence({ game: g, state: s, log: createLog(false) });
    s.run.gold = gold;
  }) as ReturnType<typeof inside>;
}

const def = (g: Game, id: string): CardDef => g.content.cards[id as CardId]!;
const RELIC_OF = (g: Game, id: string) => g.content.relics[id as keyof typeof g.content.relics]!;

describe("the shop", () => {
  // BRIEF 5.56, LN538: the cards for sale were the ones a fight pays, and one paid money for them. Two ways a game may say it: the last
  // places of the shelf, or a shelf of their own.
  it.each([
    ["on the last places of its shelf", "shopOnly", { shopOnly: 2 }],
    ["on a second shelf", "fenceOnly", { secondShelf: { cards: 2 } }],
  ] as const)("has cards %s that no fight pays", (_where, mark, more) => {
    const own = Object.values(game.content.cards).filter((c) => c.type !== "junk" && c.rarity === "common").slice(0, 4).map((c) => c.id);
    const g = shop({ ...game, content: { ...game.content, cards: { ...game.content.cards, ...Object.fromEntries(own.map((id) => [id, { ...def(game, id), [mark]: true }])) } as Game["content"]["cards"] } }, more);
    const isOwn = (id: string): boolean => own.includes(id as (typeof own)[number]);
    for (const n of SEEDS) {
      const s = inside(g, n), { cards, secondShelf = [] } = s.screen.stock;
      const [plain, hers] = mark === "shopOnly" ? [cards.slice(0, -2), cards.slice(-2)] : [cards, secondShelf];
      expect([hers.length, hers.every((c) => isOwn(c.offer.card)), plain.some((c) => isOwn(c.offer.card))], `seed ${n}`).toEqual([2, true, false]);
      for (const tier of ["normal", "elite", "boss"] as const) expect(rollCardOffer(g, s.run, rngKeys.offer(`shop-${n}` as never), tier).some((o) => isOwn(o.card)), `seed ${n}`).toBe(false);
      const { offer, price } = hers[0]!, was = JSON.stringify(s);
      const after = press(g, s, `buyCard:${offer.card}`).s;
      // A press changes nothing of the state it is given (KEPT.md, bug 1); `steps` seldom buys here.
      expect(JSON.stringify(s), `seed ${n}`).toBe(was);
      expect([s.run.gold - after.run.gold, deckCards(after.run).some((c) => c.card === offer.card)]).toEqual([price, true]);
    }
    const starts = { ...g, content: { ...g.content, starterDeck: [own[0]!, ...g.content.starterDeck] } };
    expect([economyFaults(g.content), economyFaults(starts.content).length > 0]).toEqual([[], mark === "fenceOnly"]);
  });

  // 2026-12-22 and 12-24, two players: two shops with ten cards and none that hits; no keepsake the purse could pay.
  it("sells a card that hits and a keepsake at the small price where its game asks for them", () => {
    const g = shop(game, { attacks: 2, cheapRelic: 7 });
    for (const n of SEEDS) {
      const { cards, relics } = inside(g, n).screen.stock;
      expect(cards.slice(0, 2).map((c) => def(g, c.offer.card).type), `seed ${n}`).toEqual(["attack", "attack"]);
      expect(relics.filter((r) => r.price === 7).map((r) => RELIC_OF(g, r.relic).rarity), `seed ${n}`).toEqual(["common"]);
    }
  });

  // 2026-12-12: the one card that calms could be taken out, and a deck lost its answer. A second copy may go (LN255).
  it("takes no card out that its game keeps, but a second copy of one", () => {
    const [id] = game.content.starterDeck, copies = game.content.starterDeck.filter((c) => c === id).length;
    const g = { ...game, content: { ...game.content, cards: { ...game.content.cards, [id!]: { ...def(game, id!), kept: true } } as Game["content"]["cards"] } };
    const holds = (s: GameState) => deckCards(s.run).filter((c) => c.card === id);
    let s: GameState = inside(g, 1);
    for (let n = copies; n > 1; n--) s = changed(press(g, s, `removeCard:${holds(s)[0]!.uid}`).s, (x) => void (x.screen.screen === "fence" && (x.screen.stock.removalUsed = false)));
    expect([holds(s).length, keys(g, s).includes(`removeCard:${holds(s)[0]!.uid}`)]).toEqual([1, false]);
  });
  // 2026-12-04, ruling 11: every deck can still hurt whom a step asks her to beat (rule 126).
  it("takes the last card that hits out of no deck", () => {
    const hits = (s: GameState) => deckCards(s.run).filter((c) => def(game, c.card).type === "attack");
    const left = [1, 2].map((n) => changed(inside(game, 1), (x) => hits(x).slice(n).forEach((c) => delete x.run.deck[c.uid])));
    expect(left.map((s) => hits(s).map((c) => keys(game, s).includes(`removeCard:${c.uid}`)))).toEqual([[false], [true, true]]);
  });

  // LN318: a page whose one way on is to leave was one press for nothing. A game may keep its shop open all the same.
  it("is left by a buy after which nothing can be paid for, but where its game keeps it open", () => {
    const bought = (g: Game): GameState => {
      const cheapest = inside(g, 4).screen.stock.cards.toSorted((a, b) => a.price - b.price)[0]!;
      return press(g, inside(g, 4, cheapest.price), `buyCard:${cheapest.offer.card}`).s;
    };
    expect(bought(onMap).screen.screen).not.toBe("fence");
    const open = shop(onMap, { stays: "open" });
    expect([bought(open).screen.screen, keys(open, bought(open))]).toEqual(["fence", ["leaveFence"]]);
  });
});
