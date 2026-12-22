// The lean (T4 unit fall-run; the architect's headers, 2026-12-19; 11.3, promise 21, F8). A fight's card offer, a hard
// fight's take, a prize's card and an Unknown's pick lean to the deck's colours by the tuning's weights, never to 0.
// `leanWeight` is the reward roll's weight for a card (core's `offerWeight`, the fall's member in index.ts; core's prize
// roll reads it) and the Unknown's pick of three's (gang.ts). The shop's lean (`lean.shop`, `lean.missing`; F12) waits for
// the trunk's shop shelves (LN2068a): core's shop draws its cards unweighted, and nothing here reads those two yet.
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
