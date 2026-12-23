// The wiki's data for Only Skating, on what the game declares (packages/wiki/src/pack.ts `packWiki`).
//
// - `own.caseParts`: what a fight's spot has of its own (mechanics/line/spots.ts), in the words of the board over the stage.
// - `own.strongDeck`: the deck every fourth fight of the wiki's check of the foes' pages is played with.

import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import type { CaseId, Game } from "../../../packages/core/src/index.ts";
import { card } from "../content/keys.ts";
import { caseLineOf } from "../mechanics/line/data.ts";
import { spotSays } from "../mechanics/line/spots.ts";

export function caseParts(caseId: string, game: Game): readonly OwnPart[] {
  const key = caseLineOf(game, caseId as CaseId)?.trick;
  const [plain, hard] = key === undefined ? [null, null] : [spotSays(key, false), spotSays(key, true)];
  if (plain === null || hard === null) return [];
  return [{ title: "The spot", lines: [plain.says, plain.rule, ...(plain.pays === "" ? [] : [`It pays ${plain.pays}.`]), ...(hard.rule === plain.rule ? [] : [`On Hard: ${hard.rule}`])] }];
}

/** The two cards that bring down the first foes of a hard fight or a boss, so that the check meets whoever comes in after them. */
const strongDeck = Array.from({ length: 10 }, (_, i) => card(i % 2 === 0 ? "tough_crowd" : "broken_record"));

export const wikiData: PackWikiData = { own: { caseParts, strongDeck } };
