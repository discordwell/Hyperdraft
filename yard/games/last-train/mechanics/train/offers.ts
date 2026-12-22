// Which fittings a run is offered, and the words of the First-Class Berth's offers between fights. An offer's name is read
// with its price after it, "<name>, for <price>" and "<name> (<price>)" (protocol names.ts), so it reads whole before its price.

import type { Game, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { cardDef, deckCards } from "../../../../packages/core/src/index.ts";
import { FITTINGS } from "../../content/fittings.ts";
import { BERTH } from "../../content/keys.ts";
import { flatActs } from "../types.ts";
import { relicNeeds } from "./bolted.ts";
import { cardData } from "./data.ts";

/** Whether a run is offered a fitting as its deck stands (core `Mechanic.offersRelic`): one that needs a card is, while the deck has one that does what it needs. */
export function offersFitting(game: Game, run: RunState, relic: RelicId): boolean {
  const needs = relicNeeds(game.content.relics[relic]!);
  if (needs === undefined) return true;
  return deckCards(run).some((c) => {
    const d = cardData(cardDef(game.content, c.card));
    const tier = c.tier > 0 ? 1 : 0;
    return d !== null && flatActs([...d.played[tier], ...d.coupled[tier]]).some((a) => a.do === needs && (a.do !== "spend" || a.what === undefined));
  });
}

/** An offer between fights as the board says it: its name, its price, and what taking it makes where the name does not say. */
export type OfferWords = { readonly name: string; readonly price: string; readonly gives?: string };

/** The Berth's first step: the card that will ride in it. */
export const boardOffer = (card: string): OfferWords => ({ name: `${card} gets the ${FITTINGS[BERTH].name}`, price: "free" });

/**
 * Its second: the card picked, on a carriage. Regression (ask T7-cold-words): "Berth on flatcar 2: Brace, for free" did not
 * read cold (readers: "Put Brace on flatcar 2, free").
 */
export const berthOffer = (flatcar: number, card: string): OfferWords => ({ name: `${card} starts every fight on carriage ${flatcar}`, price: "free" });

/** Back to the first step: it takes nothing, so there is no price to say. */
export const anotherOffer = (): OfferWords => ({ name: "Pick another card", price: "" });
