// What a player sees (bible part 3 section 2, `observe`; section 4 Tier 2: the
// screen, the legal actions, and computed consequences). Bots and model
// players see only this, never GameState. Plain JSON; protocol renders it as
// text. Unit: protocol (U7).

import type { ActionId, CardId, CardUid, CaseId, EnemyId, EnemyUid, FavorId, FlagId, JobId, LeadId, PersonId, RelicId, StepKey } from "./ids.ts";
import type { ActNo, AnswerDoes, AugiePose, CardType, Difficulty, EnemySlot, Facing, Line, Mark, PassPay, Place, Rarity, RelicDef, Speaker } from "./content.ts";
import type { CardSymbol, Sym } from "./symbols.ts";
import { inSymbolOrder } from "./symbols.ts";
import type { StatusTable, Statuses } from "./statuses.ts";
import { statusTableOf } from "./statuses.ts";
import type { Words } from "./text/words.ts";
import { wordsOf } from "./text/words.ts";
import type { Action, ActionKey, LegalAction } from "./actions.ts";
import type { GameEvent } from "./events.ts";
import type { CardNow, EncSim, EventLog, Game, TextCtx } from "./rules.ts";
import { later } from "./ops/delay.ts";
import { standingOr } from "./engine/later.ts";
import type { CardOffer, Choice, CountsTwice, DealtJob, RewardChoice, DelayedEffect, EffectCtx, EffectSource, EncounterState, EnemyState, FenceCard, FenceRelic, FoundPiece, GameState, KitPiece, ListChoice, OpenLead, Pending, RewardOffer, RunState, Screen, StartSource, ThingOffer } from "./state.ts";
import { cardsTaken, keepOpen } from "./state.ts";
import type { CallerGift, CardDef, CaseDef, DoorDef, LeadDef, PatternDef, StepDef } from "./content.ts";
import { dealRule } from "./content.ts";
import { faceUpNow, handAtEndOfTurn } from "./engine/zones.ts";
import type { ActorRef, DeckWork, Effect, Op } from "./ops.ts";
import type { TierMark } from "./engine/label.ts";
import { cardLabel, tierMark } from "./engine/label.ts";
import { cardDef, caseDef, deckOnScreen, defOf, encSim, enemyDef, leadDef, relicDef } from "./engine/lookup.ts";
import { inFrontOf } from "./engine/damage.ts";
import { cannotPlay, defeatEnemies, faceNow, landsTwice } from "./engine/encounter.ts";
import { paysGold, priceOf } from "./engine/energy.ts";
import { favorCard, favorDef, favorsOf } from "./engine/favors.ts";
import { heldBy } from "./engine/taken.ts";
import { everybodyRises, fallEnds, getsUpOf, getsUpSays, lying, mayGetUp, soonerWhen, standingHealth, staysDown, upOf, upSoon } from "./engine/down.ts";
import { drive } from "./engine/interpreter.ts";
import { cloneState } from "./engine/clone.ts";
import { startEncounter } from "./engine/encounter.ts";
import { asked, leadLifespan } from "./run/difficulty.ts";
import { hasFlag } from "./run/flags.ts";
import { called, strangerNames, strangersTo } from "./run/met.ts";
import { enemyMaxHp } from "./run/difficulty.ts";
import { actionDef, intentHidden, stepSwapChanges, stillToCome } from "./engine/intents.ts";
import type { HandChoiceWords, HubHeal, Json, PickWords } from "./mechanic.ts";
import { ON_BOARD, carriedOf, hubAtOf, hubOffers, mechActName, mechCardCost, mechCardHead, mechCardText, mechChoiceFoes, mechChoiceSteps, mechStepSum, mechChoiceWords, mechComing, mechFellToWin, mechFoeBody, mechFoeTraits, mechEnergyStays, mechFoeTraitsOver, mechGoesOn, mechKeepsEnergy, mechLineText, mechPlayName, mechRefusal, mechShort, mechStanding, mechTextAlso, mechTextNow, modulesOf, observeMech, payloadsOf, settingOffers, mechPickWords, mechWonWhen } from "./mechanic.ts";
import { SCREEN_SEED, redrawPiles } from "./engine/public-sample.ts";
import { actionKey, legalActions } from "./engine/step.ts";
import type { NothingWhy } from "./engine/forecast.ts";
import { lifeLeft } from "./engine/lives.ts";
export type { NothingWhy };
import type { PlanUnknown } from "./engine/forecast.ts";
import { forecastTurn } from "./engine/forecast.ts";
import { answerView, bribeView, comeInText, intentNow, onInParts, onInText, planOf, tellView } from "./plan.ts";
import { hasStatic } from "./engine/in-force.ts";
import { baseSymbols, struckSymbols, effectiveSymbols, staticTotal } from "./engine/triggers.ts";
import { deadSpendable, drunkChances, drunkFree, missPaidExtra, missSweeps, playCost, willMiss } from "./engine/drunk.ts";
import type { TurnForecast } from "./engine/forecast.ts";
import { caseSlots, caseSteps, endsWith, faceSymbols, firstStep, onHimself, openBeatIndex, openSteps, opsIn, progressSteps, slotComes, windowsLit } from "./query.ts";
import { toldWave, waveSlotsAt, wayOf } from "./engine/waves.ts";
import type { Bps } from "./math.ts";
import { idiv } from "./math.ts";
import { canGoFirst } from "./engine/enemy-turn.ts";
import { endTurn, energyCarryCap, pastLimit, spendLimit, spentNone } from "./engine/turn.ts";
import { cardText, cardTextAt, clauses, relicText } from "./text/render.ts";
import type { TextAgainst } from "./text/hand.ts";
import { handCardText } from "./text/hand.ts";
import { andList, capitalize, enemyCount, withVoice } from "./text/grammar.ts";
import { pieceUseSaid } from "./text/things.ts";
import { MIDPOINT_DAY, actDef, caseIsPlayable, firstEliteBy, lastFreeDay, leadInfo, payText, paidAs, rewardsOf } from "./run/leads.ts";
import { fightsLeft } from "./run/worn.ts";
import type { PromiseView } from "./run/callers.ts";
import { callerAct, callerNow, giftWords, promisesOf, wayWords, whoOwes } from "./run/callers.ts";
import { atDoor, doorAct, doorId } from "./run/door.ts";
import { informantView } from "./run/informant.ts";
import type { InformantView } from "./run/informant.ts";
import { caseHere, jobDef, jobSays, morePeople } from "./run/jobs.ts";
import type { LeadCold, LeadInfo, LeadPay } from "./run/leads.ts";
import { casesOfLead } from "./run/deal.ts";
import { bossCase, bossHint, mustFollow, oneHint, offDutyLosers, offDutyUsable } from "./run/days.ts";
import { endingPanels, passPay, wayPaid, waysNow } from "./run/rewards.ts";
import { askedNow, asTraded, keptNames } from "./run/fence.ts";
import type { MapView } from "./run/map.ts";
import { KIND_SYMBOL, REFUSED_FIND_GOLD, actKeepsKit, dealFind, pieceUse, piecesToLeave } from "./run/kit.ts";
import { mapView, onMap } from "./run/map.ts";
import type { EndingPanel } from "./events.ts";
import { restHealOf, topTier } from "./run/off-duty.ts";
import type { ChassisPart } from "./chassis.ts";
import { hasEnergyPool, unusedParts } from "./chassis.ts";
import { economyValue, fightHeal, offDutyBar } from "./run/economy.ts";
import { stepSize } from "./view.ts";
import type { ArrivalView, GoalView, PartView } from "./parts.ts";
import { arrivalOf, goalsOf, partsOf } from "./parts.ts";
import { choosable, choosableSteps } from "./engine/choose.ts";
import { listed } from "./engine/pick.ts";
import { beatLine, peopleIn, placeAt, stepLine, stepStaging, waitingSlots, waveMark } from "./stage.ts";
import { defaultTuning, namedTuningOf } from "./tunings.ts";

/** A card as printed: what an offer shows. */
export type CardFaceView = {
  readonly card: CardId;
  readonly name: string;
  readonly type: CardType;
  /**
   * Rules 101, 124: the card's rarity (Junk and the cards a case adds are "special"). The owner, 2026-12-06 (BRIEF 5.14):
   * "card rarity should have a visual indication"; every face carries it, in hand, deck, offers and the Fence.
   */
  readonly rarity: Rarity;
  /** What it takes to play, as this run pays for cards. Null for Junk. */
  readonly cost: number | null;
  /** Its cost is gold: the run has no energy (content `DealRules` goldForEnergy). */
  readonly paysGold?: true;
  /** What the face costs and is, in the game's words, where a module says it (Mechanic.cardHead): "1 Glow, 1/1 follower". */
  readonly head?: string;
  /** After symbolIsWild statics, as the case will read them. */
  readonly symbols: readonly CardSymbol[];
  /** The symbols of its own that a room's rule does not count now, in a fight; `symbols` are the ones that count. Absent: none. */
  readonly struck?: readonly CardSymbol[];
  /** Its tier is above 0: it plays its upgraded face. */
  readonly upgraded: boolean;
  /** Its tier (CardInstance.tier): 0 as made, 1 upgraded, more where a game's module reads them. */
  readonly tier: number;
  /** How its tier reads on every screen (`tierMark`): the game's word for it, or a "+" for each tier above the start. */
  readonly tierMark: TierMark;
  /** Rendered with combat numbers when in an encounter. */
  readonly text: string;
  /**
   * Rule 11: what upgrading the card changes, its cost and text as printed (no case's numbers) before and after, so a
   * card anywhere can show its upgraded face (the owner, 2026-12-06: "when I right-click on a card, I should be able to
   * see the upgraded version or what it would look like upgraded"); null when it is upgraded already or is Junk, which
   * has no upgrade.
   */
  readonly upgrade: { readonly from: PrintedFace; readonly to: PrintedFace } | null;
};

/**
 * A card of a card choice. `partner`: the card that comes with it, both in one take (core `RewardOffer`), and `says`, one
 * line on the two together where the content gives it (`FirstPartner.says`).
 */
export type OfferedFaceView = CardFaceView & { readonly partner?: CardFaceView; readonly says?: string };

/** A card's cost and text as printed, with no case's numbers. */
/** `symbols`: what the face shows at its foot, where an upgrade changes it. `head`: what the better face costs and is, where a module says that of its cards (`CardFaceView.head`). */
export type PrintedFace = { readonly cost: number | null; readonly text: string; readonly symbols?: readonly CardSymbol[]; readonly head?: string };

/** A card the player owns. `foes`: one that is a foe's and stands in the fight as a card does (state.ts `CardInstance.foes`), which no list or count of the player's cards holds. */
export type CardView = CardFaceView & { readonly uid: CardUid; readonly foes?: true };

/** A hand card: `cost` is what playing it costs now (Iron Liver's extra on an Attack card marked to miss, V34d). */
export type HandCardView = CardView & {
  /** What it reads aimed at each enemy it would do otherwise to than its `text` says (Exposed, somebody who feels one hit a turn). Absent: its text holds for everybody. */
  readonly against?: readonly TextAgainst[];
  /** How the counted numbers of its text are worked out, as printed: "Deal 15 damage, plus 3 for each Grit you have." (text/hand.ts). Absent: it counts nothing, or says it itself. */
  readonly rule?: string;
  /** Why it does less now than is printed on it: "Your hand holds 10 cards at most, those you're about to spend too." Absent: it does all of it. */
  readonly less?: string;
  readonly paired: boolean;
  /**
   * Rule 167: this turn's draw marked this Attack card to miss. "misses": played now it deals no damage and does the
   * rest of its text (its `text` says "Miss."); "sweeps": it hits every enemy instead (`drunkSweep`), as its `text` says; "paid": Iron Liver's extra energy, already in `cost`, makes it hit;
   * null: not marked. It can still be spent.
   */
  readonly miss: "misses" | "sweeps" | "paid" | null;
  /** Played now it does all it says twice: by a deal (content `DealRules` landsTwice), or as the next card you play (the `twice` operation). */
  readonly twice?: "deal" | "next";
  /**
   * Rule 168: this turn's draw marked this card's symbols dead: these are the symbols it shows on other turns, and
   * `symbols` is empty, so it cannot be spent (unless `drinking.relief.deadSpendsWild`) and pairs with nothing. Empty
   * when not marked. It can still be played.
   */
  readonly deadSymbols: readonly CardSymbol[];
  /** The health playing it now takes for the energy she is short of (`Mechanic.shortOf`). Absent: none. */
  readonly health?: number;
  /** Rule 81: a Drink card, and your Drunk is at the cap, so you refuse it. */
  readonly refused: boolean;
  readonly playable: boolean;
  /** Why it cannot be played now ("it costs 2 energy and you have 1 (rule 15)"), or null when it can (engine/encounter.ts cannotPlay). */
  readonly why: string | null;
};

export type IntentView = {
  readonly action: ActionId;
  readonly name: string;
  /** "Bite 2"; the hit as it will land, before Block (rule 47). For the log and the tooltip; the screen draws `parts`. */
  readonly text: string;
  /** The game worded it (`Mechanic.intentText`), by rules core does not know: its strikes and their numbers are those of `text`, and `parts` may have others. */
  readonly worded?: true;
  readonly hesitate: boolean;
  /** Rule 155: why it would do nothing now, its parts' numbers then all 0; null when it does something, and for Hesitate. */
  readonly nothing: NothingWhy | null;
  /**
   * Rule 155's "changes nothing" where a piece the run holds stops the move (ask delve T5-chassis-words-r6): its `if` on
   * a flag that is set takes the branch that does nothing. The flag's meaning as a clause ("you have the shield that
   * takes the King's first blow"), so a screen says what stops it. Absent otherwise.
   */
  readonly heldBy?: string;
  /** What it does in order (rule 68), each number as it lands if you end your turn now (rule 47). Empty for Hesitate. */
  readonly parts: readonly PartView[];
  /** What it would do as well if the blow got through, and your Block as it stands keeps out (ops.ts `isThroughBlock`); absent when there is no such part. */
  readonly stopped?: readonly PartView[];
  /** What he does instead this turn, once you do what he minds (engine/second.ts); absent when there is no such thing. */
  readonly second?: SecondView;
  /** What stops it (content ActionDef.answer), wherever the move is shown, this turn's or the next one's. What of it you can give him now is `EnemyView.answer`. Absent when nothing does. */
  readonly stop?: StopView;
  /** It is stopped already, a turn before he makes it: he Hesitates over it (engine/answer.ts). */
  readonly answered?: true;
};

/** What stops a move: a card with this symbol pitched at him, or this much gold. */
export type StopView = { readonly symbol: CardSymbol; readonly does?: AnswerDoes; readonly gold: null } | { readonly symbol: null; readonly gold: number };

/** An intent's second move: what makes him (`step`: for `reach`, the name of the open step he guards; `but`: for `anyHit`, whom he doesn't mind you hitting), and the move as it would land. */
export type SecondView = { readonly when: "hit" | "anyHit" | "reach"; readonly step: string | null; readonly but?: string; readonly name: string; readonly text: string; readonly parts: readonly PartView[] };

/**
 * What stops an enemy's move: the symbol a card pitched at him must show, or the gold he takes now. `cards`: the cards of the
 * hand that would do; beside gold, the one he takes in its place, to keep. `open`: whether you can give either now.
 */
export type AnswerView = { readonly cards: readonly CardUid[]; readonly open: boolean } & (Extract<StopView, { readonly gold: null }> | (Extract<StopView, { readonly symbol: null }> & { /** You have that much. */ readonly afford: boolean }));

/** Any card holds him, spent on him, so many times more (the `bribe` rule): the cards of the hand that would do, not those that show what he asks for himself. `open`: whether you can spend one now. */
export type BribeView = { readonly left: number; readonly cards: readonly CardUid[]; readonly open: boolean };

/**
 * Rule 179, the tell: during the turn before a wave comes in on its turn, who
 * it brings at the end of the enemy turn and how many ("2 Yard Bulls and 1 Goon
 * come in"), fixed as the tell first shows (ruling 24, 2026-12-04: "A tell
 * names exactly who comes"); null when no wave is due next turn or it brings no
 * one. A wave due on "turn N or N+1" shows nothing until its coin is tossed as
 * the intents of turn N-1 are shown (rule 178), and then only if it fell on N.
 */
export type TellView = {
  /** The wave, by its place in the case's waves. */
  readonly wave: number;
  readonly arrivals: readonly ArrivalView[];
  /**
   * Rule 55 (ruling 24: "Where a cap can still cut it, the tell shows the count with its cap"): how many of its enemy
   * may stand on the board before it stops bringing them, when that can cut who comes (more would then stand than it
   * allows, as the board is or as ending your turn now leaves it); null otherwise.
   */
  readonly upTo: number | null;
  /**
   * Rule 176 (ruling 27, 2026-12-04: "Nothing in a case moves on a turn number alone"): what the wave does as it first
   * comes in, part by part (the trolley's car barn: a Rewrite as the motorman's friend boards); empty when it does
   * nothing of its own or has come before. The text says it after who comes ("; then Rewrite ...").
   */
  readonly onIn: readonly PartView[];
  readonly text: string;
  /** Where the tell stands: where the wave's figures wait, or the way it comes in by; null for the right edge of the picture (core/src/stage.ts waveMark). */
  readonly at: Mark | null;
};

/** Rule 188: a trait an enemy carries, drawn where statuses sit; `says` is its tooltip, `n` the number of one that changes. */
export type TraitView = { readonly id: string; readonly name: string; readonly says: string; readonly n?: number };

export type EnemyView = {
  readonly uid: EnemyUid;
  readonly enemy: EnemyId;
  readonly name: string;
  /** The name is of several (content `EnemyDef.several`). */
  readonly several?: true;
  readonly cast: string | null;
  readonly hp: number;
  readonly maxHp: number;
  readonly block: number;
  /** Its body in the game's words, where health does not say it ("1/5": mechanic.ts `foeBody`). Absent: health says it. */
  readonly body?: string;
  readonly statuses: Statuses;
  /**
   * Its move (rule 47). For one `justIn`, its move in the enemy turn after the coming one, with the numbers that turn
   * would land.
   */
  readonly intent: IntentView | null;
  /** Its move in the turn after, where it is one shown ahead (content ActionDef.ahead) and it will make it if you end your turn now. Absent otherwise, and for one `justIn`, whose `intent` that is. */
  readonly next?: IntentView;
  /** Its intent is hidden now: under hideIntents (V34f, every enemy's), or a module hides it (ask T3-contract 6). Absent when shown. */
  readonly intentHidden?: true;
  /** What you can give him so that he does not do what he means to (engine/answer.ts), hidden intent or not: a room's rule may ask for it. Absent when nothing stops it, for Hesitate and for one just in. */
  readonly answer?: AnswerView;
  /** You can spend any card on him to make him Hesitate (Every Man Has His Price). Absent without that, once his times are used up, for Hesitate and for one just in. */
  readonly bribe?: BribeView;
  /** The same for the move he shows for the turn after (`next`, or the `intent` of one `justIn`): what you can give him now so that he Hesitates over it then. Absent when nothing stops it, when it is stopped already, and for a hidden one. */
  readonly answerAhead?: AnswerView;
  /**
   * Rule 54 (2026-12-06, BRIEF 5.8, the owner: "when you defeat the current enemy and new enemies come in, they should
   * not attack right away."): it came in during your turn and takes no part in the coming enemy turn, so Incoming
   * leaves it out. The screen says so beside it: it will not act this turn.
   */
  readonly justIn: boolean;
  /**
   * Rule 76 (2026-12-06, BRIEF 5.8): you put Exposed on it since the last drop, so its Exposed loses no stack at the
   * end of the coming enemy turn. The screen says so on its Exposed: it lasts through your next turn.
   */
  readonly exposedFresh: boolean;
  /** Rule 188: its kind's traits, from turn 1; absent with none. */
  readonly traits?: readonly TraitView[];
  /** Any symbol goes on his own step now (content DefeatGoal `symbolWorth`): what each is worth of his health, how many lie there, and how many more put him down as he stands. Absent otherwise. */
  readonly lays?: { readonly step: StepKey; readonly worth: number; readonly placed: number; readonly toGo: number };
  /** You have pinned it on him: how many wilds go to the case when he falls or you make him flee; absent for none. */
  readonly pinned?: number;
  /** Cards of yours he holds (engine/taken.ts), in the order taken; absent with none. */
  readonly holds?: readonly CardView[];
  /** Not yours to hit (content EnemyDef `untouchable`), so a screen shows no health; absent otherwise. */
  readonly untouchable?: true;
  /** Who stands in front of him now, so that your hits on him land there (content EnemyDef `behind`); absent with nobody there. */
  readonly coveredBy?: EnemyUid;
  /**
   * Its moves in order, for a game whose rule makes the order public (content `movesShown`; delve's light.order, ask
   * T3-text-moves): absent otherwise.
   */
  readonly moves?: MovesView;
};

