// Joining a how and a what (docs/yard/noir/bible/hub/office-and-city.md sections 11.2 and 11.4). A pure function: the
// same inputs always give the same words, with no roll and no state.

import type { ActNo, CaseId, FlagId, LeadId } from "@yard/core";
import type { ArtKey } from "../city/types.ts";
import type { Arrival, CaseStory, Channel, ChannelId, Did, FlagCondition, HandOn, LeadStory, Passage, Speaker, Story, Told, When, Words } from "./types.ts";

const holds = (when: readonly FlagCondition[], flags: ReadonlySet<FlagId>): boolean => when.every((c) => flags.has(c.flag) === c.set);

const adds = (list: readonly When<string>[] | undefined, flags: ReadonlySet<FlagId>): string[] =>
  (list ?? []).filter((a) => holds(a.when, flags)).map((a) => a.then);

export const caseStory = (story: Story, id: CaseId): CaseStory | undefined => story.cases.find((c) => c.case === id);
export const leadStory = (story: Story, id: LeadId): LeadStory | undefined => story.leads.find((l) => l.lead === id);
const channelOf = (story: Story, id: ChannelId): Channel | undefined => story.channels.find((c) => c.id === id);

/** The case card's opening: the lead's own when two leads reach the case, else the case's. */
export function openingFor(story: Story, id: CaseId, lead: LeadId | null): Words {
  const c = caseStory(story, id);
  if (c === undefined) return [];
  return (lead !== null ? c.openingBy?.[lead] : undefined) ?? c.opening;
}

/** A case's close speech, with its swap read after the case's onClose. */
export function howOf(c: CaseStory, way: "cracked" | "passed", flags: ReadonlySet<FlagId>): string[] {
  const pick = (v: { readonly cracked: Words; readonly passed?: Words }): Words => (way === "passed" ? v.passed ?? v.cracked : v.cracked);
  const swapped = c.swap?.find((s) => holds(s.when, flags));
  return [...pick(swapped !== undefined ? swapped.then : c)];
}

/** The found thing a case's close shows in front (ClosePicture), or null. */
export function pictureOf(c: CaseStory, way: "cracked" | "passed", flags: ReadonlySet<FlagId>): ArtKey | null {
  const p = c.picture;
  if (p === undefined) return null;
  return p.when?.find((w) => holds(w.when, flags))?.then ?? (way === "passed" ? p.passed : undefined) ?? p.cracked ?? null;
}

/** A lead's what with its adds. */
export const whatOf = (l: LeadStory, flags: ReadonlySet<FlagId>): string[] => [...(l.what ?? []), ...adds(l.add, flags)];

/** Can this speaker, who knows these circles, hand on this lead? Only a drawn or street lead has circles. */
export const canTell = (l: LeadStory, speaker: Speaker, knows: readonly string[]): boolean =>
  !(l.about ?? []).includes(speaker) && (l.circles ?? []).some((c) => knows.includes(c));

function arrivalPassage(story: Story, a: Arrival, flags: ReadonlySet<FlagId>, act: ActNo): Passage | null {
  const l = leadStory(story, a.lead);
  if (l === undefined) return null;
  if (a.why === "midpoint" || a.why === "elite") {
    const lines = a.soured && l.soured !== undefined ? [...l.soured] : [...(l.arrives ?? []), ...adds(l.add, flags)];
    return { where: "office", speaker: l.channel, lines, leads: [a.lead] };
  }
  const joint = channelOf(story, l.channel)?.joint[act];
  return { where: "office", speaker: l.channel, lines: [...(joint !== undefined ? [joint] : []), ...whatOf(l, flags)], leads: [a.lead] };
}

/**
 * The day's passages: the close scene of what the player did (a case's how or a day off's line; none when `did` is
 * null), at most one drawn or street what handed on by it, then in the office the act's call when the act starts, the
 * day's own passage on its day (R8), and every other arrival through its channel, in arrival order.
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
    if (c !== undefined) {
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
  if (did?.kind === "actStart" && actStory?.call !== undefined) office.push({ where: "office", speaker: actStory.call.channel, lines: [...actStory.call.words], leads: [] });
  // R8: the day's own passage carries its lead-in, so no joint goes before it.
  const passage = actStory?.days?.[day];
  if (passage !== undefined) office.push({ where: "office", speaker: passage.channel, lines: [...passage.words], leads: [] });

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
    const p = arrivalPassage(story, a, flags, act);
    if (p !== null) office.push(p);
  }
  return { scene, office };
}

