// The train as it stands between fights, which has no card coupled on it until a fight starts: the cards that were on it as the
// most fights ended, in the order they have mostly stood. A Berth's card rides its own carriage, one that starts the next fight
// coupled stands where it will (carry.ts), and a card with one of the Devil's bills on it is always there to be seen.

import type { RunState } from "../../../../packages/core/src/index.ts";
import type { TrainRun } from "../types.ts";
import { standsOn } from "../train/carry.ts";
import { berthCards } from "../train/runstate.ts";
import { roadOf } from "./state.ts";

/** The card on each of the first `n` carriages, by uid; null for a bare one. `boxcars`: how many of the last are empty boxcars in a fight. */
export function standsOnTrain(run: RunState, r: TrainRun | null, n: number, boxcars = 0): (number | null)[] {
  const { stood = {}, worked = {}, bills = [] } = roadOf(r);
  const out: (number | null)[] = Array.from({ length: n }, () => null);
  const held = [...berthCards(run, r), ...(r === null ? [] : standsOn(run, r, r.carried ?? [], n, boxcars))].filter((b) => b.flatcar <= n);
  for (const b of held) out[b.flatcar - 1] = b.card;
  const fights = (uid: number): number => stood[uid]?.[0] ?? 0;
  const place = (uid: number): number => (stood[uid] === undefined ? n + 1 : stood[uid][1] / stood[uid][0]);
  const uids = [...new Set([...bills, ...Object.keys(stood).map(Number)])].filter((uid) => run.deck[uid as never] !== undefined && !held.some((b) => b.card === uid));
  const most = uids.sort((a, b) => Number(bills.includes(b)) - Number(bills.includes(a)) || fights(b) - fights(a) || (worked[b] ?? 0) - (worked[a] ?? 0) || a - b).slice(0, n - held.length);
  for (const uid of most.sort((a, b) => place(a) - place(b) || a - b)) out[out.indexOf(null)] = uid;
  return out;
}