/**
 * A foe's moves in order, as its content's pattern lists them, by name: the opener's once, then the cycle's over and
 * over, or the moves it picks among at random. `next` is the place in `opener` then `then.order` (from 0) of the move it
 * makes next: absent while its intent is unread (what the dark hides is which one, never the order) and for a foe that
 * picks. A foe that lost its move (rule 56) is at the move after it, since the order runs on. `instead` is the move it
 * shows where that is none of these (a rule of its own; delve, 2026-12-22): it makes that one, and `next` is absent.
 */
export type MovesView = {
  readonly opener: readonly string[];
  readonly then: { readonly kind: "cycle"; readonly order: readonly string[] } | { readonly kind: "pick"; readonly options: readonly string[] };
  readonly next?: number;
  readonly instead?: string;
};

/** Rule 183: a beat's steps, and whether the beat is done, open (its steps take progress now) or locked (it opens after the ones before it). */
export type BeatView = {
  readonly state: "done" | "open" | "locked";
  /** Any one of its steps is enough. */
  readonly any?: true;
  /** Locked, and it opens as a turn starts: the turn after the one before it is full (content BeatDef `nextTurn`). */
  readonly nextTurn?: true;
  readonly steps: readonly StepView[];
};

/**
 * Whose health it is part of, how much of his is theirs, and who gets up when it is gone. `left`: what can still be dealt
 * him before this one is, null for one behind another or safe; `lost`: it went before the step was filled.
 */
export type StepLife = { readonly enemy: EnemyId; readonly name: string; readonly each: number; readonly rises: EnemyId; readonly risen: string; readonly left: number | null; readonly lost: boolean };

export type StepView = {
  readonly key: StepKey;
  readonly name: string;
  /** Somebody rewrote it: what it was before, "“Out the side door”: 2 of boot or key". Absent on a step as it began. */
  readonly was?: string;
  /** "2 of lens or book", for the log and the tooltip; the screen draws `goals`. */
  readonly text: string;
  /** Rule 37: its ways, either of which fills it. */
  readonly goals: readonly GoalView[];
  /** Where Augie works it, how he stands there, and which way he faces (encounter v2 2.6; screen-core-asks item 7). */
  readonly at: Mark;
  readonly pose: AugiePose;
  readonly faces: Facing;
  readonly placed: number;
  /** The symbol goal's count, or null for a step without one. */
  readonly size: number | null;
  /** Nothing more is asked of it: it is filled, or lost, or passed over. */
  readonly filled: boolean;
  /** Another step of its beat was enough (content BeatDef `any`); absent otherwise. */
  readonly over?: true;
  /** Somebody's life the step is (content StepDef `life`); absent on a plain step. */
  readonly life?: StepLife;
  /** Rule 138: what happens the moment the step fills, as one sentence ("When it fills, every Debtor flees."), or null for none. */
  readonly onFill: string | null;
  /** The same as data, in order, its counts as if it filled now: the tab of glyphs under the step (ui-v2 D9). */
  readonly onFillParts: readonly PartView[];
  /** Rule 193: the kit's piece of the step's `piece` kind; absent when the step names none. */
  readonly piece?: KitPieceView;
  /**
   * What gave the step its start this encounter, in order: each set flag's FlagDef.name, else its meaning, and each held
   * piece's and relic's name (rules 105, 141; BUILD-WORDS C8: the exhibits under the pointer on Serve the papers); absent when none.
   */
  readonly startedBy?: readonly string[];
  /** The first relic among those, for its picture on the step; absent when none is. */
  readonly startRelic?: RelicId;
};

/** Somebody who owes you one: his name, what he does in this act, and the card he is thrown as. */
export type FavorView = { readonly favor: FavorId; readonly name: string; readonly text: string; readonly card: CardFaceView };

/** One on the rack of a fight: what he does, as the card he is thrown as (`play:<uid>`), with why he cannot be asked now, if he cannot. */
export type RackView = { readonly favor: FavorId; readonly card: HandCardView };

export function favorView(game: Game, run: RunState, favor: FavorId): FavorView {
  const def = favorDef(game.content, favor);
  const card = cardDef(game.content, favorCard(game.content, favor, run.act));
  const tc = { game, combat: null };
  return { favor, name: def.name, text: cardTextAt(tc, card, 0), card: faceViewOf(tc, card, 0, card.type === "junk" ? [] : card.symbols) };
}

/** A kit piece as the screens draw it (rules 189-193): its picture resolved (the find's, else `piece/<kind>`), and what it does in the run's last case. */
export type KitPieceView = Omit<KitPiece, "picture"> & { readonly picture: string; readonly says: string };
/** The piece a lead's case would give. `full`: the kit has no room, and which piece stays behind is chosen as it comes. */
export type LeadFindView = KitPieceView & { readonly full?: true };

/**
 * The optional step (rules 41-43): no spot of its own, since Augie works it where he stands. `reward` is its printed
 * reward for the log; `rewardParts` the same as data, as it would be paid if it filled now (the coin and "+10", the
 * clue): the glyph after its tile.
 */
export type OptionalStepView = Omit<StepView, "at" | "pose" | "faces"> & { readonly reward: string; readonly rewardParts: readonly PartView[] };

/**
 * Rules 60-61: the rival's meter. `result` is its printed result for the log ("Rewrite step 3 to 3 of book, and set
 * *letter_burned*"); `resultParts` the same as data (a flag part carries what the flag means in a player's words), for
 * the glyph at the meter's end; `by` the enemies whose Advance fills it (the rival's face).
 */
export type MeterView = {
  readonly name: string;
  readonly result: string;
  readonly resultParts: readonly PartView[];
  /** A page you owe on (content RivalDef `page`), not a race somebody else runs: `result` says what a full one brings. */
  readonly page?: true;
  readonly by: readonly EnemyId[];
  readonly filled: number;
  readonly size: number;
};

/** Rule 184: an enemy of a wave still to come, drawn where it waits. `due` while its wave's tell shows (rule 179). */
export type WaitingView = { readonly wave: number; readonly enemy: EnemyId; readonly name: string; readonly cast: string | null; readonly at: Mark; readonly due: boolean };

/**
 * Where the picture puts everyone (rules 175, 184; encounter v2 2.6). Nothing
 * here can be targeted: a legal action names an enemy on the board by its
 * uid, and no person or waiting figure has one.
 */
export type StageView = {
  /** The plate, mirrored for a reverse shot, and its ways in. */
  readonly place: Place;
  /** The step whose spot and pose Augie holds: the one he last put symbols on, or the first of the beat that opened since. */
  readonly augie: { readonly step: StepKey; readonly at: Mark; readonly pose: AugiePose; readonly faces: Facing };
  /** Rule 184: the bystanders, with the name their hover shows; one whose `until` step has filled has left. */
  readonly people: readonly { readonly who: PersonId; readonly name: string; readonly at: Mark; readonly figure?: string }[];
  readonly waiting: readonly WaitingView[];
  /** Rule 175's opening line, the open beat's line or the line of the step that just filled, until your next action. */
  /** `narrated`: a narrator says it (core Line `narrated`), so no speaker's name is drawn over it. */
  readonly line: { readonly who: Speaker; readonly name: string; readonly says: string; readonly narrated?: true } | null;
};

/**
 * Rules 39 and 180 to 182: what felling the last one standing now would do,
 * as the engine's own kill does it (its Defeat step and what it opens first,
 * then the cleared room). `cracked`: the case closes with every step filled
 * (the kill fills the last Defeat, or opens a beat the held symbols fill,
 * ruling 10); `passed`: an ordinary case is passed by fighting; `next`: the
 * first wave still to come comes in (or a step the kill fills calls someone),
 * `comes` who; `again`: an elite's or boss's last wave comes in again; `up`: nobody comes, and somebody felled is raised
 * where he lies (engine/encounter.ts `raiseFallen`), so the room is not clear yet.
 */
export type IfClearedView = {
  readonly then: "next" | "again" | "up" | "passed" | "cracked";
  readonly comes: readonly ArrivalView[];
  /** The wave they are, and the way it comes in by (null: the right edge), as its tell has them; absent for anyone else who comes. */
  readonly wave?: { readonly i: number; readonly from: Mark | null };
  /** What that wave does as it first comes in, part by part, as its tell has it; absent where it does nothing. */
  readonly onIn?: readonly PartView[];
  /** For the log: "2 Yard Bulls come in", "1 Debtor comes in again", "2 Blackbeetles get up again", "the case is passed", "the case is cracked". */
  readonly text: string;
};

/**
 * Drinking on the screen (rules 81, 165-172), the owner's third design (BRIEF 5.3, 2026-12-04): "You can show this as
 * a drinks consumed thing but my thought is that it's something like a percentage chance for any attack to miss and
 * for symbols to be dead." Chances are basis points. What this turn's draw rolled is on the hand cards themselves
 * (`HandCardView.miss`, `deadSymbols`).
 */
export type DrinkingView = {
  /** Rule 165: up to this Drunk nothing happens (2). */
  readonly free: number;
  /** Rule 81: at this Drunk you refuse another drink, and nothing takes Drunk above it (10). */
  readonly cap: number;
  /** It never drops below this (content `DealRules` drunkAtLeast); absent where it drops to 0. */
  readonly least?: number;
  /** Rule 81: your Drunk is at the cap, so no Drink card can be played. */
  readonly refuses: boolean;
  /**
   * Rules 165, 172: the chances your Drunk as it stands gives each card of a turn's draw, as your next turn would read
   * it if nothing changed it first. The debuff under you shows them, both, while either is above 0.
   */
  readonly chances: { readonly miss: number; readonly dead: number };
  /** Rule 172: the debuff's words, "Drunk 5: 40% miss, 20% dead symbols", or null while both chances are 0. */
  readonly debuff: string | null;
  /**
   * The debuff's tooltip, null with it: what the chances do, and that only the hand drawn as the turn starts is marked
   * (rule 169). The maintainer's ruling 26, 2026-12-04: "Cards drawn during a turn come clean, and the screen says so."
   */
  readonly tip: string | null;
  /** Rule 165 for this turn: the Drunk read as it started, before it dropped, and the chances this turn's draw was rolled at. */
  readonly thisTurn: { readonly drunk: number; readonly miss: number; readonly dead: number };
  /**
   * Rule 172: the Drunk your next turn will read if you end your turn now (after your end-of-turn effects, such as
   * Breath Mints, and with the Drunk the shown intents of enemies that live to act add), its chances, and the turn
   * after it if that turn drinks nothing; shown whenever your Drunk is above the free line now, the next turn's would
   * be, or hidden intents may add Drunk; null otherwise and when the encounter will end before your next turn.
   */
  readonly next: {
    readonly drunk: number;
    readonly miss: number;
    readonly dead: number;
    /** The turn after it, if that turn drinks nothing and no enemy adds Drunk. */
    readonly then: { readonly drunk: number; readonly miss: number; readonly dead: number };
    /**
     * Rule 143: an enemy on the board can add Drunk, so the turn after the next may read more than `then`: its enemy
     * turn's intents are not rolled yet. The text says `then` holds only if no enemy adds Drunk.
     */
    readonly thenMayRise: boolean;
    /** V34f: hidden enemy intents may add Drunk the forecast cannot count. */
    readonly mayRise: boolean;
    /** "Next turn reads Drunk 5: 40% miss, 20% dead symbols; then Drunk 4: 20% miss, 20% dead symbols". */
    readonly text: string;
  } | null;
  /**
   * What the relics in force change: Iron Liver's extra energy for an Attack card marked to miss to hit (V34d), or
   * null; whether a card with dead symbols can be spent as 1 wild (Rosa's Tab, V34c).
   */
  readonly relief: { readonly missPaid: number | null; readonly deadSpendsWild: boolean };
};

/** An enemy a module caged (ask T3-caged): its uid, its type, its name and its cast name, as an enemy's view gives them. */
export type CagedView = { readonly uid: EnemyUid; readonly enemy: EnemyId; readonly name: string; readonly cast: string | null };

/** Somebody lying beaten who will get up (engine/down.ts): who, the turn he stands on, and the health he stands with. */
export type DownView = { readonly uid: EnemyUid; readonly enemy: EnemyId; readonly name: string; readonly cast: string | null; readonly up: number; readonly hp: number; readonly maxHp: number; /** What has him up with your next turn, in words that end a sentence, whether it does as things are now, and the turn he stands on without it; absent, he keeps his own time. */ readonly soon?: { readonly when: string; readonly now: boolean; readonly else: number } };

/** Whether one card more can be spent beside so many, as the limit goes: it is not reached, or can be passed (`pastLimit`). */
export const takesMore = (enc: Pick<EncounterView, "spendLimit" | "pastLimit">, staged: number): boolean => staged < enc.spendLimit || enc.pastLimit !== undefined;

