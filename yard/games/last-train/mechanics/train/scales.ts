// What a train card grows with (the module's `scales`): read from the card's own acts at either face and either tier,
// each count named in types.ts `SCALE_COUNTS`' words, as its comment says which act states which. A card that grows
// with nothing states nothing; no card states "turns" (a carriage activates each turn by the train's rule, not by its
// card). `mechanic.scales-said` holds each statement to the card's words by the plan's `scalesSaid`.
//
// Acts inside another act are read too. A `spend` of a fixed Heat, a `burn` of one Cinder and an `if` grow with nothing
// of their own.

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import type { Act, CardData, Hears, ScaleCount, Tally } from "../types.ts";
import { SCALE_COUNTS } from "../types.ts";
import { cardData, flatActs } from "./data.ts";

/** The count a tally a card reads is, in `scales`' words. */
const BY_TALLY: Readonly<Record<Tally, ScaleCount>> = {
  repeatsRun: SCALE_COUNTS.repeats,
  repeatsTurn: SCALE_COUNTS.repeats,
  drawnPast: SCALE_COUNTS.drawnPast,
  named: SCALE_COUNTS.named,
  cinders: SCALE_COUNTS.cinders,
  cardsPlayed: SCALE_COUNTS.cardsPlayed,
  heatCars: SCALE_COUNTS.heatMade,
  heatRun: SCALE_COUNTS.heatMade,
  hitCars: SCALE_COUNTS.hits,
};

/** The count a listening card grows with: its answer comes once for each. */
const BY_HEARS: Readonly<Partial<Record<Hears, ScaleCount>>> = {
  carHit: SCALE_COUNTS.hits,
  cardPlayed: SCALE_COUNTS.cardsPlayed,
  burned: SCALE_COUNTS.cinders,
};

/** The count one act grows with by itself. */
function actScales(a: Act): ScaleCount | undefined {
  switch (a.do) {
    case "blast":
    case "doubleHeat":
      return SCALE_COUNTS.heat;
    case "heat":
      return a.ifAhead === undefined ? undefined : SCALE_COUNTS.heatAhead;
    case "hitPer":
    case "blockPer":
    case "drawPer":
    case "heatPer":
      return BY_TALLY[a.per];
    case "ram":
      return SCALE_COUNTS.block;
    case "cows":
      return SCALE_COUNTS.cows;
    case "burn":
      return a.n === "all" ? SCALE_COUNTS.cinders : undefined;
    case "on":
      return BY_HEARS[a.hears];
    default:
      return undefined;
  }
}

/** The counts a card's train data grows with, each once, in `SCALE_COUNTS`' order: both faces, both tiers. */
export function dataScales(d: CardData): readonly ScaleCount[] {
  const read = new Set(flatActs([...d.played, ...d.coupled].flat()).map(actScales));
  return Object.values(SCALE_COUNTS).filter((c) => read.has(c));
}

export function trainScales(game: Game, card: CardDef): readonly string[] {
  void game;
  const d = card.type === "junk" ? null : cardData(card);
  return d === null ? [] : dataScales(d);
}
