// The debt between fights: the run's state made, a fight's state written back as it closes, Regrowth's health, and the
// carried line. Unit `debt-fight`.

import type { EncSim, Game, HeldThing, RunState } from "../../../../packages/core/src/index.ts";
import { healRun } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import type { DebtRun, DebtState } from "../types.ts";
import { blessingDef } from "./blessings.ts";
import { ends } from "./fight.ts";
import { answerPassed } from "./hub.ts";
import { dealHis } from "./road.ts";
import { debtTuning } from "./tuning.ts";

export function debtRunInit(_game: Game, _run: RunState): DebtRun {
  return { blessings: [], owed: [], letGo: [], freed: [], nextId: 1, offer: null, offers: [] };
}

/**
 * The fight's state written back to the run (a lost fight's too, so the over screen reads the run as it stood), and with it the fights
 * dealt onto the stops of the debts she still has (`road.ts` `dealHis`): a debt that is gone takes its daemon off the map. A won
 * fight then pays Regrowth its heal; its most health came as it was taken (`hub.ts`). Won or lost, every offer she passed
 * since her last fight is answered once (`hub.ts` `answerPassed`), so an offer she moved on from is counted as one she
 * walked on from (LN322, LN594).
 */
export function debtRunClose(es: EncSim, s: DebtState | null, r: DebtRun): DebtRun {
  const before = r ?? debtRunInit(es.game, es.run);
  if (s === null) return before;
  ends(es, s);
  // Nobody leaves an act owing: his boss is beaten only with every daemon of hers, so none is left but one a run saved before this brought along.
  if (es.enc.tier === "boss" && es.enc.outcome === "victory") s.owed = [];
  const next: DebtRun = {
    ...before,
    blessings: s.blessings.map((b) => ({ ...b })),
    owed: s.owed.map((d) => ({ ...d })),
    letGo: [...s.letGo],
    freed: [...s.freed],
    nextId: s.nextId,
  };
  if (es.enc.outcome === "victory" && next.blessings.some((b) => b.id === "regrowth")) healRun(es, debtTuning(es.game).blessings.regrowth?.["heal"] ?? 0);
  dealHis(es.game, es.run, next);
  return answerPassed(es.game, es.run, next);
}

/** Her blessings, with what each does. In a fight, the fight's copy, as below. */
export const blessingsHeld = (game: Game, r: DebtRun | null, fight?: { readonly s: DebtState | null }): readonly HeldThing[] =>
  (fight?.s?.blessings ?? r?.blessings ?? []).map((b) => (({ name, says }) => ({ name, says }))(blessingDef(b.id, debtTuning(game))));

/** "owes 2: the Kick, the Catch", or null. In a fight, the fight's copy, so a debt let go stops showing at once. */
export function debtCarried(_game: Game, r: DebtRun | null, fight?: { readonly es: EncSim; readonly s: DebtState | null }): string | null {
  const owed = fight?.s?.owed ?? r?.owed ?? [];
  if (owed.length === 0) return null;
  return `owes ${owed.length}: ${owed.map((d) => gods[d.god].name).join(", ")}`;
}
