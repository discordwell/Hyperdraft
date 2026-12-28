// The line, the defining module (docs/yard/only-skating/mechanic/synthesis.md 9.1), as the engine reaches it: each
// member at the place the order of play calls it (X4-contract "The order of play"), wired to the unit file that builds
// it. The T4 architect wrote this member map (round 4, 2026-12-20); the integrator changes it. No `forecast` (the buttons
// are priced by `observe` from `forecastTurn`) and no `grow` (a turn's cards are played before its end), `run` only for the bar Long Ride Home
// keeps and the points the Notched Deck gives, no `secondWay` (a fight is won by clearing the room), no `cleared`, no `atZero` (Velvet's
// floor is the landing's own rule).

import type { Mechanic } from "../../../../packages/core/src/index.ts";
import type { LineRun, LineState } from "../types.ts";
import { LINE } from "../types.ts";
import { lineAfterDraw, lineCanPlay, lineCardCost, lineCardOp, lineCostLess, lineCosts, lineDraw, linePlayedTo, linePlaying } from "./cardop.ts";
import { lineActs } from "./acts.ts";
import { lineDeckWorth } from "./deck.ts";
import { lineSuits } from "./fit.ts";
import { fire, lineHandChoice, lineShuffled, lostBlock } from "./effects.ts";
import { lineCounts } from "./counts.ts";
import { lineCheck, lineOffersCard, lineOffersRelic } from "./data.ts";
import { lineOfferWeight } from "./first-offer.ts";
import { foesCheck, lineEnemyOp, lineHitWords, lineIntentHidden } from "./foes.ts";
import { getUp } from "./habits.ts";
import { spotActed, spotArrivals, spotCame, spotGone, spotIntentText, spotKeepsBlock, spotTraits } from "./spots.ts";
import { lineAmountNow, lineNarrate, lineObserve, lineTell } from "./observe.ts";
import { weigh } from "./park.ts";
import { aimsAt, lineEndTurn, lineTurnEnd } from "./payload.ts";
import { lineAfterHit, lineBeforeBlock, lineBlockComing, lineKeepsBlock, lineKeepsHand, lineKeepsUp, lineShortOf, lineTurnStart, tows } from "./ride.ts";
import { lineScales } from "./scales.ts";
import { copyLine, doubledLine, initLine, keepLine } from "./state.ts";
import { lineAtStop } from "./stops.ts";
import { lineThings } from "./things.ts";
import { LINE_TUNING, lineTuning } from "./tuning.ts";
import { foeActed, foeAttack, foeShows, weakestTrait } from "./weakest.ts";
import { lineHabitWorth, lineProgress, lineRelicWorth, lineValue, lineWonValue } from "./value.ts";
import { lineCardText, lineRelicText, lineRules, rulesAt } from "./words.ts";

export const line: Mechanic<LineState, LineRun | null> = {
  id: LINE,
  role: "defining",
  secondWay: false,
  // Its own state; foes' health (a landing, through `dealHit`), arrivals (the Receiver), statuses (a foe's hit sized by
  // the line's rules), Block (grinds, parts), the hand and piles (a seized trick), coin (a fee, the
  // loot), energy (a wipe-out), her health (Blood In, what Dead Hang held).
  writes: [LINE, "enemies", "arrivals", "statuses", "block", "hand", "piles", "gold", "energy", "hp"],
  tuning: LINE_TUNING,
  get rules() {
    return lineRules();
  },
  rulesAt: (game) => rulesAt(lineTuning(game)),
  check: (game) => [...lineCheck(game), ...foesCheck(game)],
  init: (es, run) => initLine(es, run),
  copy: copyLine,
  run: { init: () => null, close: (es, s, kept) => keepLine(es, s, kept), doubled: doubledLine, atStop: lineAtStop },
  hooks: {
    turnStart: lineTurnStart,
    afterDraw: lineAfterDraw,
    blockComing: lineBlockComing,
    blockFell: lostBlock,
    blockGained: (es, s, n) => {
      fire(es, s, "blockGained", { gained: n });
      weigh(es, s);
    },
    shuffled: lineShuffled,
    turnEnd: lineTurnEnd,
    foesDone: spotArrivals,
  },
  canPlay: lineCanPlay,
  costs: lineCosts,
  costLess: lineCostLess,
  playedTo: linePlayedTo,
  keepsUp: lineKeepsUp,
  shortOf: lineShortOf,
  keepsHand: lineKeepsHand,
  handChoice: lineHandChoice,
  amountNow: lineAmountNow,
  offersCard: lineOffersCard,
  offerWeight: lineOfferWeight,
  offersRelic: lineOffersRelic,
  relicSuits: lineSuits,
  relicWorth: lineRelicWorth,
  deckWorth: lineDeckWorth,
  habitWorth: lineHabitWorth,
  enemyOp: lineEnemyOp,
  cardOp: lineCardOp,
  playing: linePlaying,
  hitWords: lineHitWords,
  foes: {
    came: spotCame,
    acted: (es, s, uid) => {
      spotActed(es, s, uid);
      foeActed(s, uid);
    },
    move: foeShows,
    attack: foeAttack,
    traits: (es, s, uid) => [...spotTraits(es, s, uid), ...weakestTrait(es, s, uid)],
    gone: (es, s, uid, fallen) => {
      getUp(es, s, uid, fallen);
      spotGone(es, s, uid, fallen);
      tows(es, s, uid, fallen);
    },
  },
  endTurn: lineEndTurn,
  acts: lineActs,
  aimable: aimsAt,
  beforeBlock: lineBeforeBlock,
  afterHit: lineAfterHit,
  draw: lineDraw,
  keepsBlock: lineKeepsBlock,
  foesKeepBlock: spotKeepsBlock,
  intentHidden: lineIntentHidden,
  intentText: spotIntentText,
  progress: lineProgress,
  value: lineValue,
  // The line ends with the fight and carries nothing out of it, so a won leaf holds none of an open line's worth
  // (T4 r4 integrator, from unit line-view; core `mechWonValue`).
  wonValue: lineWonValue,
  cardText: lineCardText,
  cardCost: lineCardCost,
  relicText: lineRelicText,
  scales: lineScales,
  get counts() {
    return lineCounts();
  },
  cause: "the line",
  observe: lineObserve,
  narrate: lineNarrate,
  things: lineThings,
  tell: lineTell,
};
