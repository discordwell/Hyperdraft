// The debt's run state (unit debt-hub; 11.2 `run`): no debts as a run starts; as a fight is won, the fight's debts,
// free gifts and let-offs written back (fight.ts `debtRunOfFight`: a beaten Bailiff's debt paid and his gift gone, a
// let-off counted), and the offer under way closed, since no offer outlives the stop it stands at: one left open is kept
// in `offers` as it stood. `carried`: "debts: 2" beside the coin on every screen, with the fight's own count on a
// fight's screen; nothing while she owes none. Fork gift-size's rising bar reads `letOff`. Fork offer's `unasked` arm
// gives its gift through the hub (hub.ts), as the run stands at the stash or a Rest (LN318).

import type { EncSim, Game, RunState } from "../../../../packages/core/src/index.ts";
import type { DebtRun, DebtState } from "../types.ts";
import { debtRunOfFight } from "./fight.ts";
import { answered } from "./hub.ts";

export function debtRunInit(_game: Game, _run: RunState): DebtRun {
  return { owed: [], free: [], letOff: 0, nextId: 1, offer: null, offers: [] };
}

export function debtRunClose(es: EncSim, s: DebtState | null, r: DebtRun): DebtRun {
  const offers = r.offer !== null && !r.offer.ended ? [...r.offers, answered(es.run.act, r.offer)] : r.offers;
  return { ...r, ...(s === null ? {} : debtRunOfFight(s, es.run)), offer: null, offers };
}

export function debtCarried(_game: Game, r: DebtRun | null, fight?: { readonly es: EncSim; readonly s: DebtState | null }): string | null {
  const n = fight?.s?.owed.length ?? r?.owed.length ?? 0;
  return n === 0 ? null : `debts: ${n}`;
}
