// The kinds of deck Harrow means to be won with (core deck-kinds.ts): its five trades and the bottle. A trade holds its
// own cards, the bridges printed with its symbol, and any card whose doing speaks its words, so a card given a new job
// moves by itself.

import type { CardDef, DeckKind, Sym } from "@yard/core";
import { bridgeCards, bruiserCards, fixerCards, grifterCards, legworkCards, rewardCards, scholarCards } from "./cards/index.ts";

/** `says`: words of a card's own data (its operations, counts, conditions and triggers). */
type Plan = { readonly id: string; readonly name: string; readonly own: readonly CardDef[]; readonly symbol: Sym | null; readonly says: RegExp };

const PLANS: readonly Plan[] = [
  { id: "bruiser", name: "the Bruiser", own: bruiserCards, symbol: "boot", says: /"gainGrit"|"grit"/ },
  { id: "legwork", name: "Legwork", own: legworkCards, symbol: "lens", says: /"scry"|"scried"|"windowSize"|"in":"window"/ },
  { id: "grifter", name: "the Grifter", own: grifterCards, symbol: "lips", says: /"bleeding"|"shaken"|"differentStatusesOn"/ },
  { id: "fixer", name: "the Fixer", own: fixerCards, symbol: "key", says: /"paired"|"pairedInHand"/ },
  { id: "scholar", name: "the Scholar", own: scholarCards, symbol: "book", says: /"hunch"|"filledSteps"|"in":"otherCards"/ },
  { id: "bottle", name: "the Bottle", own: [], symbol: null, says: /"drink"|"drinkPlayed"|"drinksPlayed"|"drunk"|"drunkSweep"/ },
];

const isIn = (p: Plan, c: CardDef): boolean =>
  p.own.includes(c) || p.says.test(JSON.stringify(c)) || (p.symbol !== null && bridgeCards.includes(c) && "symbols" in c && (c.symbols as readonly Sym[]).includes(p.symbol));

export const DECK_KINDS: readonly DeckKind[] = PLANS.map((p) => ({ id: p.id, name: p.name, cards: rewardCards.filter((c) => isIn(p, c)).map((c) => c.id) }));
