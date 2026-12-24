// The runs this browser remembers (the owner's rule for every game, 2026-12-22): for REGULAR and for HARD, each its
// own, how many were won in a row, the most ever, the wins and the runs. The rules, the stored shape and the first
// count from the runs kept before (runlog.ts) are the kit's own (packages/shell/src/session/past.ts and save.ts,
// imported whole: pure functions and one key); what counts is the store's to say (app/store.ts `counts`), and the
// words are Harrow's.

import type { Difficulty } from "@yard/core";
import type { Past, RunEnd, Streak } from "../../../../shell/src/session/past.ts";
import { DIFFICULTIES, DIFFICULTY_NAME, NO_PAST, runKeptOf, withRun, withoutRun } from "../../../../shell/src/session/past.ts";
import { firstPast as firstPastOf, storedPast as storedPastOf, writePast as writePastOf } from "../../../../shell/src/session/save.ts";
import { namespaceOf } from "../../../../shell/src/game.ts";
import type { KeyValueStore } from "../../../../shell/src/session/save.ts";

export type { Past, RunEnd, Streak };
export { DIFFICULTIES, DIFFICULTY_NAME, NO_PAST, withRun, withoutRun };

/** This game's name in the browser's storage: its keys are `yard.noir.*` (keys.ts STORAGE_PREFIX). */
const NS = namespaceOf("noir");

/** The past stored, or null where none is yet. */
export const storedPast = (store: KeyValueStore | null): Past | null => storedPastOf(store, NS);
/** The past a page starts with: the stored one, else what the runs kept before it tell. */
export const firstPast = (store: KeyValueStore | null): Past => firstPastOf(store, NS);
export const writePast = (store: KeyValueStore | null, past: Past): void => writePastOf(store, NS, past);

/** What a save says its run's end did to the count, or null: one not ended, not counted, or unreadable. */
export const savedEnd = (difficulty: Difficulty, end: unknown): RunEnd | null => runKeptOf({ difficulty, end })?.end ?? null;

const wins = (n: number): string => `${n} ${n === 1 ? "win" : "wins"}`;

/** A difficulty's count in one line, or null with nothing to say: never a win on it. One win is never called a row. */
export function streakWords(s: Streak, difficulty: Difficulty): string | null {
  const on = `on ${DIFFICULTY_NAME[difficulty]}`;
  if (s.now >= 2) return `${s.now} straight ${on}. ${s.best > s.now ? `Your best is ${s.best}.` : "That's your best."}`;
  if (s.now === 1) return `You won your last run ${on}.${s.best >= 2 ? ` Your best is ${s.best} straight.` : ""}`;
  if (s.best >= 2) return `Your best ${on} is ${s.best} straight.`;
  return s.wins > 0 ? `${wins(s.wins)} ${on}.` : null;
}

/** What a run's end did to its count, in one line, or null with nothing to say. */
export function endWords(e: RunEnd): string | null {
  const on = `on ${DIFFICULTY_NAME[e.difficulty]}`;
  if (e.won) {
    if (e.row >= 2) return `${e.row} straight ${on}. ${e.record ? "That's your best." : e.best > e.row ? `Your best is ${e.best}.` : "That ties your best."}`;
    if (e.wins <= 1) return `Your first win ${on}.`;
    return `${wins(e.wins)} ${on}.${e.best >= 2 ? ` Your best is ${e.best} straight.` : ""}`;
  }
  if (e.row >= 2) return `That ends ${e.row} straight ${on}. ${e.best > e.row ? `Your best is ${e.best}.` : "It was your best."}`;
  return e.best >= 2 ? `Your best ${on} is ${e.best} straight.` : null;
}

/** What giving a run up costs its count, said before a new one takes its place; null when it costs nothing. `ends`: the wins in a row it ends, which says by itself that it counts as lost. */
export function givesUpWords(difficulty: Difficulty, ends: number): string | null {
  const on = `on ${DIFFICULTY_NAME[difficulty]}`;
  return ends >= 2 ? `That ends your ${ends} straight ${on}.` : ends === 1 ? `That counts as a loss ${on}.` : null;
}
