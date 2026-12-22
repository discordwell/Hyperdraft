// What each card grows with (T4 unit fall-words; the architect's header, 2026-12-19; 14.6). The module's `scales`: the
// counts of types.ts `SCALE_COUNTS` a card's number reads, in those words; none for a card whose numbers are fixed.
// `mechanic.scales-said` holds the card's words to `plan.scalesSaid` for each count named here and for no other.
//
// It is read from the card's data at every tier the game has, under the game's tuning (F10's practised faces, F5's Eel),
// one table a part of the data, and never from the card's words: the gate's agreement between the two is then a
// reading, not a copy. A count of `SCALE_COUNTS` the data reads that the plan has no words for is still stated, so the
// gate names it.

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import { topTier } from "../../../../packages/core/src/index.ts";
import type { Clause, FallAmount, FallCount, FallFace, FallTuning, Keyword, ScaleCount, Static, Trigger } from "../types.ts";
import { SCALE_COUNTS } from "../types.ts";
import { cardOf, faceAt } from "./data.ts";
import { fallTuning } from "./tuning.ts";

/** The count each `FallAmount.per` reads. */
const PER: Readonly<Record<FallCount, ScaleCount>> = {
  inks: SCALE_COUNTS.inks,
  shoal: SCALE_COUNTS.shoal,
  fall: SCALE_COUNTS.fall,
  putDown: SCALE_COUNTS.putDown,
};

const perOf = (a: FallAmount): ScaleCount[] => (typeof a === "number" ? [] : [PER[a.per]]);

/** What a clause reads as it is done: food taken (eating, Vent by a number), the fall itself, or an amount's count. */
function clauseScales(c: Clause): ScaleCount[] {
  switch (c.do) {
    case "damage":
      return perOf(c.n);
    case "pump":
      return [...perOf(c.power), ...perOf(c.toughness), ...(c.eatsIfLives !== undefined && c.eatsIfLives > 0 ? [SCALE_COUNTS.food] : [])];
    case "eat":
      return [SCALE_COUNTS.food];
    case "inkLine":
      return [SCALE_COUNTS.inks];
    case "double":
      return [SCALE_COUNTS.fall];
    case "vent":
      if (c.n === "all") return [SCALE_COUNTS.fall];
      if (c.n === "putDown") return [SCALE_COUNTS.putDown];
      return [SCALE_COUNTS.food, ...perOf(c.n)];
    case "fry":
    case "daze":
    case "feed":
    case "sink":
    case "glow":
    case "draw":
    case "look":
    case "mana":
    case "away":
    case "returnEaten":
      return [];
  }
}

function keywordScales(k: Keyword): ScaleCount[] {
  switch (k.kw) {
    case "shoal":
      return [SCALE_COUNTS.shoalStriking];
    case "gulp":
      return [SCALE_COUNTS.food];
    case "through":
    case "rich":
    case "tend":
    case "shell":
      return [];
  }
}

/**
 * A lasting rule's count, under F5's arm for the Pelican Eel: `gulp` reads its Gulp followers' bites, `grows` what you put
 * down this turn. `doubled` reads every other follower's bites, a count `SCALE_COUNTS` does not hold, so it states none.
 */
function staticScales(st: Static, t: FallTuning): ScaleCount[] {
  switch (st.st) {
    case "shoalStrikers":
      return [SCALE_COUNTS.shoalStriking];
    case "gulpBites":
      return t.eel === "gulp" ? [SCALE_COUNTS.gulpBites] : t.eel === "grows" ? [SCALE_COUNTS.putDown] : [];
    case "ready":
    case "ventFirst":
      return [];
  }
}

function triggerScales(tr: Trigger): ScaleCount[] {
  const own = tr.when === "shoalStrike" || (tr.when === "strikes" && tr.strikesWith !== undefined) ? [SCALE_COUNTS.shoalStriking] : [];
  return [...own, ...tr.does.flatMap(clauseScales)];
}

function faceScales(face: FallFace, t: FallTuning): ScaleCount[] {
  return [
    ...(face.keywords ?? []).flatMap(keywordScales),
    ...(face.statics ?? []).flatMap((st) => staticScales(st, t)),
    ...(face.triggers ?? []).flatMap(triggerScales),
    ...(face.does ?? []).flatMap(clauseScales),
  ];
}

/** The module's `scales`: every count the card reads at some tier, in `SCALE_COUNTS`' order. */
export function fallScales(game: Game, card: CardDef): readonly ScaleCount[] {
  const fc = cardOf(game, card.id);
  if (fc === null) return [];
  const t = fallTuning(game);
  const read = new Set<ScaleCount>((fc.source?.onLay ?? []).flatMap(clauseScales));
  for (let tier = 0; tier <= topTier(game); tier++) for (const c of faceScales(faceAt(game, fc, tier), t)) read.add(c);
  return Object.values(SCALE_COUNTS).filter((c) => read.has(c));
}
