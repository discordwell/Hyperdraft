// What a replay's blows come to, read ahead before it is laid out: whether a blow fells the one it strikes, and where it
// stands in the row of blows of its deed. The layout gives a felling blow its longer stop and lets the fall run on under
// what follows, and closes a row up (durations.ts `hit`); the stage, the numbers and the sounds read the same of its cue
// (cue.ts `EventCue.blow`).

import type { BlockKind, GameEvent, LogEntry } from "@yard/core";
import type { Cue } from "./cue.ts";

/** Whom a blow fells: a foe, the fight's last one standing in the way, or Augie. */
export type Fells = "foe" | "last" | "augie";

/**
 * Who strikes it: `you` for whatever is yours and hurts a foe, a card's blow, a Habit's, a keepsake's, whatever turn it falls
 * in; `actor` for the one whose act it is; null for nobody (the room). `later` is a card's blow that lands on a later turn.
 */
export type By = "you" | "actor" | null;

export type Blow = {
  readonly fells: Fells | null;
  readonly by: By;
  readonly later?: true;
  /** Which of its deed's blows it is, from 0, and how many there are. */
  readonly nth: number;
  readonly of: number;
};

/** Whether the deed goes on to another blow after this one. */
export const goesOn = (b: Blow | undefined): boolean => b !== undefined && b.nth < b.of - 1;

/**
 * How the fight ends with a stamp that has just come down on a step, read off what is still to be shown, and who goes off
 * before it does: null while another stamp or a blow is still to fall.
 */
export function endsOnStamp(pending: Iterable<{ readonly cue: Cue }>): { readonly how: "won" | "lost"; readonly goes: ReadonlySet<number> } | null {
  const goes = new Set<number>();
  for (const { cue } of pending) {
    if (cue.t !== "event") continue;
    if (cue.event.e === "stepFilled" || cue.event.e === "hit") return null;
    if (cue.event.e === "defeated") goes.add(cue.event.enemy);
    if (cue.event.e === "encounterEnded") return { how: cue.event.result === "victory" ? "won" : "lost", goes };
  }
  return null;
}

/** The blocks that are one deed: its blows are one row. */
const DEEDS: ReadonlySet<BlockKind> = new Set<BlockKind>(["play", "enemyAct", "sceneAct", "trigger"]);

type HitEvent = Extract<GameEvent, { readonly e: "hit" }>;

/** Every hit of a replay with what it comes to, and every `defeated` with that of the blow that felled him. */
export function blowsIn(entries: readonly LogEntry[]): ReadonlyMap<GameEvent, Blow> {
  const all: { readonly event: GameEvent; readonly deed: object; readonly by: By; readonly later: boolean }[] = [];
  // `spoke`: a trigger has, in this block or one around it, and what it does follows it in the log. `own`: in an act a
  // step's fill has one of them do.
  const flat = (xs: readonly LogEntry[], deed: object, within: readonly BlockKind[], spoke: boolean, own: boolean): void => {
    for (const x of xs) {
      if ("block" in x) flat(x.children, DEEDS.has(x.block) ? x : deed, [...within, x.block], spoke, own || (x.block === "enemyAct" && within.includes("caseStep")));
      else {
        spoke ||= x.e === "triggered";
        all.push({ event: x, deed, by: x.e === "hit" ? strikes(x, within, spoke, own) : null, later: x.e === "hit" && x.attack && within.includes("turnStart") });
      }
    }
  };
  flat(entries, entries, [], false, false);
  const rows = new Map<object, HitEvent[]>();
  for (const { event, deed } of all) if (event.e === "hit") rows.set(deed, [...(rows.get(deed) ?? []), event]);
  const won = all.findIndex(({ event }) => event.e === "encounterEnded" && event.result === "victory");
  const lastHit = all.reduce((at, { event }, i) => (event.e === "hit" && (won === -1 || i < won) ? i : at), -1);
  const out = new Map<GameEvent, Blow>();
  all.forEach(({ event, deed, by, later }, i) => {
    if (event.e !== "hit") return;
    const row = rows.get(deed)!;
    const blow: Blow = { fells: fells(all, i, won !== -1 && i === lastHit), by, nth: row.indexOf(event), of: row.length, ...(later ? { later: true } : {}) };
    out.set(event, blow);
    if (blow.fells === null || event.target.unit !== "enemy") return;
    const uid = event.target.uid;
    const falls = all.slice(i + 1).find((x) => x.event.e === "defeated" && x.event.enemy === uid);
    if (falls !== undefined) out.set(falls.event, blow);
  });
  return out;
}

/**
 * What a replay that ends a won fight leaves untold: whoever comes in after its last blow, and all that is still said of him.
 * His time goes to the fall and to the stamp that closes the case. Regression (2026-12-25): two guests came down the stairs
 * after the last boss had fallen, only to have their lamps put out.
 */
export function neverCome(entries: readonly LogEntry[]): ReadonlySet<GameEvent> {
  const all: GameEvent[] = [];
  const flat = (xs: readonly LogEntry[]): void => xs.forEach((x) => ("block" in x ? flat(x.children) : void all.push(x)));
  flat(entries);
  const won = all.findIndex((e) => e.e === "encounterEnded" && e.result === "victory");
  const from = all.findLastIndex((e, i) => i < won && e.e === "hit");
  if (from === -1) return new Set();
  const after = all.slice(from, won);
  const late = new Set<number>(after.flatMap((e) => (e.e === "arrived" ? [e.enemy] : [])));
  return new Set(after.filter((e) => e.e === "waveIn" || about(e).some((uid) => late.has(uid))));
}

/** The foes an event is about. */
const about = (e: GameEvent): readonly number[] =>
  [e, ...["unit", "target", "by"].map((k) => (e as unknown as Record<string, unknown>)[k])].flatMap((x) => {
    const { enemy, uid } = (typeof x === "object" && x !== null ? x : {}) as { readonly enemy?: unknown; readonly uid?: unknown };
    return [enemy, uid].filter((n) => typeof n === "number");
  });

function strikes(e: HitEvent, within: readonly BlockKind[], spoke: boolean, own: boolean): By {
  const act = within.includes("enemyAct");
  if (e.target.unit === "player") return act ? "actor" : null;
  // The crowd on the Mayor's Special, turning on him as his book is read.
  if (own) return "actor";
  // In a foe's act two of them may go for each other; anything else that hurts one there is your answer to his blow.
  if (act) return e.attack ? "actor" : "you";
  return within.includes("sceneAct") && !spoke ? null : "you";
}

/** Whether the hit at `i` leaves its target nothing: read off the `hp` that comes with it, before any other blow. */
function fells(all: readonly { readonly event: GameEvent }[], i: number, last: boolean): Fells | null {
  const hit = all[i]!.event as HitEvent;
  for (const { event } of all.slice(i + 1)) {
    if (event.e === "hit") return null;
    if (event.e !== "hp" || event.cause !== "damage" || event.unit.unit !== hit.target.unit) continue;
    if (event.unit.unit === "enemy" && hit.target.unit === "enemy" && event.unit.uid !== hit.target.uid) continue;
    return event.after > 0 ? null : event.unit.unit === "player" ? "augie" : last ? "last" : "foe";
  }
  return null;
}
