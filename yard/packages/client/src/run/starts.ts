// What the title starts (TitlePage.tsx): which of its choices is lit, and what a new run gives up. What a press on a
// difficulty comes to, what it asks first and what the difficulties say are the shell's, the same in every game
// (packages/shell/src/app/starts.ts). The first script draws the title before the game has come (Door.tsx), so nothing of
// the game is imported here.

import type { Difficulty } from "@yard/core";
import type { Past } from "../shared/session/past.ts";
import type { Snapshot } from "../shared/app/store.ts";
import { givesUpQuestion } from "../../../shell/src/app/starts.ts";
import { DIFFICULTIES } from "../shared/session/past.ts";

/** The run in the save, as the title tells it; `teller`: who tells it, for one that is not Augie's own; `over`: how a finished one ended. */
export type TitleRun = { readonly act: number; readonly day: number; readonly hp: number; readonly maxHp: number; readonly hard: boolean; readonly teller: string | null; readonly over: "won" | "lost" | null };

/** Who tells a run, out of its tuning's name (core deals.ts: `deal-judge-birdsall`), which can be read before the game has come. */
export const tellerIn = (tuning: unknown): string | null => (typeof tuning === "string" && tuning.startsWith("deal-") ? tuning.slice("deal-".length).split("-").map((w) => `${w.charAt(0).toUpperCase()}${w.slice(1)}`).join(" ") : null);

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

/** What a press on REGULAR or HARD asks over a run in the save: the question every game asks (the shell's starts.ts); `run` null, for a save nobody can read. */
export function givesUpOf(run: { readonly act: number; readonly difficulty: Difficulty } | null, ends: number): string {
  return run === null ? "You have a saved run. Press again to give it up" : givesUpQuestion({ where: `in act ${run.act}`, difficulty: run.difficulty, ends });
}
