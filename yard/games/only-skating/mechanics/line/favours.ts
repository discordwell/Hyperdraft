// What a kind of trick is good for at a place that favours it, in the words its sign has under the pointer.

import type { Game } from "../../../../packages/core/src/index.ts";
import { relicId } from "../../../../packages/core/src/index.ts";
import type { Kind, LineView } from "../types.ts";
import { KIND_WORD } from "./say.ts";
import { READS_KINDS } from "./spots.ts";
import { lineTuning } from "./tuning.ts";

/** What a kind gives where it counts for more (tuning.ts `spot`), in the words under it. The sign has the kind alone: how much is in every number the page shows of a card before it is played. */
const gives = (game: Game): { readonly [K in Kind]: string } => {
  const t = lineTuning(game);
  return {
    spin: "Each spin adds a third to the multiplier here, in place of a quarter.",
    grind: `Each grind gives ${t.spot.grindBlock} more Block here.`,
    hands: `Each Grip you hold takes ${t.spot.handsOff} off the closing-in hit here.`,
    flip: "Here each flip saves one more symbol of your line when you ride on.",
  } as const;
};

/** The part that goes by the kinds a place favours, by name. */
const reader = (game: Game): string => game.content.relics[relicId(READS_KINDS.part)]!.name;
/**
 * What a kind this place favours is good for: what the place gives for it, and what of hers goes by it, by its name.
 * Regression (2026-12-24, a fresh player): "which something of yours looks for" named nothing. (2026-12-25, by thumb) "The sign
 * is no trick of yours, so it pays no debt" was read three times and not understood: what the sign is not isn't said.
 */
export function favourLine(game: Game, { bonus, kinds, readBy }: LineView["spot"], k: Kind): string {
  const first = kinds[0] === k, { many } = KIND_WORD[k];
  return [
    ...(bonus ? [gives(game)[k]] : []),
    ...(readBy.part && first ? [`Your plain cards are ${many} here: that's ${reader(game)}.`] : readBy.card !== null ? [`${readBy.card} puts ${many} in your line here.`] : readBy.part && !bonus ? [`This place favours ${many} too. ${reader(game)} goes by the first.`] : []),
  ].join(" ");
}
