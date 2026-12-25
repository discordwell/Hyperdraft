// What waits on her, as marks under her health, and what of hers is on a foe: the signs and their words are the rules' own (mechanics/waits.ts),
// so that whoever reads the fight as text has them too. The marks are drawn in marks.ts, each under the name it has there.

import type { EncounterView } from "../../../../packages/core/src/index.ts";
import type { StatusChip } from "../../../../packages/shell/src/game.ts";
import type { Seen, Waits } from "../../mechanics/waits.ts";
import { onFoe, onHer } from "../../mechanics/waits.ts";

const chip = ({ id, n, title, says, bare }: Waits): StatusChip => ({ glyph: id, n, title, tip: says, ...(bare === true ? { shown: "none" as const } : {}) });

export function waitingOn(v: Seen, enc: Pick<EncounterView, "nextTurn"> & Partial<Pick<EncounterView, "plays">>): StatusChip[] {
  const left = enc.plays == null ? null : enc.plays.limit - enc.plays.played;
  return [
    ...onHer(v).map(chip),
    // Every text has these two from the engine. From the twentieth card of a turn on (content/road.ts): the thirtieth was the last, and nothing had said so before it (a player, 2026-12-25).
    ...(left === null ? [] : [{ glyph: "deck", n: left, title: "Cards this turn", tip: left === 1 ? "You can play one more card this turn." : `You can play ${left} more cards this turn.` }]),
    ...(enc.nextTurn.length === 0 ? [] : [{ glyph: "wNext", n: enc.nextTurn.length, title: "Still to come", tip: enc.nextTurn.join(" ") }]),
  ];
}
export const waitingOnFoe = (v: Seen, uid: number): StatusChip[] => onFoe(v, uid).map(chip);
