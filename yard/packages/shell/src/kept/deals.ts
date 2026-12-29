// What a visit to a shop comes to, thing by thing, for whichever page shows it. Regression (a player by hand, 2026-12-28): only the sum
// of the whole visit stood there, beside the one card that had been given away. Pure: no DOM, no store.

import type { CardKey, Got, OfferTold } from "./story.ts";
import { gave } from "./story.ts";
import { added } from "./tale.ts";

export type Deals = {
  /** What was paid for each card that lay there, in their order, and for each relic; undefined for one that was left, or whose price nobody told. */
  readonly cards: readonly (number | undefined)[];
  readonly relics: readonly (number | undefined)[];
  /** The deals for what did not lie there, each with its own price (a card taken out), and last all that cost nothing. */
  readonly others: readonly Got[];
  /** What the visit cost in all, where that is not said by one price already; null where there is nothing to say. */
  readonly all: number | null;
};

/** `taken`: of each card that lay there the key it was taken as, or null for one that was left. */
export function dealsOf(offer: OfferTold, taken: readonly (CardKey | null)[]): Deals {
  const { gold, ...things } = offer.got, paid = offer.shop && gold !== undefined, none = offer.cards.map(() => undefined);
  // A story of before each deal was told has the sum alone.
  if (offer.each === undefined) return { cards: none, relics: offer.relics.map(() => undefined), others: [paid ? things : offer.got], all: paid ? gold : null };
  const deals = [...offer.each], priceOf = (is: (d: Got) => boolean): number | undefined => {
    const i = deals.findIndex((d) => d.gold !== undefined && is(d)), d = deals[i];
    if (d === undefined) return undefined;
    const { gold: price, ...rest } = d;
    deals[i] = rest;
    return price;
  };
  const cards = taken.map((t) => (t === null ? undefined : priceOf((d) => d.cards?.includes(t) === true)));
  const relics = offer.relics.map((r) => (offer.got.relics?.includes(r) === true ? priceOf((d) => d.relics?.includes(r) === true) : undefined));
  const others = [...deals.filter((d) => d.gold !== undefined), deals.filter((d) => d.gold === undefined).reduce(added, {})].filter(gave);
  return { cards, relics, others, all: paid && offer.each.filter((d) => d.gold !== undefined).length > 1 ? gold : null };
}
