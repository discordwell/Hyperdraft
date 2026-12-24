// Delve!'s six kinds of deck, read off the pool's own marks (pool/skeleton.ts `for`): a card two kinds want is in both.

import type { DeckKind } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import type { DelveArchetype } from "../mechanics/types.ts";
import { POOL } from "./pool/skeleton.ts";
import type { CardSkeleton } from "./pool/skeleton.ts";

const NAMES: Readonly<Record<DelveArchetype, string>> = { cairn: "Cairns", edge: "Edges", mason: "Walls", lamplight: "Light", lode: "Ore", quarry: "Cracks" };

const cards: readonly (readonly [string, CardSkeleton])[] = Object.entries(POOL);

export const DECK_KINDS: readonly DeckKind[] = Object.entries(NAMES).map(([id, name]) => ({
  id,
  name,
  cards: cards.filter(([, c]) => c.for.some((f) => f === id)).map(([key]) => cardId(`delve_${key}`)),
}));
