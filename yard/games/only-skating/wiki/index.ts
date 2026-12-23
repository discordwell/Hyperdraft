// The wiki's data for Only Skating, on what the game declares (packages/wiki/src/pack.ts `packWiki`).
//
// - `own.caseParts`: what a fight's spot has of its own (mechanics/line/spots.ts), in the words of the board over the stage, and the size of a Bailiff who belongs to its room.
// - `own.strongDeck`: the deck every fourth fight of the wiki's check of the foes' pages is played with.

import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import type { CaseId, Game } from "../../../packages/core/src/index.ts";
import { card } from "../content/keys.ts";
import { godOf, roomSize } from "../mechanics/debt/bailiff.ts";
import { caseLineOf } from "../mechanics/line/data.ts";
import { spotSays } from "../mechanics/line/spots.ts";

/** The Bailiffs a fight has in its own room, who are smaller than one who comes for a debt: his own page has the smallest he ever is. */
function itsBailiffs(caseId: string, game: Game): readonly OwnPart[] {
  const def = game.content.cases[caseId as CaseId];
  const gods = (def?.enemies ?? []).flatMap((e) => godOf(game.content.enemies[e.enemy]) ?? []);
  if (def === undefined || gods.length === 0) return [];
  const { hp, hit } = roomSize(game, def.act, gods[0]!);
  return [{ title: gods.length === 1 ? "Its Bailiff" : "Its Bailiffs", lines: [`${gods.length === 1 ? "He" : "Each of them"} stands at ${hp} health here, whoever you owe. He waits out turn 1, then hits for ${hit}, and twice as hard every turn after.`] }];
}

export function caseParts(caseId: string, game: Game): readonly OwnPart[] {
  const key = caseLineOf(game, caseId as CaseId)?.trick;
  const [plain, hard] = key === undefined ? [null, null] : [spotSays(key, false), spotSays(key, true)];
  if (plain === null || hard === null) return itsBailiffs(caseId, game);
  return [...itsBailiffs(caseId, game), { title: "The spot", lines: [plain.says, plain.rule, ...(plain.pays === "" ? [] : [`It pays ${plain.pays}.`]), ...(hard.rule === plain.rule ? [] : [`On Hard: ${hard.rule}`])] }];
}

/** The two cards that bring down the first foes of a hard fight or a boss, so that the check meets whoever comes in after them. */
const strongDeck = Array.from({ length: 10 }, (_, i) => card(i % 2 === 0 ? "tough_crowd" : "broken_record"));

export const wikiData: PackWikiData = { own: { caseParts, strongDeck } };
