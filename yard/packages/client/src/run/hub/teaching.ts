// When the first-time teaching shows: the pencil notes (Margin.tsx), the first fight's showing (encounter/Demo.tsx) and
// the showings of a Hunch and of the window (encounter/Lessons.tsx).

import type { CaseView } from "@yard/mechanics";
import type { Snapshot } from "../../shared/app/store.ts";

/** Whether the page asks for the notes on a frozen picture (`?teach=1`); a frozen page shows none otherwise. */
export function notesWanted(): boolean {
  const q = new URLSearchParams(globalThis.location?.search ?? "");
  return q.get("teach") === "1" || !q.has("frozen");
}

/** What the lesson's six positions have shown whoever took them to the end (run/teach): the notes of the same things stay away. */
const BY_LESSON: ReadonlySet<string> = new Set(["step", "spend", "wave", "hunch", "hunch-shown"]);

/** Whether the player has been shown a thing: by its note, or in the lesson. */
export function knows(s: Snapshot, id: string): boolean {
  return s.profile.taught.includes(id) || (s.settings.lessons === "learnt" && BY_LESSON.has(id));
}

/** The id the profile keeps once it has seen the first fight's showing (`ClientProfile.taught`; BUILD-WORDS W7). */
export const DEMO = "first-fight";

/**
 * Whether the first fight's showing is still owed: a run's fight, on a profile that has seen neither it nor the notes
 * before it (a profile that learned the fight from the notes, "step" taught, has seen enough of it).
 */
export function demoOwed(s: Snapshot): boolean {
  return s.mode === "run" && !s.profile.taught.includes(DEMO) && !knows(s, "step");
}

/**
 * Whether the slip with the case's odd rule tells a first player what the steps are for, over the rule itself: nobody has
 * told him yet, and his first turn waits for its first press. The slip hangs from the steps, so a note about them had no
 * room there until the second turn, and the one about spending came before it (2026-12-24, two first players).
 */
export function slipTells(s: Snapshot): boolean {
  const enc = s.encounter;
  const says = (enc?.mech?.["case"] as CaseView | undefined)?.says;
  return s.mode === "run" && notesWanted() && enc !== null && says !== undefined && enc.turn <= 1 && !s.turnBegun && s.staging.spend.length === 0 && !knows(s, "step");
}

/** The id the profile keeps once he has read that he may choose where his relics' symbols go as a case opens. */
export const RELICS_FIRST = "relics-first";

/**
 * Whether what his relics put on the case as it opens, with the first thing he does, can go on one of several steps, and
 * nobody has told him that he may choose. Regression (somebody who had won before, 2026-12-25): he did not know that he
 * could say which sleeper of five got them, and it was most of his health.
 */
export function relicsOwed(s: Snapshot): boolean {
  const enc = s.encounter;
  const steps = enc?.beats.find((b) => b.state === "open")?.steps.filter((x) => !x.filled) ?? [];
  return s.mode === "run" && notesWanted() && !demoOwed(s) && !knows(s, RELICS_FIRST) && (enc?.given?.length ?? 0) > 0 && enc!.first === undefined && steps.length > 1;
}

/** What the slip with the case's odd rule tells him over the rule itself, by the id the profile keeps of it. */
export const slipFirst = (s: Snapshot): "step" | typeof RELICS_FIRST | null => (slipTells(s) ? "step" : relicsOwed(s) ? RELICS_FIRST : null);

/** What the profile keeps once it has seen what a Hunch is, and what the window is. */
export const HUNCH_SHOWN = "hunch-shown";
export const WINDOW_SHOWN = "window-shown";

/** The notes that say in a sentence what a showing showed (Margin.tsx), each by the id its showing keeps. */
const SAID: Readonly<Record<string, string>> = { [HUNCH_SHOWN]: "hunch", [WINDOW_SHOWN]: "window" };

/** Whether a later showing is still owed: the first fight's notes and any other showing's are done with, so one thing is taught at a time. */
export function lessonOwed(s: Snapshot, id: string): boolean {
  return s.mode === "run" && !demoOwed(s) && knows(s, "spend") && !knows(s, id) && Object.entries(SAID).every(([shown, said]) => knows(s, shown) === knows(s, said));
}
