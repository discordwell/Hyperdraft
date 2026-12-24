// The scenes of Room 9 after a lost run (Room9.tsx), and which of them is due.

import type { ClientProfile } from "../shared/session/profile.ts";

/** The thing on the table each scene shows, its painting `panel/room9.<thing>` (W13). */
export type Room9Thing = "coffee" | "tag" | "statement" | "face_down" | "last_page";

/** `line`: absent, what he says is what he can prove (run/hindsight.ts), and the thing is the picture's alone. */
export type Room9Scene = { readonly id: string; readonly line?: string; readonly thing: Room9Thing; readonly eligible: (p: ClientProfile) => boolean };

/**
 * Story section 12's scenes, in the order the first eligible one plays. Teaching data, not content (SPEC §17). The
 * mayor's scene is cut with its words (the table, 2026-12-09; it never played: Hale seen on a stage was not tracked).
 */
export const ROOM9_SCENES: readonly Room9Scene[] = [
  { id: "told-different", thing: "face_down", eligible: (p) => p.deaths.filter((d) => d.act === 3).length === 1 },
  // The owner, 2026-12-08 (BRIEF 5.17): the hook is the witness's signature, so Strand holds out the 1921 pen again (story
  // v3 7.5). A new id, so a profile that saw the old Act 2 scene sees this one once.
  { id: "strands-pen", thing: "statement", eligible: (p) => p.deaths.some((d) => d.act === 2) },
  { id: "toe-tag", thing: "tag", eligible: (p) => p.deaths.filter((d) => d.act === 1).length === 2 },
  { id: "from-the-top", line: "You say you died, Mr. Sloane, and here you are drinking my coffee. Take it from the top.", thing: "coffee", eligible: (p) => p.deaths.length >= 1 },
];

export function room9Scene(p: ClientProfile): Room9Scene | null {
  return ROOM9_SCENES.find((s) => s.eligible(p) && !p.room9Seen.includes(s.id)) ?? null;
}

/** The painting he sits in; over the pen it is his hand's. */
export const sitsIn = (scene: Room9Scene | null): string => (scene?.thing === "statement" ? "panel/room9.statement" : "panel/room9.last_page");
