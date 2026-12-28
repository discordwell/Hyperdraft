// The journal (SPEC §3.1): each committed action with its name and the
// narration lines @yard/protocol's `narrate` writes for it. The LOG drawer,
// the calendar's past days and the run summary read it. Plain data, saved
// with the run.

import type { ActNo, ActionType, FlagId, GameEvent, LeadId, LeadView, LogEntry } from "@yard/core";
import type { Told } from "@yard/content-noir";
import type { Filled } from "./found.ts";

/** A lead that came off the board, or soured on it, and why. */
export type Gone = Pick<Extract<GameEvent, { readonly e: "leadGone" }>, "lead" | "title" | "why">;

/** The leads these events took off the board; the one he followed is not among them. */
export function goneIn(events: readonly LogEntry[]): Gone[] {
  return events.flatMap((x) => ("block" in x ? goneIn(x.children) : x.e === "leadGone" && x.why !== "followed" ? [{ lead: x.lead, title: x.title, why: x.why }] : []));
}

export type JournalEntry = {
  readonly key: string;
  /** The press that took the entry before it took this one too (a shop only looked at: the day off and the first thing bought), so they go back together. */
  readonly with?: true;
  /** The action's name, as `actionNames` gives it: the words the text game prints. */
  readonly name: string;
  /**
   * The action as a player says it (protocol `spokenName`: no card number, a foe numbered only beside another of its
   * name), for the LOG drawer; absent in older saves. The words build's lookers (2026-12-09) read "PLAY GUMSHOE #10 ->
   * THE RAGMAN 5" there.
   */
  readonly said?: string;
  readonly t: ActionType;
  /** The run's act and day when the action was taken. */
  readonly act: ActNo;
  readonly day: number;
  /** The encounter's case name, when the action was taken in one. */
  readonly caseName: string | null;
  readonly lines: readonly string[];
  /**
   * The run summary's account (§7.8), absent in older saves: HP after the
   * action, the encounter's turn when it was taken in one, and, when it closed
   * a case, the HP the case's rewards healed.
   */
  readonly hp?: number;
  readonly turn?: number;
  readonly closeHeal?: number;
  /**
   * The story the step told, on a step that turned the day or started an act (office-and-city.md §9.2, §11.4): the
   * close scene of what the player did and the passages that reached the office. The notebook replays them and a
   * resumed run reopens on the last.
   */
  readonly told?: Told;
  /** The picture the told close scene stands on (the closed case's place, a day off's building), or absent. */
  readonly place?: string;
  /** What it told was a day off. */
  readonly dayOff?: true;
  /** A followed lead and what it paid as the board showed it: the case card's opening and pays read them (§7). */
  readonly followed?: { readonly lead: LeadId; readonly pays: LeadView["pays"] };
  /** The steps it filled, first to last: what he found out is read from them (found.ts). Absent where it filled none, and in older saves. */
  readonly filled?: Filled;
  /** The flags it set, which the casebook dates by it (found.ts). Absent where it set none, and in older saves. */
  readonly flags?: readonly FlagId[];
  /** The leads that came off the board by it: on the step that turned the day, the next morning's news. Absent where none did, and in older saves. */
  readonly gone?: readonly Gone[];
};

/**
 * Whether the newest telling's step closed its case itself, with no reward screen between the case and the day: the
 * close then carries the case's receipt, which that screen would have shown.
 */
export function toldAtOnce(journal: readonly JournalEntry[]): boolean {
  return journal.findLast((e) => e.told !== undefined)?.closeHeal !== undefined;
}

/**
 * Whether the newest telling's close is a day off's: a picture with no words, after which there is no walk home, the
 * day going straight to the next morning in the office (BUILD-WORDS W4; first-run.new.md 41 and 98).
 */
export function toldDayOff(journal: readonly JournalEntry[]): boolean {
  const told = journal.findLast((e) => e.told !== undefined);
  return told?.dayOff === true;
}
