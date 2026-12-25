// What of the room his face answers to, told from one scene to the next (theatre.tsx): something that comes in has him say
// oh, and a door that paid much has him wink. No three here.

import type { StageScene } from "../../../../../packages/shell/src/game.ts";
import { startles, winksAt } from "./aims.ts";

/** What a door pays that is worth a wink, as much as three heads in one cell do; and how long after it he has the time, a boss's door later (../../last-door.ts), ms. */
export const MUCH = 9, WINKS = { plain: 950, boss: 2100 } as const;

/** What the room had in it at the last look: a thing that is new in the same fight has just come in, and a door that is new has just been paid. */
export type Seen = { readonly room: string; readonly who: readonly string[]; readonly doors: number };
export type Looked = Pick<StageScene, "figures" | "backdrop" | "quiet"> & { /** What each door shut in this fight pays. */ readonly doors?: readonly number[]; readonly lights?: "dim" | "low" };

/** Looks at the scene as it is now, `now` on the page's clock in ms, with what it was before (null: a page just opened, on which nothing has just happened). */
export function looksRound(was: Seen | null, scene: Looked, now: number): Seen {
  const who = scene.figures.filter((f) => f.kind === "fighter" && f.id !== "hero").map((f) => f.id as string), doors = scene.doors ?? [];
  if (was !== null && was.room === scene.backdrop && scene.quiet === undefined) {
    const came = who.find((id) => !was.who.includes(id));
    if (came !== undefined && was.who.length > 0) startles(now, came);
    if (doors.length > was.doors && doors.slice(was.doors).some((n) => n >= MUCH)) winksAt(now + (scene.lights === "low" ? WINKS.boss : WINKS.plain));
  }
  return { room: scene.backdrop, who, doors: doors.length };
}
