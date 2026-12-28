// The way back as a list (the owner, 2026-12-24: UNDO held opens "the way back: a list"; since 2026-12-26 it goes to where the
// fight or the stop one stands at began, way.ts): a line a turn of the fight, a line for its start and for each page after it,
// and what lies ahead again of what was gone back over. Pure; ui/WayBack.tsx draws it.

import type { Difficulty } from "../engine.ts";
import type { Stood } from "./stood.ts";
import type { Begins } from "./way.ts";

/** A line: the moment a press on it leads to, what it says, the name alone in it, a fight's or a stop's sign, and whether one stands there, went back past it or came past it. */
export type Line = { readonly at: number; readonly says: string; readonly name: string; readonly sign: string | null; readonly where: "ahead" | "here" | "behind" };

/** The whole list: its lines, the moment the run stands at, and why it ends where it does. */
export type WayList = { readonly lines: readonly Line[]; readonly at: number; readonly ends: string };

/** Where a fight or a stop began, in words for both. */
export const CAME_IN = "This is where you came in.";

/** Why the list ends where it does, under its oldest line. */
export function endsWith(begins: Begins, difficulty: Difficulty): string {
  if (begins === "run") return "The run began here.";
  if (begins === null) return "This is as far back as you can go.";
  if (begins === "changed") return "The game has changed since: this is as far back as you can go.";
  if (begins === "stop") return CAME_IN;
  return difficulty === "regular" ? "This is as far back as you can go." : "What came before showed you something new: it stands.";
}

const first = (s: string): string => `${s.slice(0, 1).toUpperCase()}${s.slice(1)}`;

/** The newest moment, where it begins nothing. */
const newestLine = (newest: number, at: number): Omit<Line, "where"> => {
  const says = at === newest ? "Now" : "Where you were";
  return { at: newest, says, name: says, sign: null };
};

/** Which moments stand together: a fight, or a stop; one the game says nothing of (a run just lost) goes with what was before it. */
type Part = { readonly stood: Stood; readonly from: number; to: number };

function partsOf(stood: readonly (Stood | null)[]): Part[] {
  const parts: Part[] = [];
  const same = (a: Stood, b: Stood): boolean => ("turn" in a ? "turn" in b && a.fight === b.fight && b.turn >= a.turn : !("turn" in b) && a.stop === b.stop);
  let last: Stood | null = null;
  stood.forEach((s, i) => {
    const part = parts.at(-1);
    if (part !== undefined && (s === null || (last !== null && same(last, s)))) part.to = i;
    else if (s !== null) parts.push({ stood: s, from: i, to: i });
    last = s ?? last;
  });
  return parts;
}

/**
 * The lines from the newest moment to the oldest, `at` the one the run stands at. The map between two stops has none: the
 * fight or the stop after it begins one step on. Under the newest moment's own line everything leads to where it began.
 * `word`: what the game calls a turn (`GameWords.turn`).
 */
export function linesOf(stood: readonly (Stood | null)[], at: number, word = "turn"): readonly Line[] {
  const newest = stood.length - 1, marks: Omit<Line, "where">[] = [];
  const parts = partsOf(stood);
  for (const p of parts) {
    const { stood: s, from, to } = p, sign = s.sign ?? null;
    if (!("turn" in s)) {
      if (s.chart !== true || p === parts[0]) marks.push({ at: from, says: s.line ?? `${first(s.stop)}: before ${s.before ?? "you chose"}`, name: first(s.stop), sign });
    } else
      for (let i = from, turn = -1; i <= to; i++) {
        const now = stood[i];
        if (now === null || now === undefined || !("turn" in now) || now.turn === turn) continue;
        turn = now.turn;
        const called = first(`${word} ${turn}`);
        marks.push(i === from ? { at: i, says: s.line ?? `${first(s.fight)}: from its start`, name: first(s.fight), sign } : { at: i, says: called, name: called, sign: null });
      }
  }
  if (marks.at(-1)?.at !== newest) marks.push(newestLine(newest, at));
  // One stands in the part that began last before here; its line is where it began, so here is the newest moment's or that one.
  const here = marks.findLastIndex((m) => m.at <= at);
  return marks.map((m, i): Line => ({ ...m, where: i > here ? "ahead" : i === here ? "here" : "behind" })).reverse();
}

/** A line a step, for a way of a few steps: each leads to before it was taken. `done`: what the player did by each ("you played Brace"), the oldest first. */
export function stepLines(done: readonly string[], at: number): readonly Line[] {
  const where = (i: number): Line["where"] => (i > at ? "ahead" : i === at ? "here" : "behind");
  return [...done.map((did, i): Line => ({ at: i, says: `Before ${did}`, name: did.replace(/^you /, ""), sign: null, where: where(i) })), { ...newestLine(done.length, at), where: where(done.length) }].reverse();
}
