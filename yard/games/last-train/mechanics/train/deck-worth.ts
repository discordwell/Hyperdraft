// What a deck is worth to the sim's players (the module's `deckWorth`), in health a fight: each card's price as fights showed it
// (content/prices.ts), a copy after the first for less, an upgrade by how much better it makes the card, and a price for
// each pair in which one card makes what another uses (feeds.ts). So a card is worth what it does to the deck it joins:
// Steam Hammer to a deck that makes Heat, a third blow less than the first (`crowded`), a starter gone from a full deck more
// than one gone from a thin one. A card worth less than nothing is left.

import type { DeckCard, Game } from "../../../../packages/core/src/index.ts";
import { cardDef } from "../../../../packages/core/src/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { AGAIN, BETTER, CARD_PRICES, CROWD_PRICES, PAIR_PRICES, SHORT } from "../../content/prices.ts";
import { KINDS } from "./cards.ts";
import { cardData } from "./data.ts";
import type { Held } from "./feeds.ts";
import { CROWDS, FULL_DECK, STUFFS, crowded, pairsOf } from "./feeds.ts";
import { trainCardWorth } from "./worth.ts";

/** How much better its acts read once upgraded, against a middling card's: an upgrade is priced by it, from half to twice `BETTER`. */
const RISE = 0.35;
function upgradeWorth(game: Game, c: DeckCard): number {
  const def = cardDef(game.content, c.card);
  const [as, up] = [trainCardWorth(game, def, 0), trainCardWorth(game, def, 1)];
  return BETTER * Math.min(2, Math.max(0.5, (up - as) / Math.max(1, as) / RISE));
}

/** The deck's worth in a fight. Junk and what is no card of the train's count nothing here: the run policy prices junk itself. */
export function deckWorth(game: Game, deck: readonly DeckCard[]): number {
  const held = deck.flatMap((c): Held[] => {
    const d = cardData(cardDef(game.content, c.card));
    return d === null || !Object.hasOwn(CARD_PRICES, d.key) ? [] : [{ key: d.key as CardKey, tier: c.upgraded ? 1 : 0 }];
  });
  const seen = new Map<CardKey, number>();
  let worth = SHORT * Math.max(0, FULL_DECK - held.length);
  for (const { key } of held) {
    const n = seen.get(key) ?? 0;
    worth += CARD_PRICES[key] + (KINDS[key].rarity === "starter" ? 0 : AGAIN * n);
    seen.set(key, n + 1);
  }
  for (const c of deck) if (c.upgraded) worth += upgradeWorth(game, c);
  const crowds = crowded(held);
  for (const c of CROWDS) worth += CROWD_PRICES[c] * crowds[c];
  const pairs = pairsOf(held);
  return STUFFS.reduce((n, s) => n + PAIR_PRICES[s] * pairs[s], worth);
}
