// The debt, the risk module (docs/yard/only-skating/mechanic/synthesis.md 9.2), as the engine reaches it, wired to the
// unit files that build each member. The T4 architect wrote this member map (round 4, 2026-12-20); the integrator
// changes it. Every member runs under the engine's L62 comparison of the line's state (promise 27). No `endTurn` (a risk
// module has none) and an empty `scales`: no card the debt fires grows with a count (Count Your Blessings and Pay Them Back are the
// line's readers).

import type { Mechanic } from "../../../../packages/core/src/index.ts";
import type { DebtRun, DebtState } from "../types.ts";
import { DEBT } from "../types.ts";
import { daemonCame } from "./daemons.ts";
import { debtAfterDraw, debtBeforeBlock, debtCardOp, debtCheck, debtCostLess, debtDraw, debtEnemyOp, debtGone, debtHears, debtInit, debtKeepsBlock, debtOnFall, debtTurnEnd, debtTurnStart, hisFightMet } from "./fight.ts";
import { debtHub } from "./hub.ts";
import { debtCounts, debtHitWords, debtNarrate, debtObserve, debtRules, debtTell } from "./observe.ts";
import { debtAtStop } from "./price.ts";
import { blessingsHeld, debtCarried, debtRunClose, debtRunInit } from "./run.ts";
import { DEBT_TUNING, debtTuning } from "./tuning.ts";
import { debtCardWorth, debtRelicWorth, debtValue } from "./value.ts";
import { markPays, stopCosts } from "./weigh.ts";

export const debt: Mechanic<DebtState, DebtRun> = {
  id: DEBT,
  role: "risk",
  secondWay: false,
  // Its own state; the gods' daemons in and sent home (`addEnemy`, `defeatEnemies` as fled), and the
  // health of whoever leaves (`hp`); a blessing's Block (`block`), its cards and energy
  // (`hand`, `energy`); Regrowth's most health. Nothing of the line's (L62).
  writes: [DEBT, "arrivals", "enemies", "block", "hand", "energy", "hp"],
  tuning: DEBT_TUNING,
  get rules() {
    return debtRules();
  },
  rulesAt: (game) => debtRules(debtTuning(game)),
  check: debtCheck,
  init: (es) => debtInit(es),
  run: { init: debtRunInit, close: debtRunClose, carried: debtCarried, holds: blessingsHeld, atStop: debtAtStop, costs: stopCosts, coinTimes: markPays, meets: hisFightMet },
  hub: debtHub,
  foes: { came: daemonCame, gone: debtGone },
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
  onFall: debtOnFall,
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
