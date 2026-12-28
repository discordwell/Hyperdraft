// The fall as the engine reaches it: each member at the place the order of play calls it. The names imported here are
// what each file owes; a member the rules do not use is absent.

import type { Mechanic } from "../../../../packages/core/src/index.ts";
import type { FallRun, FallState } from "../types.ts";
import { FALL } from "../types.ts";
import { fallAfterHit, fallBeforeBlock } from "./block.ts";
import { fallCounts } from "./counts.ts";
import { fallCheck } from "./data.ts";
import { fallStanding } from "./floor.ts";
import { fallComing, fallEnemyOp, fallFellToWin, fallFoeBody, fallFoeDeals, fallHitWords, fallIntentHidden, foesCheck } from "./foes.ts";
import { fallHub, fallSettings } from "./gang.ts";
import { fallDraw, wholeHand } from "./hand.ts";
import { leanWeight } from "./lean.ts";
import { pairWeight } from "./pairs.ts";
import { FALL_CAUSE, fallIntentText, fallNarrate, fallObserve, fallTell } from "./observe.ts";
import { fallEndTurn } from "./payload.ts";
import { fallActs, fallCanPlay, fallCardOp, fallPlayedTo, fallPlays } from "./play.ts";
import { fallTurnEnd } from "./round.ts";
import { byHand, goneOn } from "./home.ts";
import { fallCarried, fallRunClose, fallRunInit, fallSettle, fallSitsOut } from "./run.ts";
import { readAct, readPlay } from "./say.ts";
import { fallScales } from "./scales.ts";
import { initFall } from "./state.ts";
import { FALL_TUNING, fallTuning } from "./tuning.ts";
import { fallAfterDraw, fallFoesDone, fallTurnStart } from "./turn.ts";
import { fallCardWorth, fallProgress, fallRelicWorth, fallValue, fallWonValue } from "./value.ts";
import { fallAmountNow, fallCardHead, fallCardText, fallRelicText, fallRules, fallTierWord, idleRules, packRules } from "./words.ts";

export const fall: Mechanic<FallState, FallRun> = {
  id: FALL,
  role: "defining",
  // A fight is won by felling its hunter and in no other way.
  secondWay: false,
  // Its own state and the hand's limit; the chassis through core's verbs only.
  writes: [FALL, "hand", "piles", "enemies", "statuses", "hp", "gold"],
  tuning: FALL_TUNING,
  rules: fallRules(FALL_TUNING),
  rulesAt: (game) => {
    const idle = idleRules(game);
    return [...fallRules(fallTuning(game)).filter((r) => !idle.has(r.id.slice(FALL.length + 1))), ...packRules(game)];
  },
  check: (game) => [...fallCheck(game), ...foesCheck(game)],
  init: initFall,
  run: { init: fallRunInit, close: fallRunClose, carried: fallCarried, settle: fallSettle, setsOut: (_sim, r) => goneOn(r) },
  sitsOut: fallSitsOut,
  hub: fallHub,
  settings: fallSettings,
  offerWeight: leanWeight,
  likelier: pairWeight,
  hooks: { turnStart: fallTurnStart, afterDraw: fallAfterDraw, turnEnd: fallTurnEnd, foesDone: fallFoesDone },
  canPlay: fallCanPlay,
  plays: { ...fallPlays, read: readPlay },
  acts: { ...fallActs, read: readAct },
  cardOp: fallCardOp,
  playedTo: fallPlayedTo,
  amountNow: fallAmountNow,
  relicWorth: fallRelicWorth,
  cardWorth: fallCardWorth,
  enemyOp: fallEnemyOp,
  foeDeals: fallFoeDeals,
  // A foe at 0 stays until the queue has finished what felled it, then sinks (queue.ts); Carmine's second body rises there.
  atZero: "stays",
  // A follower joins new on turn 1 and strikes from turn 2; the stress is named, the window late.
  measures: { stress: "named", baseWindow: "late", strikesFrom: 2 },
  hitWords: fallHitWords,
  foeBody: fallFoeBody,
  endTurn: fallEndTurn,
  beforeBlock: fallBeforeBlock,
  afterHit: fallAfterHit,
  draw: fallDraw,
  keepsHand: wholeHand,
  intentHidden: fallIntentHidden,
  intentText: fallIntentText,
  coming: fallComing,
  fellToWin: fallFellToWin,
  standing: fallStanding,
  progress: fallProgress,
  value: fallValue,
  wonValue: fallWonValue,
  cardText: fallCardText,
  cardHead: fallCardHead,
  relicText: fallRelicText,
  tierWord: fallTierWord,
  scales: fallScales,
  counts: fallCounts(),
  cause: FALL_CAUSE,
  byHand,
  observe: fallObserve,
  narrate: fallNarrate,
  tell: fallTell,
};
