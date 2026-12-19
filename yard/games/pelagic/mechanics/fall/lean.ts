// The lean (T4 unit fall-run; the architect's headers, 2026-12-19; 11.3, promise 21, F8 and F12). Every offer of cards
// leans to the deck's colours by the tuning's weights, never to 0; the shop shows one card of a colour the deck lacks.
// `leanWeight` is the reward roll's weight for a card (core's `offerWeight`, which the integrator wires in index.ts; absent
// means 1); the shop's shelves are the trunk's (LN2068a), so `shopMissing` only names the colour.
//
// A card's weight reads the deck's sources (11.3): the first weight when they hold all of the card's colours, the second
// when they hold some of them or the card has none, the third when they hold none. Core refuses a weight below 1, so
// "never to nothing" (LN2031) is held twice. A basic source is kept out of every offer by its rarity (the starter's),
// never by a weight of 0: its weight is its colour's like any card's.

import type { CardId, Game, RunState } from "../../../../packages/core/src/index.ts";
import type { Colour, FallCard } from "../types.ts";
import { COLOURS } from "../types.ts";
import { cardOf } from "./data.ts";
import { fallTuning } from "./tuning.ts";

/** A card's colours: its source's colours for a source, else the colours of the pips on its plain face; none, colourless. */
export function coloursOf(card: FallCard): readonly Colour[] {
  if (card.source !== undefined) return card.source.colours;
  const pips = card.faces[0].cost.pips;
  return COLOURS.filter((c) => (pips[c] ?? 0) > 0);
}

/** The colours among the deck's sources, basic or not. */
export function deckColours(game: Game, run: RunState): ReadonlySet<Colour> {
  const out = new Set<Colour>();
  for (const inst of Object.values(run.deck)) for (const c of cardOf(game, inst.card)?.source?.colours ?? []) out.add(c);
  return out;
}

/** Which of a lean's three weights a card takes against the deck's colours: 0 all held, 1 some or colourless, 2 none. */
export function leanRank(card: FallCard | null, held: ReadonlySet<Colour>): 0 | 1 | 2 {
  const cols = card === null ? [] : coloursOf(card);
  if (cols.length === 0) return 1;
  const have = cols.filter((c) => held.has(c)).length;
  return have === cols.length ? 0 : have > 0 ? 1 : 2;
}

/** A card's weight in the reward roll for this run's deck: by the colours the deck's sources hold (`lean.reward`). */
export function leanWeight(game: Game, run: RunState, card: CardId): number {
  return fallTuning(game).lean.reward[leanRank(cardOf(game, card), deckColours(game, run))];
}

/** A card's weight on the shop's shelf (`lean.shop`), gentler than a reward's: read once the trunk's shelves lean. */
export function shopWeight(game: Game, run: RunState, card: CardId): number {
  return fallTuning(game).lean.shop[leanRank(cardOf(game, card), deckColours(game, run))];
}

/** The colour the deck lacks that the shop shows a card of, or null when it lacks none (or `lean.missing` is off). */
export function shopMissing(game: Game, run: RunState): Colour | null {
  if (!fallTuning(game).lean.missing) return null;
  const held = deckColours(game, run);
  return COLOURS.find((c) => !held.has(c)) ?? null;
}
