// The Beast's six kinds of deck, read off the pool's own marks (pool/skeleton.ts `route`).

import type { DeckKind } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import { CARDS } from "./pool/skeleton.ts";
import type { CardSkel } from "./pool/skeleton.ts";

const NAMES: Readonly<Record<NonNullable<CardSkel["route"]>, string>> = { show: "the Show", volume: "the Volume", dread: "Creeped Out", crowd: "the Crowd", build: "Bars", giveaway: "the Giveaway" };

const cards: readonly (readonly [string, CardSkel])[] = Object.entries(CARDS);

export const DECK_KINDS: readonly DeckKind[] = Object.entries(NAMES).map(([id, name]) => ({
  id,
  name,
  cards: cards.filter(([, c]) => c.route === id).map(([key]) => cardId(`beast_${key}`)),
}));
