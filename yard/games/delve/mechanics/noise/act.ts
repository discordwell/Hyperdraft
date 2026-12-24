// The act's count between fights (2026-12-22; the events that are dug, course/digsite.ts). What a fight heard goes on to it
// (index.ts, rule noise.act-count), and so does what she digs on the road: one count, whoever adds to it. Here it is read
// for a page, added to, and priced.

import type { Game, RunState } from "../../../../packages/core/src/index.ts";
import type { NoiseRun } from "../types.ts";
import { NOISE } from "../types.ts";
import type { ArrivalView } from "./index.ts";
import { actSends, arrivalCost, arrivalView } from "./index.ts";
import { noiseTuning } from "./tuning.ts";

const countOf = (run: RunState): NoiseRun => {
  const r = (run.mech?.[NOISE] ?? null) as NoiseRun | null;
  return r !== null && r.act === run.act ? r : { act: run.act, count: 0 };
};

/**
 * The act's count as a page shows it: the noise toward the next level and what a level takes; and the first a later fight
 * would wake by it, as heavy as he comes now and as he comes a level higher.
 */
export type ActCount = { readonly heard: number; readonly of: number; readonly now: ArrivalView; readonly then: ArrivalView };

export function actCount(game: Game, run: RunState): ActCount {
  const { unit, actStep } = noiseTuning(game);
  const { count } = countOf(run);
  const kind = actSends(game, run);
  const level = 1 + Math.floor(count / (actStep * unit));
  return { heard: (count % (actStep * unit)) / unit, of: actStep, now: arrivalView(game, run, { kind, level }), then: arrivalView(game, run, { kind, level: level + 1 }) };
}

/** The act hears `noises` more. */
export function hearInAct(game: Game, run: RunState, noises: number): void {
  const r = countOf(run);
  run.mech = { ...(run.mech ?? {}), [NOISE]: { ...r, count: r.count + noises * noiseTuning(game).unit } };
}

// ---- its price ---------------------------------------------------------------------------------------------------------

/**
 * What an arrival costs a run between fights, in the health the events' choices are weighed in: the leaf's price of him
 * standing (`arrivalCost`), over what the players multiply a run's goods by against that price (`Tuning.runWorth`).
 */
export const arrivalPrice = (game: Game, run: RunState, kind: string, level: number): number => arrivalCost(game, run, kind, level) / (game.content.tuning.runWorth ?? 1);

/** The fights still ahead in the act on the ways open to the run: each later row by its share of fights, and the boss. */
export function fightsAhead(game: Game, run: Pick<RunState, "map">): number {
  const map = run.map;
  const kinds = game.content.map?.kinds;
  const from = map?.stops.find((s) => s.id === map.at);
  if (map === undefined || kinds === undefined || from === undefined) return 1;
  let row = map.stops.filter((s) => from.to.includes(s.id));
  let n = 0;
  while (row.length > 0) {
    n += row.filter((s) => kinds[s.kind]?.does.does === "fight").length / row.length;
    const on = new Set(row.flatMap((s) => s.to));
    row = map.stops.filter((s) => on.has(s.id));
  }
  return n + 1;
}

/** What one noise on the act's count costs the run: its share of a level, and a level brings each fight still ahead one arrival more. */
export const actNoisePrice = (game: Game, run: RunState): number => (arrivalPrice(game, run, actSends(game, run), 1) * fightsAhead(game, run)) / noiseTuning(game).actStep;
