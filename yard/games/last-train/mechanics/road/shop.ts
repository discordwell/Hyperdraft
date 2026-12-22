// The Cash Cow buys one card of yours back at each stop, at half what she would sell it for. It ends no visit: core lists it at
// the Fence beside her own shelves (`HubActs.atFence`).

import type { CardUid, Game, HubOffer, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { stopAt } from "../../../../packages/core/src/index.ts";
import type { TrainRun } from "../types.ts";
import { halfPrice, listed } from "./ask.ts";
import { dropCard, earn, money, onRoad, roadOf, trainRunOf } from "./state.ts";
import { leaves, moneyWorth, once, weighed } from "./worth.ts";

const SELL = "road:sell/";
const visit = (run: RunState): string => `${run.act}:${run.map === undefined ? run.day : (stopAt(run.map)?.id ?? run.day)}`;

/** What she buys now: a card of yours, one of each name and tier, best first; none once she has bought one here. */
export function shopOffers(game: Game, run: RunState): HubOffer[] {
  if (roadOf(trainRunOf(run)).sold === visit(run)) return [];
  return listed(game, run).map(({ uid, label }) => {
    const pays = halfPrice(game, run, uid);
    return { payload: `${SELL}${uid}`, name: `Sell ${label}`, price: "", gives: `Get ${pays} ${money(game)}. She buys one card from you at each shop.`, ...weighed(leaves(game, run, uid) + once(run, moneyWorth(pays))) };
  });
}

export const isSale = (payload: string): boolean => payload.startsWith(SELL);

/** She buys one. */
export function sellCard(sim: Sim, r: TrainRun, payload: string): TrainRun {
  const uid = Number(payload.slice(SELL.length)) as CardUid;
  const { run } = sim.state;
  if (!shopOffers(sim.game, run).some((o) => o.payload === payload)) throw new Error(`the shop does not buy ${payload}`);
  const pays = halfPrice(sim.game, run, uid);
  dropCard(sim, uid);
  return onRoad(earn(sim, r, pays), { sold: visit(run) });
}
