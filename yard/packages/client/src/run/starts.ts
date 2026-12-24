// What the title starts (TitlePage.tsx): which of its choices is lit, what a new run gives up, and the second press that is
// asked for then and only then. The first script draws the title before the game has come (Door.tsx), so nothing of the
// game is imported here.

import type { Difficulty } from "@yard/core";
import type { Past } from "../shared/session/past.ts";
import type { Snapshot } from "../shared/app/store.ts";
import { DIFFICULTIES, givesUpWords } from "../shared/session/past.ts";

/** The run in the save, as the title tells it; `over`: how a finished one ended. */
export type TitleRun = { readonly act: number; readonly day: number; readonly hp: number; readonly maxHp: number; readonly hard: boolean; readonly over: "won" | "lost" | null };

/** Whether nobody has played in this browser: no run begun, and the tutorial neither taken nor left. */
export const neverPlayed = (b: { readonly saved: boolean; readonly past: Past; readonly lessons: string }): boolean => !b.saved && b.lessons === "none" && DIFFICULTIES.every((d) => b.past.streaks[d].runs === 0);

/** The same of the game's own page. */
export const firstTime = (s: Pick<Snapshot, "save" | "past" | "profile" | "settings">): boolean => neverPlayed({ saved: s.save.kind !== "none" || s.profile.runsPlayed > 0, past: s.past, lessons: s.settings.lessons });

/** The one of the title's choices that is lit: the run to go on with, else what he played last, and the tutorial for somebody who has never played. */
export function litOf(b: { readonly run: TitleRun | null; readonly past: Past; readonly fresh: boolean }): "continue" | Difficulty | "tutorial" {
  if (b.run !== null && b.run.over === null) return "continue";
  if (b.fresh) return "tutorial";
  return b.past.last[0]?.difficulty ?? (b.run?.hard === true ? "hard" : "regular");
}

/** What a new run gives up: what the button turned into a question asks, and what it costs the count. */
export type GivesUp = { readonly asks: string; readonly costs: string | null };

/** `run`: the saved one, null for one nobody can read. `counts`: the difficulty it counts as lost on and the wins in a row that end, null for a run that counts for nothing. */
export function givesUpOf(run: { readonly act: number; readonly day: number } | null, counts: { readonly difficulty: Difficulty; readonly ends: number } | null): GivesUp {
  return run === null ? { asks: "Give up your saved run?", costs: null } : { asks: `Give up Act ${run.act}, day ${run.day}?`, costs: counts === null ? null : givesUpWords(counts.difficulty, counts.ends) };
}

/** The one of the two that has turned into the question, and when it was pressed last. */
export type Asked = { readonly what: Difficulty; readonly at: number };

/** Two presses closer together than this are one: a double click never gives a run up. */
export const SLIP_MS = 500;
/** How long the question stands with the pointer elsewhere. */
export const STANDS_MS = 4000;

/** What a press on `what` comes to: the run begins, or the button asks (again, for a slip). `clicks`: the browser's own count of a double click's. */
export function pressStart(asked: Asked | null, what: Difficulty, givesUp: boolean, now: number, clicks: number): Asked | "begins" {
  return !givesUp || (asked?.what === what && clicks < 2 && now - asked.at >= SLIP_MS) ? "begins" : { what, at: now };
}
