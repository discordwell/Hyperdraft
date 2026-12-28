// The train as it stands between fights, which has no card coupled on it until a fight starts: as it stood when she last won
// one. A Berth's card rides its own carriage, and a card with one of the Devil's bills on it is always there to be seen.
// Regression (a player's run, 2026-12-27): it was the cards that had been on it most often, so the train that had just won
// turned into another one between the page of what that paid and the map.

import type { RunState } from "../../../../packages/core/src/index.ts";
import type { TrainRun } from "../types.ts";
import { berthCards } from "../train/runstate.ts";
import { roadOf } from "./state.ts";

/** The card on each of the first `n` carriages, by uid; null for a bare one. */
export function standsOnTrain(run: RunState, r: TrainRun | null, n: number): (number | null)[] {
  const { rode = {}, bills = [] } = roadOf(r);
  const out: (number | null)[] = Array.from({ length: n }, () => null);
  const held = berthCards(run, r).filter((b) => b.flatcar <= n);
  for (const b of held) out[b.flatcar - 1] = b.card;
  const there = (uid: number): boolean => run.deck[uid as never] !== undefined && !out.includes(uid);
  for (const [place, uid] of Object.entries(rode)) if (out[Number(place) - 1] === null && there(uid)) out[Number(place) - 1] = uid;
  // One with a bill that was not on it takes a bare carriage, or else the last one whose card has none.
  for (const uid of bills.filter(there)) {
    const bare = out.indexOf(null);
    const at = bare >= 0 ? bare : out.findLastIndex((on) => on !== null && !bills.includes(on) && !held.some((b) => b.card === on));
    if (at >= 0) out[at] = uid;
  }
  return out;
}
