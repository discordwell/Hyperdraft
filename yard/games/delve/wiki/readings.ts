// When each foe whose own rule puts a move in makes it, read from its sentence alone (packages/wiki/src/own.ts
// `Readings`): the wiki's check plays every fight and holds the rule (mechanics/course/foes `puts`) to these. Each is
// written from the words and the state of the fight, and calls nothing of the rule's. A sentence whose words change has
// no reading until it is read again here.

import type { CardId } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import type { ReadAt, Readings } from "../../../packages/wiki/src/own.ts";
import type { CourseState, FoeState } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";

const courseAt = ({ enc }: ReadAt): CourseState => enc.mech![COURSE] as unknown as CourseState;
const foeAt = (at: ReadAt): FoeState => courseAt(at).foes![at.uid]!;

export const READINGS: Readings = {
  // What hit it, when it jumped and that it holds on up there are in no state but the foe's own record of it. It climbs out
  // before it does either. Which question it asks says that it sat up there as the turn began, also when the Shell-Beast has fallen in it.
  "It Scratches in a turn when anything of yours has hit it, or when it has jumped at you off the Shell-Beast. On Regular it also does in each turn that starts with it up there.": (at) => {
    const { as, own } = foeAt(at);
    return own?.["hit"] === at.enc.turn || (as === "rider" && (own?.["holds"] === true || own?.["jumped"] === at.enc.turn));
  },
  "It Drops when it is over block 1 as its turn comes.": (at) => foeAt(at).at === 0,
  // A light it has eaten is off the course. The starting deck's only light is the Lamp.
  "It Feeds whenever a light of yours is left for it as your Work ends.": (at) => courseAt(at).built.some((b) => courseAt(at).lightsSet?.includes(b.uid) === true),
  "It Kicks, and gets up, in the turn after something has held its foot.": (at) => foeAt(at).down === true,
  // The noise of one Work alone is in no state but the foe's own record of it.
  "He Jabs after a Work with noise in it, and while two King's Miners stand.": (at) => Number(foeAt(at).own?.["noise"]) > 0 || at.enc.enemies.filter((e) => e.enemy === "delve_household").length >= 2,
  // Its ore is the fight's own seam.
  "With no ore left in it, it only snaps shut.": (at) => courseAt(at).seam.ore === 0,
};

/** Ten of a card that digs deep: the check's strong deck, for The Geode dug empty in one Work (packages/wiki/src/own.ts). */
export const STRONG_DECK: readonly CardId[] = Array.from({ length: 10 }, () => cardId("delve_auger"));
