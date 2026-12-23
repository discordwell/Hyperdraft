import type { PageKind } from "../../../packages/shell/src/page.ts";

// How one page becomes the next (2026-12-23): each turn is something that is done to a camera while a video is made. Which
// it is, and how long it lasts, for the picture (skin/turns.ts) and for its sound (audio/cues.ts `TURN_SOUND`).

/** What the camera does: swings round to a room or back, its shutter shuts and opens, the room's lights come on, its lens opens, it falls, its lens shuts. */
export type Move = "swing" | "back" | "shutter" | "lights" | "opens" | "falls" | "shuts";

/** How long each takes at Normal, in ms. */
export const MOVE_MS: Readonly<Record<Move, number>> = { swing: 300, back: 300, shutter: 220, lights: 260, opens: 340, falls: 440, shuts: 360 };

/** The rooms a run goes to from its route, or from what a fight paid, and comes back from. */
const ROOMS: readonly PageKind[] = ["fight", "service", "rest"];

/** The move between two pages; null for a turn that has none of its own. `lost`: the run has just ended badly. */
export function moveOf(from: PageKind, to: PageKind, lost = false): Move | null {
  if (from === to) return null;
  if (to === "ending") return lost ? "falls" : "shutter";
  if (from === "ending" || (from !== "newRun" && to === "title")) return "shuts";
  if (from === "title" || from === "newRun") return to === "title" || to === "newRun" ? null : "opens";
  if (from === "fight" && to === "reward") return "lights";
  if (ROOMS.includes(to)) return "swing";
  if (to === "run" && ROOMS.includes(from)) return "back";
  return "shutter";
}
