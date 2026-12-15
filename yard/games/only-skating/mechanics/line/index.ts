// The line, the defining module (docs/yard/only-skating/mechanic/synthesis.md 11.1), as the engine reaches it: each
// member at the place the order of play calls it (X4-contract "The order of play"). The T4 architect wrote this member
// map; the line-turn unit owns it and fills nothing here but `rules`, `check` and `tuning` from their files. `check`
// is the data's (data.ts) and the foes' (foes.ts `foesCheck`: what the foes' words need of the game). A member
// the plan does not use is absent: no `forecast` and no `grow` (11.1), no `run` (the line keeps no run state), no
// `secondWay` (a fight is won by clearing the room), no `cleared` (the line brings no one in), no `atZero`.

import type { Mechanic } from "../../../../packages/core/src/index.ts";
import type { LineState } from "../types.ts";
import { LINE } from "../types.ts";
import { lineAfterDraw, lineCanPlay, lineCardOp, lineDraw } from "./cardop.ts";
import { lineCounts } from "./counts.ts";
import { lineCheck } from "./data.ts";
import { foesCheck, lineEnemyOp, lineHitWords, lineIntentHidden } from "./foes.ts";
import { lineAmountNow, lineNarrate, lineObserve, lineTell } from "./observe.ts";
import { lineEndTurn, lineTurnEnd } from "./payload.ts";
import { lineAfterHit, lineBeforeBlock, lineTurnStart } from "./ride.ts";
import { lineScales } from "./scales.ts";
import { initLine } from "./state.ts";
import { LINE_TUNING, lineTuning } from "./tuning.ts";
import { lineCardWorth, lineProgress, lineRelicWorth, lineValue } from "./value.ts";
import { lineCardText, lineRules, rulesAt } from "./words.ts";

export const line: Mechanic<LineState> = {
  id: LINE,
  role: "defining",
  secondWay: false,
  // Its own state; foes' health through `dealHit`; the closing-in, Rattled and Slowed statuses; Block (a grind's part,
  // Bail Out, Brass Kicktail); the hand and the piles (Scout, a draw, a seized trick); coin (a fee, the strongbox,
  // loot); energy (fork ride-pays' other arm).
  writes: [LINE, "enemies", "statuses", "block", "hand", "piles", "gold", "energy"],
  tuning: LINE_TUNING,
  rules: lineRules(),
  // The rules as the game's tuning plays them: a fork's arm says its own (the T4 verifier's finding 20).
  rulesAt: (game) => rulesAt(lineTuning(game)),
  check: (game) => [...lineCheck(game), ...foesCheck(game)],
  init: (es) => initLine(es),
  hooks: { turnStart: lineTurnStart, afterDraw: lineAfterDraw, turnEnd: lineTurnEnd },
  canPlay: lineCanPlay,
  amountNow: lineAmountNow,
  relicWorth: lineRelicWorth,
  cardWorth: lineCardWorth,
  enemyOp: lineEnemyOp,
  cardOp: lineCardOp,
  hitWords: lineHitWords,
  endTurn: lineEndTurn,
  beforeBlock: lineBeforeBlock,
  afterHit: lineAfterHit,
  draw: lineDraw,
  intentHidden: lineIntentHidden,
  progress: lineProgress,
  value: lineValue,
  cardText: lineCardText,
  scales: lineScales,
  counts: lineCounts(),
  cause: "the line",
  observe: lineObserve,
  narrate: lineNarrate,
  tell: lineTell,
};
