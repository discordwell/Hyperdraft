// What the map says of a stop ahead beside its name and its pay: how its foes fight, who waits at the end of the line, and
// what each choice of an Unknown she has been told of does. The chart's tooltips (client/chart.tsx, told.tsx) and the text
// for whoever plays by it (core mechanic.ts `run.atStop`) take their sentences from here.

import type { Game, MapStopView, MapView, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase } from "../../../../packages/core/src/index.ts";
import type { FoeKey } from "../../content/keys.ts";
import type { CaseData, Trouble, TrainRun } from "../types.ts";
import { TRAIN } from "../types.ts";
import { backCarGoesAt } from "../train/runstate.ts";
import type { StopAhead, WayWords } from "./stops.ts";
import { stopsAhead } from "./stops.ts";

/**
 * What foes who stand there do, in a few words, as the wiki has it. Regression (a player's look, 2026-12-23): where a
 * fight's foes stand is all that tells one plain fight from another, and what it means was two explanations away.
 */
export const FOES_DO: Readonly<Record<Trouble, string>> = { ahead: "most of them put Drag on your train", alongside: "they go for a carriage or for you", aboard: "a carriage with one on it does nothing" };

/** What a boss does that a train is built for on the way to him, said from the act's first stop on, by his foe's key. */
export const BOSS_DOES: Readonly<Record<string, string>> = { devil_table: "Only the carriages beside his table can hit him, and each Highball brings up one more." } satisfies Partial<Record<FoeKey, string>>;

/** The Hangman's taking of her back carriage (content/map.ts `a1-late`), said at the row where he does it and, by its day, on his own sign. */
export const TAKES = {
  // Asked for in these words, 2026-12-24.
  here: "The Hangman takes your back carriage as you get here. Beat him, and you have it back.",
  on: (day: number): string => `The Hangman takes your back carriage on day ${day}. Beat him, and you have it back.`,
} as const;

/** A choice in one line of words, for whoever cannot see it. */
const inWords = (w: WayWords): string => `${w.name}${w.asks === "" ? "" : `, takes ${w.asks}`}${w.short === undefined ? "" : `. ${w.short}`}: ${w.gives}`;
/** All of them. */
export const waysInWords = (at: StopAhead): string => at.ways.map(inWords).join(" ");

/** Where the foes of the fights with this mark stand. */
const troubleOf = (game: Game, mark: string): Trouble | undefined =>
  (Object.values(game.content.cases).find((c) => c.marks?.includes(mark))?.mech?.[TRAIN] as unknown as CaseData | undefined)?.trouble;

/** What the map says of a stop ahead (core mechanic.ts `run.atStop`). */
export function trainAtStop(game: Game, r: TrainRun | null, run: RunState, _map: MapView, stop: MapStopView): string | null {
  if (stop.kind === LAST_STOP) {
    const id = bossCase(game, run), boss = id === null ? undefined : game.content.cases[id], takes = backCarGoesAt(game, run, r);
    return boss === undefined ? null : [`${boss.name} waits there.`, takes === null ? (BOSS_DOES[String(boss.enemies[0]?.enemy)] ?? "") : TAKES.on(takes + 1)].filter((x) => x !== "").join(" ");
  }
  const known = stop.name === undefined ? undefined : stopsAhead(game, run)?.[stop.id];
  const says = [...(stop.marks ?? []).flatMap((m) => ((t) => (t === undefined ? [] : [`${m}: ${FOES_DO[t]}.`]))(troubleOf(game, m))), ...(known === undefined ? [] : [waysInWords(known)])];
  return says.length === 0 ? null : says.join(" ");
}
