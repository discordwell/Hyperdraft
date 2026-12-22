// The ink, the risk module (docs/yard/pelagic/mechanic/synthesis.md 5, 6.2), as the engine reaches it. The T4 architect
// wrote this member map (round 1, 2026-12-19); the ink unit built it (2026-12-19). Every member runs under the engine's
// L62 comparison of the fall's state (promise 17). No `endTurn` (the payload is the fall's; the ink reads its flag), no
// `canPlay` and no `cardOp` (every card that reads inks is the fall's), no `enemyOp`, no `run` and no `hub`. `scales` is
// empty: no card the ink fires grows with a count; the fall states "inks this fight". `wonValue` is 0: no bill lands
// once the fight is won. `cause` names the one loss the ink deals, its bill (6.2).

import type { Mechanic } from "../../../../packages/core/src/index.ts";
import type { InkState } from "../types.ts";
import { INK } from "../types.ts";
import { billTakesOne, inkBeforeBlock, inkCheck, inkDraw, inkInit, inkTurnEnd, inkTurnStart } from "./fight.ts";
import { inkCounts, inkNarrate, inkObserve, inkRules, inkTell } from "./observe.ts";
import { INK_TUNING, inkTuning } from "./tuning.ts";
import { inkRelicWorth, inkValue, inkWonValue } from "./value.ts";

export const ink: Mechanic<InkState> = {
  id: INK,
  role: "risk",
  secondWay: false,
  // Its own state; the Inked status on Maren; her health (`loseHp`, the bill); Squirt's hits on kin; the draw. Nothing of the fall's (L62).
  writes: [INK, "statuses", "hp", "enemies"],
  tuning: INK_TUNING,
  rules: inkRules(INK_TUNING),
  rulesAt: (game) => inkRules(inkTuning(game), billTakesOne(game)),
  check: inkCheck,
  init: (es) => inkInit(es),
  hooks: { turnStart: inkTurnStart, turnEnd: inkTurnEnd },
  relicWorth: inkRelicWorth,
  beforeBlock: inkBeforeBlock,
  draw: inkDraw,
  value: inkValue,
  wonValue: inkWonValue,
  scales: () => [],
  counts: inkCounts(),
  cause: "the ink's bill",
  observe: inkObserve,
  narrate: inkNarrate,
  tell: inkTell,
};
