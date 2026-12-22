// The debt between fights (synthesis 3, 9.2; promises 28, 46): the run's state made, a fight's state written back as it
// closes with the session arm's cut (4 most health for each debt a won fight leaves unpaid, never under 30; core's
// `lowerMostHealth`, ask T3-most-health), Regrowth's health, and the carried line. Unit `debt-fight`.
//
// Each cut is written once as a receipt (types.ts `Receipt`): its id names the debt and which of its cuts it is, so the
// run's record of what each Bailiff took survives a save whole. The codex arm takes no cut: a debt it misses costs its
// toll once at its Bailiff's line (ask T3-judge-line) and stays on the board (promise 51).

import type { EncSim, Game, RunState } from "../../../../packages/core/src/index.ts";
import { emitMech, healRun, lowerMostHealth, raiseMostHealth } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import { armOf } from "../state.ts";
import type { Blessing, DebtRun, DebtState } from "../types.ts";
import { DEBT, DEBT_EV } from "../types.ts";
import { bailiffName } from "./bailiff.ts";
import { answerPassed } from "./hub.ts";
import { debtTuning } from "./tuning.ts";

export function debtRunInit(_game: Game, _run: RunState): DebtRun {
  return { blessings: [], owed: [], letGo: [], seen: [], nextId: 1, offer: null, offers: [], receipts: [] };
}

/** Regrowth works: awake (session) or held (codex). */
const regrows = (game: Game, b: Blessing): boolean => b.id === "regrowth" && (armOf(game) === "codex" || b.awake);

/**
 * The fight's state written back to the run (a lost fight's too, so the over screen reads the run as it stood). A won
 * fight then takes the session arm's cut for each debt whose Bailiff came to it and is still owed, knocked out or not
 * (promise 46), and pays Regrowth: its 15 most health the fight it wakes, and its heal after every fight. Won or lost,
 * every offer she passed since her last fight is answered once (`hub.ts` `answerPassed`), so an offer she moved on from
 * is counted as one she walked on from (LN322, LN594).
 */
export function debtRunClose(es: EncSim, s: DebtState | null, r: DebtRun): DebtRun {
  const before = r ?? debtRunInit(es.game, es.run);
  if (s === null) return before;
  const next: DebtRun = {
    ...before,
    blessings: s.blessings.map((b) => ({ ...b })),
    owed: s.owed.map((d) => ({ ...d })),
    letGo: [...s.letGo],
    seen: [...s.seen],
    nextId: s.nextId,
    receipts: [...before.receipts],
  };
  if (es.enc.outcome !== "victory") return answerPassed(es.game, es.run, next);

  if (armOf(es.game) === "session" && debtTuning(es.game).cut.maxHp > 0) {
    const t = debtTuning(es.game).cut;
    for (const debt of next.owed) {
      if (!s.standing.some((b) => b.debt === debt.id) && !s.out.includes(debt.id)) continue;
      const nth = next.receipts.filter((x) => x.what === "cut" && x.debt === debt.id).length + 1;
      // Synthesis 3, the session arm: 4 most health for each debt a won fight leaves unpaid, never under 30.
      const n = lowerMostHealth(es, t.maxHp, t.floor);
      next.receipts.push({ id: `cut:${debt.id}:${nth}`, what: "cut", debt: debt.id, n });
      if (n > 0) emitMech(es, DEBT, DEBT_EV.cut, n, () => `${capital(bailiffName(debt.god))} takes ${n} of your most health for the debt you left unpaid.`);
    }
  }

  const tuned = debtTuning(es.game).blessings.regrowth ?? {};
  for (const b of next.blessings) {
    if (!regrows(es.game, b)) continue;
    const was = before.blessings.find((x) => x.debt === b.debt);
    if (was === undefined || !regrows(es.game, was)) raiseMostHealth(es, tuned["maxHp"] ?? 0);
    healRun(es, tuned["heal"] ?? 0);
  }
  return answerPassed(es.game, es.run, next);
}

/** "owes 2: the Kick, the Catch", or null. In a fight, the fight's copy, so a debt let go stops showing at once. */
export function debtCarried(_game: Game, r: DebtRun | null, fight?: { readonly es: EncSim; readonly s: DebtState | null }): string | null {
  const owed = fight?.s?.owed ?? r?.owed ?? [];
  if (owed.length === 0) return null;
  return `owes ${owed.length}: ${owed.map((d) => gods[d.god].name).join(", ")}`;
}

const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