export type EncounterView = {
  readonly view: "encounter";
  readonly case: { readonly id: CaseId; readonly name: string };
  /** Rule 12: kept for relics, the log and the bots; the screen does not draw it as a clock (the owner, 2026-12-04: "I don't want a timer."). */
  readonly turn: number;
  readonly energy: number;
  /**
   * Rule 13: the energy each of your turns starts with, as the rules stand for you now: the economy's 3 plus the
   * energyPerTurn statics in force (Gin Mill's 1), never below 0. Under energyCarry (V34e) a turn gains this on top of
   * what rule 17 kept (`energyCarry`), as it does where a fight has one store of it (mechanic.ts `keepsEnergy`), and
   * there only the statics count: 0. The screen's "3/3" is `energy` over this.
   */
  readonly energyPerTurn: number;
  /** Rule 18: how many cards your hand holds at most. */
  readonly handCap: number;
  /** There is no energy: `energy` is your gold, and a card's `cost` is so much of it (content `DealRules` goldForEnergy). */
  readonly paysGold?: true;
  /** One store of energy for the whole fight: `energyPerTurn` is what a turn adds to it, not what it starts with. */
  readonly oneStore?: true;
  /** Rule 80: the drinks in you now. */
  readonly drunk: number;
  /** Rules 81, 165-172: what your Drunk does: its chances, the debuff, the refusal at the cap, and the next turn's. */
  readonly drinking: DrinkingView;
  readonly spendLimit: number;
  /**
   * You may spend more than that: for each card more the first of these goes first, whoever has not moved yet, in their order
   * (content `DealRules` oneGoesFirst, engine/turn.ts `pastLimit`). Empty: nobody is left to, and more cards cost nothing.
   * Absent where you may not.
   */
  readonly pastLimit?: readonly EnemyUid[];
  readonly block: number;
  readonly statuses: Statuses;
  readonly hand: readonly HandCardView[];
  /** The cards of your hand that are out of your deck for good if the turn ends with them in it (content `DealRules` thrownIsGone); absent where a card thrown away comes back. */
  readonly goneAtEnd?: readonly CardUid[];
  /** Every card is played for nothing (content `DealRules` playsFree), so the turn's energy buys nothing. */
  readonly playsFree?: true;
  /** Who owes you one and has not been asked yet in this fight; absent when nobody. */
  readonly rack?: readonly RackView[];
  /** Rule 85: always visible. */
  readonly window: readonly CardView[];
  readonly unseenCount: number;
  readonly discard: readonly CardView[];
  readonly exhausted: readonly CardView[];
  /**
   * Of the exhausted pile, the cards a module says stand on its board, not spent (mechanic.ts `standing`); absent for a
   * game whose modules state none.
   */
  readonly standing?: readonly CardUid[];
  /** `twice`: it happens twice for as long as it is in play (`EncounterState.habitsTwice`). */
  readonly habits: readonly (CardView & { readonly twice?: true })[];
  readonly enemies: readonly EnemyView[];
  /**
   * The enemies a module caged this fight (ask T3-caged), in the order caged: no longer in the fight, and drawn in their
   * cages for the rest of it, so a screen drawn from a save draws them too. Absent when none is.
   */
  readonly caged?: readonly CagedView[];
  /** Those lying beaten who will get up (engine/down.ts), left to right in the row. Absent when none is. */
  readonly down?: readonly DownView[];
  /**
   * Rule 49: the room. `at`: where in the picture it acts (SceneDef.at), where its chips stand; null for nowhere in
   * particular. `next`: what a room that hurts you will do in your second turn, on your first, which it sits out.
   */
  readonly scene: { readonly name: string; readonly intent: IntentView | null; readonly next?: IntentView; readonly tell: TellView | null; /** Who comes in because the enemies' own turn leaves nobody standing, if you end yours now (plan.ts `EndTurnPlan.tell`). Absent when nobody does. */ readonly emptied?: TellView; readonly at: Mark | null };
  /** Rules 175, 184: the picture and who is in it. */
  readonly stage: StageView;
  /** Rules 180 to 182, for the aim preview: what a blow that clears the room brings; null in a case with no enemies (lint 19). */
  readonly ifCleared: IfClearedView | null;
  /**
   * Rule 181, the fist: in an ordinary case once its last wave is in, or beating
   * those here fills its last step, how many stand to be beaten to pass it; null
   * otherwise (decision 5, 2026-12-04: drawn only once the last wave is in). It shows state, never time. `coming` and
   * `onFall`: who a module still brings in (mechanic.ts, the hooks of those names).
   */
  readonly fightThrough: { readonly standing: number; readonly coming?: number; readonly onFall?: number } | null;
  /**
   * Why beating everybody who stands now closes nothing, in an ordinary case that has a way through by fighting: one of them
   * is never yours to hit, one gets up again, or somebody is still to come. Absent where it closes the case, and where
   * there is no such way.
   */
  readonly fightWaits?: "untouchable" | "rises" | "comes";
  /**
   * On Hard, in an act where some cases close only after the swings that are coming (content CaseDef `lastBlows`): whether they
   * still land as this one's last step fills, or filling it stops them. Absent where a case that closes always stops them.
   */
  readonly lastSwings?: "land" | "stop";
  /**
   * The foes whose fall alone wins the fight, where a module's rules end it before every foe falls (mechanic.ts
   * `fellToWin`; last-train's Company Town): the goal line names them in place of a count. Absent when none.
   */
  readonly fellToWin?: readonly EnemyUid[];
  /** What wins the fight in a module's own words, where it is neither a clear room nor a foe's fall (mechanic.ts `wonWhen`): the goal line is this. Absent when none says so. */
  readonly wonWhen?: string;
  /** Rules 30, 183: the case's steps in their beats; only the open beat's unfilled steps take progress (rule 31). */
  readonly beats: readonly BeatView[];
  /**
   * Rule 28 (ruling 10, 2026-12-04): the symbols (rule 1's order) and wilds held for later steps, placed when the
   * next beat opens. They count toward no step's pips until then.
   */
  readonly held: { readonly symbols: readonly Sym[]; readonly wilds: number };
  /** Symbols of a relic's that wait for the first card you play or the turn's end to go on the case; absent with none. */
  readonly given?: readonly { readonly relic: RelicId; readonly name: string; readonly n: number }[];
  /** The step marked to go first (query.ts `firstStep`); absent with none marked. */
  readonly first?: StepKey;
  /** Rules 41-43: the optional step, with its printed reward ("sets *cufflink*") and the same as parts. */
  readonly optional: OptionalStepView | null;
  /** Rules 60-61: the rival's meter. */
  readonly meter: MeterView | null;
  /** So many of the coming cards (`window`, the next first) lie face up now (content CaseDef.faceUp); absent for a case that lays none out. Those somebody plays as this turn ends are the plan's to name (plan.ts PlanActor `plays`). */
  readonly faceUp?: number;
  /** The case's windows in the picture, in order, true while lit (content CaseDef.windows); absent for a case with none. */
  readonly windows?: readonly boolean[];
  /**
   * A paused effect's choice: a scry to answer (rules 86-90), or cards of the hand still to put on top (V12) or Exhaust
   * (V13). A scry shows `window` (the window as it stands, as `window` above) and the cards it `revealed`, in the order
   * revealed; their default places are the window's cards first, in order, then the revealed ones, which is where they
   * lie now. `shuffledAt` is the index in `revealed` of the first card revealed after the scry shuffled the discard
   * pile in (rule 90), or null. Its answer (`scryPlace`) is any order of any of these cards; the rest are discarded.
   * `by` is the card whose text scries, being played or a Habit in play, so its words can be read while the cards
   * are arranged ("If your window holds 4 or more cards"); null when a relic or anything else scries (scry look,
   * defect 3, 2026-12-06). `draws`: how many of the first in that order come into the hand at once, for what scries
   * draws them next (Snoop); absent for none. `take`: the scry's answer is the one card it takes into the hand (state.ts Choice).
   * A choice a module's word asked for (mechanic.ts `handChoice`) carries the word and how the
   * module says it (`own`), for what becomes of the card is the module's; absent, the chassis's Exhaust.
   * With `list` its cards lie elsewhere than in the hand.
   */
  readonly pending:
    | { readonly choice: "scryPlace"; readonly window: readonly CardView[]; readonly revealed: readonly CardView[]; readonly shuffledAt: number | null; readonly by: CardView | null; readonly draws?: number; readonly take?: 1 }
    | HandChoiceView
    | null;
  /** V34f (Smoked Glasses): enemy intents are not shown (each enemy's `intent` is null) and are left out of `incoming`; the Scene's still shows. */
  readonly intentsHidden: boolean;
  /**
   * A case that pays by how it ends (content `CaseDef.pays`): what it would pay closing as the room stands now, and every
   * way it can. `byDeed`: which it will be is settled by what closes it, so `now` says nothing yet.
   */
  readonly paying?: { readonly now: PayingView; readonly ways: readonly PayingView[]; readonly byDeed?: true };
  /** What each module shows of its state (mechanic.ts observe), by module id; absent when none shows anything. */
  readonly mech?: Readonly<Record<string, Json>>;
  /** Each module's lines for the text game (mechanic.ts narrate of its view), in the modules' order; absent when none has any. */
  readonly mechLines?: readonly string[];
  /**
   * The chassis's parts this game does not use (X4b; chassis.ts unusedParts): energy without a pool, Drunk, the spend
   * limit. A screen leaves each out; their fields above still read 0. Absent when the game uses every one (the first game).
   */
  readonly unused?: readonly ChassisPart[];
  /** V11: "Next turn: draw 1 card", one per stored effect, until it happens. */
  readonly nextTurn: readonly string[];
  /** What blows took of you and you do not feel yet (EncounterState `late`): `due` as this turn ends, `waits` as the next one does. Absent for none. */
  readonly late?: { readonly due: number; readonly waits: number };
  /** You mean to sleep on it: with none of the spend limit used as the turn ends, the next counts twice what this names. Absent while you do not. */
  readonly sleepsOn?: CountsTwice;
  /** You slept on it, and this counts twice this turn; the symbols of your cards stand on them twice. Absent for nothing. */
  readonly twice?: CountsTwice;
  /** V16: "Your next card has Both" while the marker is set. */
  readonly nextPlayHasBoth: boolean;
  /** Rule 7: the Both cards played this turn, whose symbols are spent at the end of the turn. */
  readonly bothSpends: readonly CardView[];
  /** The symbols of each card spent in the middle of this turn over the limit: they are on the case already, and count for the Hunch and the bad hand at the turn's end. */
  readonly early?: readonly (readonly CardSymbol[])[];
  /** Rule 160: the cards played this turn against the limit ("Plays this turn: 20 of 30"), shown only from economy.playsPerTurn.shownFrom plays on; null before. */
  readonly plays: { readonly played: number; readonly limit: number; readonly text: string } | null;
  /** V34e: the energy you would keep if you ended your turn now, or null where a turn's end takes it all. */
  readonly energyCarry: number | null;
  /**
   * Rule 154: what the coming enemy turn will do to you if you end your turn
   * now: the shown hits of the enemies that live to act and of the Scene;
   * `afterBlock` lets your Block, as it stands when each hit lands, absorb the
   * hits (Block gained at the end of your turn or during the enemy turn counts).
   */
  readonly incoming: {
    /**
     * The health END TURN costs, whatever takes it (engine/forecast.ts `TurnForecast.lost`): what the button says, with
     * "at least" where `least` is set. Below 0 where she ends up with more. Where the module has an end of the
     * turn ready (mechanic.ts `EndTurnPayloads.ready`), it is that one's; `total` and the rest are of a turn ended with
     * nothing chosen.
     */
    readonly lost: number;
    readonly total: number;
    readonly afterBlock: number;
    /** The same by who deals it (null: the Scene), in the order the hits land, so Block takes from the first. */
    readonly bySource: readonly { readonly actor: EnemyUid | null; readonly total: number; readonly afterBlock: number }[];
    /** The part of it the cards you still hold do as your turn ends (engine/held.ts), before anyone acts, in hand order. Absent with none. */
    readonly fromHand?: readonly { readonly card: CardUid; readonly total: number; readonly afterBlock: number }[];
    /** The hits as your turn ends, before anyone acts, that no held card deals (plan.ts `early`), which `total` and `afterBlock` leave out. Absent with none. */
    readonly early?: { readonly total: number; readonly afterBlock: number };
    /** What blows take of you a turn late (plan.ts `late`). Absent where nothing waits. */
    readonly late?: { readonly now: number; readonly then: number };
    /** The run's money that goes in place of health (plan.ts `gold`): that part of the hits is not in `afterBlock`. Absent for none. */
    readonly gold?: number;
    /** What of it cannot be known, and why (plan.ts): a hidden intent (V34f), a card you have not seen met at the end of your turn, a pick not yet rolled. Empty: the numbers are what lands. */
    readonly unknown: readonly PlanUnknown[];
    /** What is not known only adds to `lost` (plan.ts `EndTurnPlan.least`): "at least". Absent, with something unknown, where it can come out lower too. */
    readonly least?: true;
  };
};

export type LeadView = {
  readonly lead: LeadId;
  readonly title: string;
  readonly text: string;
  readonly hints: readonly Sym[];
  readonly routes: readonly string[];
  /** The last day it is open, as its arrival said and as going cold reads it. */
  readonly lastDay: number;
  /** `LeadInfo.behind`, where there is one: the days it is open that another lead's following takes, left so long. */
  readonly behind?: LeadInfo["behind"];
  readonly reward: string;
  /** `reward` as data (rules 100, 118): one entry per different pay of its routes, for the board's coin, card and relic. */
  readonly pays: readonly LeadPay[];
  /** What each of its `routes` pays, in their order, the best way first, where they don't pay alike (`LeadInfo.routePays`). */
  readonly routePays?: LeadInfo["routePays"];
  readonly cold: string;
  /** `cold` as data (rules 115, 118, 120): never, vanishes, sours, or its consequence and the later cases that read it. */
  readonly goesCold: LeadCold;
  readonly redPencil: boolean;
  readonly soured: boolean;
  /** Rule 122: the titles of the other open leads that lead to one of its cases, which can be played only once. */
  readonly sameCase: readonly string[];
  /** Rule 116: the lead tomorrow's new lead pushes off the board if the board is still full then. */
  readonly pushedOutNext: boolean;
  /** The hot tip's elite: open today only, a follow-up that vanishes if it is not followed. Absent on every other lead. */
  readonly tip?: true;
  /** The kind of lead it is: its stamp and its one line. */
  readonly job?: JobView;
  /** The title of the lead it is joined to: follow either and the other goes cold. Absent once that one is gone. */
  readonly joined?: string;
  /**
   * Rule 190 (STORY 8.2): the piece its case would give if it closed today and the kit would take it, `from` the case,
   * `elite` its tier's; absent otherwise. A split lead's: its first route's.
   */
  readonly find?: LeadFindView;
  /** It leads to a harder fight: the act's elite lead, or a case of the elite tier on any route (BRIEF 5.24). Absent otherwise. */
  readonly harder?: true;
  /** What waits there today, for a hard case: read off the fight itself as it would start this day. */
  readonly ready?: ReadyView;
};

/** A kind of lead as its card shows it: the stamp, the line, and how many more of them there are than the case alone would send. */
export type JobView = { readonly id: JobId; readonly name: string; readonly says: string; readonly more: number };

/** How ready a hard case is if it is walked into today, before anyone goes in. */
export type ReadyView = {
  /** How many are in the room by the first turn anybody acts. */
  readonly people: number;
  /** What that turn does to a man who stands and takes it. */
  readonly blow: number;
  /** The one the case is about: his name, his health today, and what it is tomorrow where the day adds to it (content `CaseDef.grows`). */
  readonly who: { readonly name: string; readonly health: number; readonly tomorrow: number };
};

export type DoorView = { readonly name: string; readonly by: string; readonly says?: string; readonly price: number; /** What he sells, in words. */ readonly gets: string; readonly key: string | null; readonly card?: CardFaceView; readonly relic?: ReturnType<typeof relicView>; /** What he sells as a picture, where it is neither. */ readonly shows?: DoorDef["shows"]; /** Who owes you one for it: what he does is told before it is paid for. */ readonly owes?: FavorView };

/** What a won fight heals, and the share of max HP a Rest does. */
export type HealsView = { readonly afterCase: number; readonly rest: Bps };

export type BoardView = {
  readonly view: "board";
  readonly leads: readonly LeadView[];
  readonly offDutyLeft: number;
  /**
   * Rule 109 (the maintainer's ruling 22, 2026-12-04: "Days off are earned"): why no off-duty action may be taken today
   * though some are left, as the board says it ("no day off until you have followed a lead after the cold open"); null
   * when one may, or none is left.
   */
  readonly offDutyNot: string | null;
  /** Rule 109 (ruling 22): how many of the off-duty actions left can still be taken this act, each as soon as the rule allows, with the leads that have to be followed on the days between. */
  readonly offDutyUsable: number;
  /** The leads that cost a day off if followed today: fewer could still be taken after than now. */
  readonly offDutyLosers: readonly LeadId[];
  /**
   * Rule 110: the HP Rest would heal today (30% of max HP rounded down, no more than is missing; 0 at full HP), whether
   * or not Rest may be taken today, so a client shows Rest's heal without stepping the engine (loops-verify gap 2).
   */
  readonly restHeals: number;
  /**
   * On the first day of an act from which on a won fight heals less than in the act before: what one heals from here on, and
   * the share of max HP a Rest does, both with the relics' changes (words.ts `healsFromHere` says it). Absent on every other day.
   */
  readonly heals?: HealsView;
  /** Rules 120 and 132: the one lead that must be followed today, and the rule that makes it so; null on a free day. */
  readonly mustFollow: { readonly lead: LeadId; readonly rule: 120 | 132 } | null;
  /** The game gives no days off (an act's allowance is 0, rule 109): the board names none. Absent when it gives some. */
  readonly noDaysOff?: true;
  /**
   * The modules' acts between fights (mechanic.ts HubActs, X4b; delve's forge), each by its action's key with the
   * module's name and price for it; none ends the day. Absent for a game whose modules offer none.
   */
  readonly hub?: readonly HubView[];
  /** Somebody in the office (content `Callers`), who waits for one of his answers before a lead can be picked; `key` null: it cannot be paid for. */
  readonly caller?: { readonly name: string; readonly by: string; /** The painting of his place, where it is not the player's own room. */ readonly at?: string; readonly says?: string; readonly ways: readonly { readonly label: string; /** What it costs, "" for nothing. */ readonly pays: string; readonly gets: string; /** What comes of it another day. */ readonly later?: string; /** Who owes you one for it. */ readonly owes?: FavorView; readonly key: ActionKey | null }[] };
  /**
   * Who stands at the office door today with one thing to sell (content `Door`), and it, as a card's face or a relic where
   * it is one; `key` buys it, null while there is not the gold for it. He waits for no answer.
   */
  readonly door?: DoorView;
  /** Whom one can ask for a kind of card today (content `Informant`), what the next word costs, and the words. */
  readonly informant?: InformantView;
  /** The modules' settings (mechanic.ts Settings), taken by key and never listed in `legal`. Absent where none is listed. */
  readonly settings?: readonly SettingView[];
  /**
   * What lies ahead in the act, so a route through it can be planned (BRIEF 5.27, the owner's golden rule; ask delve
   * T7-map-gate-zero): the lead board's own map. Absent on a run travelled on a map, whose `run.map` shows it.
   */
  readonly ahead?: AheadView;
};

/**
 * What lies ahead of a lead board's day, in the engine's own terms (BRIEF 5.27: "you can see roughly what's ahead ... so
 * you can basically plot your way out through the act"): today and the act's last day, and each day still to come
 * whose fight the rules fix. What each lead on offer leads to is its own `LeadView` (its last day, its pay, `harder`).
 */
export type AheadView = {
  readonly day: number;
  /** The act's last day, its boss's (rule 107). */
  readonly lastDay: number;
  /** The days to come whose fight the rules fix, in day order; the boss's last. */
  readonly days: readonly AheadDay[];
  /** The two the act is about, as this run was dealt them (run/deal.ts), known from its first day: its boss, and its midpoint until it is closed. */
  readonly people: { readonly boss: AheadPerson; readonly midpoint: AheadPerson | null };
};

/**
 * Somebody the act holds in store: the case, the title it goes by, the one it is about, the day it comes to the board (a
 * midpoint) or is fought (the boss), and the symbol his case asks for most, as a lead's hint has it (rule 113): null
 * where it names none, and while the run may still change it (run/days.ts `bossHint`).
 */
export type AheadPerson = { readonly case: CaseId; readonly title: string; readonly who: { readonly enemy: EnemyId; readonly name: string } | null; readonly day: number; readonly hint: Sym | null };

/**
 * A day to come whose fight the rules fix: `late`, the act's late case on the day before the boss (rule 107); `midpoint`,
 * the act's midpoint, which must be followed by this day (rule 120); `harder`, on Hard the act's first harder fight, which
 * must be followed by this day (rule 132); `boss`, the act's boss by the form its flags choose now (rule 105). `name`:
 * the case's name, or the lead's title for a lead that must be followed.
 */
export type AheadDay = { readonly day: number; readonly kind: "late" | "midpoint" | "harder" | "boss"; readonly name: string; readonly case: CaseId };

/** The lead board's map of the act ahead (`BoardView.ahead`). */
export function aheadView(game: Game, run: RunState): AheadView {
  const act = actDef(game, run);
  const lastDay = game.content.economy.daysPerAct;
  const open = new Set(run.leads.map((l) => l.lead as string));
  const days: AheadDay[] = [];
  const caseOf = (lead: LeadDef): CaseId => (lead.target.kind === "case" ? lead.target.case : lead.target.routes[0].case);
  const mid = leadDef(game.content, act.midpoint);
  const boss = bossCase(game, run);
  if (open.has(act.midpoint)) days.push({ day: lastFreeDay(game, run), kind: "midpoint", name: mid.title, case: caseOf(mid) });
  const first = act.elites[0];
  if (run.difficulty === "hard" && first !== undefined && open.has(first)) days.push({ day: firstEliteBy(game, run), kind: "harder", name: leadDef(game.content, first).title, case: caseOf(leadDef(game.content, first)) });
  if (act.lateCase !== undefined) days.push({ day: lastDay - 1, kind: "late", name: caseDef(game.content, act.lateCase).name, case: act.lateCase });
  days.push({ day: lastDay, kind: "boss", name: caseDef(game.content, boss).name, case: boss });
  const midCase = caseOf(mid);
  return {
    day: run.day, lastDay, days: days.filter((d) => d.day >= run.day).sort((a, b) => a.day - b.day),
    people: {
      boss: { case: boss, title: caseDef(game.content, boss).name, who: whoItIsAbout(game, boss), day: lastDay, hint: bossHint(game, run) },
      midpoint: caseIsPlayable(game, run, midCase) ? { case: midCase, title: mid.title, who: whoItIsAbout(game, midCase), day: MIDPOINT_DAY, hint: oneHint(game, casesOfLead(game, mid.id)) } : null,
    },
  };
}

/**
 * The one a case is about: of its people, who comes in first, who comes later and whom a step wants beaten, the one with
 * the most health. Null for a room with nobody in it. Regression (a newcomer, 2026-12-28): the last case of Act 3 stood on
 * the map as Caspar Lund, who is in it only for one who let him go; Ashworth, who comes in through the glass, is it about.
 */
export function whoItIsAbout(game: Game, id: CaseId): { readonly enemy: EnemyId; readonly name: string } | null {
  const def = caseDef(game.content, id);
  const wanted = caseSteps(def).flatMap((s) => s.goals).flatMap((g) => (g.goal === "defeat" && typeof g.enemy === "string" ? [{ enemy: g.enemy, cast: null }] : []));
  let best: { readonly enemy: EnemyId; readonly name: string } | null = null;
  let most = 0;
  for (const slot of [...caseSlots(def).filter((s) => s.ifFlag === undefined && s.ifFists === undefined), ...wanted]) {
    const def = game.content.enemies[slot.enemy];
    if (def === undefined || def.hp <= most) continue;
    most = def.hp;
    best = { enemy: slot.enemy, name: slot.cast?.cast === "fixed" ? slot.cast.name : def.name };
  }
  return best;
}

/** One act a module offers between fights, as the board and the reward screen show it; `gives`, what taking it makes, `instead`, one of the choices of the stop stood on, and `leave`, one that may be left (HubOffer). `worth`: for the sim's players, never shown. */
export type HubView = { readonly key: ActionKey; readonly by: string; readonly name: string; readonly price: string; readonly gives?: string; readonly instead?: true; readonly leave?: { readonly worth: number }; readonly worth?: number; readonly heals?: HubHeal };

/**
 * One setting a module lists between fights (mechanic.ts Settings; ask T3-settings), as the screens show it: taken by its
 * key through `legalAction` and `step`, never in `legal`. `now`: what it stands at, `over`: what holds of it and those after it (SettingOffer).
 */
export type SettingView = { readonly key: ActionKey; readonly by: string; readonly name: string; readonly now?: string; readonly over?: string };

