// The light a shop buys, as both pages offer it: one press asks and says what the next fight then starts with, the next
// sells one light. A second light is asked for anew.

import type { Action } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { SOLD, saleOf } from "../../mechanics/road.ts";
import type { Lantern } from "../../mechanics/wick.ts";

export type LightSale = { readonly key: ActionKey; readonly gold: number; readonly lights: number; readonly sure: string };
/** Null where there is no light to sell. */
export function lightSale(legal: readonly { readonly key: ActionKey; readonly action: Action }[], lantern: Pick<Lantern, "lit">): LightSale | null {
  const key = legal.find((l) => l.action.t === "mech" && l.action.payload === SOLD)?.key, got = saleOf({ lit: lantern.lit });
  if (key === undefined || got === null) return null;
  const [now, then] = got.flame;
  return { key, gold: got.gold, lights: lantern.lit, sure: then === 0 ? "Your lantern goes out" : `Next fight: ${then} Flame, not ${now}` };
}
export const SELL = { name: "Sell a light", line: (sale: LightSale): string => `${sale.sure}.` };
