// Only Skating's kinds of deck (`Game.deckKinds`; packages/core/src/deck-kinds.ts), read off what each card prints and
// says (mechanics/line/kinds-of.ts), so a card added to the pool is in its kinds with no line here: the four kinds of trick,
// each its own way to win (docs/yard/only-skating/engines.md); the Long Ride, which lands late and is paid for each ride
// and each hit taken on the way; the Groove, every kind at once for the mix's multiplier; and the pool's own, which ask for
// no kind of trick (docs/yard/only-skating/pool.md).

import type { CardId, DeckKind } from "../../../packages/core/src/index.ts";
import { POOL } from "../mechanics/line/cards.ts";
import type { Reads } from "../mechanics/line/kinds-of.ts";
import { bleeds, burnsBar, falls, fightsCrowds, goesRound, holdsHand, isOf, landsAgain, mixes, repeats, rides, spendsCoin } from "../mechanics/line/kinds-of.ts";
import { CARD_KEYS, card } from "./keys.ts";

/** Every card a run may come by: the starter's are in every deck, and a `special` card no offer deals. */
const cards = (is: Reads): readonly CardId[] => CARD_KEYS.filter((k) => POOL[k].rarity !== "starter" && POOL[k].rarity !== "special" && is(POOL[k])).map(card);

/** The fewest cards that make a kind of deck one she can set out to draft. */
const ENOUGH = 3;

const KINDS_OF_DECK: readonly DeckKind[] = [
  { id: "spin", name: "Spins", cards: cards(isOf("spin")) },
  { id: "grind", name: "Grinds", cards: cards(isOf("grind")) },
  { id: "hands", name: "Hands", cards: cards(isOf("hands")) },
  { id: "flip", name: "Flips", cards: cards(isOf("flip")) },
  { id: "ride", name: "the Long Ride", cards: cards(rides) },
  { id: "groove", name: "the Groove", cards: cards(mixes) },
  { id: "slam", name: "the Slam", cards: cards(falls) },
  { id: "purse", name: "the Purse", cards: cards(spendsCoin) },
  { id: "hand", name: "the Full Hand", cards: cards(holdsHand) },
  { id: "small", name: "the Small Deck", cards: cards(goesRound) },
  { id: "quickfire", name: "Quickfire", cards: cards(landsAgain) },
  { id: "burner", name: "the Burner", cards: cards(burnsBar) },
  { id: "crowd", name: "the Crowd", cards: cards(fightsCrowds) },
  { id: "blood", name: "the Blood Deck", cards: cards(bleeds) },
  { id: "endless", name: "the Endless Trick", cards: cards(repeats) },
];

export const DECK_KINDS: readonly DeckKind[] = KINDS_OF_DECK.filter((k) => k.cards.length >= ENOUGH);
