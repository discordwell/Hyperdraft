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
 * A lead card's words. `scene` is the newest close that told the lead, or null when it came to the office:
 * - handed on at a close: the face of who brought it there (the close's speaker, or Sal's boy for Big Sal), their
 *   lead-in first ("Here's one for nothing."), or the lead's own bringer after a close Augie speaks;
 * - a follow-up the close told: the lead's own bringer, else the close's speaker (the brakeman's Packard);
 * - by the office: the lead's own bringer, with the channel's joint first when the bringer is the one at the door with
 *   it (the road kid with Tuesday's chalk: "Old Tuesday sent me.").
 * Big Sal's card holds his calling card, and no line.
 */
export function cardWords(story: Story, lead: LeadId, act: ActNo, scene: Passage | null): CardWords {
  const hook = leadHooks[lead];
  const line = hook === undefined ? [] : [hook];
  const own = leadBringers[lead] ?? leadCorners[lead] ?? null;
  if (scene !== null && scene.leads.includes(lead)) {
    if (scene.handed?.lead === lead) {
      const { by, says } = scene.handed;
      return by === undefined ? { corner: own, says: line } : { corner: by, says: says === undefined ? line : [says, ...line] };
    }
    return { corner: own ?? (scene.speaker === "augie" ? null : scene.speaker), says: line };
  }
  const channel = story.channels.find((c) => c.id === leadStory(story, lead)?.channel);
  const joint = channel?.bringer !== undefined && channel.bringer === own ? channel.joint[act] : undefined;
  return { corner: own, says: joint === undefined ? line : [joint, ...line] };
}

/** The newest close among `scenes` (oldest first) that told `lead`, or null. */
export function sceneThatTold(scenes: readonly (Passage | null)[], lead: LeadId): Passage | null {
  return scenes.findLast((s): s is Passage => s !== null && s.leads.includes(lead)) ?? null;
}
