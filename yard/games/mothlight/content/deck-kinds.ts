// Mothlight's six kinds of deck. A card's own file is its first kind; `ALSO` names the cards that feed a second.

import type { CardDef, CardId, DeckKind } from "../../../packages/core/src/index.ts";
import { cardKey } from "./cards/kit.ts";
import { ashCards } from "./cards/ash.ts";
import { brineCards } from "./cards/brine.ts";
import { glowCards } from "./cards/glow.ts";
import { guardCards } from "./cards/guard.ts";
import { tideCards } from "./cards/tide.ts";
import { wingCards } from "./cards/wing.ts";

type Kind = { readonly id: string; readonly name: string; readonly own: readonly CardDef[]; readonly also: readonly string[] };

const KINDS: readonly Kind[] = [
  // Energy held back, the lights it keeps, and Flame: what gives either, and what hits many times with it.
  { id: "wick", name: "the Wick", own: glowCards, also: ["cupped", "keeper", "anchor", "mirror", "feed", "kiln", "cinders", "letters", "salt", "spines", "sting", "sluice", "tonight", "swoop", "stream", "updraft", "echo", "round", "owe", "goesround"] },
  // Block that hits back: whatever makes a lot of it at once.
  { id: "wall", name: "the Wall", own: guardCards, also: ["trim", "leftlight", "blowout", "moult", "boat", "drift", "shells", "mooring", "still", "foam", "third", "sandbar"] },
  // Cards burned, and what counts them.
  { id: "ash", name: "the Ash", own: ashCards, also: ["wisp", "everlamp", "soundings", "openjar", "dance", "chorus"] },
  // Bleeding and the other marks.
  { id: "brine", name: "the Brine", own: brineCards, also: ["rocksalt", "sandflies", "current", "keelhaul", "goesround"] },
  // What is set for next turn, and what counts it.
  { id: "tide", name: "the Tide", own: tideCards, also: ["vigil", "raft", "twins", "chorus", "elmo"] },
  // Many plays in a turn: what is free, what draws, and what counts plays.
  { id: "wings", name: "the Wings", own: wingCards, also: ["wisp", "match", "ends", "spray", "kindling", "tinder", "ashmoths", "boats", "barb", "sparkle", "red", "comet", "drink"] },
];

export const DECK_KINDS: readonly DeckKind[] = KINDS.map(({ id, name, own, also }) => ({ id, name, cards: [...own.map((c) => c.id), ...also.map(cardKey)] }));

/** This many cards of a kind make a deck of that kind. */
const WHOLE = 5;
/** How far these cards are a deck of each kind, 0 to 1, in the order above. */
export const kindsIn = (deck: readonly { readonly card: CardId }[]): number[] =>
  DECK_KINDS.map((k) => Math.min(1, deck.filter((c) => k.cards.includes(c.card)).length / WHOLE));

/** The kind a card was made for, or none: a starting card is of no kind. */
export const ownKind = (card: CardDef): string | null => KINDS.find((k) => k.own.includes(card))?.id ?? null;