export type RewardView = {
  readonly view: "reward";
  /**
   * The modules' acts between fights, offered here too (T5 r1 finding F2): the reward screen follows every fight won, so
   * what a fight paid can be spent before the next one, the boss and the next act's first fight included. None ends the
   * choice. Absent for a game whose modules offer none.
   */
  readonly hub?: readonly HubView[];
  /** The modules' settings (mechanic.ts Settings), taken by key and never listed in `legal`. Absent where none is listed. */
  readonly settings?: readonly SettingView[];
  /**
   * The choice is the run's own first choice (content `FirstChoice`), not a fight's reward: a client titles it so, before
   * the first fight or after the first fight's rewards. Absent for every other choice.
   */
  readonly opening?: true;
  /** Who gave it, where it is a caller's gift (content `Callers`) and no fight's pay: his name and his portrait. */
  readonly from?: { readonly name: string; readonly by: string; /** The word they were asked for by (content `Informant`), by its id. */ readonly asked?: string };
  readonly choice:
    /**
     * `take`: the choice is an elite's take (rule 100; teeth), named by the case: "Big Sal's take". Null for any other
     * card choice. `pass`: what passing it pays if pressed now (rewards.ts `passPay`), exactly; absent where it gains
     * nothing.
     */
    | { readonly choice: "card"; readonly options: readonly OfferedFaceView[]; readonly take: string | null; /** How many of them go in the deck, where a case paid more than one. */ readonly picks?: number; /** A page of the draft a run opens with, and how many pages come after it. */ readonly draft?: { readonly after: number }; /** One take takes them all. */ readonly all?: true; /** As many as he likes may be taken, one after another, till he goes on (`skipCard`); so many are. */ readonly any?: number; /** The optional step paid them, beside the case's own. */ readonly beside?: true; /** They are the run's own: the one taken stays and the rest go, and it cannot be passed. */ readonly own?: true; readonly pass?: PassPay }
    /**
     * Rule 100 (ruling 23): an elite case's relic, one of two; rule 101: a boss's, one of three; a prize stop's on a map
     * (content `StopDoes` prize). Each may be left (`leaveRelic`).
     */
    | { readonly choice: "eliteRelic" | "bossRelic" | "prizeRelic"; readonly options: readonly { readonly relic: RelicId; readonly name: string; readonly text: string }[]; readonly picks?: number; readonly draft?: { readonly after: number } }
    /** What a prize stop holds, one of which is taken (content `StopDoes` prize `oneOf`), the `at`-th by `takeThing`. */
    | { readonly choice: "thing"; readonly options: readonly ThingView[] };
};
export type ThingView =
  | Exclude<ThingOffer, { gives: "card" | "relic" | "exhibit" | "lead" }>
  | { readonly gives: "card"; readonly card: OfferedFaceView }
  | { readonly gives: "relic"; readonly relic: RelicId; readonly name: string; readonly text: string }
  | { readonly gives: "exhibit"; readonly flag: FlagId; readonly name: string; readonly text: string; /** Who owes you one for it. */ readonly owes?: string }
  | { readonly gives: "lead"; readonly lead: LeadView };

/** The relics a reward page offers; none where it offers cards or a prize stop's things. */
export const relicsOffered = (c: RewardView["choice"]): readonly { readonly relic: RelicId; readonly name: string; readonly text: string }[] => (c.choice === "card" || c.choice === "thing" ? [] : c.options);

/** What an action pays by passing a card on the page it was taken from: that page's own `pass`, or null for any other action. */
export const passPaid = (before: Pick<Observation, "screen">, action: Action): PassPay | null =>
  action.t === "skipCard" && before.screen.view === "reward" && before.screen.choice.choice === "card" ? (before.screen.choice.pass ?? null) : null;

/** A card for sale at the Fence, on either shelf. */
/** `full`: what it would cost, where it is sold at half price. `with`: the card on its tray, which comes with it (content `FenceDef.trays`). */
export type FenceCardView = { readonly card: CardFaceView; readonly price: number; readonly full?: number; readonly with?: CardFaceView; readonly sold: boolean };
export type FenceRelicView = { readonly relic: RelicId; readonly name: string; readonly text: string; readonly price: number; readonly full?: number; readonly with?: CardFaceView; readonly sold: boolean };

export type FenceView = {
  readonly view: "fence";
  readonly cards: readonly FenceCardView[];
  /**
   * The second shelf (content `Fence.secondShelf`, LN538): cards only the Fence sells, which no fight offers, bought with
   * `buyCard` as the first shelf's are. Absent where the game's Fence has none.
   */
  readonly secondShelf?: readonly FenceCardView[];
  /**
   * The first shelf is traded for (content `FenceDef.trade`; run/fence.ts `tradeWorth`): its cards carry no price and
   * stand at the found tier until a card is given for one. `starter`: the money a starting card needs on top. Absent
   * where that shelf is sold for money.
   */
  readonly trade?: { readonly starter: number };
  readonly relics: readonly FenceRelicView[];
  readonly removalPrice: number;
  readonly removalUsed: boolean;
  /** This shop takes no card out (content `FenceDef.removal`): the page then lists no removal at all. Absent where it does. */
  readonly noRemoval?: true;
  /**
   * The cards of the deck whose last copy the removal never takes (content `kept`), each named once, so the shop's page
   * says why (beast promise 14; T5 r5 triage: the text game's shop said nothing of them). Absent where the deck holds none.
   */
  readonly kept?: readonly string[];
  /**
   * The acts of the modules listed at the Fence (mechanic.ts `HubActs.atFence`; ask T3-button-screens), none leaving it.
   * Absent where no module lists one here.
   */
  readonly hub?: readonly HubView[];
  /** The modules' settings (mechanic.ts Settings), taken by key and never listed in `legal`. Absent where none is listed. */
  readonly settings?: readonly SettingView[];
};

/** `upgrades`: the upgraded face of each card Study can upgrade now, so the choice needs no wiki. */
/**
 * `does`: what a pick does in place of an upgrade, and then `upgrades` lists the cards it can be done to as they are;
 * "letGo": which of those who owe you one goes (RunView.favors); "leavePiece": which of `pieces` stays behind. `paid`: a case paid the work, so it takes no day.
 */
/** `back`: finishing before a card is made better goes back to the stop's choices, or to the things the work is one of (StudyScreen.back); absent otherwise. */
export type StudyView = { readonly view: "study"; readonly left: number; readonly upgrades: readonly CardView[]; readonly back?: true; readonly does?: DeckWork | "letGo" | "leavePiece"; readonly pieces?: readonly LeavingPieceView[]; /** For a card taken out: `FenceView.kept`. */ readonly kept?: readonly string[]; readonly paid?: true; /** The money each pick costs. */ readonly costs?: number; /** Only the cards still in the hand as the case closed. */ readonly held?: true };
/** One of the pieces of which a full kit leaves one behind: the symbol it goes with, what it does in the last case, and, on the one that has just come, what leaving it pays. */
export type LeavingPieceView = KitPieceView & { readonly symbol: Sym; readonly pays?: number };
/** `ending`: a won run's ending, the pictures the last act's ending chose (run-whole.md R9); empty when lost or none. */
export type OverView = { readonly view: "over"; readonly result: "won" | "lost"; readonly ending: readonly EndingPanel[] };

export type ScreenView = EncounterView | BoardView | RewardView | FenceView | StudyView | OverView;

export type RunView = {
  readonly act: ActNo;
  readonly day: number;
  readonly difficulty: Difficulty;
  /**
   * The named tuning the run plays under (tunings.ts, BRIEF 5.11), for the top bar: its name, its title ("Extra
   * loose") and whether it is the game's default; for a deal (deals.ts), its face. Null for a game with no named tunings.
   */
  readonly tuning: { readonly name: string; readonly title: string; readonly isDefault: boolean; readonly deal?: string } | null;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  /** `off`: somebody has tagged it, and it does nothing in this fight. `waits`: so many symbols lie with it that fitted nothing, until another does (`misfitsMatch`). */
  readonly relics: readonly { readonly relic: RelicId; readonly name: string; readonly text: string; readonly off?: true; readonly waits?: number }[];
  readonly deck: readonly CardView[];
  readonly flags: readonly FlagId[];
  /** How many ordinary cases the run has closed with its fists (RunState `byFists`); absent for none. */
  readonly byFists?: number;
  /** What was promised for an answer at the office, kept or still open, in order (run/callers.ts); absent when nothing was. */
  readonly promises?: readonly PromiseView[];
  /** The run's last fight is won, and he is asked whether he goes on to this one (state.ts `RunState.onward`): the ways are the board's `hub`. Absent at every other time. */
  readonly onward?: CaseId;
  /** Rule 103: what each of the game's flags records, by id, so a printed *flag* (a reward, a rival's result, a flag just set) can be read. */
  readonly flagMeanings: Readonly<Record<string, string>>;
  /** What each person this run has not stood before is called, by id (content `PersonDef.unmet`); absent when there is none. */
  readonly strangers?: Readonly<Record<PersonId, string>>;
  /** The names a game gives its flags for the player (FlagDef.name), by id; absent when it names none. */
  readonly flagNames?: Readonly<Record<string, string>>;
  /** What the player carries of the modules' run state, beside the gold ("ore: 5 bluesilver"; mechanic.ts carriedOf). Absent when nothing. */
  readonly carried?: readonly string[];
  /**
   * The act's map, for a run travelled on one (content `map`; run/map.ts `MapView`): every stop's kind and every path,
   * where the player stands and may go, on every screen. Absent on the lead board.
   */
  readonly map?: MapView;
  /** Who owes you one, the oldest first, and what each does tonight; absent when nobody does. */
  readonly favors?: readonly FavorView[];
  /** A hot tip of his comes onto the board as this day ends (ops/tip.ts). */
  readonly tip?: true;
  /** Rule 189: the kit, in the order its pieces went in; present, possibly empty, in the act that keeps one, from its day 1; absent before. */
  readonly kit?: readonly KitPieceView[];
};

export type Observation = {
  readonly run: RunView;
  readonly screen: ScreenView;
  readonly legal: readonly LegalAction[];
  /**
   * Each legal end of the turn's name, by its key: the defining module's name for its payload ("spend Jab #2 + Duck
   * #3", mechanic.ts EndTurnPayloads.name), so a screen built from the observation alone can name it. Absent when no
   * end of the turn is legal.
   */
  readonly endTurnNames?: Readonly<Record<string, string>>;
  /**
   * What each legal play of a fight names besides its card and its foe ("on Bosun", "young"), and each act of a fight
   * whole, in the module's words, by the action's key (mechanic.ts Plays.name, Acts.name). Absent when none does.
   */
  readonly playNames?: Readonly<Record<string, string>>;
  /**
   * The game's words and statuses, which the text game (protocol) names things by. `observe` always gives both; an
   * observation built by hand may leave them out, and then reads the chassis's words and the classic four.
   */
  readonly words?: Words;
  readonly statuses?: StatusTable;
};

/** A kit piece as the screens draw it (rules 189-193): its picture the find's, else its kind's `piece/<kind>`. */
export function kitPieceView(game: Game, run: RunState, p: KitPiece): KitPieceView {
  const { picture, ...rest } = p;
  return { ...rest, picture: picture ?? `piece/${p.kind}`, says: pieceUseSaid(pieceUse(game, run, p.kind)) };
}

/** The full kit's pieces and the one that has come, of which one stays behind (rule 190), the new one last. */
const leavingPieces = (game: Game, run: RunState, piece: FoundPiece): readonly LeavingPieceView[] =>
  piecesToLeave(run, piece).map((p) => ({ ...kitPieceView(game, run, p), symbol: p.kind === "book" ? "book" : KIND_SYMBOL[p.kind], ...(p === piece ? { pays: REFUSED_FIND_GOLD } : {}) }));

/**
 * Rule 190 on a lead (STORY 8.2): the piece its case (a split lead's first route's) would give if it closed today and
 * the kit would take it; nothing when the kit would refuse it, or outside the act that keeps the kit.
 */
function leadFind(game: Game, run: RunState, def: LeadDef): { readonly find?: LeadFindView } {
  if (!actKeepsKit(game, run)) return {};
  const target = def.target.kind === "case" ? def.target.case : def.target.routes[0].case;
  const deal = dealFind(run.kit ?? [], caseDef(game.content, target));
  if (deal === null || "refused" in deal) return {};
  return "choose" in deal ? { find: { ...kitPieceView(game, run, deal.choose), full: true } } : { find: kitPieceView(game, run, deal.piece) };
}

/** What gave a step its start, as the step names it (rules 105, 141): a flag's name, else its meaning; a held piece's name. */
function startName(game: Game, run: RunState, src: StartSource): string {
  if ("relic" in src) return relicDef(game.content, src.relic).name;
  if ("piece" in src) return (run.kit ?? []).find((p) => p.kind === src.piece)?.name ?? src.piece;
  const def = game.content.flags[src.flag];
  return def?.name ?? def?.meaning ?? src.flag;
}

/**
 * Where the room acts as the open beat shows it (SceneDef.at, authored on the case's first picture): flipped left to
 * right in a beat whose picture is the other shot of the case's own (`Place.mirror` differs), as the plate is. Screen's
 * ask (Her Mark 4c): the Ashworth House's glass stands behind Augie in beat 2's reverse shot, not over the stair.
 */
function sceneMark(kase: CaseDef, open: number): Mark | null {
  const at = kase.scene.at;
  if (at === undefined) return null;
  if (placeAt(kase, open).mirror === kase.place.mirror) return at;
  // A spot on the picture as a share of its width, which no rule reads: the screen draws it.
  return typeof at === "number" ? 1 - at : { x: 1 - at.x, lift: at.lift };
}

/** Rule 160 on the screen: null until the count reaches economy.playsPerTurn.shownFrom. */
function playsView(game: Game, played: number): EncounterView["plays"] {
  const { limit, shownFrom } = game.content.economy.playsPerTurn;
  return played < shownFrom ? null : { played, limit, text: `Plays this turn: ${played} of ${limit}` };
}

/** A log that records nothing: observing never changes state. */
const quietLog: EventLog = { enabled: false, emit() {}, open() {}, close() {}, take: () => [] };

/** Symbols as the case reads them: a symbolIsWild static (Little Black Book) on a relic shows as "wild". */
function relicWilds(game: Game, run: RunState): ReadonlySet<CardSymbol> {
  const wild = new Set<CardSymbol>();
  for (const r of run.relics) for (const m of relicDef(game.content, r).passives.statics) if (m.mod === "symbolIsWild") wild.add(m.symbol);
  return wild;
}

/** What a card in the hand costs now; null for one that has no cost. */
function costInHand(es: EncSim, uid: CardUid): number | null {
  const face = faceNow(es, uid);
  return face === null || !hasEnergyPool(es.game) || face.keywords.includes("unplayable") ? null : playCost(es, uid, face);
}

/** What a face costs to play in this game: null for Junk, for a card that cannot be played, and for every card of a game with no energy pool (X4b). `held`: by the relics somebody holds (`mechCardCost`); absent, as printed. */
function faceCost(game: Game, def: CardDef, upgraded: boolean, held?: readonly string[]): number | null {
  if (def.type === "junk" || !hasEnergyPool(game)) return null;
  const face = upgraded ? def.upgraded : def.base;
  if (face.keywords.includes("unplayable")) return null;
  const cost = priceOf(game, face.cost);
  return held === undefined ? cost : mechCardCost(game, def, upgraded ? 1 : 0, cost, held);
}

/** Printed faces by game and card, both sides: a card's printed text reads no run and no case. */
const printed = new WeakMap<Game, WeakMap<CardDef, { readonly from: PrintedFace; readonly to: PrintedFace }>>();

/** The upgraded face's foot, where it is not the base's. */
const newSymbols = (def: CardDef): Pick<PrintedFace, "symbols"> => (def.type === "junk" || def.upgraded.symbols === undefined ? {} : { symbols: faceSymbols(def, 1) });

function upgradeOf(game: Game, def: CardDef): CardFaceView["upgrade"] {
  let byDef = printed.get(game);
  if (byDef === undefined) printed.set(game, (byDef = new WeakMap()));
  let u = byDef.get(def);
  if (u === undefined) {
    const tc: TextCtx = { game, combat: null };
    u = { from: { cost: faceCost(game, def, false), text: cardText(tc, def, false) }, to: { cost: faceCost(game, def, true), text: cardText(tc, def, true), ...newSymbols(def) } };
    byDef.set(def, u);
  }
  return u;
}

/** What a card of a tier costs and is, where a module says it. */
const headAt = (game: Game, def: CardDef, tier: number, now?: CardNow): Pick<PrintedFace, "head"> => ((head) => (head === null ? {} : { head }))(mechCardHead(game, def, tier, now));

function faceViewOf(tc: TextCtx, def: CardDef, tier: number, symbols: readonly CardSymbol[], text: string = cardTextAt(tc, def, tier)): CardFaceView {
  const upgraded = tier > 0;
  return { card: def.id, name: def.name, type: def.type, rarity: def.rarity, cost: faceCost(tc.game, def, upgraded, tc.relics), ...(paysGold(tc.game) ? { paysGold: true as const } : {}), ...headAt(tc.game, def, tier, tc.now), symbols, upgraded, tier, tierMark: tierMark(tc.game, def, tier), text, upgrade: upgradePeek(tc.game, def, tier, tc.relics ?? tc.combat?.es.run.relics, tc.now) };
}

/**
 * What raising the card a tier changes, as printed: the chassis's base to upgraded face; for a card a module words
 * (X4b), its words at this tier and the next, up to the game's top tier.
 */
function upgradePeek(game: Game, def: CardDef, tier: number, held?: readonly string[], now?: CardNow): CardFaceView["upgrade"] {
  if (def.type === "junk") return null;
  const words = mechCardText(game, def, tier, held, now);
  if (words === null) return tier > 0 ? null : upgradeOf(game, def);
  if (tier >= topTier(game)) return null;
  const cost = faceCost(game, def, tier > 0, held);
  return { from: { cost, text: words }, to: { cost: faceCost(game, def, true, held), text: mechCardText(game, def, tier + 1, held, now) ?? words, ...headAt(game, def, tier + 1, now) } };
}

function cardViewOf(tc: TextCtx, uid: CardUid, def: CardDef, tier: number, symbols: readonly CardSymbol[], whose: Pick<CardView, "foes"> = {}): CardView {
  return { uid, ...faceViewOf(tc.now === undefined ? tc : { ...tc, now: { ...tc.now, card: uid } }, def, tier, symbols), ...whose };
}

/** A card on a page of the run's, not in the hand: what a count of the run's reads (rules.ts `CardNow`), with the fight under way where there is one. */
const pageNow = (run: RunState, fight: EncSim | null = null): CardNow => ({ run, fight, inHand: null });

/** A deck card outside an encounter (the run's deck list). `fight`: the fight under way, where the deck is read in one. */
function deckCardView(game: Game, run: RunState, uid: CardUid, wilds: ReadonlySet<CardSymbol>, fight: EncSim | null = null): CardView {
  const def = defOf(game, run, uid);
  const symbols = faceSymbols(def, run.deck[uid]!.tier).map((s) => (wilds.has(s) ? "wild" : s));
  const view = cardViewOf({ game, combat: null, relics: run.relics, now: pageNow(run, fight) }, uid, def, run.deck[uid]!.tier, symbols, run.deck[uid]!.foes === true ? { foes: true } : {});
  return fight === null ? view : { ...view, text: mechTextAlso(fight, uid, view.text) };
}

/** An offered card (reward or Fence) to the run: no uid until it is taken. */
export function offerView(game: Game, offer: CardOffer, wilds: ReadonlySet<CardSymbol>, run: RunState): CardFaceView {
  const def = cardDef(game.content, offer.card);
  const symbols = faceSymbols(def, offer.tier).map((s) => (wilds.has(s) ? "wild" : s));
  return faceViewOf({ game, combat: null, relics: run.relics, now: pageNow(run) }, def, offer.tier, symbols);
}

/** A card of a card choice, with the partner it comes with and the content's line on the two, if any. */
function pairView(game: Game, offer: RewardOffer, wilds: ReadonlySet<CardSymbol>, run: RunState): OfferedFaceView {
  const face = offerView(game, offer, wilds, run);
  if (offer.partner === undefined) return face;
  const says = game.content.firstChoice?.partners?.[offer.card]?.find((p) => p.card === offer.partner!.card)?.says;
  return { ...face, partner: offerView(game, offer.partner, wilds, run), ...(says === undefined ? {} : { says }) };
}

/** The faces that taking `card` from the open card choice brings: the card's and its partner's, if it has one; none where the choice offers no such card. */
export function facesTaken(obs: Observation, card: string): readonly CardFaceView[] {
  const s = obs.screen;
  const offer = s.view === "reward" && s.choice.choice === "card" ? s.choice.options.find((o) => o.card === card) : undefined;
  return offer === undefined ? [] : cardsTaken<CardFaceView>(offer);
}

