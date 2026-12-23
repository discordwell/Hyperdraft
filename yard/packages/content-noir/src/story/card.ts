// A lead card's corner and its one speech (BUILD-WORDS W5; VOICE.md rule 1, a face beside every line): who brought the
// lead, and what they say. A pure function of the story and the close that told the lead, if one did.

import type { LeadId } from "@yard/core";
import type { ArtKey } from "../city/types.ts";
import { leadBringers, leadCorners, leadHooks } from "../hooks.ts";
import type { Passage } from "./types.ts";

export type CardWords = {
  /** The card's corner: the bringer's bust, or what brought the lead (Big Sal's calling card); null for neither. */
  readonly corner: ArtKey | null;
  /** The lead's own line. Empty on a card whose title says it. */
  readonly says: readonly string[];
};

/**
 * A lead card's words. `scene` is the newest close that told the lead, or null when it came to the office. One lead has
 * one face, however it came: its own bringer, else what brought it (Big Sal's calling card, and no line), else the face
 * of the close that told it (the brakeman's Packard), never Augie's.
 */
export function cardWords(lead: LeadId, scene: Passage | null): CardWords {
  const hook = leadHooks[lead];
  const line = hook === undefined ? [] : [hook];
  const own = leadBringers[lead] ?? leadCorners[lead] ?? null;
  const told = scene !== null && scene.leads.includes(lead) ? scene : null;
  const corner = own ?? told?.handed?.by ?? (told === null || told.speaker === "augie" ? null : told.speaker);
  return { corner, says: line };
}

/** The one face of a lead (its card's corner), wherever it shows: the card, its pin on the map, its pin on a close. */
export function leadFace(lead: LeadId, scene: Passage | null): ArtKey | null {
  return cardWords(lead, scene).corner;
}

/** The newest close among `scenes` (oldest first) that told `lead`, or null. */
export function sceneThatTold(scenes: readonly (Passage | null)[], lead: LeadId): Passage | null {
  return scenes.findLast((s): s is Passage => s !== null && s.leads.includes(lead)) ?? null;
}
