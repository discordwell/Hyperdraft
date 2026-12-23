// The door that wins a fight (2026-12-23, as asked): it gets more room than any other, and a boss's more than the rest.
// Both tell the same: it slams with the largest star there is, the room's lights dip and nothing moves; then he turns to his
// camera with his thumb up, the win is heard with it, the lamps come up one after another, and only then the page turns. A
// boss's slams deeper, the fight's music ends with it, it is quiet for longer, and his cell is carried off meanwhile.
//
// One rule, read by what is heard and how long it lasts (beats.tsx, audio.ts), by the page (table.tsx, fight.tsx) and by
// the room's lights (skin/last-lights.tsx). The front gate's fight tells its own end (mechanics/cage/gate.ts) and has none.

import { CAGE } from "../mechanics/types.ts";
import { gameAt } from "./acts.ts";
import type { BeastObs } from "./shape.tsx";
import { slamOf } from "./skin/foe-bodies.ts";

export type LastDoor = "plain" | "boss";

/** In ms at Normal: from the slam until he turns to his camera (a plain door's is its fall's own 400: it is still for 160 of them, then he runs home), and from there to the page's turn. */
export const LAST_DOOR: Readonly<Record<LastDoor, { readonly still: number; readonly won: number }>> = {
  plain: { still: 400, won: 1300 },
  boss: { still: 1500, won: 1300 },
};
/** From the end of the stillness: how long he has his thumb up for his camera (skin/acts.ts `THUMB`), and when he is there with it, which is when the win is heard and the first lamp comes up. */
export const THUMB_MS = 1300, THUMB_AT = 220;

/** Which kind the door is that wins the fight on this observation; null for the front gate's fight, and off a fight. */
export function lastDoor(o: BeastObs | null | undefined): LastDoor | null {
  if (o?.screen.view !== "encounter") return null;
  if ((o.screen.mech?.[CAGE] as { readonly gate?: unknown } | undefined)?.gate !== undefined) return null;
  const enemies = gameAt(o).content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>;
  return [...o.screen.enemies, ...(o.screen.caged ?? [])].some((e) => enemies[e.enemy]?.role === "boss") ? "boss" : "plain";
}

/** How big the slam is of a door that shuts in `heads` (skin/foe-bodies.ts `slamOf`): one that wins is never a small one. */
export const slamFor = (last: LastDoor | null, heads: number): number => (last === "boss" ? 1 : Math.max(last === null ? 0 : 0.5, slamOf(heads)));
