// When the first-time teaching shows: the pencil notes (Margin.tsx), the first fight's showing (encounter/Demo.tsx) and
// the showings of a Hunch and of the window (encounter/Lessons.tsx).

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

/** What the profile keeps once it has seen what a Hunch is, and what the window is. */
export const HUNCH_SHOWN = "hunch-shown";
export const WINDOW_SHOWN = "window-shown";

/** The notes that say in a sentence what a showing showed (Margin.tsx), each by the id its showing keeps. */
const SAID: Readonly<Record<string, string>> = { [HUNCH_SHOWN]: "hunch", [WINDOW_SHOWN]: "window" };

/** Whether a later showing is still owed: the first fight's notes and any other showing's are done with, so one thing is taught at a time. */
export function lessonOwed(s: Snapshot, id: string): boolean {
  return s.mode === "run" && !demoOwed(s) && knows(s, "spend") && !knows(s, id) && Object.entries(SAID).every(([shown, said]) => knows(s, shown) === knows(s, said));
}
