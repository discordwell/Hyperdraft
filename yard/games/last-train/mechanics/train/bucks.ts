// Whose rule the carriage Buck brings has, where the riders have carriages of their own (`TrainTuning.ridersCarriages`): one
// of the nine, from a player's second run on, so that runs differ from the first switch. It is dealt as core deals what a
// module's stops ask (run/deal.ts): the run is told which of them the player has had here before, longest ago first, and says
// which one it came to (`RunState.asked`). A rule he never had comes before all of those, so the first ten runs begin with ten
// different trains.

import type { Game, RunState } from "../../../../packages/core/src/index.ts";
import { rngKeys, rollBelow } from "../../../../packages/core/src/index.ts";
import type { RiderKey } from "../../content/riders.ts";
import { RIDER_KEYS, isRider } from "../../content/riders.ts";
import { trainTuning } from "./tuning.ts";

const ASK = "bucks:";
/** A rider's rule on Buck's carriage, as the chart's rules list it (content/map.ts `asks`) and a run says that it had it. */
export const bucksAsk = (rider: RiderKey): string => `${ASK}${rider}`;
const riderOf = (ask: string): readonly RiderKey[] => ((k) => (ask.startsWith(ASK) && isRider(k) ? [k] : []))(ask.slice(ASK.length));

/** The act he comes aboard in. */
const ACT = 1;

/**
 * Whether whoever plays has had a fight before this run: he learns what a carriage is on a plain one. A run given up in its
 * first fight counts, and one given up before it does not. A run no player's record was given to is a first one.
 */
const foughtBefore = ({ deal }: Pick<RunState, "deal">): boolean => deal !== undefined && ((deal.opened ?? []).length > 0 || deal.last.length > 0 || deal.places[ACT]?.asks !== undefined);

/** Whose rule Buck's carriage has in this run; null for a plain one. */
export function bucksRider(game: Game, run: Pick<RunState, "deal" | "seed">): RiderKey | null {
  if (!trainTuning(game).ridersCarriages || !foughtBefore(run)) return null;
  const met = (run.deal?.places[ACT]?.asks ?? []).flatMap(riderOf);
  const never = RIDER_KEYS.filter((k) => !met.includes(k));
  return never.length === 0 ? met[0]! : never[rollBelow(run.seed, rngKeys.event(ACT, "a1-switch", "bucks"), 0, never.length)]!;
}
