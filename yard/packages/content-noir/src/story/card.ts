// A lead card's corner and its one speech (BUILD-WORDS W5; VOICE.md rule 1, a face beside every line): who brought the
// lead, and what they say. A pure function of the story and the close that told the lead, if one did.

import type { ActNo, LeadId } from "@yard/core";
import type { ArtKey } from "../city/types.ts";
import { leadBringers, leadCorners, leadHooks } from "../hooks.ts";
import { leadStory } from "./tell.ts";
import type { Passage, Story } from "./types.ts";

export type CardWords = {
  /** The card's corner: the bringer's bust, or what brought the lead (Big Sal's calling card); null for neither. */
  readonly corner: ArtKey | null;
  /** The bringer's one speech: a lead-in, then the lead's own line. Empty on a card whose title says it. */
  readonly says: readonly string[];
};

/**
 * A lead card's words. `scene` is the newest close that told the lead, or null when it came to the office. One lead has
 * one face, however it came (the words build's lookers, 2026-12-09: the Fire Bell's card put the landlady's face and her
 * "Here's one for nothing." before the neighbor's own shout, and the close's pin showed the neighbor):
 * - its own bringer, else what brought it (Big Sal's calling card), else the face of the close that told it (the
 *   brakeman's Packard), never Augie's;
 * - a close's lead-in ("Here's one for nothing.") goes first only on a card that close's speaker brought: their own lead;
 * - the channel's joint goes first when the bringer is the one at the door with it (the road kid with Tuesday's chalk:
 *   "Old Tuesday sent me."), by the office or handed on at Tuesday's fire.
 * Big Sal's card holds his calling card, and no line.
 */
export function cardWords(story: Story, lead: LeadId, act: ActNo, scene: Passage | null): CardWords {
  const hook = leadHooks[lead];
  const line = hook === undefined ? [] : [hook];
  const own = leadBringers[lead] ?? leadCorners[lead] ?? null;
  const told = scene !== null && scene.leads.includes(lead) ? scene : null;
  const corner = own ?? told?.handed?.by ?? (told === null || told.speaker === "augie" ? null : told.speaker);
  const handed = told?.handed?.lead === lead ? told.handed : null;
  if (handed?.says !== undefined && handed.by === corner) return { corner, says: [handed.says, ...line] };
  const channel = story.channels.find((c) => c.id === leadStory(story, lead)?.channel);
  const joint = channel?.bringer !== undefined && channel.bringer === corner ? channel.joint[act] : undefined;
  return { corner, says: joint === undefined ? line : [joint, ...line] };
}

/** The one face of a lead (its card's corner), wherever it shows: the card, its pin on the map, its pin on a close. */
export function leadFace(story: Story, lead: LeadId, act: ActNo, scene: Passage | null): ArtKey | null {
  return cardWords(story, lead, act, scene).corner;
}

/** The newest close among `scenes` (oldest first) that told `lead`, or null. */
export function sceneThatTold(scenes: readonly (Passage | null)[], lead: LeadId): Passage | null {
  return scenes.findLast((s): s is Passage => s !== null && s.leads.includes(lead)) ?? null;
}
