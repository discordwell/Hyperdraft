// What a step told (office-and-city.md §9.2, §11.4): the Did of the last thing the player did, the leads that arrived
// and why, joined by the story's pure `tell`. The client's session and the text game call `toldOf` on every step that
// turns the day or starts an act (the client keeps the result in its journal); `toldFromState` rebuilds a day's telling from a save with no journal (a
// frame), where the arrivals are the newest leads offered. Pure functions of public data and the step's events.

import type { Action, ActNo, CaseId, Content, EncounterResult, FlagId, GameEvent, LeadId, LogEntry, Observation } from "@yard/core";
import type { Arrival, ArrivalWhy, Did, Story, Told } from "./story/index.ts";
import { tell } from "./story/index.ts";
import { dayOffBuilding, noirCity } from "./city/index.ts";

function* eventsOf(entries: readonly LogEntry[]): Generator<GameEvent> {
  for (const x of entries) {
    if ("block" in x) yield* eventsOf(x.children);
    else yield x;
  }
}

const WHY: Readonly<Record<string, ArrivalWhy>> = { pool: "drawn", street: "street", followUp: "followUp", midpoint: "midpoint", elite: "elite" };

/** Why a lead arrived, from its kind (§9.2: `LeadDef.kind`). */
export function arrivalWhy(content: Content, lead: LeadId): ArrivalWhy {
  return WHY[content.leads[lead]?.kind ?? "pool"] ?? "drawn";
}

/** The step's arrivals, in order. */
export function arrivalsOf(content: Content, events: readonly LogEntry[]): Arrival[] {
  const out: Arrival[] = [];
  for (const e of eventsOf(events)) if (e.e === "leadArrived") out.push({ lead: e.lead, why: arrivalWhy(content, e.lead), soured: e.soured });
  return out;
}

/** What the player did, read from the screen the step started on and its action: a case closed, or a day off. */
export function didOf(before: Observation, action: Action, last: EncounterResult | null): Did | null {
  if (before.screen.view === "reward") return last !== null && last.result === "victory" ? { kind: "case", case: last.case, way: last.way === "passed" ? "passed" : "cracked" } : null;
  if (before.screen.view === "study") return { kind: "dayOff", off: "study" };
  if (before.screen.view === "fence") return { kind: "dayOff", off: "fence" };
  if (action.t === "offDuty") return { kind: "dayOff", off: action.what };
  return null;
}

const NOTHING: Told = { scene: null, office: [] };

/** A telling and the picture its close scene stands on: the closed case's place, or the day off's building. */
export type Telling = { readonly told: Told; readonly place: string | null };

/** The picture a Did's scene stands on (§11.4: the case's place dimmed; a day off's building scene). */
export function placeOf(content: Content, did: Did | null, act: ActNo): string | null {
  if (did === null) return null;
  if (did.kind === "case") return content.cases[did.case]?.place.plate ?? null;
  if (did.kind === "dayOff") return noirCity.buildings[dayOffBuilding(act, did.off)].scene;
  return null;
}

/** A day's arrivals with no scene before them (a day no case or day off told): each by its channel, no act's call. */
function arrivalsOnly(story: Story, arrivals: readonly Arrival[], flags: readonly FlagId[], act: ActNo): Told {
  const t = tell(story, { kind: "actStart" }, arrivals, flags, act);
  return { scene: null, office: t.office.filter((p) => p.leads.length > 0) };
}

/**
 * The telling of one step, or null for a step that neither turned the day nor started an act. A boss's step tells two
 * things: the case's twist as its scene, in the act it closed, and the next act's call to the office.
 */
export function toldOf(story: Story, content: Content, step: { readonly before: Observation; readonly after: Observation; readonly action: Action; readonly events: readonly LogEntry[]; readonly last: EncounterResult | null }): Telling | null {
  const es = [...eventsOf(step.events)];
  const turned = es.some((e) => e.e === "day");
  const started = es.find((e): e is Extract<GameEvent, { e: "actStarted" }> => e.e === "actStarted");
  if (!turned && started === undefined) return null;
  const flags: readonly FlagId[] = step.after.run.flags;
  const arrivals = arrivalsOf(content, step.events);
  const did = didOf(step.before, step.action, step.last);
  if (started !== undefined) {
    const close = did === null ? NOTHING : tell(story, did, [], flags, step.before.run.act);
    const call = tell(story, { kind: "actStart" }, arrivals, flags, started.act);
    return { told: { scene: close.scene, office: [...call.office] }, place: placeOf(content, did, step.before.run.act) };
  }
  const told = did === null ? arrivalsOnly(story, arrivals, flags, step.after.run.act) : tell(story, did, arrivals, flags, step.after.run.act);
  return { told, place: placeOf(content, did, step.before.run.act) };
}

/** The parts of a saved state a telling is rebuilt from (session.ts reads them; nothing else sees the state). */
export type StateFacts = {
  readonly act: ActNo;
  readonly day: number;
  readonly flags: readonly FlagId[];
  readonly offered: readonly LeadId[];
  readonly board: readonly LeadId[];
  readonly last: EncounterResult | null;
  readonly closed: readonly CaseId[];
  /** The day of the act's last day off, 0 for none. */
  readonly lastOffDuty: number;
};

/**
 * A day's telling rebuilt from a save with no journal (a frame the gameplay loop recorded): yesterday's case if it
 * closed and no day off came after it, else the day off; the arrivals are the board's leads among the newest offered,
 * three on day 2 and one a day after, with the follow-ups yesterday's case names.
 */
export function toldFromState(story: Story, content: Content, s: StateFacts): Telling {
  if (s.day <= 1) return { told: NOTHING, place: null };
  const yesterday = s.day - 1;
  const did: Did | null =
    s.lastOffDuty === yesterday ? { kind: "dayOff", off: "rest" } : s.last !== null && s.last.result === "victory" && s.closed.includes(s.last.case) ? { kind: "case", case: s.last.case, way: s.last.way === "passed" ? "passed" : "cracked" } : null;
  const follow = new Set<LeadId>(did?.kind === "case" ? (content.cases[did.case]?.followUps ?? []) : []);
  const drawn = s.day === 2 ? 3 : 1;
  const recent = s.offered.slice(-(drawn + follow.size));
  const arrivals = recent.filter((l) => s.board.includes(l)).map((l) => ({ lead: l, why: arrivalWhy(content, l), soured: false }));
  return { told: did === null ? arrivalsOnly(story, arrivals, s.flags, s.act) : tell(story, did, arrivals, s.flags, s.act), place: placeOf(content, did, s.act) };
}
