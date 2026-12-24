// What he found out in a case (content-noir story/found.ts), in the order he found it: the steps each action filled are
// kept in the journal, so an undo takes them back and a reload keeps them. The band shows the last (encounter/Found.tsx),
// the receipt the case's (run/FoundList.tsx) and the casebook the run's, with what was only spoken and what changes a
// later case (run/drawers/Casebook.tsx).

import type { ActNo, CaseId, Content, EncounterView, EventBlock, FlagId, LogEntry, StepKey } from "@yard/core";
import { foundIn, heard } from "@yard/content-noir";
import { known } from "../ui/flags.ts";
import type { JournalEntry } from "./journal.ts";

/** The steps an action filled, and the case they are in. */
export type Filled = { readonly case: CaseId; readonly steps: readonly StepKey[] };

/** A line of a receipt: an answer, or the question of a step that was never filled. */
export type Finding = { readonly text: string } | { readonly asked: string };

/** The steps filled in these events, first to last; one that was lost (its man got up as his) told nothing. */
export function filledIn(events: readonly EventBlock[]): StepKey[] {
  const out: StepKey[] = [];
  const walk = (entries: readonly LogEntry[]): void => {
    for (const x of entries) {
      if ("block" in x) walk(x.children);
      else if (x.e === "stepFilled" && x.lost !== true) out.push(x.step);
    }
  };
  walk(events);
  return out;
}

/** The steps of the case the journal ends in (`id`), in the order they filled, those that filled at once together. */
export function filledLately(journal: readonly JournalEntry[], id: CaseId): (readonly StepKey[])[] {
  const out: (readonly StepKey[])[] = [];
  for (let i = journal.length - 1; i >= 0 && journal[i]!.caseName !== null; i--) {
    const f = journal[i]!.filled;
    if (f !== undefined && f.case === id) out.unshift(f.steps);
  }
  return out;
}

/**
 * What a case just closed told him, in the order he found it, then the questions still open: `enc` is the case as it
 * stood before the action that closed it, `order` the steps filled, that action's too. A step filled before the journal
 * kept them (a save from then) comes first. An optional step asks nothing where it was left.
 */
export function findingsOf(enc: EncounterView, order: readonly StepKey[]): Finding[] {
  const steps = enc.beats.flatMap((b) => b.steps);
  const before = [...steps, ...(enc.optional === null ? [] : [enc.optional])].filter((s) => s.filled && !order.includes(s.key) && !("over" in s && s.over === true) && !("life" in s && s.life?.lost === true)).map((s) => s.key);
  // One that fills again and again (the Croupier's wheel) tells it once.
  const told = [...new Set([...before, ...order])];
  const answers = told.map((k) => foundIn(enc.case.id, k)).filter((x): x is string => x !== null);
  // Of steps any one of which was enough, the others are no questions left.
  const open = enc.beats.filter((b) => b.any !== true).flatMap((b) => b.steps).filter((s) => !told.includes(s.key) && foundIn(enc.case.id, s.key) !== null);
  return [...answers.map((text) => ({ text })), ...open.map((s) => ({ asked: s.name }))];
}

/** The flags these events set, first to last. */
export function flagsIn(events: readonly EventBlock[]): FlagId[] {
  const out: FlagId[] = [];
  const walk = (entries: readonly LogEntry[]): void => {
    for (const x of entries) {
      if ("block" in x) walk(x.children);
      else if (x.e === "flag") out.push(x.flag);
    }
  };
  walk(events);
  return out;
}

/** A day of the casebook. `day` null: what an older save knows and has no day for. */
export type NoteDay = { readonly day: { readonly act: ActNo; readonly day: number } | null; readonly notes: readonly string[] };

/**
 * Everything the run found out, the newest day first and each day in order: what the cases' steps told him, what was
 * said as they closed, and what he learned that still changes a later case. A line stands once, on its first day.
 */
export function casebook(journal: readonly JournalEntry[], run: { readonly act: ActNo; readonly flags: readonly FlagId[]; readonly flagMeanings: Readonly<Record<string, string>> }, content: Content): NoteDay[] {
  const days: { day: NoteDay["day"]; notes: string[] }[] = [];
  const written = new Set<string>();
  const write = (day: NoteDay["day"], text: string): void => {
    if (written.has(text)) return;
    written.add(text);
    const last = days.at(-1);
    if (last !== undefined && last.day?.act === day?.act && last.day?.day === day?.day) last.notes.push(text);
    else days.push({ day, notes: [text] });
  };
  const holds = new Set(known(content, run));
  const says = (flag: FlagId): string => run.flagMeanings[flag] ?? flag;
  const dated = new Set(journal.flatMap((e) => e.flags ?? []));
  for (const flag of holds) if (!dated.has(flag)) write(null, says(flag));
  for (const e of journal) {
    const today = { act: e.act, day: e.day };
    for (const k of e.filled?.steps ?? []) {
      const text = foundIn(e.filled!.case, k);
      if (text !== null) write(today, text);
    }
    const told = heard[(e.told?.scene?.lines ?? []).join(" ")];
    if (told !== undefined) write(today, told);
    for (const flag of e.flags ?? []) if (holds.has(flag)) write(today, says(flag));
  }
  return days.reverse();
}

/** The casebook's lines he has not looked at: they are marked there, and the red number on its tab is how many. */
export const unread = (days: readonly NoteDay[], read: ReadonlySet<string>): ReadonlySet<string> => new Set(days.flatMap((d) => d.notes).filter((n) => !read.has(n)));
