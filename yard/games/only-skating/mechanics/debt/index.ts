// The debt, the risk module (docs/yard/only-skating/mechanic/synthesis.md 9.2), as the engine reaches it, wired to the
// unit files that build each member. The T4 architect wrote this member map (round 4, 2026-12-20); the integrator
// changes it. Every member runs under the engine's L62 comparison of the line's state (promise 27). No `endTurn` (a risk
// module has none) and an empty `scales`: no card the debt fires grows with a count (Count Your Blessings and Pay Them Back are the
// line's readers).

import type { Mechanic } from "../../../../packages/core/src/index.ts";
import type { DebtRun, DebtState } from "../types.ts";
import { DEBT } from "../types.ts";
import { debtAfterDraw, debtBeforeBlock, debtCardOp, debtCheck, debtComing, debtCostLess, debtDraw, debtEnemyOp, debtHears, debtInit, debtKeepsBlock, debtTurnEnd, debtTurnStart } from "./fight.ts";
import { debtHub } from "./hub.ts";
import { debtCounts, debtHitWords, debtNarrate, debtObserve, debtRules, debtTell, debtThings } from "./observe.ts";
import { blessingsHeld, debtCarried, debtRunClose, debtRunInit } from "./run.ts";
import { DEBT_TUNING, debtTuning } from "./tuning.ts";
import { debtCardWorth, debtRelicWorth, debtValue } from "./value.ts";

export const debt: Mechanic<DebtState, DebtRun> = {
  id: DEBT,
  role: "risk",
  secondWay: false,
  // Its own state; Bailiffs in and sent off (`addEnemy`, `defeatEnemies` as fled), their doubling hit (`statuses`), and the
  // health of whoever leaves (`hp`); the Scab's rot and a blessing's Block (`block`); a blessing's cards and energy
  // (`hand`, `energy`); Regrowth's most health. Nothing of the line's (L62).
  writes: [DEBT, "arrivals", "enemies", "statuses", "block", "hand", "energy", "hp"],
  tuning: DEBT_TUNING,
  get rules() {
    return debtRules();
  },
  rulesAt: (game) => debtRules(debtTuning(game)),
  check: debtCheck,
  init: (es) => debtInit(es),
  run: { init: debtRunInit, close: debtRunClose, carried: debtCarried, holds: blessingsHeld },
  hub: debtHub,
  hooks: { turnStart: debtTurnStart, afterDraw: debtAfterDraw, turnEnd: debtTurnEnd, cardHeard: debtHears },
  relicWorth: debtRelicWorth,
  cardWorth: debtCardWorth,
  enemyOp: debtEnemyOp,
  cardOp: debtCardOp,
  hitWords: debtHitWords,
  beforeBlock: debtBeforeBlock,
  draw: debtDraw,
  costLess: debtCostLess,
  keepsBlock: debtKeepsBlock,
  coming: debtComing,
  value: debtValue,
  scales: () => [],
  get counts() {
    return debtCounts();
  },
  cause: "the gods",
  observe: debtObserve,
  narrate: debtNarrate,
  things: debtThings,
  tell: debtTell,
};
