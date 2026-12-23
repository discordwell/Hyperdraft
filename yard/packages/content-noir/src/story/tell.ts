// Joining a how and a lead (docs/yard/noir/bible/hub/office-and-city.md sections 11.2 and 11.4). A pure function: the
// same inputs always give the same telling, with no roll and no state.

import type { ActNo, CaseId, EncounterWay, FlagId, LeadId } from "@yard/core";
import type { ArtKey } from "../city/types.ts";
import type { Arrival, ArrivalShow, CaseStory, Channel, ChannelId, Did, FlagCondition, HandOn, LeadStory, Passage, Speaker, Story, Told, Words } from "./types.ts";

const holds = (when: readonly FlagCondition[], flags: ReadonlySet<FlagId>): boolean => when.every((c) => flags.has(c.flag) === c.set);

export const caseStory = (story: Story, id: CaseId): CaseStory | undefined => story.cases.find((c) => c.case === id);
export const leadStory = (story: Story, id: LeadId): LeadStory | undefined => story.leads.find((l) => l.lead === id);
const channelOf = (story: Story, id: ChannelId): Channel | undefined => story.channels.find((c) => c.id === id);

/** How a lead's arrival shows in the office: its own picture, else its channel's (BUILD-WORDS W4). */
export function arrivalShow(story: Story, lead: LeadId): ArrivalShow | null {
  const l = leadStory(story, lead);
  if (l === undefined) return null;
  return l.shows ?? channelOf(story, l.channel)?.shows ?? null;
}

/** A case's close speech, with its swap read after the case's onClose. */
export function howOf(c: CaseStory, way: EncounterWay, flags: ReadonlySet<FlagId>): string[] {
  if (way === "unpaid") return [...(c.unpaid ?? [])];
  const pick = (v: { readonly cracked: Words; readonly passed?: Words }): Words => (way === "passed" ? v.passed ?? v.cracked : v.cracked);
  const swapped = c.swap?.find((s) => holds(s.when, flags));
  return [...pick(swapped !== undefined ? swapped.then : c)];
}

/** The found thing a case's close shows in front (ClosePicture), or null. */
export function pictureOf(c: CaseStory, way: EncounterWay, flags: ReadonlySet<FlagId>): ArtKey | null {
  const p = c.picture;
  if (p === undefined || way === "unpaid") return null;
  return p.when?.find((w) => holds(w.when, flags))?.then ?? (way === "passed" ? p.passed : undefined) ?? p.cracked ?? null;
}

/** Can this speaker, who knows these circles, hand on this lead? Only a pool or street lead has circles to know. */
export const canTell = (l: LeadStory, speaker: Speaker, knows: readonly string[]): boolean => !(l.about ?? []).includes(speaker) && (l.circles ?? []).some((c) => knows.includes(c));

/** A lead's arrival in the office: its channel and the lead, with no words (the office draws it). */
function arrivalPassage(story: Story, a: Arrival): Passage | null {
  const l = leadStory(story, a.lead);
  return l === undefined ? null : { where: "office", speaker: l.channel, lines: [], leads: [a.lead] };
}

/**
 * The day's telling: the close scene of what the player did (a case's how or a day off's; none when `did` is null), at
 * most one drawn or street lead handed on by it, then in the office the day's own line on its day (Act 1 day 9's road
 * kid at the glass) and every other arrival by its channel, in arrival order, each with no words.
 */
export function tell(story: Story, did: Did | null, arrivals: readonly Arrival[], flagList: readonly FlagId[], act: ActNo, day: number): Told {
  const flags = new Set(flagList);
  let scene: Passage | null = null;
  let hands: HandOn | undefined;
  let speaker: Speaker = "augie";
  let knows: readonly string[] = [];
  let closed: CaseId | null = null;
  const actStory = story.acts.find((s) => s.act === act);

  if (did?.kind === "case") {
    const c = caseStory(story, did.case);
    if (c !== undefined && (did.way !== "unpaid" || c.unpaid !== undefined)) {
      const followUps = arrivals.filter((a) => a.why === "followUp").map((a) => a.lead);
      const picture = pictureOf(c, did.way, flags);
      scene = {
        where: "scene",
        speaker: c.speaker,
        lines: howOf(c, did.way, flags),
        ...(c.answer !== undefined ? { answer: { speaker: c.answer.speaker, lines: [...c.answer.line] } } : {}),
        ...(picture !== null ? { picture } : {}),
        leads: followUps,
      };
      // Rule 3: a how that tells a follow-up hands on nothing more.
      hands = followUps.length === 0 ? c.hands : undefined;
      speaker = c.speaker;
      knows = c.knows;
      closed = c.case;
    }
  } else if (did?.kind === "dayOff") {
    const d = story.daysOff.find((o) => o.act === act && o.kind === did.off);
    if (d !== undefined) {
      const line = d.lineWhen?.find((w) => holds(w.when, flags))?.then ?? d.line;
      scene = { where: "scene", speaker: d.speaker, lines: [...line], leads: [] };
      hands = d.hands;
      speaker = d.speaker;
      knows = d.knows;
    }
  } else if (did?.kind === "beat" && actStory !== undefined) {
    scene = { where: "scene", speaker: "augie", lines: [...actStory.beat], leads: [] };
  }

  const office: Passage[] = [];
  // The day's one spoken line, beside its speaker's face at the door's glass.
  const today = actStory?.days?.[day];
  if (today?.speaker !== undefined && today.words !== undefined) office.push({ where: "office", speaker: today.speaker, lines: [...today.words], leads: [] });

  let handed: LeadId | null = null;
  if (scene !== null && hands !== undefined) {
    for (const a of arrivals) {
      if (a.why !== "drawn" && a.why !== "street") continue;
      const l = leadStory(story, a.lead);
      if (l === undefined || !canTell(l, speaker, knows)) continue;
      // A case never hands on a lead back to itself (a street case drawn again).
      if (closed !== null && (story.targets[a.lead] ?? []).includes(closed)) continue;
      // Augie brings no lead: a close he speaks leaves the lead's own bringer on its card (BUILD-WORDS W2).
      const by = hands.by ?? (speaker === "augie" ? undefined : speaker);
      scene = { ...scene, handed: { lead: a.lead, ...(by !== undefined ? { by } : {}), ...(hands.says !== undefined ? { says: hands.says } : {}) }, leads: [...scene.leads, a.lead] };
      handed = a.lead;
      break;
    }
  }

  for (const a of arrivals) {
    if (a.why === "followUp" || a.lead === handed) continue;
    const p = arrivalPassage(story, a);
    if (p !== null) office.push(p);
  }
  return { scene, office };
}

