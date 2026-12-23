// What he found out in a case (content-noir story/found.ts), in the order he found it: the steps each action filled are
// kept in the journal, so an undo takes them back and a reload keeps them. The band shows the last (encounter/Found.tsx),
// the receipt the case's (run/FoundList.tsx) and the casebook the run's.

import type { ActNo, CaseId, EncounterView, EventBlock, LogEntry, StepKey } from "@yard/core";
import { foundIn } from "@yard/content-noir";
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

/** The steps of the case the journal ends in (`id`), in the order they filled. */
export function filledLately(journal: readonly JournalEntry[], id: CaseId): StepKey[] {
  const out: StepKey[] = [];
  for (let i = journal.length - 1; i >= 0 && journal[i]!.caseName !== null; i--) {
    const f = journal[i]!.filled;
    if (f !== undefined && f.case === id) out.unshift(...f.steps);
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
  const told = [...before, ...order];
  const answers = told.map((k) => foundIn(enc.case.id, k)).filter((x): x is string => x !== null);
  // Of steps any one of which was enough, the others are no questions left.
  const open = enc.beats.filter((b) => b.any !== true).flatMap((b) => b.steps).filter((s) => !told.includes(s.key) && foundIn(enc.case.id, s.key) !== null);
  return [...answers.map((text) => ({ text })), ...open.map((s) => ({ asked: s.name }))];
}

/** Everything the run found out, day by day, oldest first. */
export function foundByDay(journal: readonly JournalEntry[]): { readonly act: ActNo; readonly day: number; readonly texts: readonly string[] }[] {
  const days: { act: ActNo; day: number; texts: string[] }[] = [];
  for (const e of journal) {
    const texts = (e.filled?.steps ?? []).map((k) => foundIn(e.filled!.case, k)).filter((x): x is string => x !== null);
    if (texts.length === 0) continue;
    const last = days.at(-1);
    if (last !== undefined && last.act === e.act && last.day === e.day) last.texts.push(...texts);
    else days.push({ act: e.act, day: e.day, texts });
  }
  return days;
}
