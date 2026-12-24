// A card that only makes a thing (CardDef `onlyMakes`) is shown in a reward and in a shop once somebody holds a card that
// spends it (`spends`), or beside one. Regression (Last Train, 2026-12-22): cards that only make Heat were sold and paid
// out to a deck with nothing that uses Heat, where they do nothing at all.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardDef, CardId, Game, RunState } from "../../src/index.ts";
import { cardId, createCard, economyFaults, newRun, rngKeys, rollCardOffer, rollFenceStock, seed } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const look = Object.values(scaffold.content.cards).find((c): c is ActionCardDef => c.type !== "junk" && c.rarity === "common")!;
const ids = (...names: string[]): CardId[] => names.map((n) => cardId(`scaffold_use_${n}`));
const MAKERS = ids("shovel", "bellows");
const [SPENDER] = ids("hammer") as [CardId];
const PLAIN = ids("a", "b", "c", "d", "e", "f");

/** The scaffold with these commons and nothing else to offer. */
function dealing(cards: readonly CardDef[]): Game {
  const kept = Object.values(scaffold.content.cards).filter((c) => c.rarity === "starter" || c.rarity === "special");
  return { ...scaffold, content: { ...scaffold.content, cards: Object.fromEntries([...kept, ...cards].map((c) => [c.id, c])) as Game["content"]["cards"] } };
}
const plain = (id: CardId): ActionCardDef => ({ ...look, id, name: id });
const unmarked = dealing([...MAKERS, SPENDER, ...PLAIN].map(plain));
const marked = dealing([...MAKERS.map((id) => ({ ...plain(id), onlyMakes: "heat" })), { ...plain(SPENDER), spends: ["heat"] }, ...PLAIN.map(plain)]);

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
function runOn(game: Game, n: number, ...held: CardId[]): RunState {
  const { run } = structuredClone(newRun(game, { seed: seed(n), difficulty: "regular" }));
  for (const id of held) createCard(run, id, 0, "run", "start");
  return run;
}
const reward = (game: Game, n: number, ...held: CardId[]): CardId[] => rollCardOffer(game, runOn(game, n, ...held), rngKeys.offer("use-test" as never), "normal").map((o) => o.card);
const shop = (game: Game, n: number, ...held: CardId[]): CardId[] => rollFenceStock(game, runOn(game, n, ...held)).cards.map((c) => c.offer.card);

describe.each([["a reward", reward], ["the shop", shop]] as const)("a card that only makes a thing, in %s", (_where, offer) => {
  it("is not shown to a deck that holds nothing to spend it, but after a card in the same offer that does", () => {
    let beside = 0;
    for (const n of SEEDS) {
      const cards = offer(marked, n);
      cards.forEach((c, i) => {
        if (!MAKERS.includes(c)) return;
        expect(cards.slice(0, i), `seed ${n}`).toContain(SPENDER);
        beside += 1;
      });
    }
    expect(beside).toBeGreaterThan(0);
  });

  it("is dealt as any other card is once the deck holds one that spends it", () => {
    for (const n of SEEDS) expect(offer(marked, n, SPENDER), `seed ${n}`).toEqual(offer(unmarked, n, SPENDER));
    expect(SEEDS.some((n) => offer(marked, n, SPENDER).some((c) => MAKERS.includes(c)))).toBe(true);
  });

  it("is shown where nothing else is left to show", () => {
    const only = dealing([...MAKERS.map((id) => ({ ...plain(id), onlyMakes: "heat" })), { ...plain(SPENDER), rarity: "starter", spends: ["heat"] }]);
    expect(offer(only, 1).toSorted()).toEqual([...MAKERS].sort());
  });
});

describe("content with a card that only makes a thing", () => {
  it("is at fault where no card spends it", () => {
    const none = dealing([{ ...plain(MAKERS[0]!), onlyMakes: "heat" }, ...PLAIN.map(plain)]);
    expect(economyFaults(none.content)).toContain(`card ${MAKERS[0]} only makes heat, which no card spends`);
    expect(economyFaults(marked.content).filter((f) => f.includes("only makes"))).toEqual([]);
  });
});
