// The light a shop buys, as both pages offer it: one press asks, the next sells.

import type { Action } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { SALE } from "../../content/road.ts";
import { SOLD } from "../../mechanics/road.ts";

export type LightSale = { readonly key: ActionKey; readonly gold: number };
/** Null where there is no light to sell. */
export function lightSale(legal: readonly { readonly key: ActionKey; readonly action: Action }[], lights: number): LightSale | null {
  const key = legal.find((l) => l.action.t === "mech" && l.action.payload === SOLD)?.key;
  return key === undefined ? null : { key, gold: lights * SALE.each };
}
export const SELL = { name: "Sell your light", line: "Your lantern goes out.", sure: "Your lantern goes out" };
