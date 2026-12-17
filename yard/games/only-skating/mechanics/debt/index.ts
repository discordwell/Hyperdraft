// The debt, the risk module (docs/yard/only-skating/mechanic/synthesis.md 11.2), as the engine reaches it. The T4
// architect wrote this member map; the debt-fight unit owns it. Every member runs under the engine's L62 comparison of
// the line's state (promise 18). No `endTurn` (a risk module has none), no `beforeBlock` (a Bailiff's hit meets the
// line's step as any foe's), no `scales` member beside the empty one: no card the debt fires grows with a count; Owe
// It is the line's to state (11.2).

import type { Mechanic } from "../../../../packages/core/src/index.ts";
import type { DebtRun, DebtState } from "../types.ts";
import { DEBT } from "../types.ts";
import { debtAfterDraw, debtCardOp, debtCheck, debtCleared, debtComing, debtDraw, debtEnemyOp, debtInit, debtTurnEnd, debtTurnStart } from "./fight.ts";
import { debtHub } from "./hub.ts";
import { debtCounts, debtNarrate, debtObserve, debtRules, debtTell } from "./observe.ts";
import { debtCarried, debtRunClose, debtRunInit } from "./run.ts";
import { lineTuning } from "../line/tuning.ts";
import { DEBT_TUNING, debtTuning } from "./tuning.ts";
import { debtCardWorth, debtRelicWorth, debtValue } from "./value.ts";

export const debt: Mechanic<DebtState, DebtRun> = {
  id: DEBT,
  role: "risk",
  secondWay: false,
  // Its own state; Bailiffs in and sent off (`addEnemy`, `defeatEnemies` as fled) and the Dues each wears
  // (`changeStacks`); Nerve's Block; the hand (Luck, Winded, Sign Here) and Speed's energy. Nothing of the line's (L62).
  writes: [DEBT, "arrivals", "enemies", "statuses", "block", "hand", "energy"],
  tuning: DEBT_TUNING,
  get rules() {
    return debtRules();
  },
  // The rules as the game's tuning plays them: a fork's arm says its own (the T4 verifier's finding 20).
  rulesAt: (game) => debtRules(debtTuning(game), lineTuning(game)),
  check: debtCheck,
  init: (es) => debtInit(es),
  run: { init: debtRunInit, close: debtRunClose, carried: debtCarried },
  hub: debtHub,
  hooks: { turnStart: debtTurnStart, afterDraw: debtAfterDraw, turnEnd: debtTurnEnd },
  relicWorth: debtRelicWorth,
  cardWorth: debtCardWorth,
  enemyOp: debtEnemyOp,
  cardOp: debtCardOp,
  draw: debtDraw,
  cleared: debtCleared,
  coming: debtComing,
  value: debtValue,
  scales: () => [],
  get counts() {
    return debtCounts();
  },
  cause: "the gods",
  observe: debtObserve,
  narrate: debtNarrate,
  tell: debtTell,
};
