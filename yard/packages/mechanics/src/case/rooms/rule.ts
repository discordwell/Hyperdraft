// Room rules (docs/yard/four-dollars/fights.md, section 11, part 1): what one fight does its own way. One file a rule, in
// the folder of the act whose fight has it (act1/, act2/, act3/); each folder's index.ts lists its own.

import type { EncSim } from "@yard/core";
import { caseDef } from "@yard/core";

/**
 * A fight's odd rule in words: `line`, said large before the first card, and `short`, which stays by END TURN for the
 * whole fight. A fight with neither has no odd rule. The numbers in them are the data's own, written in from it.
 */
export type Says = { readonly line: string; readonly short: string };

/** What a case's data tells this module (content `CaseDef.mech.case`): its Says, and the room rule it is played by. */
export type CaseRoom = { readonly says?: Says };

/** A rule one fight has. `id` is the name its case gives it. */
export type RoomRule = { readonly id: string };

export function roomOf(es: EncSim): CaseRoom {
  return (caseDef(es.game.content, es.enc.caseId).mech?.["case"] ?? {}) as CaseRoom;
}

export function saysOf(es: EncSim): Says | null {
  return roomOf(es).says ?? null;
}
