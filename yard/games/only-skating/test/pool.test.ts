// The cards as the owner asked for them, read by what they say.

import { expect, it } from "vitest";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER, card } from "../content/keys.ts";
import { cardLineOf, symbolsAt } from "../mechanics/line/data.ts";
import { KINDS } from "../mechanics/types.ts";

const says = (id: string, tier: number): string => cardTextAt({ game, combat: null }, game.content.cards[id as never]!, tier);

// LN661, the owner, 2026-12-20.
it("the starter deck has one trick of each kind", () => {
  const kinds = STARTER.flatMap((k) => { const line = cardLineOf(game, game.content.cards[card(k)]!); return line === null ? [] : KINDS.filter((kind) => symbolsAt(line, 0)[kind] > 0); });
  expect(kinds.sort()).toEqual([...KINDS].sort());
});

// LN529, 2026-12-19, of upgrades that only made a number bigger: "these upgrades kinda suck, BTW". What a fix changes is the price, the
// tricks or what the card does, or a number that counts for each of something. The two pay coin once a fight, and a fix that did more there
// would pay for staying (docs/yard/only-skating/staying.md, 4).
it("no fix is a bigger number alone", () => {
  const same = (id: string): boolean => {
    const { base, upgraded } = game.content.cards[id as never]! as { readonly base: { readonly cost: number }; readonly upgraded: { readonly cost: number } };
    const [a, b] = [0, 1].map((tier) => says(id, tier).replace(/(?<!spend )\d+(?:\.\d+)?/gi, "#"));
    return base.cost === upgraded.cost && a === b && !/\b(?:each|every|times|multiplier|instead)\b/i.test(a!);
  };
  const cards = Object.values(game.content.cards).filter((c) => c.type !== "junk" && c.rarity !== "special").map((c) => c.id as string);
  expect(cards.filter(same)).toEqual(["cover_shot", "whiplash_claim"]);
});