/** The card whose text a paused scry runs (the paused frame on top of the stack), or null for a relic, an enemy and the like. */
function scrySource(pending: Pending, cview: (uid: CardUid) => CardView): CardView | null {
  const source = pending.stack.at(-1)?.ctx.source;
  return source?.src === "card" || source?.src === "habit" ? cview(source.card) : null;
}

/** What draws as soon as the scry is answered: the draws written straight after it, of a plain number. */
function drawsNext(pending: Pending): { readonly draws?: number } {
  const from = pending.stack.at(-1);
  let draws = 0;
  for (const op of from?.effect.slice(from.next) ?? []) {
    if (op.op !== "draw" || typeof op.n !== "number") break;
    draws += op.n;
  }
  return draws === 0 ? {} : { draws };
}

/**
 * A card in an encounter, with symbols after the statics in force (Habits
 * included). Its numbers: in the hand, what playing it now would do
 * (text/hand.ts); a Habit in play, what its passives do now; anywhere else,
 * it cannot be played now, so a count prints as its rule.
 */
function combatCardView(es: EncSim, uid: CardUid, where: "hand" | "habits" | "elsewhere"): CardView & Pick<HandCardView, "against" | "rule" | "less"> {
  const inst = es.run.deck[uid]!;
  const def = cardDef(es.game.content, inst.card);
  const symbols = effectiveSymbols(es, uid);
  const read = (s: EncSim): ReturnType<typeof handCardText> =>
    where === "hand" ? handCardText(s, uid) : { text: cardTextAt(combatTextCtx(s, uid, def, where), def, s.run.deck[uid]!.tier), against: [], rule: null, less: null };
  const said = (s: EncSim, t: string): string => mechTextAlso(s, uid, where === "hand" ? mechTextNow(s, uid, t) : t);
  const text = (s: EncSim): string => said(s, read(s).text);
  const struck = struckSymbols(es, uid);
  const now = read(es);
  const head = (s: EncSim): Pick<PrintedFace, "head"> => headAt(s.game, def, s.run.deck[uid]!.tier, { run: s.run, fight: s, inHand: where === "hand" ? uid : null, card: uid });
  const view = {
    uid,
    ...(inst.foes === true ? { foes: true as const } : {}),
    ...faceViewOf({ game: es.game, combat: null, relics: es.run.relics }, def, inst.tier, symbols, said(es, now.text)),
    ...(struck.length === 0 ? {} : { struck }),
    ...(now.against.length === 0 ? {} : { against: now.against.map((a) => ({ ...a, text: said(es, a.text) })) }),
    ...(now.rule === null ? {} : { rule: now.rule }),
    ...(now.less === null ? {} : { less: now.less }),
    ...head(es),
  };
  if (view.upgrade === null) return view;
  // Rule 11 in an encounter: the upgrade read the way this card reads now, before and after, so the peek's struck
  // numbers are the card's own (peek look, defect 1: a Strength-boosted Jab read 7 in hand and 6 struck in its peek).
  const up = upgradedCopy(es, uid);
  const handCost = (s: EncSim) => costInHand(s, uid);
  // Its foot too: a symbol a room has struck off this card (Forty Men at the Pay Window) is struck off its better side.
  const after = effectiveSymbols(up, uid);
  const foot = { ...(after.join() === symbols.join() ? {} : { symbols: after }), ...head(up) };
  return {
    ...view,
    upgrade: where === "hand" ? { from: { cost: handCost(es), text: view.text }, to: { cost: handCost(up), text: text(up), ...foot } } : { from: { cost: view.cost, text: view.text }, to: { cost: faceCost(es.game, def, true, es.run.relics), text: text(up), ...foot } },
  };
}

/** A line set for a later turn as the screen tells it: "Next turn: deal 24 damage to Knuckles Kilbane", whoever it lands on as things stand. */
function lineText(es: EncSim, line: DelayedEffect): string {
  const target = line.target === undefined ? null : standingOr(es, line.target);
  const says = clauses(later({ game: es.game, combat: { es, ctx: { source: line.source, target, subject: null, paired: false } }, voice: "you" }, line.effect), line.effect);
  const him = es.enc.enemies.find((e) => e.uid === target);
  return `Next turn: ${him === undefined ? says : says.replace(" damage", ` damage to ${him.cast ?? enemyDef(es.game.content, him.enemy).name}`)}`;
}

function combatTextCtx(es: EncSim, uid: CardUid, def: CardDef, where: "habits" | "elsewhere"): TextCtx {
  const ctx: EffectCtx = { source: { src: "card", card: uid, attack: def.type === "attack" }, target: null, subject: null, paired: false };
  return { game: es.game, combat: { es, ctx, countsUnknown: where === "elsewhere" } };
}

/** The encounter as it stands with `uid` upgraded: only the deck entry is new, so reading it is as cheap as reading `es`. */
function upgradedCopy(es: EncSim, uid: CardUid): EncSim {
  const run = es.state.run;
  const state: GameState = { ...es.state, run: { ...run, deck: { ...run.deck, [uid]: { ...run.deck[uid]!, tier: run.deck[uid]!.tier + 1 } } } };
  return encSim({ game: es.game, state, log: quietLog });
}

// ---------------------------------------------------------------------------
// Intents (rules 47 and 155: read from engine/forecast.ts, which ends the turn on a copy)


// ---------------------------------------------------------------------------
// The stage (rules 175, 184) and the room (rules 180-182)

function stageView(es: EncSim): StageView {
  const { game, enc } = es;
  const kase = caseHere(es);
  const open = openBeatIndex(enc.progress.beats);
  const augie = enc.stage.augie;
  const spot = stepStaging(kase, augie);
  const told = toldWave(enc);
  const filled = new Set(progressSteps(enc.progress).filter((s) => s.filled).map((s) => s.key));
  // Rule 179 (ruling 24): a told wave's figures are those fixed as its tell showed.
  const waiting: WaitingView[] = waitingSlots(
    kase,
    enc.waves.map((w) => w.came),
    (i) => waveSlotsAt(es, i),
  ).map((w) => ({ wave: w.wave, enemy: w.enemy, name: enemyDef(game.content, w.enemy).name, cast: w.cast, at: w.at, due: told === w.wave }));
  return {
    place: placeAt(kase, open),
    augie: { step: augie, at: spot.at, pose: spot.pose, faces: spot.faces ?? "right" },
    people: peopleIn(kase, open, (s) => filled.has(s)).map((p) => ({ who: p.who, name: personName(es, p.who), at: p.at, ...(p.figure === undefined ? {} : { figure: p.figure }) })),
    waiting,
    line: lineView(es, stageLine(kase, enc.stage.line)),
  };
}

/** Rule 175: the line the stage holds: the case's opening, a beat's or a step's. */
function stageLine(kase: CaseDef, line: EncounterState["stage"]["line"]): Line | null {
  if (line === null) return null;
  if (line === "opening") return kase.opening;
  return typeof line === "number" ? beatLine(kase, line) : stepLine(kase, line.step);
}

function lineView(es: EncSim, line: Line | null): StageView["line"] {
  const { game } = es;
  if (line === null) return null;
  const who = line.who;
  // The speaker key `augie` is the saves' and the content's; the name a screen shows is the game's word for its hero.
  const name = who.by === "augie" ? wordsOf(game).hero : who.by === "person" ? personName(es, who.person) : (who.cast ?? enemyDef(game.content, who.enemy).name);
  return { who, name, says: line.says, ...(line.narrated === true ? { narrated: true as const } : {}) };
}

function personName(es: EncSim, who: PersonId): string {
  const { content } = es.game, def = content.people[who];
  if (def === undefined) throw new Error(`unknown person ${who}`);
  return strangerNames(strangersTo(content, es.run, es.enc.caseId))[who] ?? def.name;
}


/**
 * Rules 39 and 180 to 182: what felling every enemy on the board now brings, by the engine's own kill path
 * (engine/encounter.ts settle) on a copy: each falls in turn, the case track settles first (a Defeat step fills, the
 * beat it opens takes the symbols held for it, ruling 10, and the case may close there), and once the last is down a
 * room still open brings its wave (engine/waves.ts checkCleared); each kill's triggers run before the next falls, and
 * what they fill or bring counts too.
 * Screen look 2, defect 1 (2026-12-04): this read only the waves, so the
 * Ragman alone with three keys held for the chute promised two Ragpickers, and his fall closed the case. The copy's
 * piles are redrawn from public information, as the forecast's are, so it reads nothing hidden. Null in a case with no
 * enemies (lint 19), once the encounter is over, and when the clear would close nothing and bring no one.
 */
function ifClearedView(es: EncSim, order: "listed" | "other" = "listed"): IfClearedView | null {
  const { enc } = es;
  const kase = caseHere(es);
  if ((kase.enemies.length === 0 && kase.waves.length === 0) || enc.outcome !== null) return null;
  if (neverYours(es)) return null;
  const state = cloneState(es.state, es.game);
  redrawPiles(state, SCREEN_SEED);
  const events: GameEvent[] = [];
  const log: EventLog = { enabled: true, emit: (e) => void events.push(e), open() {}, close() {}, take: () => [] };
  const sim = encSim({ game: es.game, state, log });
  sim.enc.pending = null;
  // What a clear brings, not whether the hero lives through it: a foe whose fall costs more health than is left
  // (last-train's herd) would leave the screen with no way to win on it.
  sim.run.hp = sim.run.maxHp;
  // Every enemy taken off as killed, left to right, the fight settled after each: a game that keeps a foe at 0 (ask
  // T3-zero-say) still reads what a clear brings. Each kill's 'Whenever an enemy is defeated' triggers run before the
  // next falls (rule 79), so what they do is part of what the clear brings: Gold Tooth's Fill on the last kill may fill
  // a step that closes the case or brings a wave. Only the last kill's meet the wave a clear brings (the doubled pool's
  // review, 2026-12-20: felled together, two enemies beside Mop the Floor sent both kills' hits onto the wave).
  // Down, as a blow leaves him: what a room does for a man beaten and not for one who left asks his health (Grudge Night's
  // brothers, 2026-12-23: the page promised the case passed, and the next one came in).
  for (const e of order === "listed" ? [...sim.enc.enemies] : sim.enc.enemies.toReversed()) {
    e.hp = 0;
    defeatEnemies(sim, [e.uid], "killed");
    drive(sim);
  }
  // It is a card of yours that fells the last of them, and with the first card you play goes down what a relic brought to
  // the case's start. Regression (Pruitt Against the Ashworth Trust, 2026-12-24): the Mayor's Rates in Print swore Nell in
  // behind the blow, a Masked Guest came for it, and the page had said that nobody would.
  es.game.rules.goals.layWaiting(sim);
  drive(sim);
  if (sim.enc.outcome === "victory") events.push({ e: "encounterEnded", result: "victory", way: wayOf(sim.enc), turn: sim.enc.turn });
  const cleared = clearedBy(es.game, events);
  if (cleared !== null && cleared.then === "passed") {
    // Rule 181 and the case's close (act1-tuned, 2026-12-07): what a close only by fighting sets is said where the
    // player chooses to fight, as the rival's result is, so Sorkin's warning to the Ragman (ruling 18) is on the screen.
    const flags = passFlags(kase.onClose);
    const meaning = (f: FlagId): string => {
      const m = es.game.content.flags[f]?.meaning ?? f;
      return m.endsWith(".") ? m.slice(0, -1) : m;
    };
    return flags.length === 0 ? cleared : { ...cleared, text: `${cleared.text}, which sets ${flags.map((f) => `*${f}* (${meaning(f)})`).join(" and ")}` };
  }
  if (cleared === null || cleared.then === "up") return cleared;
  // Rule 176 (ruling 27): a wave's own effect the first time it comes in, said after who it brings, as its tell says it.
  const firsts = [...new Set(events.flatMap((e) => (e.e === "waveIn" && enc.waves[e.wave]!.came === 0 ? [e.wave] : [])))];
  const onIn = firsts.flatMap((i) => onInParts(es, i));
  return { ...cleared, ...(onIn.length === 0 ? {} : { onIn }), text: `${cleared.text}${firsts.map((i) => onInText(es, i)).join("")}` };
}

/**
 * Rules 39 and 180 to 182 as a kill did them, read from its events: the case closing first (cracked or passed), else
 * who came in, by type in the order they came and how many, "again" for an elite's or boss's last wave (rule 182). Null
 * when it closed nothing, brought no one and raised no one. The observation's `ifCleared` reads a copy's kill with it, and the screen's
 * aim preview a play's own step on a public sample (ui-v2 D13), so a blow that fills a step after its kill (Throw Him
 * Out) is read as it lands. It reads only what a player may know: types, counts and the way the case closed.
 */
export function clearedBy(game: Game, events: readonly GameEvent[]): IfClearedView | null {
  for (const e of events) {
    if (e.e !== "encounterEnded" || e.result !== "victory") continue;
    // In the game's words (X4b, X4c): the first game's "the case is passed", another game's "the fight is won".
    const w = wordsOf(game);
    return e.way === "passed" ? { then: "passed", comes: [], text: `the ${w.fight} is ${w.passed}` } : { then: "cracked", comes: [], text: `the ${w.fight} is cracked` };
  }
  const comes: ArrivalView[] = [];
  const up: ArrivalView[] = [];
  const fell = new Set<EnemyUid>();
  let last: IfClearedView["wave"], wave: IfClearedView["wave"];
  for (const e of events) {
    if (e.e === "defeated") fell.add(e.enemy);
    if (e.e === "waveIn") last = { i: e.wave, from: e.from };
    if (e.e !== "arrived") continue;
    // Regression (five readers of Moult, 2026-12-24): a foe that got up where it fell was told as one more coming in.
    const who = fell.has(e.enemy) ? up : comes;
    // Regression (a newcomer on Hard, 2026-12-25): the wave of the first who comes, never one with nobody in it that is passed
    // over on the way. In the Jungle the same three bulls had two signs, and were counted as six.
    if (who === comes && comes.length === 0) wave = last;
    const at = who.findIndex((a) => a.enemy === e.def);
    if (at === -1) who.push(arrivalOf(game, e.def, 1, e.cast));
    else who[at] = arrivalOf(game, e.def, who[at]!.count + 1);
  }
  const rises = up.length === 0 ? [] : [`${andList(up.map((a) => a.said))} ${up.reduce((n, a) => n + a.count, 0) === 1 ? "gets" : "get"} up again`];
  if (comes.length === 0) return rises.length === 0 ? null : { then: "up", comes, text: rises[0]! };
  const again = events.some((e) => e.e === "waveIn" && e.why === "again");
  return { then: again ? "again" : "next", comes, ...(wave === undefined ? {} : { wave }), text: andList([...rises, `${comeInText(comes)}${again ? " again" : ""}`]) };
}

/**
 * What clearing the room brings when the foes fall in the other order, the last listed first; undefined where that is the
 * same as `ifCleared` says. Regression (a test player of Delve!, 2026-12-25): "Clear the room and Shield-bearer gets up
 * again" held only while his Mender stood; the two fell together and a Stone Hound came in.
 */
export function clearedOtherwise(game: Game, state: GameState): IfClearedView | null | undefined {
  if (state.screen.screen !== "encounter" || state.screen.enc.enemies.length < 2) return undefined;
  const es = encSim({ game, state, log: quietLog });
  const [listed, other] = [ifClearedView(es), ifClearedView(es, "other")];
  return listed?.text === other?.text ? undefined : other;
}

/** The flags a case's close sets only when it is passed by fighting (an `if` on the `passed` condition, rule 181). */
function passFlags(effect: Effect): FlagId[] {
  return effect.flatMap((op): FlagId[] => (op.op === "if" && op.cond.cond === "passed" ? op.then.flatMap((t) => (t.op === "setFlag" ? [t.flag] : [])) : []));
}

/** The enemies caged this fight (ask T3-caged), in the order caged. */
function cagedView(es: EncSim): CagedView[] {
  return es.enc.defeated.flatMap((d) => (d.caged === undefined ? [] : [{ uid: d.caged, enemy: d.enemy, name: enemyDef(es.game.content, d.enemy).name, cast: d.cast }]));
}

/** What can have one lying up with your next turn, whether it does now, and the turn he stands on without it (content `EnemyDef.getsUp.soon`, on Hard). */
function soonOf(es: EncSim, enemy: EnemyId, own: number): Pick<DownView, "soon"> {
  const when = es.run.difficulty === "hard" ? soonerWhen(es.game.content, getsUpOf(es, enemy)!) : null;
  return when === null ? {} : { soon: { when, now: upSoon(es, enemy), else: own } };
}

/** Those lying beaten who will get up (engine/down.ts), in the order of the row. */
function downView(es: EncSim): DownView[] {
  return lying(es)
    .map((d) => [d.enemy, upOf(es, d), d.up] as const)
    .map(([e, up, own]) => ({ uid: e.uid, enemy: e.enemy, name: enemyDef(es.game.content, e.enemy).name, cast: e.cast, up, hp: standingHealth(es, e), maxHp: e.maxHp, ...soonOf(es, e.enemy, own) }))
    .sort((a, b) => a.uid - b.uid);
}

/** What an enemy who gets up again says of it where his traits stand, while a beating would not keep him down; none once it would. */
function getsUpTrait(es: EncSim, e: EnemyState): TraitView[] {
  if (staysDown(es, e)) return [];
  const until = everybodyRises(es) ? "" : progressSteps(es.enc.progress).some((x) => !x.filled && x.def.goals.some((g) => g.goal === "defeat" && g.enemy === e.enemy)) ? (fallEnds(es, e.enemy) ? " Only once, and not at all with every other step done." : " Once every other step is done, beaten is beaten.") : "";
  const up = getsUpOf(es, e.enemy)!;
  const hard = es.run.difficulty === "hard";
  // Where who is here decides how soon, the sign has the number: the one over him once he lies there.
  const n = hard && up.soon !== undefined ? { n: upSoon(es, e.enemy) ? 1 : up.after + 1 } : {};
  return [{ id: "gets_up", name: "Gets up", ...n, says: `${getsUpSays(es.game.content, up, `${standingHealth(es, e)} health`, hard)}${until}` }];
}

/** What any symbol is worth on this one now, and how many are missing: `EnemyView.lays`; null while none goes on him. */
function laysOn(es: EncSim, e: EnemyState): NonNullable<EnemyView["lays"]> | null {
  for (const s of openSteps(es.enc.progress)) {
    const [fall] = s.def.goals;
    const on = onHimself(s.def);
    if (on !== null && fall.goal === "defeat" && fall.enemy === e.enemy) return { step: s.key, worth: on.worth, placed: s.placed, toGo: Math.max(0, on.count - s.placed) };
  }
  return null;
}

/**
 * What the last beat's steps say of the fall that ends the case (query.ts `endsWith`): his own step, that it does and that
 * he may get up from the first; and the only other one left, that he does not once it is done (engine/down.ts).
 */
function closingSays(es: EncSim, ends: StepKey): { readonly fall: { readonly key: StepKey; readonly says: string }; readonly rest: { readonly key: StepKey; readonly says: string } | null } | null {
  const { enc } = es;
  const { steps } = enc.progress.beats[enc.progress.beats.length - 1]!;
  const goal = steps.find((s) => s.key === ends)?.def.goals[0];
  if (goal?.goal !== "defeat" || typeof goal.enemy !== "string") return null;
  const { name } = enemyDef(es.game.content, goal.enemy);
  const left = steps.filter((s) => s.key !== ends && !s.filled);
  const others = enc.enemies.some((e) => e.enemy !== goal.enemy) || enc.waves.some((w, i) => w.came === 0 && caseHere(es).waves[i]!.enemies.some((s) => s.enemy !== goal.enemy));
  const again = left.length > 0 && mayGetUp(es, goal.enemy) && !enc.enemies.some((e) => e.enemy === goal.enemy && (e.falls ?? 0) > 0);
  return {
    fall: { key: ends, says: `When it fills, ${others ? "everybody else runs and " : ""}the case closes.${again ? ` ${name} gets up once, unless every other step is done first.` : ""}` },
    rest: again && left.length === 1 ? { key: left[0]!.key, says: `Once it fills, ${name.startsWith("The ") ? `the ${name.slice(4)}` : name} stays down when beaten.` } : null,
  };
}

