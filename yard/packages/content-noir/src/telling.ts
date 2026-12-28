// What a step told (office-and-city.md §9.2, §11.4): the Did of the last thing the player did, the leads that arrived
// and why, joined by the story's pure `tell`. The client's session and the text game call `toldOf` on every step that
// turns the day or starts an act (the client keeps the result in its journal); `toldFromState` rebuilds a day's telling from a save with no journal (a
// frame), where the arrivals are the newest leads offered. Pure functions of public data and the step's events.

import type { Action, ActNo, CaseId, Content, EncounterResult, FlagId, GameEvent, LeadId, LogEntry, Observation } from "@yard/core";
import type { Arrival, ArrivalWhy, Did, Story, Told } from "./story/index.ts";
import { caseStory, noirStory, tell } from "./story/index.ts";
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
  // Work on the deck that a case paid, or a choice it left (who to let go), stands on Study's page and is still the case's end.
  if (before.screen.view === "reward" || (before.screen.view === "study" && before.screen.paid === true)) return last !== null && last.result === "victory" ? { kind: "case", case: last.case, way: last.way ?? "cracked" } : null;
  // A case that offers no card (one paid in gold, one that pays nothing) has no reward screen between it and the next day.
  if (before.screen.view === "encounter" && last?.result === "victory") return { kind: "case", case: last.case, way: last.way ?? "cracked" };
  if (before.screen.view === "study") return { kind: "dayOff", off: "study" };
  if (before.screen.view === "fence") return { kind: "dayOff", off: "fence" };
  if (action.t === "offDuty") return { kind: "dayOff", off: action.what };
  return null;
}

const NOTHING: Told = { scene: null, office: [] };

/** A telling, the picture its close scene stands on (the closed case's place, or the day off's own picture), and whether a day off was what it told. */
export type Telling = { readonly told: Told; readonly place: string | null; readonly dayOff?: true };

/**
 * The picture a Did's scene stands on (§11.4: the case's place dimmed); a day off's close is its own picture with no
 * words, chosen by the flags (BUILD-WORDS W4), else its building's scene.
 */
export function placeOf(content: Content, did: Did | null, act: ActNo, flags: readonly FlagId[] = []): string | null {
  if (did === null) return null;
  if (did.kind === "case") return content.cases[did.case]?.place.plate ?? null;
  if (did.kind === "dayOff") {
    const d = noirStory.daysOff.find((o) => o.act === act && o.kind === did.off);
    const set = new Set(flags);
    return d?.pictureWhen?.find((w) => w.when.every((c) => set.has(c.flag) === c.set))?.then ?? d?.picture ?? noirCity.buildings[dayOffBuilding(act, did.off)].scene;
  }
  return null;
}

/** The close of the run's last case, which no day follows: null where it says nothing, or where whoever would say it did not fall. */
function lastClose(story: Story, content: Content, did: Did | null, before: Observation, es: readonly GameEvent[], flags: readonly FlagId[]): Telling | null {
  if (did?.kind !== "case" || before.screen.view !== "encounter") return null;
  const who = caseStory(story, did.case)?.fallen;
  const stood = before.screen.enemies.find((x) => x.enemy === who);
  if (stood !== undefined && !es.some((e) => e.e === "defeated" && e.enemy === stood.uid && e.how === "killed" && e.up === undefined)) return null;
  const { scene } = tell(story, did, [], flags, before.run.act, before.run.day);
  return scene === null || scene.lines.length === 0 ? null : { told: { scene, office: [] }, place: placeOf(content, did, before.run.act) };
}

/**
 * The telling of one step, or null for a step that neither turned the day, nor started an act, nor won the run. A step that turns the
 * day tells the new day's passages, its own passage among them on its day (R8). A boss's step tells two things: the
 * case's twist as its scene, in the act it closed, and the next act's call to the office.
 */
export function toldOf(story: Story, content: Content, step: { readonly before: Observation; readonly after: Observation; readonly action: Action; readonly events: readonly LogEntry[]; readonly last: EncounterResult | null }): Telling | null {
  const es = [...eventsOf(step.events)];
  const turned = es.some((e) => e.e === "day");
  const started = es.find((e): e is Extract<GameEvent, { e: "actStarted" }> => e.e === "actStarted");
  const won = es.some((e) => e.e === "runEnded" && e.result === "won");
  if (!turned && started === undefined && !won) return null;
  const flags: readonly FlagId[] = step.after.run.flags;
  const did = didOf(step.before, step.action, step.last);
  if (won) return lastClose(story, content, did, step.before, es, flags);
  const arrivals = arrivalsOf(content, step.events);
  if (started !== undefined) {
    const close = tell(story, did, [], flags, step.before.run.act, step.before.run.day);
    const call = tell(story, { kind: "actStart" }, arrivals, flags, started.act, step.after.run.day);
    return { told: { scene: close.scene, office: [...call.office] }, place: placeOf(content, did, step.before.run.act) };
  }
  return { told: tell(story, did, arrivals, flags, step.after.run.act, step.after.run.day), place: placeOf(content, did, step.before.run.act, flags), ...(did?.kind === "dayOff" ? { dayOff: true } : {}) };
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
 * three on the act's first board day (rule 114) and one a day after, with the follow-ups yesterday's case names.
 */
export function toldFromState(story: Story, content: Content, s: StateFacts): Telling {
  const first = content.acts.find((a) => a.act === s.act)?.opensOn === undefined ? 2 : 1;
  if (s.day < first) return { told: NOTHING, place: null };
  if (s.day === 1) return { told: tell(story, { kind: "actStart" }, s.board.map((l) => ({ lead: l, why: arrivalWhy(content, l), soured: false })), s.flags, s.act, 1), place: null };
  const yesterday = s.day - 1;
  const did: Did | null =
    s.lastOffDuty === yesterday ? { kind: "dayOff", off: "rest" } : s.last !== null && s.last.result === "victory" && s.closed.includes(s.last.case) ? { kind: "case", case: s.last.case, way: s.last.way ?? "cracked" } : null;
  const follow = new Set<LeadId>(did?.kind === "case" ? (content.cases[did.case]?.followUps ?? []) : []);
  const drawn = s.day === first ? 3 : 1;
  const recent = s.offered.slice(-(drawn + follow.size));
  const arrivals = recent.filter((l) => s.board.includes(l)).map((l) => ({ lead: l, why: arrivalWhy(content, l), soured: false }));
  return { told: tell(story, did, arrivals, s.flags, s.act, s.day), place: placeOf(content, did, s.act, s.flags) };
}
