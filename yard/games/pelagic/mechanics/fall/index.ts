// The fall, the defining module (docs/yard/pelagic/mechanic/synthesis.md 6.1), as the engine reaches it: each member at
// the place the order of play calls it (X4-contract "The order of play"). The T4 architect wrote this member map
// (round 1, 2026-12-19); the fall-play unit owns it. A member the plan does not use is absent: no `afterDraw` (nothing
// in the first pool), no `keepsBlock`, no `cleared` (nothing holds a clear room open), no `atZero` (a foe at 0 is
// removed by core's settle and sinks at the next call), no `pays` (run.ts), no `carry`. The core-asks unit's members
// are here: the reward roll's weight (lean.ts `leanWeight`) and the basics set between fights (gang.ts `fallSettings`).

import type { Mechanic } from "../../../../packages/core/src/index.ts";
import type { FallRun, FallState } from "../types.ts";
import { FALL } from "../types.ts";
import { fallAfterHit, fallBeforeBlock } from "./block.ts";
import { fallAimable, fallCanPlay, fallCardOp } from "./cardop.ts";
import { fallCounts } from "./counts.ts";
import { fallCheck } from "./data.ts";
import { fallStanding } from "./floor.ts";
import { fallComing, fallEnemyOp, fallFellToWin, fallFoeBody, fallHitWords, fallIntentHidden, foesCheck } from "./foes.ts";
import { fallHub, fallSettings } from "./gang.ts";
import { fallDraw } from "./hand.ts";
import { FALL_CAUSE, fallAmountNow, fallNarrate, fallObserve, fallTell } from "./observe.ts";
import { leanWeight } from "./lean.ts";
import { fallEndTurn } from "./payload.ts";
import { fallTurnEnd } from "./round.ts";
import { fallCarried, fallRunClose, fallRunInit } from "./run.ts";
import { fallScales } from "./scales.ts";
import { initFall } from "./state.ts";
import { fallTurnStart } from "./turn.ts";
import { FALL_TUNING, fallTuning } from "./tuning.ts";
import { fallCardWorth, fallProgress, fallRelicWorth, fallValue, fallWonValue } from "./value.ts";
import { fallCardHead, fallCardText, fallRelicText, fallRules, fallTierWord } from "./words.ts";

export const fall: Mechanic<FallState, FallRun> = {
  id: FALL,
  role: "defining",
  secondWay: false,
  // Its own state and the hand's limit; the chassis through core's verbs only: a Call (`addEnemy`), a kin's damage
  // worn off (`healEnemy`), hits (`dealHit`), the kin fleeing (`defeatEnemies`), Grown,
  // Dazzled and Grabbed (statuses), the hand's extra and a dead follower's card (`toDiscard`), the deed's catch. A
  // laid source's card and a follower's go to the exhausted pile by their faces' `exhaust` (data.ts).
  writes: [FALL, "hand", "piles", "enemies", "statuses", "hp", "gold"],
  tuning: FALL_TUNING,
  rules: fallRules(FALL_TUNING),
  // The rules as the game's tuning plays them: a fork's arm says its own.
  rulesAt: (game) => fallRules(fallTuning(game)),
  check: (game) => [...fallCheck(game), ...foesCheck(game)],
  init: (es, run) => initFall(es, run),
  run: { init: fallRunInit, close: fallRunClose, carried: fallCarried },
  hub: fallHub,
  settings: fallSettings,
  // A card reward leans to the colours the deck holds (LN2008, LN2031): a weight of 1 to 3, never 0.
  offerWeight: leanWeight,
  hooks: { turnStart: fallTurnStart, turnEnd: fallTurnEnd },
  canPlay: fallCanPlay,
  // A card aimed at a kin (Grab, Long Jet) aims at no hunter (core-asks item 5 gave `aimable` the card).
  aimable: fallAimable,
  amountNow: fallAmountNow,
  relicWorth: fallRelicWorth,
  cardWorth: fallCardWorth,
  enemyOp: fallEnemyOp,
  cardOp: fallCardOp,
  // A follower joins new on turn 1 and strikes from turn 2 (LN2067); the stress is named, the window late.
  measures: { stress: "named", baseWindow: "late", strikesFrom: 2 },
  hitWords: fallHitWords,
  // A kin is its power and toughness; the hunter is the other player, a life total.
  foeBody: fallFoeBody,
  endTurn: fallEndTurn,
  beforeBlock: fallBeforeBlock,
  afterHit: fallAfterHit,
  draw: fallDraw,
  intentHidden: fallIntentHidden,
  coming: fallComing,
  fellToWin: fallFellToWin,
  standing: fallStanding,
  progress: fallProgress,
  value: fallValue,
  wonValue: fallWonValue,
  cardText: fallCardText,
  // A face's cost and kind beside its name: the game has no energy for core's cost to say (the verifier's finding 6).
  cardHead: fallCardHead,
  relicText: fallRelicText,
  tierWord: fallTierWord,
  scales: fallScales,
  counts: fallCounts(),
  cause: FALL_CAUSE,
  observe: fallObserve,
  narrate: fallNarrate,
  tell: fallTell,
};