/**
 * What a hard case's step says of the man it asks for while he gets up from every beating (engine/down.ts `staysDown`): it
 * fills with him on the floor, once nothing but beating people is left. Null for one who stays down, or whose fall ends the case.
 */
function risesSays(es: EncSim, step: StepDef): string | null {
  // Where symbols do as well, beating him is no way through before then either.
  const goal = step.goals.find((g) => g.goal === "defeat");
  if (goal === undefined || typeof goal.enemy !== "string" || es.enc.tier === "normal" || everybodyRises(es)) return null;
  if (!mayGetUp(es, goal.enemy) || fallEnds(es, goal.enemy)) return null;
  const open = progressSteps(es.enc.progress).filter((s) => !s.filled);
  return open.every((s) => s.def.goals.some((g) => g.goal === "defeat")) ? null : `${enemyDef(es.game.content, goal.enemy).name} gets up again until every other step is done.`;
}

/** Rule 181's fist: an ordinary case with enemies, once no wave is left to come, or beating those here fills its last step. */
function fightThroughView(es: EncSim, cleared: IfClearedView | null): EncounterView["fightThrough"] {
  if (!fightsThrough(es)) return null;
  if (cleared?.then === "cracked") return { standing: keepOpen(es.enc) };
  if (fightHeldUp(es) !== null) return null;
  // HG (ask T5-chassis-text 1): what a module told and has not brought in yet; absent when nothing, as before.
  const [coming, onFall] = [mechComing(es), mechComing(es, "onFall")];
  return { standing: keepOpen(es.enc), ...(coming > 0 ? { coming } : {}), ...(onFall > 0 ? { onFall } : {}) };
}

/** Whether beating everybody is a way to close this case at all. */
function fightsThrough(es: EncSim): boolean {
  const kase = caseHere(es);
  return es.enc.tier === "normal" && kase.shut !== true && !everybodyRises(es) && (kase.enemies.length > 0 || kase.waves.length > 0);
}

/**
 * Whether somebody is here who is never yours to hit: such a room is never cleared. One out of reach only for now (a module's
 * `reach`) has his turn. Regression (a check of `try`, 2026-12-26): "Clear the room and the fight is won" went from the
 * page with each hit on Santa Claude's Heisenbug, which can be hit once a turn, as if felling it won nothing any more.
 */
const neverYours = (es: EncSim): boolean => es.enc.enemies.some((e) => enemyDef(es.game.content, e.enemy).untouchable === true);

/** What stands between beating those who are here and closing the case, or null. */
function fightHeldUp(es: EncSim): "untouchable" | "comes" | null {
  const { enc } = es;
  const kase = caseHere(es);
  if (neverYours(es)) return "untouchable";
  // A wave whose every enemy its flag leaves out (the Jungle's Goon without fire_unanswered) brings no one, so it is not still to come.
  const brings = (i: number) => kase.waves[i]?.enemies.some((slot) => slotComes(es.run, slot)) === true;
  return enc.waves.some((w, i) => w.came === 0 && brings(i)) ? "comes" : null;
}

const LAST_SWINGS = new WeakMap<Game["content"], ReadonlySet<number>>();
/** `EncounterView.lastSwings`. */
function lastSwingsView(es: EncSim): EncounterView["lastSwings"] {
  if (es.run.difficulty !== "hard") return undefined;
  const { content } = es.game;
  const acts = LAST_SWINGS.get(content) ?? new Set(Object.values(content.cases).flatMap((c) => (c.lastBlows === true ? [c.act] : [])));
  LAST_SWINGS.set(content, acts);
  const kase = caseHere(es);
  // With nobody here or to come there is no swing to speak of: a room's own blow never lands once the case closes.
  // Regression (played on Hard, 2026-12-25): "a swing that's coming still lands" on the last step of Section Four, under a roof.
  if (es.enc.enemies.length === 0 && kase.waves.length === 0) return undefined;
  return !acts.has(kase.act) ? undefined : kase.lastBlows === true ? "land" : "stop";
}

/** `EncounterView.fightWaits`: `cleared` is what beating them all now would do. */
function fightWaitsView(es: EncSim, cleared: IfClearedView | null): EncounterView["fightWaits"] {
  if (!fightsThrough(es) || cleared?.then === "cracked" || cleared?.then === "passed") return undefined;
  return cleared?.then === "up" ? "rises" : (fightHeldUp(es) ?? (cleared !== null && cleared.comes.length > 0 ? "comes" : undefined));
}

// ---------------------------------------------------------------------------
// Drinking (rules 81, 165-172)

/** "40%", "12.5%": basis points as a percentage. */
function percent(bps: number): string {
  const whole = idiv(bps, 100);
  const rest = bps - whole * 100;
  if (rest === 0) return `${whole}%`;
  const tenths = idiv(rest, 10);
  return rest === tenths * 10 ? `${whole}.${tenths}%` : `${whole}.${String(rest).padStart(2, "0")}%`;
}

/** "40% miss, 20% dead symbols": both chances, even when one is 0 (the owner: "a debuff that says both numbers"). */
function chancesText(c: { readonly miss: number; readonly dead: number }): string {
  return `${percent(c.miss)} miss, ${percent(c.dead)} dead symbols`;
}

/**
 * Rules 165-169 as the debuff's tooltip (ruling 26, 2026-12-04): "Each Attack card you draw as your turn starts has a
 * 40% chance to miss, and each card a 20% chance that its symbols are dead. Cards you draw later in the turn come clean."
 */
function tipText(c: { readonly miss: number; readonly dead: number }): string {
  const dead = c.dead === 0 ? "" : `, and each card a ${percent(c.dead)} chance that its symbols are dead`;
  return `Each Attack card you draw as your turn starts has a ${percent(c.miss)} chance to miss${dead}. Cards you draw later in the turn come clean.`;
}

/** A Drunk as read: "Drunk 5: 40% miss, 20% dead symbols", or "Drunk 2: nothing" below the costs. */
function readText(drunk: number, c: { readonly miss: number; readonly dead: number }): string {
  return c.miss === 0 && c.dead === 0 ? `Drunk ${drunk}: nothing` : `Drunk ${drunk}: ${chancesText(c)}`;
}

/**
 * Rule 172's line: "Next turn reads Drunk 5: 40% miss, 20% dead symbols; then Drunk 4: 20% miss, 20% dead symbols".
 * Against an enemy that can add Drunk the "then" is said as holding only if no enemy does.
 */
function nextText(next: number, nc: DrunkChancesView, then: number, tc: DrunkChancesView, thenMayRise: boolean, mayRise: boolean): string {
  const later = nc.miss === 0 && nc.dead === 0 && tc.miss === 0 && tc.dead === 0 ? "" : `; then ${readText(then, tc)}${thenMayRise ? " if no enemy adds Drunk" : ""}`;
  return `Next turn reads ${readText(next, nc)}${later}${mayRise ? "; hidden intents may add Drunk" : ""}`;
}

type DrunkChancesView = { readonly miss: number; readonly dead: number };

/** Rule 143: an enemy whose pattern has an action that adds Drunk. */
function pours(es: EncSim, enemy: EnemyId): boolean {
  return enemyDef(es.game.content, enemy).pattern.actions.some((a) => opsIn(a.effect).some((op) => op.op === "addDrunk" && op.n > 0));
}

function drinkingView(es: EncSim, fc: TurnForecast, hidden: boolean): DrinkingView {
  const { tuning } = es.game.content;
  const drunk = es.enc.player.drunk;
  const free = drunkFree(tuning);
  const pourer = es.enc.enemies.some((e) => pours(es, e.enemy));
  // V34f: an enemy whose hidden intent can add Drunk (rule 143) may raise the next turn's.
  const mayRise = hidden && pourer;
  const chances = drunkChances(drunk, tuning);
  const read = es.enc.turnState.drunkRead;
  const least = dealRule(es.game, "drunkAtLeast");
  const base = {
    free,
    cap: tuning.drunkCap,
    ...(least === undefined ? {} : { least }),
    refuses: drunk >= tuning.drunkCap,
    chances,
    debuff: chances.miss === 0 && chances.dead === 0 ? null : readText(drunk, chances),
    tip: chances.miss === 0 && chances.dead === 0 ? null : tipText(chances),
    thisTurn: { drunk: read, ...drunkChances(read, tuning) },
    relief: { missPaid: missPaidExtra(es), deadSpendsWild: deadSpendable(es) },
  };
  const f = fc.drunk;
  if (f === null || (drunk <= free && f.next <= free && !mayRise)) return { ...base, next: null };
  const nc = drunkChances(f.next, tuning);
  const tc = drunkChances(f.then, tuning);
  return {
    ...base,
    next: { drunk: f.next, ...nc, then: { drunk: f.then, ...tc }, thenMayRise: pourer, mayRise, text: nextText(f.next, nc, f.then, tc, pourer, mayRise) },
  };
}

// ---------------------------------------------------------------------------
// Screens

/** A foe's moves in order (`MovesView`), from its pattern and where its cursor stands. */
function movesOf(pattern: PatternDef, e: Pick<EnemyState, "cursor" | "intent">, unread: boolean, firstShown: boolean): MovesView {
  const name = (id: ActionId) => pattern.actions.find((a) => a.id === id)?.name ?? id;
  const opener = pattern.opener.map(name);
  const then = pattern.then.kind === "cycle" ? { kind: "cycle" as const, order: pattern.then.order.map(name) } : { kind: "pick" as const, options: pattern.then.options.map((o) => name(o.action)) };
  const inOrder = [...pattern.opener, ...(pattern.then.kind === "cycle" ? pattern.then.order : pattern.then.options.map((o) => o.action))];
  if (!unread && e.intent !== null && !e.intent.hesitate && !inOrder.includes(e.intent.action)) return { opener, then, instead: name(e.intent.action) };
  // Ask T5-moves-first-turn (`firstMoveShown`, delve's light.order): a foe whose moves repeat opens on the first of them
  // (engine/intents.ts nextAction), or on the one its slot says (`EnemySlot.opensOn`), so before it has moved its next
  // one is known from the order alone, whatever hides its intent.
  const from = e.cursor.from ?? 0;
  if (firstShown && then.kind === "cycle" && e.intent !== null && e.cursor.taken === from + 1 && !e.intent.hesitate) return { opener, then, next: from };
  if (unread || e.intent === null || then.kind === "pick") return { opener, then };
  // The shown intent is the cursor's last move; one lost to rule 56 is past, and the order runs on to the one after.
  const at = e.cursor.taken - (e.intent.hesitate ? 0 : 1);
  const next = at < opener.length ? at : opener.length + ((at - opener.length) % then.order.length);
  return { opener, then, next };
}

/**
 * What each move of a foe's order (`MovesView`, its opener first) would say as the one it shows, the game as it stands; for
 * a foe whose move is hidden a "?" for each figure, for how hard it hits is what is hidden. None for a game that shows no
 * order. For a reader who has no row of signs to look at (players screen.ts).
 */
export function movesSaid(game: Game, state: GameState): ReadonlyMap<EnemyUid, readonly string[]> {
  if (game.content.movesShown !== true || state.screen.screen !== "encounter") return new Map();
  const es = encSim({ game, state, log: quietLog });
  return new Map(es.enc.enemies.map((e) => {
    const { opener, then } = enemyDef(game.content, e.enemy).pattern, hidden = intentHidden(es, e.uid);
    const says = (action: ActionId): string => {
      // A module that words or sizes a move itself reads the one shown (`Mechanic.intentText`, `FoeRules.attack`), so it is
      // shown on a copy of the state: each part after a move's first is read from that (engine/walk.ts `walkMove`), and read
      // off the fight alone the King's Great Blow was sized by the move he showed.
      const at = encSim({ game, state: cloneState(state, game), log: quietLog });
      for (const x of at.enc.enemies) if (x.uid === e.uid) x.intent = { action, hesitate: false };
      const text = intentNow(at, e.uid)?.text ?? "";
      return hidden ? text.replace(/\b\d+(?:x\d+)?\b/g, "?") : text;
    };
    return [e.uid, [...opener, ...(then.kind === "cycle" ? then.order : then.options.map((o) => o.action))].map(says)];
  }));
}

/** The health a card of this cost takes for the energy she is short of, or null where she has the energy, or cannot pay. */
const shortNow = (es: EncSim, cost: number): number | null => (cost > es.enc.player.energy ? mechShort(es, cost - es.enc.player.energy) : null);

