// The quiet before a boss (2026-12-23, as asked: "Find your own length"). The Beast films, so what is left of the sound is
// his camera's own: the tape's hiss and its little motor, in an empty room. It stops dead as the boss's name comes up over
// the door, and that is how long nothing at all is heard, for each boss his own. The Grey Man has the dark (all-along.ts)
// instead, and SCP-3125 none: he has gone in to it.

import type { FigureId } from "../../../packages/shell/src/game.ts";
import { useArrived } from "../../../packages/shell/src/ui/presence.ts";
import { SHUT_IN as ONE, pieceCaseId as actOneCase } from "../content/act1/index.ts";
import { actOneThingId } from "../content/act1/things.ts";
import { SHUT_IN as TWO, pieceCaseId as actTwoCase } from "../content/act2/index.ts";
import { actTwoThingId } from "../content/act2/things.ts";
import { O5 } from "../content/her-name.ts";
import { BOSSES_LATER, isRisen } from "./acts.ts";
import { comesInDark } from "./all-along.ts";
import { look } from "./art.tsx";
import { HERO, thingFigure } from "./shape.tsx";
import type { Model } from "./shape.tsx";
import { roomNamed } from "./skin/brush.ts";

/** In ms at Normal from the fight's start: `tape`: it runs so long, and then the name is up; `still`: nothing is heard, till he walks in. `who`: whether a thing is that boss. */
export type Quiet = { readonly name: string; readonly sound: "tape.long" | "tape.short"; readonly tape: number; readonly still: number; readonly who: (enemy: string) => boolean };
const { cases, enemies } = BOSSES_LATER;
const LONG = { sound: "tape.long", tape: 1500 } as const, SHORT = { sound: "tape.short", tape: 1000 } as const;
const is = (boss: string) => (enemy: string): boolean => enemy === boss;
/** An act's boss in the place of its first, from its row of `SHUT_IN`: his number is his name. */
const other = (kase: string, x: { readonly who: string } | undefined, boss: string, runs: typeof LONG | typeof SHORT, still: number) => [kase, { name: x!.who, ...runs, still, who: is(boss) }] as const;
/**
 * O5 has been watching the tape: it runs long, and stops for a blink. The Doorman lets nobody in: it runs short, and one
 * waits. SCP-939 hears whatever is heard, so it is quiet longest of all; SCP-2006 has one listen, and jumps in; SCP-1471
 * is in the pictures already; SCP-3199 is one step off. The four had no quiet and no name over the door (2026-12-24).
 */
export const QUIETS: Readonly<Record<string, Quiet>> = {
  [cases.director as string]: { name: O5, ...LONG, still: 320, who: is(enemies.director) },
  ...Object.fromEntries(Object.values(cases.gates).map((c) => [c as string, { name: "THE DOORMAN", ...SHORT, still: 750, who: (enemy: string) => enemy === enemies.doorman || isRisen(enemy) }])),
  ...Object.fromEntries([
    other(actOneCase({ key: "boss_939" }), ONE["boss_939"], actOneThingId("scp_939"), SHORT, 950),
    other(actOneCase({ key: "boss_2006" }), ONE["boss_2006"], actOneThingId("scp_2006"), LONG, 160),
    other(actTwoCase({ key: "a2_boss_1471" }), TWO["a2_boss_1471"], actTwoThingId("scp_1471"), LONG, 480),
    other(actTwoCase({ key: "a2_boss_3199" }), TWO["a2_boss_3199"], actTwoThingId("scp_3199"), SHORT, 240),
  ]),
};

export const quietOf = (kase: string | null | undefined): Quiet | null => (kase == null ? null : (QUIETS[kase] ?? null));

/** Whether the page's own beds are out: from the fight's start until the boss walks in. */
export const inQuiet = (m: Pick<Model, "told">): boolean => m.told?.quiet !== undefined;
/**
 * Whom what END TURN costs waits for, so that nothing of a boss's is on the page before he is in the room (asked for so,
 * 2026-12-23): nobody has come yet in the quiet or in the Grey Man's dark, and then it is him, till he stands in his place.
 * Null: for no one.
 */
export type Awaited = FigureId | "nobody" | null;
export function awaited(m: Pick<Model, "told">, kase: string, stands: readonly { readonly enemy: unknown; readonly uid: unknown }[]): Awaited {
  if (inQuiet(m) || comesInDark(m)) return "nobody";
  const own = quietOf(kase), boss = own === null ? undefined : stands.find((x) => own.who(x.enemy as string));
  return boss === undefined ? null : thingFigure(boss.uid as number);
}
/** Whether that is still to come. */
export function useAwaited(who: Awaited): boolean {
  const there = useArrived(who === null || who === "nobody" ? HERO : who);
  return who === "nobody" || (who !== null && !there);
}
/** Whether a boss's fight stands in an act's hall, whose wall has the great door on it (skin/world.ts): then he comes out of that. A room of its own has none, and the Yard's is the Front Gate, which the Doorman keeps shut. */
export const byTheDoor = (kase: string): boolean => quietOf(kase) !== null && roomNamed(look.backdrop(kase)) === null && !Object.values(cases.gates).some((c) => c === kase);
/**
 * How long that door takes to part, in ms (StageScene.scenery `door`; skin/great-door.ts): all of his quiet, so the room is
 * never just empty, and what is left of it at once as he comes. Null: it is shut, and shuts behind him as the first turn
 * begins (as asked, 2026-12-25).
 */
export function doorNow(m: Pick<Model, "told" | "view">, kase: string): number | null {
  const own = quietOf(kase);
  return own === null || !byTheDoor(kase) || m.view?.encounter?.turn !== 0 ? null : inQuiet(m) ? own.tape + own.still : 0;
}
/** The boss's name over the door: up as the tape stops, and for as long as he is there (`stands`: the things of the room). */
export function nameOver(m: Pick<Model, "told">, kase: string, stands: readonly string[]): string | null {
  const own = quietOf(kase);
  if (own === null || m.told?.quiet === "tape") return null;
  return m.told?.quiet === "named" || stands.some(own.who) ? own.name : null;
}
