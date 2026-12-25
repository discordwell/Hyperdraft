// When each thing whose own rule puts a move in does so, read from its sentence alone (packages/wiki/src/own.ts
// `Readings`): the wiki's check plays every fight and holds the rule (mechanics/cage/foes `puts`) to these. Each is
// written from the words and the state a player can see, and calls nothing of the rule's. A sentence whose words change
// has no reading until it is read again here.

import type { ReadAt, Readings } from "../../../packages/wiki/src/own.ts";
import type { CardId } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const cageAt = ({ enc }: ReadAt): CageState => enc.mech![CAGE] as unknown as CageState;

export const READINGS: Readings = {
  // Each before him in the row has made his move by the time he comes to his own, so the cells are those he finds. One
  // who came out of a cell has no gas, and his hover says so (`spent`).
  "While he's loose, his next move burns open the last cell you shut, and he has gas for one.": (at) => {
    const cage = cageAt(at);
    const gas = !at.made.includes("Burn It Open") && cage.foes?.[at.uid]?.spent !== true;
    return !cage.inCage.includes(at.uid) && cage.cells.length > 0 && gas;
  },
  // It is found on 1:1 and its dial turns a setting a turn, so it is there on turns 1, 6 and 11. What he aimed at is in no
  // state but the thing's own record of it; those that came out are the moves it has made.
  "On 1:1 a Wrong Copy walks out, if you aimed at it that turn. Two come out in a fight.": (at) =>
    at.enc.turn % 5 === 1 && cageAt(at).foes?.[at.uid]?.card !== undefined && at.made.filter((move) => move === "A Wrong Copy").length < 2,
  // Whether he ever aimed a card at it is in no state but the thing's own record of it.
  "It sobs for 4. Once you aim a card at it, it runs at you for 12 every turn.": (at) => cageAt(at).foes?.[at.uid]?.spent === true,
  // The Fright of one turn alone is in no state but the thing's own record of it.
  "If it takes 40 Fright in one turn, it grows back 15 of it in place of its bite.": (at) => Number(cageAt(at).foes?.[at.uid]?.own?.["took"] ?? 0) >= 40,
  "It sits while anything else is loose, but left alone it gets up and hits 8 three times.": (at) => at.enc.enemies.every((e) => e.uid === at.uid || cageAt(at).inCage.includes(e.uid)),
};

/** Ten of a card that frightens hard: the check's strong deck, for SCP-682's 40 Fright in one turn (packages/wiki/src/own.ts). */
export const STRONG_DECK: readonly CardId[] = Array.from({ length: 10 }, () => cardId("beast_found_you"));
