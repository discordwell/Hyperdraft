// What a train card grows with (the module's `scales`): read from the card's own acts at either face and either tier, each
// count named in types.ts `SCALE_COUNTS`' words. Which word grows with which count is the word's own row (rows.ts `grows`):
// an act by itself (a `burn` of every Cinder, a Heat doubled), each count its numbers read, and what a listener hears, for
// its answer comes once for each. A card that grows with nothing states nothing; no card states "turns" (a carriage
// activates each turn by the train's rule, not by its card). `mechanic.scales-said` holds each statement to the card's
// words by the plan's `scalesSaid`.
//
// Acts inside another act are read too. What an `if` asks for, and a listener that answers one time by its number (`nth`),
// grow with nothing.

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import type { Act, CardData, ScaleCount } from "../types.ts";
import { SCALE_COUNTS, flatActs, growsWith, hearsOf } from "../types.ts";
import { cardData } from "./data.ts";
import { actRow, hearsRow, holdRow, tallyRow } from "./table.ts";

/** The counts one act grows with, those of the acts it holds aside. */
function actGrows(a: Act): readonly (ScaleCount | undefined)[] {
  // Its own carriage is destroyed once: a card that hears that counts nothing.
  const own = a.do === "on" ? (a.nth === undefined ? hearsOf(a).map((h) => (h === "lost" && a.who === "self" ? undefined : hearsRow(h).grows)) : []) : a.do === "while" ? [holdRow(a.what).grows] : [actRow(a.do).grows?.(a as never)];
  return [...own, ...growsWith(a).map((t) => tallyRow(t).grows)];
}

/** The counts a card's train data grows with, each once, in `SCALE_COUNTS`' order: both faces, both tiers. */
export function dataScales(d: CardData): readonly ScaleCount[] {
  const grows = new Set(flatActs([...d.played, ...d.coupled].flat()).flatMap(actGrows));
  return Object.values(SCALE_COUNTS).filter((c) => grows.has(c));
}

export function trainScales(_game: Game, card: CardDef): readonly string[] {
  const d = card.type === "junk" ? null : cardData(card);
  return d === null ? [] : dataScales(d);
}
