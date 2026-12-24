// The quiet before a boss (2026-12-23, as asked: "Find your own length"). The Beast films, so what is left of the sound is
// his camera's own: the tape's hiss and its little motor, in an empty room. It stops dead as the boss's name comes up over
// the door, and that is how long nothing at all is heard, for each boss his own. The Grey Man has the dark (all-along.ts)
// and SCP-3125 its light (room-door.ts) instead.

import type { FigureId } from "../../../packages/shell/src/game.ts";
import { useArrived } from "../../../packages/shell/src/ui/presence.ts";
import { BOSSES_LATER, isRisen } from "./acts.ts";
import { comesInDark } from "./all-along.ts";
import { HERO, thingFigure } from "./shape.tsx";
import type { Model } from "./shape.tsx";

/** In ms at Normal from the fight's start: `tape`: it runs so long, and then the name is up; `still`: nothing is heard, till he walks in. */
export type Quiet = { readonly name: string; readonly sound: "tape.long" | "tape.short"; readonly tape: number; readonly still: number };
const { cases } = BOSSES_LATER;
/** O-5 has been watching the tape: it runs long, and stops for a blink. The Doorman lets nobody in: it runs short, and one waits. */
export const QUIETS: Readonly<Record<string, Quiet>> = {
  [cases.director as string]: { name: "O-5", sound: "tape.long", tape: 1500, still: 320 },
  ...Object.fromEntries(Object.values(cases.gates).map((c) => [c as string, { name: "THE DOORMAN", sound: "tape.short", tape: 1000, still: 750 } as const])),
};

export const quietOf = (kase: string | null | undefined): Quiet | null => (kase == null ? null : (QUIETS[kase] ?? null));

/** Whether the page's own beds are out: from the fight's start until the boss walks in. */
export const inQuiet = (m: Pick<Model, "told">): boolean => m.told?.quiet !== undefined;
const isBoss = (enemy: string): boolean => enemy === BOSSES_LATER.enemies.director || enemy === BOSSES_LATER.enemies.doorman || isRisen(enemy);
/**
 * Whom what END TURN costs waits for, so that nothing of a boss's is on the page before he is in the room (asked for so,
 * 2026-12-23): nobody has come yet in the quiet or in the Grey Man's dark, and then it is him, till he stands in his place.
 * Null: for no one.
 */
export type Awaited = FigureId | "nobody" | null;
export function awaited(m: Pick<Model, "told">, kase: string, stands: readonly { readonly enemy: unknown; readonly uid: unknown }[]): Awaited {
  if (inQuiet(m) || comesInDark(m)) return "nobody";
  const boss = quietOf(kase) === null ? undefined : stands.find((x) => isBoss(x.enemy as string));
  return boss === undefined ? null : thingFigure(boss.uid as number);
}
/** Whether that is still to come. */
export function useAwaited(who: Awaited): boolean {
  const there = useArrived(who === null || who === "nobody" ? HERO : who);
  return who === "nobody" || (who !== null && !there);
}
/** The boss's name over the door: up as the tape stops, and for as long as he is there (`stands`: the things of the room). */
export function nameOver(m: Pick<Model, "told">, kase: string, stands: readonly string[]): string | null {
  const own = quietOf(kase);
  if (own === null || m.told?.quiet === "tape") return null;
  return m.told?.quiet === "named" || stands.some(isBoss) ? own.name : null;
}