function encounterView(es: EncSim, legal: readonly LegalAction[]): EncounterView {
  const { game, enc } = es;
  const cview = (uid: CardUid) => combatCardView(es, uid, "elsewhere");
  const playable = new Set<number>();
  for (const l of legal) if (l.action.t === "play") playable.add(l.action.card);

  // Rules 47, 153-155: what ending the turn now leads to, read from a copy (engine/forecast.ts).
  const fc = forecastTurn(es);
  // The plan with no spend (plan.ts): each actor's move and what of it cannot be known; the screen's staged plan is the same call.
  const plan = planOf(es, fc);
  const ready = payloadsOf(game).ready === true ? legal.find((l) => l.action.t === "endTurn") : undefined;
  const lost = ready?.action.t === "endTurn" ? forecastTurn(es, { payload: ready.action.payload }).lost : fc.lost;
  // V34f: hidden intents show nothing and count for nothing in incoming.
  const hidden = hasStatic(es, "hideIntents");
  const enemies: EnemyView[] = enc.enemies.map((e) => {
    const def = enemyDef(game.content, e.enemy);
    const { intent = null, next } = plan.actors.find((a) => a.uid === e.uid && a.arrival === null) ?? {};
    const front = inFrontOf(es, { unit: "enemy", uid: e.uid });
    const covered = front.unit === "enemy" && front.uid !== e.uid;
    // The move he shows does nothing at all (a man asleep).
    const still = e.intent !== null && !e.intent.hesitate && actionDef(def.pattern, e.intent.action, es.run.difficulty).effect.length === 0;
    // Rule 188: its kind's traits, from turn 1, with no count, until a module says one is over.
    const over = mechFoeTraitsOver(es, e.uid);
    const own = [...(def.traits ?? []).filter((t) => !over.includes(t.id) && (t.while === undefined || (t.while === "covered" ? covered : still))).map((t): TraitView => ({ id: t.id, name: t.name, says: es.run.difficulty === "hard" ? (t.hardSays ?? t.says) : t.says })), ...getsUpTrait(es, e), ...mechFoeTraits(es, e.uid)];
    const traits = own.length === 0 ? {} : { traits: own };
    const hiddenNow = intentHidden(es, e.uid);
    const lays = laysOn(es, e);
    const moves = game.content.movesShown === true ? { moves: movesOf(def.pattern, e, hiddenNow, game.content.firstMoveShown === true) } : {};
    const reach = { ...(def.untouchable === true && def.healthShows !== true ? { untouchable: true as const } : {}), ...(covered && front.unit === "enemy" ? { coveredBy: front.uid } : {}) };
    const body = mechFoeBody(game, e.enemy, { es, uid: e.uid });
    const answer = answerView(es, e), bribe = bribeView(es, e), answerAhead = answerView(es, e, true);
    const view: EnemyView = { uid: e.uid, enemy: e.enemy, name: def.name, ...(def.several === undefined ? {} : { several: def.several }), cast: e.cast, hp: e.hp, maxHp: e.maxHp, block: e.block, ...(body === null ? {} : { body }), statuses: { ...e.statuses }, intent, ...(next === undefined ? {} : { next }), justIn: e.justIn, exposedFresh: e.exposedFresh, ...(answer === null ? {} : { answer }), ...(bribe === null ? {} : { bribe }), ...(answerAhead === null ? {} : { answerAhead }), ...((held) => (held.length === 0 ? {} : { holds: held.map(cview) }))(heldBy(es, e.uid)), ...traits, ...reach, ...moves, ...(lays === null ? {} : { lays }), ...(e.pinned === undefined ? {} : { pinned: e.pinned }) };
    return hiddenNow ? { ...view, intentHidden: true } : view;
  });
  const { intent: scene, next: sceneNext } = plan.actors[plan.actors.length - 1]!;

  const kase = caseHere(es);
  const open = openBeatIndex(enc.progress.beats);
  // Rule 138: the on-fill effect, with rule 139's swaps from the moment the step fills (the Scene's, and those of the
  // enemies on the board, in a wave still to come or called by a beat yet to open), happens later, when the step fills, so a count in it prints as
  // its rule. A wave's enemies are told too: in Sorkin's Vault the Ragman is in the loft until the tickets bring him
  // down, and his read swaps hold from the moment the step fills (batch B3, 2026-12-04).
  const swapsOn = (key: StepKey): Op[] => {
    const out: Op[] = [];
    const add = (actor: ActorRef, pattern: PatternDef | null) => {
      if (pattern === null) return;
      for (const sw of pattern.swaps) if (sw.when.swap === "stepFilled" && sw.when.step === key && stepSwapChanges(es, actor, pattern, sw) && stillToCome(es, actor, pattern, sw.from)) out.push({ op: "swapAction", actor, from: sw.from, to: sw.to, ...(sw.says === undefined ? {} : { says: sw.says }) });
    };
    add({ actor: "scene" }, kase.scene.pattern);
    const coming = [
      ...kase.waves.flatMap((w, i) => (enc.waves[i]?.came === 0 ? w.enemies.map((s) => s.enemy) : [])),
      ...kase.beats.flatMap((b, i) => (open !== -1 && i > open ? opsIn(b.onOpen ?? []).flatMap((op) => (op.op === "summon" ? [op.enemy] : [])) : [])),
    ];
    for (const type of new Set([...enc.enemies.map((e) => e.enemy), ...coming])) add({ actor: "enemy", enemy: type }, enemyDef(game.content, type).pattern);
    return out;
  };
  const onFill = (key: StepKey, effect: Effect): string | null => {
    const all = [...effect, ...swapsOn(key)];
    if (all.length === 0) return null;
    const tc: TextCtx = { game, combat: { es, ctx: { source: { src: "step", step: key }, target: null, subject: null, paired: false }, countsUnknown: true }, voice: "you" };
    return `When it fills, ${clauses(tc, all)}.`;
  };
  const onFillParts = (key: StepKey, effect: Effect): PartView[] =>
    partsOf({ es, ctx: { source: { src: "step", step: key }, target: null, subject: null, paired: false }, how: null, now: null }, [...effect, ...swapsOn(key)]);
  const strangers = strangersTo(game.content, es.run, enc.caseId);
  const ends = endsWith(game.content, enc.caseId, enc.progress.beats, enc.progress.beats.length - 1);
  const closing = ends === null ? null : closingSays(es, ends);
  const beats: BeatView[] = enc.progress.beats.map((b, i) => ({
    state: open === -1 || i < open ? "done" : i === open && b.nextTurn !== true ? "open" : "locked",
    ...(b.any === true ? { any: true as const } : {}),
    ...(b.nextTurn === true ? { nextTurn: true as const } : {}),
    steps: b.steps.map((s): StepView => {
      const spot = stepStaging(kase, s.key);
      // Rule 193: the kit's piece this step is worked with; rules 105, 141: what gave it its start.
      const began = caseSteps(kase).find((x) => x.key === s.key);
      const kind = began?.piece;
      const piece = kind === undefined ? undefined : (es.run.kit ?? []).find((p) => p.kind === kind);
      return {
        key: s.key,
        name: s.def.name,
        ...(began === undefined || called(strangers, began.name) === s.def.name ? {} : { was: `“${called(strangers, began.name)}”: ${game.rules.goals.describeStep(game, asked(game, began, es.run.difficulty), 0)}` }),
        text: game.rules.goals.describeStep(game, s.def, s.placed),
        goals: goalsOf(es, s.def, s.deeds?.times),
        at: spot.at,
        pose: spot.pose,
        faces: spot.faces ?? "right",
        placed: s.placed,
        size: stepSize(s.def),
        filled: s.filled,
        ...(s.over === true ? { over: true as const } : {}),
        ...(s.def.life === undefined ? {} : { life: { ...s.def.life, name: enemyDef(game.content, s.def.life.enemy).name, risen: called(strangersTo(game.content, es.run, enc.caseId), enemyDef(game.content, s.def.life.rises).name), left: lifeLeft(es, s), lost: s.lost === true } }),
        onFill: s.filled ? onFill(s.key, s.def.onFill) : closing?.fall.key === s.key ? closing.fall.says : closing?.rest?.key === s.key ? [onFill(s.key, s.def.onFill), closing.rest.says].filter((x) => x !== null).join(" ") : [risesSays(es, s.def), onFill(s.key, s.def.onFill)].filter((x) => x !== null).join(" ") || null,
        onFillParts: onFillParts(s.key, s.def.onFill),
        ...(piece === undefined ? {} : { piece: kitPieceView(game, es.run, piece) }),
        ...(s.startedBy === undefined ? {} : { startedBy: s.startedBy.map((src) => startName(game, es.run, src)), ...((r) => (r === undefined ? {} : { startRelic: r.relic }))(s.startedBy.find((src) => "relic" in src)) }),
      };
    }),
  }));
  // Printed effects outside any actor: the optional step's reward speaks about
  // the step ("sets *cufflink*"), the rival's result as an order ("Rewrite ...,
  // and set *letter_burned*"), as section 6.5 prints them.
  const printed = (effect: Effect, source: EffectSource, voice: "it" | "you"): string => {
    const text = clauses(withVoice({ game, combat: { es, ctx: { source, target: null, subject: null, paired: false } } }, voice), effect, { orders: true });
    return voice === "you" ? capitalize(text) : text;
  };
  const opt = enc.progress.optional;
  const optional: EncounterView["optional"] =
    opt === null
      ? null
      : {
          key: opt.def.key,
          name: opt.def.name,
          text: game.rules.goals.describeGoal(game, opt.def.goal),
          goals: goalsOf(es, { name: opt.def.name, goals: [opt.def.goal], onFill: [], startProgress: [] }),
          placed: opt.placed,
          size: opt.def.goal.count,
          filled: opt.filled,
          // Its effect when it fills is its reward (rule 43).
          onFill: null,
          onFillParts: [],
          reward: opt.def.does ?? printed(opt.def.reward, { src: "optional", step: opt.def.key }, "it"),
          rewardParts: partsOf({ es, ctx: { source: { src: "optional", step: opt.def.key }, target: null, subject: null, paired: false }, how: null, now: null }, opt.def.reward),
        };
  const meter = enc.progress.meter;
  const pending = enc.pending;
  const cleared = ifClearedView(es);
  const sweeps = missSweeps(es) > 0;
  return {
    view: "encounter",
    case: { id: enc.caseId, name: kase.name },
    turn: enc.turn,
    energy: enc.player.energy,
    handCap: game.content.economy.handCap,
    // As engine/turn.ts startPlayerTurn sets it (protocol/test/truth/turn-energy.test.ts holds the two together).
    energyPerTurn: Math.max(0, (mechKeepsEnergy(es) ? 0 : game.content.economy.energy) + staticTotal(es, "energyPerTurn")),
    ...(mechKeepsEnergy(es) ? { oneStore: true as const } : {}),
    ...(paysGold(game) ? { paysGold: true as const } : {}),
    ...(dealRule(game, "thrownIsGone") === true ? { goneAtEnd: handAtEndOfTurn(es).thrown } : {}),
    ...(dealRule(game, "playsFree") === true ? { playsFree: true as const } : {}),
    drunk: enc.player.drunk,
    drinking: drinkingView(es, fc, hidden),
    spendLimit: spendLimit(es),
    ...(pastLimit(es) ? { pastLimit: canGoFirst(es) } : {}),
    block: enc.player.block,
    statuses: { ...enc.player.statuses },
    hand: enc.piles.hand.map((h) => {
      const face = faceNow(es, h.uid);
      // Rule 166 marks only Attack cards to miss.
      const miss = h.miss !== true ? null : !willMiss(es, h.uid) ? "paid" : sweeps ? "sweeps" : "misses";
      return {
        ...combatCardView(es, h.uid, "hand"),
        cost: costInHand(es, h.uid),
        ...((n) => (n === null ? {} : { health: n }))(face === null || !hasEnergyPool(game) ? null : shortNow(es, playCost(es, h.uid, face))),
        paired: h.paired,
        miss,
        ...(miss === "misses" || face === null ? {} : enc.turnState.nextPlayTwice === true ? { twice: "next" as const } : landsTwice(es, h.uid) ? { twice: "deal" as const } : {}),
        deadSymbols: h.dead === true ? baseSymbols(es, h.uid) : [],
        refused: face !== null && mechRefusal(es, h.uid, face) !== null,
        playable: playable.has(h.uid),
        why: cannotPlay(es, h.uid),
      };
    }),
    ...((rack) => (rack.length === 0 ? {} : { rack }))(
      (enc.rack ?? []).map(({ favor, card }): RackView => {
        const why = cannotPlay(es, card);
        return { favor, card: { ...combatCardView(es, card, "hand"), cost: 0, paired: false, miss: null, deadSymbols: [], refused: false, playable: playable.has(card), why } };
      }),
    ),
    window: enc.piles.window.map(cview),
    unseenCount: enc.piles.unseen.length,
    discard: enc.piles.discard.map(cview),
    exhausted: enc.piles.exhausted.map(cview),
    ...((standing) => (standing === null ? {} : { standing }))(mechStanding(es)),
    habits: enc.piles.habits.map((uid) => ({ ...combatCardView(es, uid, "habits"), ...(enc.habitsTwice?.includes(uid) === true ? { twice: true as const } : {}) })),
    enemies,
    ...((caged) => (caged.length === 0 ? {} : { caged }))(cagedView(es)),
    ...((down) => (down.length === 0 ? {} : { down }))(downView(es)),
    scene: { name: kase.scene.name, intent: scene, ...(sceneNext === undefined ? {} : { next: sceneNext }), tell: tellView(es, fc.comes), ...(plan.tell === null ? {} : { emptied: plan.tell }), at: sceneMark(kase, open) },
    stage: stageView(es),
    ifCleared: cleared,
    // The X4c check: where a module's say brings someone as the room would end (mechanic.ts `cleared`), beating those
    // standing does not win the fight, so the line that says it would is not shown; nor where one of them gets up again.
    // And where their fall is what the last open step asks for, beating them closes the case, whoever was still to come.
    fightThrough: cleared !== null && (cleared.comes.length > 0 || cleared.then === "up") ? null : fightThroughView(es, cleared),
    ...((waits) => (waits === undefined ? {} : { fightWaits: waits }))(fightWaitsView(es, cleared)),
    ...((swings) => (swings === undefined ? {} : { lastSwings: swings }))(lastSwingsView(es)),
    ...((fell) => (fell.length === 0 ? {} : { fellToWin: fell }))(mechFellToWin(es)),
    ...((says) => (says === null ? {} : { wonWhen: says }))(mechWonWhen(es)),
    beats,
    held: { symbols: [...enc.progress.held.symbols], wilds: enc.progress.held.wilds },
    ...((first) => (first === null ? {} : { first }))(firstStep(enc.progress)),
    ...(enc.progress.given === undefined ? {} : { given: enc.progress.given.map((x) => ({ ...x, name: startName(game, es.run, { relic: x.relic }) })) }),
    optional,
    ...((up) => (up === undefined ? {} : { faceUp: up }))(faceUpNow(es)),
    ...(kase.windows === undefined ? {} : { windows: windowsLit(kase, enc.progress) }),
    meter:
      meter === null || kase.rival === null
        ? null
        : {
            name: kase.rival.name,
            result: kase.rival.page?.says ?? printed(kase.rival.result, { src: "rival" }, "you"),
            ...(kase.rival.page === undefined ? {} : { page: true as const }),
            resultParts: partsOf({ es, ctx: { source: { src: "rival" }, target: null, subject: null, paired: false }, how: null, now: null }, kase.rival.result),
            by: [...kase.rival.advancedBy],
            filled: meter.filled,
            size: meter.size,
          },
    pending:
      pending === null
        ? null
        : pending.choice.choice === "scryPlace"
          ? { choice: "scryPlace", window: enc.piles.window.map(cview), revealed: pending.choice.revealed.map(cview), shuffledAt: pending.choice.shuffledAt, by: scrySource(pending, cview), ...drawsNext(pending), ...(pending.choice.take === undefined ? {} : { take: pending.choice.take }) }
          : pending.choice.choice === "fromList"
            ? listChoice(es, pending, pending.choice, cview)
            : { choice: pending.choice.choice, remaining: pending.choice.remaining, ...ownChoice(es, pending, pending.choice) },
    intentsHidden: hidden,
    ...payingView(es),
    ...mechView(es),
    ...unusedView(game),
    // V11: they happen next turn, so a count in them prints as its rule.
    nextTurn: enc.delayed.map((d) => mechLineText(es, d) ?? lineText(es, d)).filter((l) => l !== ""),
    ...(enc.late === undefined ? {} : { late: enc.late }),
    ...(enc.turnState.sleepsOn === undefined || !spentNone(es) ? {} : { sleepsOn: enc.turnState.sleepsOn }),
    ...(enc.turnState.twice === undefined ? {} : { twice: enc.turnState.twice }),
    nextPlayHasBoth: enc.turnState.nextPlayHasBoth,
    bothSpends: enc.turnState.bothPlayed.map(cview),
    ...(enc.turnState.early === undefined ? {} : { early: enc.turnState.early }),
    plays: playsView(game, enc.turnState.played),
    energyCarry: mechKeepsEnergy(es) ? mechEnergyStays(es) : hasStatic(es, "energyCarry") ? Math.min(enc.player.energy, energyCarryCap(es)) : null,
    // Each hit meets your Block as it stands then. With another turn of hers first nothing hits as this one ends: the forecast is of the end after it.
    // Regression (a reader of Santa Claude's text, 2026-12-25): it said "Incoming: 4" there, and the page how many are left.
    incoming: mechGoesOn(es) ? { lost: 0, total: 0, afterBlock: 0, bySource: [], unknown: [] } : {
      lost,
      total: fc.hits,
      afterBlock: fc.pastBlock,
      bySource: fc.bySource.map((x) => ({ actor: x.actor, total: x.hits, afterBlock: x.pastBlock })),
      ...((held) => (held.length === 0 ? {} : { fromHand: held.map((x) => ({ card: x.card, total: x.hits, afterBlock: x.pastBlock })) }))(fc.fromHand.filter((x) => x.hits > 0)),
      ...(fc.early.hits === 0 ? {} : { early: { total: fc.early.hits, afterBlock: fc.early.pastBlock } }),
      ...(fc.late === null ? {} : { late: fc.late }),
      ...(fc.gold === 0 ? {} : { gold: fc.gold }),
      unknown: plan.unknown,
      ...(plan.least ? { least: true as const } : {}),
    },
  };
}

/**
 * The cards of a choice that lie elsewhere than in the hand (engine/pick.ts), in the module's own order, each with why it
 * cannot be taken now, and how many were taken. `by`: the card that asks. `unplayed`: that card is still in the hand, and
 * leaving the list leaves it there with nothing paid.
 */
export type ListView = Pick<PickWords, "title" | "cost"> & { readonly n: number; readonly cards: readonly { readonly card: CardView; readonly why: string | null }[]; readonly taken: number; readonly by: CardView | null; readonly unplayed?: true };

/** An open list is a choice like the hand's, so every reader of one knows how it is answered and left; `list` says where its cards are. */
function listChoice(es: EncSim, pending: Pending, open: ListChoice, cview: (uid: CardUid) => CardView): HandChoiceView {
  const cards = listed(es).map((x) => ({ card: cview(x.card), why: x.why }));
  const { pick, done, back, title, cost } = mechPickWords(es.game, open);
  const unplayed = open.play !== undefined;
  return {
    choice: "exhaustFromHand",
    remaining: cards.filter((x) => x.why === null).length,
    own: { ev: open.by.ev, pick, done: unplayed ? back : done },
    list: { title, ...(cost === undefined ? {} : { cost }), n: open.n, cards, taken: open.taken, by: open.play === undefined ? scrySource(pending, cview) : cview(open.play.card), ...(unplayed ? { unplayed } : {}) },
  };
}

/** An open choice among the cards of the hand, the case's symbols (`tears`) or the cards of a `list`. */
export type HandChoiceView = { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number; /** All of them, never fewer. */ readonly must?: true; /** The cards marked so far, where they are taken together as the choice is done; `remaining` is then how many it takes in all. */ readonly marked?: readonly CardUid[]; readonly own?: HandChoiceWords & { readonly ev: string }; readonly cards?: readonly ChosenCard[]; readonly tears?: Tears; readonly list?: ListView };

/** A card the open choice may take, where it may not take them all, the steps it can be put on by hand and the enemies it can be given to. */
export type ChosenCard = { readonly card: CardUid; readonly on: readonly StepKey[]; readonly to?: readonly EnemyUid[] };

/** Symbols coming off the case for a card being played: how many each step can still give, how many each has given, whom it is for, and what it comes to: what the card does alone, then what each symbol adds. */
export type Tears = { readonly from: readonly TornStep[]; readonly held: readonly TornStep[]; readonly target: EnemyUid | null; readonly sum: readonly number[] };
export type TornStep = { readonly step: StepKey; readonly n: number };

/** A module's choice of cards from the hand, or of symbols off the case: its word, how the module says it, and what it may take. */
function ownChoice(es: EncSim, pending: Pending, choice: Exclude<Choice, { readonly choice: "scryPlace" | "fromList" }>): Partial<HandChoiceView> {
  if (choice.choice !== "exhaustFromHand" || choice.by === undefined) return {};
  return {
    ...(choice.must === undefined ? {} : { must: choice.must }),
    ...(choice.marked === undefined ? {} : { marked: choice.marked }),
    own: { ev: choice.by.ev, ...mechChoiceWords(es.game, choice.by) },
    ...(choice.steps !== undefined
      ? {
          tears: {
            from: choosableSteps(es.enc).map((step) => ({ step, n: choice.steps!.filter((k) => k === step).length })),
            held: Object.entries(es.enc.turnState.torn ?? {}).map(([step, n]) => ({ step: step as StepKey, n })),
            target: pending.stack.at(-1)?.ctx.target ?? null,
            sum: mechStepSum(es, choice.by),
          },
        }
      : choice.cards === undefined
        ? {}
        : { cards: choosable(es.enc).map((card) => ({ card, on: mechChoiceSteps(es, card), ...((to) => (to.length === 0 ? {} : { to }))(mechChoiceFoes(es, card)) })) }),
  };
}

/** A relic as a run holds it, or as one is offered it. */
export function relicView(game: Game, relic: RelicId, run?: RunState): { relic: RelicId; name: string; text: string } {
  const def = relicDef(game.content, relic);
  return { relic, name: def.name, text: relicText({ game, combat: null }, def, (run?.relics.includes(relic) === true ? fightsLeft(game, run, relic) : null) ?? undefined, run) };
}

/** What this fight has made of one of your things: it is off, or symbols lie with it. */
function ofFight(enc: EncounterState, def: RelicDef): { readonly off?: true; readonly waits?: number } {
  if (enc.tagged?.includes(def.id) === true) return { off: true };
  return enc.misfits !== undefined && def.passives.statics.some((s) => s.mod === "misfitsMatch") ? { waits: enc.misfits } : {};
}

/** Rule 109 (ruling 22): the board's words for a day when no off-duty action may be taken though some are left. */
/**
 * An elite's take named by its case (teeth, gameplay-client-asks.md): the last one it asks to be beaten ("Big Sal's
 * take"), else the case's own name.
 */
export function takeName(game: Game, caseId: CaseId): string {
  const def = game.content.cases[caseId];
  const goal = def?.beats.flatMap((b) => b.steps.flatMap((s) => s.goals)).findLast((g) => g.goal === "defeat");
  const name = goal?.goal !== "defeat" ? null : typeof goal.enemy === "object" ? goal.enemy.cast : (game.content.enemies[goal.enemy]?.name ?? null);
  return name === null ? `${def?.name ?? caseId}: the take` : `${name}'s take`;
}

function offDutyNotText(game: Game, run: RunState): string | null {
  switch (offDutyBar(game, run)) {
    case "noLeadYet":
      // The cold open is not a lead (rule 107), though Acts 2 and 3 follow it from the office: "this act" read false on
      // the day after it was followed (Her Mark 4a's look, finding 7).
      return "No day off until you have followed a lead after the cold open";
    case "yesterday":
      return "No day off two days running";
    default:
      return null;
  }
}

/** `LeadView.ready` for a lead to one hard case: the fight started on a copy of the run and its first turn passed with nothing done, so who is there and what they do is the fight's own. None where the defining module plays no turns. */
function readyView(game: Game, state: GameState, open: OpenLead, def: LeadDef): { readonly ready?: ReadyView } {
  if (def.target.kind !== "case" || game.rules.mechanics.defining.endTurn === undefined) return {};
  const kase = caseDef(game.content, def.target.case);
  if (kase.tier !== "elite") return {};
  const copy = cloneState(state, game);
  startEncounter({ game, state: copy, log: quietLog }, { caseId: kase.id, soured: open.soured, street: null, job: open.job });
  const es = encSim({ game, state: copy, log: quietLog });
  const blow = () => encounterView(es, []).incoming.total;
  if (blow() === 0) endTurn(es, "");
  const about = whoItIsAbout(game, kase.id);
  if (about === null || copy.screen.screen !== "encounter") return {};
  const health = (day: number) => enemyMaxHp(game, { ...state.run, day }, game.content.enemies[about.enemy]!, kase);
  return { ready: { people: es.enc.enemies.length, blow: blow(), who: { name: about.name, health: health(state.run.day), tomorrow: health(state.run.day + 1) } } };
}

/** A lead as the board shows it. */
function leadViewOf(game: Game, state: GameState, open: OpenLead): LeadView {
  const { run } = state;
  const def = leadDef(game.content, open.lead);
  const info = leadInfo(game, run, open);
  // Rule 105: each flag the lead reads that is set, as the sentence the flag means.
  const shown = info.flagsShown.map((f) => game.content.flags[f as FlagId]?.meaning ?? f);
  return {
    lead: open.lead,
    title: def.title,
    text: [...(def.text === undefined ? [] : [def.text]), ...shown].join(" "),
    hints: info.hints,
    routes: def.target.kind === "split" ? def.target.routes.map((r) => r.name) : [],
    lastDay: info.lastDay,
    ...(info.behind.length === 0 ? {} : { behind: info.behind }),
    reward: info.reward,
    pays: info.pays,
    ...(info.routePays === undefined ? {} : { routePays: info.routePays }),
    cold: info.cold,
    goesCold: info.goesCold,
    redPencil: info.redPencil,
    soured: open.soured,
    sameCase: info.sameCase.map((l) => leadDef(game.content, l).title),
    pushedOutNext: info.pushedOutNext,
    ...(open.tip === true ? { tip: true as const } : {}),
    ...jobView(game, run, open, info.redPencil),
    ...(open.joined === undefined || !run.leads.some((l) => l.lead === open.joined) ? {} : { joined: leadDef(game.content, open.joined).title }),
    ...leadFind(game, run, def),
    ...readyView(game, state, open, def),
    ...(def.kind === "elite" || (def.target.kind === "case" ? [def.target.case] : def.target.routes.map((r) => r.case)).some((c) => caseDef(game.content, c).tier === "elite") ? { harder: true as const } : {}),
  };
}

