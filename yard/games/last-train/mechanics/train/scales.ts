// What a train card grows with (unit `words`; the module's `scales`; BRIEF 5.24, harness unit HJ; synthesis 6.1 and
// 12.6): read from the card's own acts at either face and either tier, each count named in types.ts `SCALE_COUNTS`'
// words, as its comment says which act states which. A card that grows with nothing states nothing; no card states
// "turns" (a car fires each turn by the train's rule, not by its card). `mechanic.scales-said` holds each statement to
// the card's words by the plan's `scalesSaid`.
//
// By act, nested acts read too (a `spend`'s, a `burn`'s, an `on`'s): `blast` and `doubleHeat` state "your Heat"; `heat`
// with `ifAhead` "Heat the car ahead made this run"; a `hitPer` or `blockPer` of `repeatsRun` or `repeatsTurn` "repeat
// fires", of `drawnPast`, `named` or `cinders` its own; a `burn` of every Cinder "Cinders in your hand"; a `ram` that
// loses all your Block "your Block". A `spend` of a fixed Heat, a `burn` of one Cinder and a `ram` of a fixed Block grow
// with nothing.

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import type { Act, CardData, ScaleCount, Tally } from "../types.ts";
import { SCALE_COUNTS } from "../types.ts";
import { cardData } from "./data.ts";

/** The count a tally a card reads is, in `scales`' words. */
const BY_TALLY: Readonly<Record<Tally, ScaleCount>> = {
  repeatsRun: SCALE_COUNTS.repeats,
  repeatsTurn: SCALE_COUNTS.repeats,
  drawnPast: SCALE_COUNTS.drawnPast,
  named: SCALE_COUNTS.named,
  cinders: SCALE_COUNTS.cinders,
};

/** The counts one act grows with, its nested acts' included. */
function actScales(a: Act): readonly ScaleCount[] {
  switch (a.do) {
    case "blast":
    case "doubleHeat":
      return [SCALE_COUNTS.heat];
    case "heat":
      return a.ifAhead === undefined ? [] : [SCALE_COUNTS.heatAhead];
    case "hitPer":
    case "blockPer":
      return [BY_TALLY[a.per]];
    case "ram":
      return a.lose === "all" ? [SCALE_COUNTS.block] : [];
    case "spend":
      return [...a.then, ...(a.else ?? [])].flatMap(actScales);
    case "burn":
      return [...(a.n === "all" ? [SCALE_COUNTS.cinders] : []), ...[...a.each, ...(a.else ?? [])].flatMap(actScales)];
    case "on":
      return a.then.flatMap(actScales);
    case "uncouple":
      return (a.then ?? []).flatMap(actScales);
    default:
      return [];
  }
}

/** The counts a card's train data grows with, each once, in `SCALE_COUNTS`' order: both faces, both tiers. */
export function dataScales(d: CardData): readonly ScaleCount[] {
  const read = new Set([...d.played, ...d.coupled].flat().flatMap(actScales));
  return Object.values(SCALE_COUNTS).filter((c) => read.has(c));
}

export function trainScales(game: Game, card: CardDef): readonly string[] {
  void game;
  const d = card.type === "junk" ? null : cardData(card);
  return d === null ? [] : dataScales(d);
}
