// When the first-time teaching shows: the pencil notes (Margin.tsx) and the first fight's showing (encounter/Demo.tsx).

import type { Snapshot } from "../../shared/app/store.ts";

/** Whether the page asks for the notes on a frozen picture (`?teach=1`); a frozen page shows none otherwise. */
export function notesWanted(): boolean {
  const q = new URLSearchParams(globalThis.location?.search ?? "");
  return q.get("teach") === "1" || !q.has("frozen");
}

/** The id the profile keeps once it has seen the first fight's showing (`ClientProfile.taught`; BUILD-WORDS W7). */
export const DEMO = "first-fight";

/**
 * Whether the first fight's showing is still owed: a run's fight, on a profile that has seen neither it nor the notes
 * before it (a profile that learned the fight from the notes, "step" taught, has seen enough of it).
 */
export function demoOwed(s: Snapshot): boolean {
  return s.mode === "run" && !s.profile.taught.includes(DEMO) && !s.profile.taught.includes("step");
}
