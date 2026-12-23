// What a run's fight log (fight-log.ts) books of its player's choices: each fight's plays, each card reward with its offer
// and the pick taken, and each Fence visit with everything on sale.

import type { FenceCard, FenceStock, PassPay } from "@yard/core";
import { cardsForSale } from "@yard/core";
import type { PickOption } from "./policy.ts";

/** What a fight's plays were: cards played and spent, Habits and drink cards played, and the turn each enemy type was first killed. */
export type PlayCounts = {
  readonly plays: number;
  readonly spent: number;
  readonly habits: number;
  readonly drinks: number;
  /** Enemy id -> the turn the first of that type was killed (not fled). */
  readonly kills: Readonly<Record<string, number>>;
};

/** A card reward: the deck it would join, the offer, and the pick (an index into `options`, null for a skip). */
export type CardPick = {
  readonly day: number;
  readonly hp: number;
  /** The tier of the case that paid it, or null when no fight came before it. */
  readonly after: string | null;
  readonly deck: readonly (readonly [string, boolean])[];
  readonly options: readonly PickOption[];
  readonly pick: number | null;
  /** What passing it paid (core `passPay`) and the most health the run could have; absent where a pass paid nothing. */
  readonly pass?: { readonly pay: PassPay; readonly maxHp: number };
};

/** A card on sale at a Fence visit: card id, upgraded, price, and "second" for a card on the second shelf (LN538). */
export type VisitCard = readonly [string, boolean, number] | readonly [string, boolean, number, "second"];

export type FenceVisit = {
  readonly day: number;
  readonly gold: number;
  /** Every card on sale, both shelves (`visitCards`). */
  readonly cards: readonly VisitCard[];
  /** Relic id, price. */
  readonly relics: readonly (readonly [string, number])[];
  readonly removalPrice: number;
  /** Card and relic ids bought, card ids removed. */
  readonly bought: string[];
  readonly removed: string[];
};

/**
 * A Fence visit's cards as a record keeps them: every card on sale in the stock, both shelves (core `cardsForSale`;
 * LN538), a second-shelf card marked. `upgraded` reads an offer.
 */
export function visitCards(stock: FenceStock, upgraded: (c: FenceCard) => boolean): VisitCard[] {
  return cardsForSale(stock).map(({ shelf, slot }): VisitCard => {
    const row = [slot.offer.card, upgraded(slot), slot.price] as const;
    return shelf === "first" ? row : [...row, "second"];
  });
}
