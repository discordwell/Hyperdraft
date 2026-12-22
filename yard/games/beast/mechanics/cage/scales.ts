// What a card the cage fires grows with (13.1 `scales`; synthesis 8.7; LN14; B5.24-scales-said), read from the card's
// own operations at either face, in `scales`'s words (types.ts `SCALES_COUNTS`), so `pnpm discover:routes` finds the
// game's scalers and `mechanic.scales-said` holds each against the card's words by `plan.scalesSaid`. Owned by the T4
// unit "words": the signature is the architect's.
//
// By card word: `scareByHype`, `barsByHype`, `reveal`, `cooldown`, `megaphone`, `doubleHype`: "your Hype".
// `scareByNoise`, `barsByNoise`: "the big noise this turn". `amp`: "loud cards of 3 or more". `double`, `rattle`,
// `behind`, `drawByBars`: "your bars". `scareByPush`, `barsByPush`: "the push in the cage". `drawByHeads`: "heads in
// the cage" (A3 r1, synthesis 9.2: a Special Guest counts more than one). `barsByClasses`: "classes in the cage".
// `hypeByPanic`, `barsByCalm`, `drawByCalm`: "panic in the cage" (a calm's pay is counted by the panic it takes off).
// `scareByStatuses`: "kinds of mark on it". `doubleFright`: "its Fright". `drawByDrawn`: "cards drawn this turn". Every other
// word: none.

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import type { ScalesCount } from "../types.ts";
import { CAGE, SCALES_COUNTS } from "../types.ts";
import { poolGrows } from "./ops/index.ts";

/** What each cage word that grows reads, by word; a word not here grows with nothing. */
export const GROWS_WITH: Readonly<Record<string, ScalesCount>> = {
  scareByHype: "your Hype",
  barsByHype: "your Hype",
  reveal: "your Hype",
  cooldown: "your Hype",
  megaphone: "your Hype",
  doubleHype: "your Hype",
  scareByNoise: "the big noise this turn",
  barsByNoise: "the big noise this turn",
  amp: "loud cards of 3 or more",
  double: "your bars",
  rattle: "your bars",
  behind: "your bars",
  drawByBars: "your bars",
  drawByHype: "your Hype",
  scareByPush: "the push in the cage",
  barsByPush: "the push in the cage",
  drawByHeads: "heads in the cage",
  barsByClasses: "classes in the cage",
  hypeByPanic: "panic in the cage",
  barsByCalm: "panic in the cage",
  drawByCalm: "panic in the cage",
  scareByStatuses: "kinds of mark on it",
  doubleFright: "its Fright",
  drawByDrawn: "cards drawn this turn",
};

/** The counts a card grows with, each once, in `SCALES_COUNTS`'s order; none for a card that grows with nothing. */
export function cageScales(game: Game, card: CardDef): readonly ScalesCount[] {
  void game;
  if (card.type === "junk") return [];
  const read = new Set<ScalesCount>();
  // A3 r1: a pool word grows with what its family says (ops/family.ts `grows`).
  const pool = poolGrows();
  for (const face of [card.base, card.upgraded])
    for (const op of face.effect) {
      if (op.op !== "mech" || op.id !== CAGE) continue;
      const count = GROWS_WITH[op.ev] ?? pool[op.ev];
      if (count !== undefined) read.add(count);
    }
  return SCALES_COUNTS.filter((c) => read.has(c));
}
