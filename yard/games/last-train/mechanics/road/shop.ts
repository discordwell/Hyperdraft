// The Cash Cow buys one card of yours at each stop, at half what she would sell it for, so none she never sells: a starter goes by
// the removal, at its price. A Headbutt sold for 25 beside a removal at 75 was no choice at all. It ends no visit: core lists it at
// the Fence beside her own shelves (`HubActs.atFence`).

import type { CardUid, Game, HubOffer, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { cardDef, stopAt } from "../../../../packages/core/src/index.ts";
import type { TrainRun } from "../types.ts";
import { halfPrice, listed, takeable } from "./ask.ts";
import { dropCard, earn, money, onRoad, roadOf, trainRunOf } from "./state.ts";
import { leaves, moneyWorth, weighed } from "./worth.ts";

const SELL = "road:sell/";
/** Her terms, after what she pays for a card; the page says them once, on the control. */
export const SHE_BUYS = "She buys one card from you at each shop, but none you started with.";
const visit = (run: RunState): string => `${run.act}:${run.map === undefined ? run.day : (stopAt(run.map)?.id ?? run.day)}`;

/** What she buys now: a card of yours that she sells herself, one of each name and tier, best first; none once she has bought one here. */
export function shopOffers(game: Game, run: RunState): HubOffer[] {
  if (roadOf(trainRunOf(run)).sold === visit(run)) return [];
  const hers = takeable(game, run).filter((uid) => !["starter", "special"].includes(cardDef(game.content, run.deck[uid]!.card).rarity));
  return listed(game, run, hers).map(({ uid, label }) => {
    const pays = halfPrice(game, run, uid);
    return { payload: `${SELL}${uid}`, name: `Sell ${label}`, price: "", gives: `Get ${pays} ${money(game)}. ${SHE_BUYS}`, ...weighed(leaves(game, run, uid) + moneyWorth(run, pays)) };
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
