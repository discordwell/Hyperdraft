// The quiet before a boss (2026-12-23, as asked: "Find your own length"). The Beast films, so what is left of the sound is
// his camera's own: the tape's hiss and its little motor, in an empty room. It stops dead as the boss's name comes up over
// the door, and that is how long nothing at all is heard, for each boss his own. The Grey Man has the dark (all-along.ts)
// and SCP-3125 its light (room-door.ts) instead.

import { BOSSES_LATER } from "./acts.ts";
import type { Model } from "./shape.tsx";

/** In ms at Normal from the fight's start: `tape`: it runs so long, and then the name is up; `still`: nothing is heard, till he walks in. */
export type Quiet = { readonly name: string; readonly sound: "tape.long" | "tape.short"; readonly tape: number; readonly still: number };
const { cases } = BOSSES_LATER;
/** O-5 has been watching the tape: it runs long, and stops for a blink. The Doorman lets nobody in: it runs short, and one waits. */
export const QUIETS: Readonly<Record<string, Quiet>> = {
  [cases.director as string]: { name: "O-5", sound: "tape.long", tape: 1500, still: 320 },
  [cases.gate as string]: { name: "THE DOORMAN", sound: "tape.short", tape: 1000, still: 750 },
};

export const quietOf = (kase: string | null | undefined): Quiet | null => (kase == null ? null : (QUIETS[kase] ?? null));

/** Whether the page's own beds are out: from the fight's start until the boss walks in. */
export const inQuiet = (m: Pick<Model, "told">): boolean => m.told?.quiet !== undefined;
/** The boss's name over the door: up as the tape stops, and for as long as he is there (`stands`: the things of the room). */
export function nameOver(m: Pick<Model, "told">, kase: string, stands: readonly string[]): string | null {
  const own = quietOf(kase);
  if (own === null || m.told?.quiet === "tape") return null;
  const { director, doorman, unlocked } = BOSSES_LATER.enemies;
  return m.told?.quiet === "named" || stands.some((x) => x === director || x === doorman || x === unlocked) ? own.name : null;
}
