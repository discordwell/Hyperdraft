// The door that wins a boss's fight (2026-12-23, as asked): it gets more room than any other. It slams deeper than the
// rest and as big as a slam is drawn, the room's lights dip and the fight's music ends with it, nothing is heard for a
// second, and only then is the cell carried off and the page turned. One rule for every act's boss, read by what is
// heard and how long it lasts (beats.tsx, audio.ts), by the page (table.tsx, fight.tsx) and by the room's lights
// (skin/boss-lights.tsx). The front gate's fight tells its own end (mechanics/cage/gate.ts) and is not one of these.

import { CAGE } from "../mechanics/types.ts";
import { gameAt } from "./acts.ts";
import type { BeastObs } from "./shape.tsx";

/** From the slam, in ms at Normal: how long his cell stands where the door shut on him, the first part of it the slam's own ring; then how long it is on its way and stood at its place. */
export const BOSS_DOOR = { stands: 1700, goes: 1000 } as const;

/** Whether the fight on this observation is a boss's that the last door ends. */
export function bossRoom(o: BeastObs | null | undefined): boolean {
  if (o?.screen.view !== "encounter") return false;
  if ((o.screen.mech?.[CAGE] as { readonly gate?: unknown } | undefined)?.gate !== undefined) return false;
  const enemies = gameAt(o).content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>;
  return [...o.screen.enemies, ...(o.screen.caged ?? [])].some((e) => enemies[e.enemy]?.role === "boss");
}