/** A thing offered, by what it gives: a card's face, a relic's words, an exhibit and who owes you for it, a lead as the board would show it. */
function thingView(game: Game, state: GameState, o: ThingOffer, wilds: Parameters<typeof pairView>[2]): ThingView {
  if (o.gives === "card") return { gives: "card", card: pairView(game, o.card, wilds, state.run) };
  if (o.gives === "relic") return { gives: "relic", ...relicView(game, o.relic, state.run) };
  if (o.gives === "lead") return { gives: "lead", lead: leadViewOf(game, state, { lead: o.lead, lastDay: state.run.day + leadLifespan(game, state.run, leadDef(game.content, o.lead)), soured: false }) };
  if (o.gives !== "exhibit") return o;
  const flag = game.content.flags[o.flag]!;
  // It is not yours yet: "the letters …", where the flag means "You have the letters …".
  const text = capitalize(flag.meaning.replace("You have ", ""));
  return { gives: "exhibit", flag: o.flag, name: flag.name ?? text, text, ...(o.owes === undefined ? {} : { owes: game.content.favors![o.owes]!.name }) };
}

/** `BoardView.heals`: there on day 1 of an act whose cases heal less, on this setting, than those of the act before. */
function healsFrom(game: Game, run: RunState): Pick<BoardView, "heals"> {
  const { acts } = game.content;
  const before = acts[acts.findIndex((a) => a.act === run.act) - 1];
  if (run.day !== 1 || before === undefined) return {};
  const of = (act: ActNo): number => fightHeal(game.content, act)[run.difficulty];
  return of(run.act) < of(before.act) ? { heals: { afterCase: economyValue(game, run, "healAfterCase"), rest: economyValue(game, run, "restHeal") } } : {};
}

function screenView(game: Game, state: GameState, legal: readonly LegalAction[], wilds: ReadonlySet<CardSymbol>): ScreenView {
  const run = state.run;
  const screen = state.screen;
  switch (screen.screen) {
    case "encounter":
      return encounterView(encSim({ game, state, log: quietLog }), legal);
    case "board": {
      // A run on a map (run/map.ts) goes on along its paths, shown in `run.map`: its board has no leads and no days off.
      if (onMap(game)) return { view: "board", ...hubView(game, state), noDaysOff: true, offDutyLeft: 0, offDutyNot: null, offDutyUsable: 0, offDutyLosers: [], restHeals: restHealOf(game, run), mustFollow: null, leads: [] };
      return {
        view: "board",
        ...hubView(game, state),
        ...callerView(game, run),
        ...doorView(game, state),
        ...informantView(game, run, legal),
        ...(economyValue(game, run, "offDutyPerAct") === 0 ? { noDaysOff: true as const } : {}),
        offDutyLeft: run.offDutyLeft,
        offDutyNot: offDutyNotText(game, run),
        offDutyUsable: offDutyUsable(game, run),
        offDutyLosers: offDutyLosers(game, state),
        restHeals: restHealOf(game, run),
        ...healsFrom(game, run),
        mustFollow: mustFollow(game, state),
        ahead: aheadView(game, run),
        leads: run.leads.map((open) => leadViewOf(game, state, open)),
      };
    }
    case "reward": {
      const choice = screen.queue[0];
      if (choice === undefined || choice.choice === "card") {
        const options = choice === undefined ? [] : choice.options.map((o) => pairView(game, o, wilds, run));
        const take = choice?.take === true && run.lastEncounter !== null ? takeName(game, run.lastEncounter.case) : null;
        const opening = choice?.opening === true ? { opening: true as const } : {};
        const pass = choice === undefined ? null : passPay(game, run, choice);
        return { view: "reward", ...opening, ...giverView(game, run, screen), choice: { choice: "card", options, take, ...(choice?.picks === undefined ? {} : { picks: choice.picks }), ...(choice?.all === true ? { all: true as const } : {}), ...(choice?.any === undefined ? {} : { any: choice.any }), ...(choice?.beside === true ? { beside: true as const } : {}), ...(choice?.own === undefined ? {} : { own: true as const }), ...draftView(choice, screen), ...(pass === null ? {} : { pass }) }, ...hubView(game, state) };
      }
      if (choice.choice === "thing") {
        const options = choice.options.map((o): ThingView => thingView(game, state, o, wilds));
        return { view: "reward", ...giverView(game, run, screen), choice: { choice: "thing", options }, ...hubView(game, state) };
      }
      const opens = choice.choice === "prizeRelic" && choice.opening === true;
      return { view: "reward", ...(opens ? { opening: true as const } : {}), ...giverView(game, run, screen), choice: { choice: choice.choice, options: choice.options.map((r) => relicView(game, r, run)), ...("picks" in choice && choice.picks !== undefined ? { picks: choice.picks } : {}), ...draftView(choice, screen) }, ...hubView(game, state) };
    }
    case "fence": {
      const asked = (price: number): number => askedNow(game, run, screen.stock, price);
      const tag = (c: FenceCard | FenceRelic) => ({ price: asked(c.price), ...(c.full !== undefined ? { full: c.full } : asked(c.price) < c.price ? { full: c.price } : {}), ...(c.with === undefined ? {} : { with: offerView(game, c.with, wilds, run) }), sold: c.sold });
      const forSale = (c: FenceCard): FenceCardView => ({ card: offerView(game, c.offer, wilds, run), ...tag(c) });
      const second = screen.stock.secondShelf;
      const trade = game.content.economy.fence.trade;
      return {
        view: "fence",
        cards: (trade === undefined ? screen.stock.cards : screen.stock.cards.map((c) => asTraded(game, c))).map(forSale),
        ...(trade === undefined ? {} : { trade }),
        ...(second === undefined ? {} : { secondShelf: second.map(forSale) }),
        relics: screen.stock.relics.map((r) => ({ ...relicView(game, r.relic, run), ...tag(r) })),
        removalPrice: asked(screen.stock.removalPrice),
        removalUsed: screen.stock.removalUsed,
        ...(game.content.economy.fence.removal === "none" ? { noRemoval: true as const } : {}),
        ...(keptNames(game, run).length === 0 || game.content.economy.fence.removal === "none" ? {} : { kept: keptNames(game, run) }),
        ...hubView(game, state),
      };
    }
    case "study": {
      const upgrades = legal.flatMap((l) => {
        if (l.action.t !== "upgrade" && l.action.t !== "removeCard" && l.action.t !== "copyCard") return [];
        const uid = l.action.card;
        const def = defOf(game, run, uid);
        const tier = run.deck[uid]!.tier + (l.action.t === "upgrade" ? 1 : 0);
        const symbols = faceSymbols(def, tier).map((x) => (wilds.has(x) ? "wild" : x));
        return [cardViewOf({ game, combat: null, relics: run.relics, now: pageNow(run) }, uid, def, tier, symbols)];
      });
      return { view: "study", left: screen.left, upgrades, ...(screen.back === true ? { back: true } : {}), ...(screen.does === undefined ? {} : { does: screen.does }), ...(screen.does !== "remove" || keptNames(game, run).length === 0 ? {} : { kept: keptNames(game, run) }), ...(screen.then === undefined ? {} : { paid: true }), ...(screen.costs === undefined ? {} : { costs: screen.costs }), ...(screen.of === undefined ? {} : { held: true }), ...(screen.piece === undefined ? {} : { pieces: leavingPieces(game, run, screen.piece) }) };
    }
    case "over":
      return { view: "over", result: screen.result, ending: screen.result === "won" ? endingPanels(game, run) : [] };
  }
}

function tuningView(game: Game): RunView["tuning"] {
  const t = namedTuningOf(game);
  return t === null ? null : { name: t.name, title: t.title, isDefault: t.name === defaultTuning(game), ...(t.deal === undefined ? {} : { deal: t.about }) };
}

export function observe(game: Game, state: GameState): Observation {
  const run = state.run;
  const legal = legalActions(game, state);
  const names = endTurnNames(game, state, legal);
  const played = playNames(game, state, legal);
  const wilds = relicWilds(game, run);
  const under = state.screen.screen === "encounter" ? encSim({ game, state, log: quietLog }) : null;
  const strangers = strangersTo(game.content, run, state.screen.screen === "encounter" ? state.screen.enc.caseId : undefined);
  return {
    run: {
      act: run.act,
      day: run.day,
      difficulty: run.difficulty,
      tuning: tuningView(game),
      hp: run.hp,
      maxHp: run.maxHp,
      gold: run.gold,
      relics: run.relics.map((r) => ({ ...relicView(game, r, run), ...(state.screen.screen === "encounter" ? ofFight(state.screen.enc, relicDef(game.content, r)) : {}) })),
      deck: deckOnScreen(state).map((c) => deckCardView(game, run, c.uid, wilds, under)),
      flags: [...run.flags],
      ...(run.byFists === undefined ? {} : { byFists: run.byFists }),
      ...((): { readonly promises?: readonly PromiseView[] } => {
        const promises = promisesOf(game, run);
        return promises.length === 0 ? {} : { promises };
      })(),
      ...(run.onward === undefined ? {} : { onward: run.onward }),
      flagMeanings: Object.fromEntries(Object.values(game.content.flags).map((f) => [f.id, called(strangers, f.meaning)])),
      ...(strangers.length === 0 ? {} : { strangers: strangerNames(strangers) }),
      ...((): { readonly flagNames?: Readonly<Record<string, string>> } => {
        const named = Object.values(game.content.flags).flatMap((f) => (f.name === undefined ? [] : [[f.id, f.name] as const]));
        return named.length === 0 ? {} : { flagNames: Object.fromEntries(named) };
      })(),
      ...((): { readonly carried?: readonly string[] } => {
        const carried = carriedOf(game, run, under ?? undefined);
        return carried.length === 0 ? {} : { carried };
      })(),
      ...((): { readonly map?: MapView } => {
        const map = mapView(game, run);
        return map === null ? {} : { map };
      })(),
      ...(run.tip === undefined ? {} : { tip: true as const }),
      ...(favorsOf(run).length === 0 ? {} : { favors: favorsOf(run).map((f) => favorView(game, run, f)) }),
      // Rule 189: the kit, from the day 1 of the act that keeps it; a save from before the kit reads as empty.
      ...(actKeepsKit(game, run) ? { kit: (run.kit ?? []).map((p) => kitPieceView(game, run, p)) } : {}),
    },
    screen: screenView(game, state, legal, wilds),
    legal,
    ...(names === undefined ? {} : { endTurnNames: names }),
    ...(played === undefined ? {} : { playNames: played }),
    words: wordsOf(game),
    statuses: statusTableOf(game),
  };
}

function jobViewOf(game: Game, run: RunState, id: JobId, dealt: DealtJob | undefined): JobView {
  return { id, name: jobDef(game, id).name, says: jobSays(game, id, run.act), more: morePeople(game, run, dealt) };
}

/** The kind of lead `open` is, as a field to spread: the one it was dealt, or the kind every elite's is. */
function jobView(game: Game, run: RunState, open: OpenLead, hard: boolean): { readonly job?: JobView } {
  const id = open.job?.id ?? (hard ? game.content.jobs?.hard : undefined);
  if (id === undefined) return {};
  return { job: jobViewOf(game, run, id, open.job) };
}

/** A pay and its words: "12 to 18 gold and a card". */
export type PayingView = LeadPay & { readonly text: string };

/** What a case that pays by how it ends pays as the room stands, as a field to spread: none for a case its tier pays. */
function payingView(es: EncSim): Pick<EncounterView, "paying"> {
  const kase = paidAs(es.game, es.run, caseDef(es.game.content, es.enc.caseId), es.enc.job);
  const now = wayPaid(es);
  if (now === null) return {};
  const counted = kase.pays!.some((w) => w.counts !== undefined);
  const ways = rewardsOf(es.game, es.run, counted ? { ...kase, pays: waysNow(es) as NonNullable<typeof kase.pays> } : kase, es.enc.soured).map((p): PayingView => ({ ...p, text: payText(es.game, p) }));
  const byDeed = kase.pays!.some((w) => w.when.some((c) => c.cond === "stepDone" || (c.cond === "compare" && c.of.count === "deed")));
  // One way to pay is said on the lead and has nothing to choose in here, unless what it comes to moves with the fight.
  if (ways.length < 2 && !counted) return {};
  return { paying: { now: ways[kase.pays!.findIndex((w) => w.says === now.says)]!, ways, ...(byDeed ? { byDeed } : {}) } };
}

/** The modules' views and their lines, as fields to spread: none when no module shows anything, so the first game's observation is unchanged. */
function mechView(es: EncSim): { readonly mech?: Readonly<Record<string, Json>>; readonly mechLines?: readonly string[] } {
  const mech = observeMech(es);
  if (mech === undefined) return {};
  const lines = modulesOf(es.game).flatMap((m) => (m.narrate === undefined || mech[m.id] === undefined ? [] : m.narrate(mech[m.id]!, wordsOf(es.game), es)));
  return lines.length === 0 ? { mech } : { mech, mechLines: lines };
}

/**
 * The modules' acts between fights (mechanic.ts hubOffers) and their settings (settingOffers) on the screen the state
 * stands on, as fields to spread: none for a game whose modules list none, so its observation is unchanged.
 */
function hubView(game: Game, state: GameState): { readonly hub?: readonly HubView[]; readonly settings?: readonly SettingView[] } {
  const at = hubAtOf(state) ?? ON_BOARD;
  const hub = hubOffers(game, state.run, at).map((h): HubView => ({ key: actionKey(h.action), by: h.action.id, name: h.offer.name, price: h.offer.price, ...(h.offer.gives === undefined ? {} : { gives: h.offer.gives }), ...(h.offer.instead === true ? { instead: true as const } : {}), ...(h.offer.leave === undefined ? {} : { leave: h.offer.leave }), ...(h.offer.worth === undefined ? {} : { worth: h.offer.worth }), ...(h.offer.heals === undefined ? {} : { heals: h.offer.heals }) }));
  const settings = settingOffers(game, state.run, at).map((s): SettingView => ({ key: actionKey(s.action), by: s.action.id, name: s.offer.name, ...(s.offer.now === undefined ? {} : { now: s.offer.now }), ...(s.offer.over === undefined ? {} : { over: s.offer.over }) }));
  return { ...(hub.length === 0 ? {} : { hub }), ...(settings.length === 0 ? {} : { settings }) };
}

/** Who will owe you one for such gifts of `from`, a caller or whoever is at the door, as a field to spread. */
function owingView(game: Game, run: RunState, from: string, gifts: readonly CallerGift[]): { readonly owes?: FavorView } {
  const who = gifts.map((g) => whoOwes(game, run, from, g)).find((f) => f !== undefined);
  return who === undefined ? {} : { owes: favorView(game, run, who) };
}

/** Who is in the office this morning, as a field to spread: none when nobody is. */
function callerView(game: Game, run: RunState): Pick<BoardView, "caller"> {
  const c = callerNow(game, run);
  if (c === null) return {};
  const offers = hubOffers(game, run);
  const ways = c.ways.map((w) => {
    const act = offers.find((h) => h.offer.payload === callerAct(c, w))?.action;
    return { label: w.label, ...wayWords(game, run, c.id, w), ...owingView(game, run, c.id, w.gets), ...(w.later === undefined ? {} : { later: w.later }), key: act === undefined ? null : actionKey(act) };
  });
  return { caller: { name: c.name, by: c.by, ...(c.at === undefined ? {} : { at: c.at }), ...(c.says === undefined ? {} : { says: c.says }), ways } };
}

/** Who is at the office door this morning, as a field to spread: none when nobody is, or he has sold what he had. */
function doorView(game: Game, state: GameState): Pick<BoardView, "door"> {
  const { run } = state;
  const o = atDoor(game, run);
  if (o === null) return {};
  const { who, gift, price } = o;
  const act = hubOffers(game, run).find((h) => h.offer.payload === doorAct(who))?.action;
  const wilds = relicWilds(game, run);
  return {
    door: {
      name: who.name, by: who.by, ...(who.says === undefined ? {} : { says: who.says }), price, gets: giftWords(game, run, gift, doorId(run, who)), key: act === undefined ? null : actionKey(act),
      ...("card" in gift ? { card: offerView(game, { card: gift.card, tier: gift.up === true ? topTier(game) : 0 }, wilds, run) } : {}),
      ...("relic" in gift ? { relic: relicView(game, gift.relic, run) } : {}),
      ...(who.shows === undefined ? {} : { shows: who.shows }),
      ...owingView(game, run, doorId(run, who), [gift]),
    },
  };
}

/** A page of a draft, with how many come after it, as a field to spread: none for any other choice. */
const draftView = (choice: RewardChoice | undefined, screen: Extract<Screen, { screen: "reward" }>): { readonly draft?: { readonly after: number } } =>
  choice !== undefined && "draft" in choice && choice.draft === true ? { draft: { after: screen.later.length } } : {};

/** Whose gift a reward screen is, as a field to spread: none for a fight's pay. */
function giverView(game: Game, run: RunState, screen: Extract<Screen, { screen: "reward" }>): Pick<RewardView, "from"> {
  const asked = screen.queue[0]?.choice === "card" ? screen.queue[0].asked : undefined;
  const { informant } = game.content;
  if (asked !== undefined && informant !== undefined) return { from: { name: informant.name, by: informant.by, asked } };
  // What is bought at the door this morning is given there; every other gift between fights is a caller's.
  const bought = run.door?.now?.sold === true ? game.content.door?.list.find((d) => d.id === run.door!.now!.id) : undefined;
  const who = screen.stays === true ? (bought ?? game.content.callers?.list.find((c) => c.id === run.called?.at(-1)?.id)) : undefined;
  return who === undefined ? {} : { from: { name: who.name, by: who.by } };
}

/** The chassis's parts the game does not use, as a field to spread: none for a game that uses every one. */
function unusedView(game: Game): { readonly unused?: readonly ChassisPart[] } {
  const unused = unusedParts(game);
  return unused.length === 0 ? {} : { unused };
}

/** A card as the screen names it, with its uid: "Jab+ #3", "Pick (bluesilver) #3". */
export function cardOnScreen(game: Game, def: CardDef, tier: number, uid: CardUid): string {
  return `${cardLabel({ name: def.name, tierMark: tierMark(game, def, tier) })} #${uid}`;
}

/** What the module says of each play and act of a fight among `legal`, by its key (Observation.playNames), or undefined when it says nothing. */
export function playNames(game: Game, state: GameState, legal: readonly LegalAction[]): Record<string, string> | undefined {
  if (state.screen.screen !== "encounter") return undefined;
  const es = encSim({ game, state, log: quietLog });
  const out: Record<string, string> = {};
  for (const { key, action } of legal) {
    const said = action.t === "mech" ? mechActName(es, action.id, action.payload) : action.t === "play" ? mechPlayName(es, action.card, { target: action.target, how: action.how ?? "" }) : "";
    if (said !== "") out[key] = said;
  }
  return Object.keys(out).length === 0 ? undefined : out;
}

/** The name of each end of the turn among `legal`, by its key (Observation.endTurnNames), or undefined when there is none. */
export function endTurnNames(game: Game, state: GameState, legal: readonly LegalAction[]): Record<string, string> | undefined {
  if (!legal.some((l) => l.action.t === "endTurn")) return undefined;
  const payloads = payloadsOf(game);
  const card = (uid: CardUid): string => {
    const inst = state.run.deck[uid];
    return inst === undefined ? `card #${uid}` : cardOnScreen(game, defOf(game, state.run, uid), inst.tier, uid);
  };
  const out: Record<string, string> = {};
  const fight = state.screen.screen === "encounter" ? encSim({ game, state, log: quietLog }) : undefined;
  for (const l of legal) if (l.action.t === "endTurn") out[l.key] = payloads.name(l.action.payload, card, fight);
  return out;
}
