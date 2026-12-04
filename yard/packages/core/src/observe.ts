// What a player sees (bible part 3 section 2, `observe`; section 4 Tier 2: the
// screen, the legal actions, and computed consequences). Bots and model
// players see only this, never GameState. Plain JSON; protocol renders it as
// text. Unit: protocol (U7).

import type { ActionId, CardId, CardUid, CaseId, EnemyId, EnemyUid, FlagId, LeadId, PersonId, RelicId, StepKey } from "./ids.ts";
import type { ActNo, AugiePose, CardType, Difficulty, Line, Mark, Place, Speaker } from "./content.ts";
import type { CardSymbol, Sym } from "./symbols.ts";
import { inSymbolOrder } from "./symbols.ts";
import type { Statuses } from "./statuses.ts";
import type { LegalAction } from "./actions.ts";
import type { EncSim, EventLog, Game, TextCtx } from "./rules.ts";
import type { CardOffer, EffectCtx, EffectSource, GameState, RunState } from "./state.ts";
import type { CardDef, PatternDef } from "./content.ts";
import type { ActorRef, Effect, Op } from "./ops.ts";
import { cardDef, caseDef, defOf, deckCards, encSim, enemyByUid, enemyDef, faceOf, leadDef, relicDef } from "./engine/lookup.ts";
import { cannotPlay } from "./engine/encounter.ts";
import { legalActions } from "./engine/step.ts";
import type { ActorForecast } from "./engine/forecast.ts";
import { forecastTurn, intentNumbers } from "./engine/forecast.ts";
import { patternOf } from "./engine/intents.ts";
import type { IntentActor } from "./rng-keys.ts";
import { effectiveSymbols, hasStatic, staticTotal } from "./engine/triggers.ts";
import { billChances, billOf, blurPlayExtra, playCost } from "./engine/bill.ts";
import type { TurnForecast } from "./engine/forecast.ts";
import { openBeatIndex, opsIn } from "./query.ts";
import { toldWaves } from "./engine/waves.ts";
import { idiv } from "./math.ts";
import { energyCarryCap } from "./engine/turn.ts";
import { actionText, cardText, clauses, relicText } from "./text/render.ts";
import { handCardText } from "./text/hand.ts";
import { andList, capitalize, enemyCount, statusName, withVoice } from "./text/grammar.ts";
import { leadInfo } from "./run/leads.ts";
import { mustFollow } from "./run/days.ts";
import { stepSize } from "./view.ts";
import type { ArrivalView, GoalView, PartView } from "./parts.ts";
import { goalsOf, partsOf, waveArrivals } from "./parts.ts";
import { beatLine, peopleAt, placeAt, stepStaging, waveMark } from "./stage.ts";

/** A card as printed: what an offer shows. */
export type CardFaceView = {
  readonly card: CardId;
  readonly name: string;
  readonly type: CardType;
  /** Null for Junk. */
  readonly cost: number | null;
  /** After symbolIsWild statics, as the case will read them. */
  readonly symbols: readonly CardSymbol[];
  readonly upgraded: boolean;
  /** Rendered with combat numbers when in an encounter. */
  readonly text: string;
};

/** A card the player owns. */
export type CardView = CardFaceView & { readonly uid: CardUid };

/** A hand card: `cost` is what playing it costs now (Iron Liver's extra on a Blurred card, V34d). */
export type HandCardView = CardView & {
  readonly paired: boolean;
  /** Rule 166: it came up Blurred this turn, so it cannot be played or spent (rule 167) unless a relic says so. */
  readonly blurred: boolean;
  readonly playable: boolean;
  /** Why it cannot be played now ("it costs 2 energy and you have 1 (rule 15)"), or null when it can (engine/encounter.ts cannotPlay). */
  readonly why: string | null;
};

/**
 * Rule 155: why an action would do nothing if you end your turn now: its enemy
 * will not live to act (it falls or flees first), the case closes before it
 * acts, or it acts and changes nothing (an arrival at its "up to N", a count
 * of 0, a full meter).
 */
export type NothingWhy = "falls" | "closes" | "noEffect";

export type IntentView = {
  readonly action: ActionId;
  readonly name: string;
  /** "Bite 2"; the hit as it will land, before Block (rule 47). For the log and the tooltip; the screen draws `parts`. */
  readonly text: string;
  readonly hesitate: boolean;
  /** Rule 155: why it would do nothing now, its parts' numbers then all 0; null when it does something. */
  readonly nothing: NothingWhy | null;
  /** What it does in order (rule 68), each number as it lands if you end your turn now (rule 47). Empty for Hesitate. */
  readonly parts: readonly PartView[];
  /** For an attack: damage per hit as it will land (rule 47), before Block, and hits. */
  readonly attack: { readonly perHit: number; readonly hits: number } | null;
  /**
   * Rule 47 made visible: the statuses its hit counts that are not the ones on
   * the screen now, because the intents before it or the end of your
   * turn change them first ("its Grit 11", "your Exposed 2"); empty when none.
   */
  readonly byThen: readonly string[];
};

/**
 * Rule 179, the tell: during the turn before a wave comes in on its turn, who
 * it brings at the end of the enemy turn and how many, if you end your turn
 * now ("2 Yard Bulls and 1 Goon come in"); null when no wave is due next
 * turn. A wave due on "turn N or N+1" shows nothing until its coin is tossed
 * as the intents of turn N-1 are shown (rule 178), and then only if it fell on N.
 */
export type TellView = {
  /** The wave, by its place in the case's waves. */
  readonly wave: number;
  readonly arrivals: readonly ArrivalView[];
  readonly text: string;
  /** Where the tell stands: where the wave's figures wait, or the way it comes in by; null for the right edge of the picture (core/src/stage.ts waveMark). */
  readonly at: Mark | null;
};

export type EnemyView = {
  readonly uid: EnemyUid;
  readonly enemy: EnemyId;
  readonly name: string;
  readonly cast: string | null;
  readonly hp: number;
  readonly maxHp: number;
  readonly block: number;
  readonly statuses: Statuses;
  readonly intent: IntentView | null;
  /** Rule 155: the action it comes to act with when that does nothing, so no intent shows, as printed ("Call the Boys: 1 Goon arrives, up to 2 Goons"); null otherwise. */
  readonly idle: string | null;
};

/** Rule 183: a beat's steps, and whether the beat is done, open (its steps take progress now) or locked (it opens after the ones before it). */
export type BeatView = { readonly state: "done" | "open" | "locked"; readonly steps: readonly StepView[] };

export type StepView = {
  readonly key: StepKey;
  readonly name: string;
  /** "2 of lens or book", for the log and the tooltip; the screen draws `goals`. */
  readonly text: string;
  /** Rule 37: its ways, either of which fills it. */
  readonly goals: readonly GoalView[];
  /** Where Augie works it, and how he stands there (encounter v2 2.6). */
  readonly at: Mark;
  readonly pose: AugiePose;
  readonly placed: number;
  /** The symbol goal's count, or null for a step without one. */
  readonly size: number | null;
  readonly filled: boolean;
  /** Rule 138: what happens the moment the step fills, as one sentence ("When it fills, every Debtor flees."), or null for none. */
  readonly onFill: string | null;
  /** The same as data, in order, its counts as if it filled now: the tab of glyphs under the step (ui-v2 D9). */
  readonly onFillParts: readonly PartView[];
};

/** The optional step (rules 41-43): no spot of its own, since Augie works it where he stands. */
export type OptionalStepView = Omit<StepView, "at" | "pose"> & { readonly reward: string };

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
  readonly augie: { readonly step: StepKey; readonly at: Mark; readonly pose: AugiePose };
  /** Rule 184: the bystanders, with the name their hover shows. */
  readonly people: readonly { readonly who: PersonId; readonly name: string; readonly at: Mark }[];
  readonly waiting: readonly WaitingView[];
  /** Rule 175's opening line or the open beat's line, until your next action. */
  readonly line: { readonly who: Speaker; readonly name: string; readonly says: string } | null;
};

/**
 * Rules 180 to 182: what clearing the room now would do. `next`: the first
 * wave still to come comes in, `comes` who; `again`: an elite's or boss's last
 * wave comes in again; `passed`: an ordinary case is passed by fighting.
 */
export type IfClearedView = { readonly then: "next" | "again" | "passed"; readonly comes: readonly ArrivalView[] };

/**
 * The bill on the screen (rules 165-172; the owner's "play now, pay later",
 * 2026-12-03): the free line, this turn's Reeling (the hand marks its Blurred
 * cards), and what the next turn will pay if you end your turn now.
 */
export type BillView = {
  /** Rule 165: Drunk up to this is no bill. */
  readonly free: number;
  /** Rules 81, 143: Drunk never goes above this. */
  readonly cap: number;
  /** Rule 169: you are Reeling now, so the first Attack card you play this turn misses (rule 170). */
  readonly reeling: boolean;
  /**
   * Rule 167 as the relics in force leave it: the extra energy a Blurred card
   * is played for (V34d, Iron Liver), or null when it cannot be played; and
   * whether it can be spent: not at all, with its own symbols (Fork 3's
   * `blurSpendable`), or as a wild (V34c, Rosa's Tab).
   */
  readonly blurred: { readonly playExtra: number | null; readonly spend: "no" | "symbols" | "wild" };
  /**
   * Rule 172: the bill your next turn starts with if you end your turn now,
   * shown whenever your Drunk is above the free line now, the next turn's
   * would be, or hidden intents may add Drunk; null otherwise and when the
   * encounter will end before your next turn.
   */
  readonly next: {
    readonly bill: number;
    /** Each card of the next turn's draw comes up Blurred on this chance, in basis points (rule 166). */
    readonly blur: number;
    /** The next turn is Reeling on this chance, in basis points (rule 169). */
    readonly reel: number;
    /** The bill of the turn after it, if that turn drinks nothing and no enemy adds Drunk. */
    readonly then: number;
    /**
     * Rule 143: an enemy on the board can add Drunk, so the turn after the
     * next may read more than `then`: its enemy turn's intents are not rolled
     * yet. The text says `then` holds only if no enemy adds Drunk.
     */
    readonly thenMayRise: boolean;
    /** V34f: hidden enemy intents may add Drunk the forecast cannot count. */
    readonly mayRise: boolean;
    /** "Next turn: bill 2, each drawn card 40% Blurred, 50% Reeling; then bill 1". */
    readonly text: string;
  } | null;
};

export type EncounterView = {
  readonly view: "encounter";
  readonly case: { readonly id: CaseId; readonly name: string };
  /** Rule 12: kept for relics, the log and the bots; the screen does not draw it as a clock (the owner, 2026-12-04: "I don't want a timer."). */
  readonly turn: number;
  readonly energy: number;
  /**
   * Rule 13: the energy each of your turns starts with, as the rules stand for you now: the economy's 3 plus the
   * energyPerTurn statics in force (Gin Mill's 1), never below 0. Under energyCarry (V34e) a turn gains this on top of
   * what rule 17 kept (`energyCarry`). The screen's "3/3" is `energy` over this.
   */
  readonly energyPerTurn: number;
  readonly drunk: number;
  /** The bill (rules 165-172): the free line, Reeling, and the next turn's odds. */
  readonly bill: BillView;
  /**
   * Retired with the old Hair of the Dog's `drunkStays` (2026-12-03): Drunk
   * always drops now, so this is always null. Kept only because
   * packages/client still reads it; it goes when the client stops.
   */
  readonly drunkStays: { readonly spendLimit: number } | null;
  readonly spendLimit: number;
  readonly block: number;
  readonly statuses: Statuses;
  readonly hand: readonly HandCardView[];
  /** Rule 85: always visible. */
  readonly window: readonly CardView[];
  readonly unseenCount: number;
  readonly discard: readonly CardView[];
  readonly exhausted: readonly CardView[];
  readonly habits: readonly CardView[];
  readonly enemies: readonly EnemyView[];
  readonly scene: { readonly name: string; readonly intent: IntentView | null; readonly idle: string | null; readonly tell: TellView | null };
  /** Rules 175, 184: the picture and who is in it. */
  readonly stage: StageView;
  /** Rules 180 to 182, for the aim preview: what a blow that clears the room brings; null in a case with no enemies (lint 19). */
  readonly ifCleared: IfClearedView | null;
  /**
   * Rule 181, the fist: in an ordinary case once its last wave is in, how many
   * stand to be beaten to pass it; null otherwise (decision 5, 2026-12-04: drawn
   * only once the last wave is in). It shows state, never time.
   */
  readonly fightThrough: { readonly standing: number } | null;
  /** Rules 30, 183: the case's steps in their beats; only the open beat's unfilled steps take progress (rule 31). */
  readonly beats: readonly BeatView[];
  /** Rules 41-43: the optional step, with its printed reward ("sets *cufflink*"). */
  readonly optional: OptionalStepView | null;
  /** Rules 60-61: the rival's meter, with its printed result ("Rewrite step 3 to 3 of book, and set *letter_burned*"). */
  readonly meter: { readonly name: string; readonly result: string; readonly filled: number; readonly size: number } | null;
  /** A paused effect's choice: a scried card to place (rule 86), or cards of the hand still to put on top (V12) or Exhaust (V13). */
  readonly pending:
    | { readonly choice: "scryPlace"; readonly card: CardView; readonly remaining: number }
    | { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number }
    | null;
  /** V34f (Smoked Glasses): enemy intents are not shown (each enemy's `intent` is null) and are left out of `incoming`; the Scene's still shows. */
  readonly intentsHidden: boolean;
  /** V11: "Next turn: draw 1 card", one per stored effect, until it happens. */
  readonly nextTurn: readonly string[];
  /** V16: "Your next card has Both" while the marker is set. */
  readonly nextPlayHasBoth: boolean;
  /** Rule 7: the Both cards played this turn, whose symbols are spent at the end of the turn. */
  readonly bothSpends: readonly CardView[];
  /** Rule 29: something already went onto a step this turn, so the Floor cannot happen. */
  readonly floorOff: boolean;
  /** Rule 160: the cards played this turn against the limit ("Plays this turn: 20 of 30"), shown only from economy.playsPerTurn.shownFrom plays on; null before. */
  readonly plays: { readonly played: number; readonly limit: number; readonly text: string } | null;
  /** V34e: the energy rule 17 would keep if you ended your turn now, or null without energyCarry. */
  readonly energyCarry: number | null;
  /**
   * Rule 154: what the coming enemy turn will do to you if you end your turn
   * now: the shown hits of the enemies that live to act and of the Scene;
   * `afterBlock` lets your Block, as it stands when each hit lands, absorb the
   * hits (Block gained at the end of your turn or during the enemy turn counts).
   */
  readonly incoming: {
    readonly total: number;
    readonly afterBlock: number;
    /** The same by who deals it (null: the Scene), in the order the hits land, so Block takes from the first. */
    readonly bySource: readonly { readonly actor: EnemyUid | null; readonly total: number; readonly afterBlock: number }[];
    /** A hidden intent (V34f) or a card you have not seen, met at the end of your turn, can change it. */
    readonly unknown: boolean;
  };
};

export type LeadView = {
  readonly lead: LeadId;
  readonly title: string;
  readonly text: string;
  readonly hints: readonly Sym[];
  readonly routes: readonly string[];
  readonly lastDay: number;
  readonly reward: string;
  readonly cold: string;
  readonly redPencil: boolean;
  readonly soured: boolean;
  /** Rule 122: the titles of the other open leads that lead to one of its cases, which can be played only once. */
  readonly sameCase: readonly string[];
  /** Rule 116: the lead tomorrow's new lead pushes off the board if the board is still full then. */
  readonly pushedOutNext: boolean;
};

export type BoardView = {
  readonly view: "board";
  readonly leads: readonly LeadView[];
  readonly offDutyLeft: number;
  /** Rules 120 and 132: the one lead that must be followed today, and the rule that makes it so; null on a free day. */
  readonly mustFollow: { readonly lead: LeadId; readonly rule: 120 | 132 } | null;
};

export type RewardView = {
  readonly view: "reward";
  readonly choice:
    | { readonly choice: "card"; readonly options: readonly CardFaceView[] }
    | { readonly choice: "bossRelic"; readonly options: readonly { readonly relic: RelicId; readonly name: string; readonly text: string }[] };
};

export type FenceView = {
  readonly view: "fence";
  readonly cards: readonly { readonly card: CardFaceView; readonly price: number; readonly sold: boolean }[];
  readonly relics: readonly { readonly relic: RelicId; readonly name: string; readonly text: string; readonly price: number; readonly sold: boolean }[];
  readonly removalPrice: number;
  readonly removalUsed: boolean;
};

/** `upgrades`: the upgraded face of each card Study can upgrade now, so the choice needs no wiki. */
export type StudyView = { readonly view: "study"; readonly left: number; readonly upgrades: readonly CardView[] };
export type OverView = { readonly view: "over"; readonly result: "won" | "lost" };

export type ScreenView = EncounterView | BoardView | RewardView | FenceView | StudyView | OverView;

export type RunView = {
  readonly act: ActNo;
  readonly day: number;
  readonly difficulty: Difficulty;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  readonly relics: readonly { readonly relic: RelicId; readonly name: string; readonly text: string }[];
  readonly deck: readonly CardView[];
  readonly flags: readonly FlagId[];
  /** Rule 103: what each of the game's flags records, by id, so a printed *flag* (a reward, a rival's result, a flag just set) can be read. */
  readonly flagMeanings: Readonly<Record<string, string>>;
};

export type Observation = {
  readonly run: RunView;
  readonly screen: ScreenView;
  readonly legal: readonly LegalAction[];
};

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

/** Rule 1: in rule order. */
function printedSymbols(def: CardDef): readonly CardSymbol[] {
  return def.type === "junk" ? [] : inSymbolOrder(def.symbols);
}

function faceCost(def: CardDef, upgraded: boolean): number | null {
  if (def.type === "junk") return null;
  return (upgraded ? def.upgraded : def.base).cost;
}

function faceViewOf(tc: TextCtx, def: CardDef, upgraded: boolean, symbols: readonly CardSymbol[], text: string = cardText(tc, def, upgraded)): CardFaceView {
  return { card: def.id, name: def.name, type: def.type, cost: faceCost(def, upgraded), symbols, upgraded, text };
}

function cardViewOf(tc: TextCtx, uid: CardUid, def: CardDef, upgraded: boolean, symbols: readonly CardSymbol[]): CardView {
  return { uid, ...faceViewOf(tc, def, upgraded, symbols) };
}

/** A deck card outside an encounter (the run's deck list). */
function deckCardView(game: Game, run: RunState, uid: CardUid, wilds: ReadonlySet<CardSymbol>): CardView {
  const def = defOf(game, run, uid);
  const symbols = printedSymbols(def).map((s) => (wilds.has(s) ? "wild" : s));
  return cardViewOf({ game, combat: null }, uid, def, run.deck[uid]!.upgraded, symbols);
}

/** An offered card (reward or Fence): no uid until it is taken. */
function offerView(game: Game, offer: CardOffer, wilds: ReadonlySet<CardSymbol>): CardFaceView {
  const def = cardDef(game.content, offer.card);
  const symbols = printedSymbols(def).map((s) => (wilds.has(s) ? "wild" : s));
  return faceViewOf({ game, combat: null }, def, offer.upgraded, symbols);
}

/**
 * A card in an encounter, with symbols after the statics in force (Habits
 * included). Its numbers: in the hand, what playing it now would do
 * (text/hand.ts); a Habit in play, what its passives do now; anywhere else,
 * it cannot be played now, so a count prints as its rule.
 */
function combatCardView(es: EncSim, uid: CardUid, where: "hand" | "habits" | "elsewhere"): CardView {
  const inst = es.run.deck[uid]!;
  const def = cardDef(es.game.content, inst.card);
  const symbols = effectiveSymbols(es, uid);
  if (where === "hand") return { uid, ...faceViewOf({ game: es.game, combat: null }, def, inst.upgraded, symbols, handCardText(es, uid)) };
  const ctx: EffectCtx = { source: { src: "card", card: uid, attack: def.type === "attack" }, target: null, subject: null, paired: false };
  return cardViewOf({ game: es.game, combat: { es, ctx, countsUnknown: where === "elsewhere" } }, uid, def, inst.upgraded, symbols);
}

// ---------------------------------------------------------------------------
// Intents (rules 47 and 155: read from engine/forecast.ts, which ends the turn on a copy)

/**
 * An intent as shown, its numbers read as the actor comes to act. An action
 * that does nothing shows as no intent (rule 155), as a Scene without a
 * pattern does: the Ragman's Foreclose with no Debtor, Call in a Debt with
 * both Debtors standing, an Advance on a full meter, and any action of an
 * enemy that will not live to act or that the case's close comes before.
 * Hesitate is the exception, an intent rule 57 names.
 */
function intentView(now: EncSim, f: ActorForecast): IntentView | null {
  if (f.intent === null || !f.shown) return null;
  const n = intentNumbers(f.at, f.actor, f.intent);
  const text = actionText({ game: f.at.game, combat: { es: f.at, ctx: n.ctx } }, n.def, f.actor.actor);
  const parts = partsOf({ es: f.at, ctx: n.ctx, how: n.def.how ?? null, now }, n.def.effect);
  return { action: n.def.id, name: n.def.name, text, hesitate: f.intent.hesitate, nothing: null, parts, attack: n.attack, byThen: n.attack === null ? [] : statusesByThen(now, f) };
}

/**
 * Rule 155: the action an actor comes to act with that does nothing now, as
 * printed, so its condition shows ("Call the Boys: 1 Goon arrives, up to 2
 * Goons" with the Goons at their cap); null when it shows an intent, has none,
 * hides it (V34f), never does anything (a Scene's Quiet), or was a random pick
 * (rule 48), which the screen shows only as the intent it is: a pick shown as
 * nothing stays unknown (engine/public-sample.ts redraws it).
 */
function idleAction(now: EncSim, f: ActorForecast, hidden: boolean): string | null {
  if (f.intent === null || f.shown || (hidden && f.actor.actor === "enemy") || pickedAtRandom(now, f.actor)) return null;
  const def = intentNumbers(f.at, f.actor, f.intent).def;
  return def.effect.length === 0 ? null : actionText({ game: f.at.game, combat: null }, def, f.actor.actor);
}

/** Whether the actor's intent now came from its pattern's random pick, not its opener or cycle (rule 48). */
function pickedAtRandom(es: EncSim, actor: IntentActor): boolean {
  const pattern = patternOf(es.game, es, actor);
  const cursor = actor.actor === "scene" ? es.enc.scene.cursor : enemyByUid(es, actor.uid)?.cursor;
  return pattern !== null && cursor !== undefined && pattern.then.kind === "pick" && cursor.taken - 1 >= pattern.opener.length;
}

/** Rules 47 and 65: an enemy attacker's Grit and Shaken, and your Exposed, as its hit lands, where they differ from now; the Scene's damage is no attack (rule 64). */
function statusesByThen(now: EncSim, f: ActorForecast): string[] {
  if (f.actor.actor === "scene") return [];
  const out: string[] = [];
  const a = enemyByUid(now, f.actor.uid)?.statuses;
  const b = enemyByUid(f.at, f.actor.uid)?.statuses;
  if (a !== undefined && b !== undefined) for (const s of ["grit", "shaken"] as const) if (a[s] !== b[s]) out.push(`its ${statusName(s)} ${b[s]}`);
  const yours = (es: EncSim) => es.enc.player.statuses.exposed;
  if (yours(now) !== yours(f.at)) out.push(`your ${statusName("exposed")} ${yours(f.at)}`);
  return out;
}

/** Rule 179: the told waves' enemies, by type in the order they first come, and where they come in. */
function tellView(es: EncSim, comes: readonly EnemyId[]): TellView | null {
  const wave = toldWaves(es.enc)[0];
  if (comes.length === 0 || wave === undefined) return null;
  const arrivals: ArrivalView[] = [];
  for (const enemy of comes) {
    const at = arrivals.findIndex((a) => a.enemy === enemy);
    if (at === -1) arrivals.push({ enemy, name: enemyDef(es.game.content, enemy).name, count: 1 });
    else arrivals[at] = { ...arrivals[at]!, count: arrivals[at]!.count + 1 };
  }
  const tc: TextCtx = { game: es.game, combat: null };
  const text = capitalize(`${andList(arrivals.map((a) => enemyCount(tc, a.enemy, a.count)))} ${comes.length === 1 ? "comes" : "come"} in`);
  return { wave, arrivals, text, at: waveMark(caseDef(es.game.content, es.enc.caseId), openBeatIndex(es.enc.progress.beats), wave) };
}

// ---------------------------------------------------------------------------
// The stage (rules 175, 184) and the room (rules 180-182)

function stageView(es: EncSim): StageView {
  const { game, enc } = es;
  const kase = caseDef(game.content, enc.caseId);
  const open = openBeatIndex(enc.progress.beats);
  const augie = enc.stage.augie;
  const spot = stepStaging(kase, augie);
  const told = new Set(toldWaves(enc));
  const waiting: WaitingView[] = [];
  kase.waves.forEach((w, i) => {
    const at = w.waits;
    if (at === undefined || enc.waves[i]!.came > 0) return;
    for (const slot of w.enemies) {
      if (slot.ifFlag !== undefined && !es.run.flags.includes(slot.ifFlag)) continue;
      // Rule 146: a fixed cast name is known; one rolled from the cases closed is chosen as it comes in.
      const cast = slot.cast?.cast === "fixed" ? slot.cast.name : null;
      waiting.push({ wave: i, enemy: slot.enemy, name: enemyDef(game.content, slot.enemy).name, cast, at, due: told.has(i) });
    }
  });
  return {
    place: placeAt(kase, open),
    augie: { step: augie, at: spot.at, pose: spot.pose },
    people: peopleAt(kase, open).map((p) => ({ who: p.who, name: personName(game, p.who), at: p.at })),
    waiting,
    line: lineView(game, enc.stage.line === null ? null : enc.stage.line === "opening" ? kase.opening : beatLine(kase, enc.stage.line)),
  };
}

function lineView(game: Game, line: Line | null): StageView["line"] {
  if (line === null) return null;
  const who = line.who;
  const name = who.by === "augie" ? "Augie" : who.by === "person" ? personName(game, who.person) : enemyDef(game.content, who.enemy).name;
  return { who, name, says: line.says };
}

function personName(game: Game, who: PersonId): string {
  const def = game.content.people[who];
  if (def === undefined) throw new Error(`unknown person ${who}`);
  return def.name;
}

/** Rules 180 to 182: what clearing the room now brings, as engine/waves.ts checkCleared does it. */
function ifClearedView(es: EncSim): IfClearedView | null {
  const { enc } = es;
  const kase = caseDef(es.game.content, enc.caseId);
  if (kase.enemies.length === 0 && kase.waves.length === 0) return null;
  for (let i = 0; i < kase.waves.length; i++) {
    const w = kase.waves[i]!;
    if (enc.waves[i]!.came > 0) continue;
    // A wave that would bring no one leaves the room cleared, and the next is brought.
    const comes = waveArrivals(es, w.enemies, w.upTo, true);
    if (comes.length > 0) return { then: "next", comes };
  }
  const last = kase.waves[kase.waves.length - 1];
  if (enc.tier === "normal" || last === undefined) return { then: "passed", comes: [] };
  return { then: "again", comes: waveArrivals(es, last.enemies, last.upTo, true) };
}

/** Rule 181's fist: an ordinary case with enemies, once no wave is left to come. */
function fightThroughView(es: EncSim): EncounterView["fightThrough"] {
  const { enc } = es;
  const kase = caseDef(es.game.content, enc.caseId);
  if (enc.tier !== "normal" || (kase.enemies.length === 0 && kase.waves.length === 0)) return null;
  if (enc.waves.some((w) => w.came === 0)) return null;
  return { standing: enc.enemies.length };
}

// ---------------------------------------------------------------------------
// The bill (rules 165-172)

/** "40%", "12.5%": basis points as a percentage. */
function percent(bps: number): string {
  const whole = idiv(bps, 100);
  const rest = bps - whole * 100;
  if (rest === 0) return `${whole}%`;
  const tenths = idiv(rest, 10);
  return rest === tenths * 10 ? `${whole}.${tenths}%` : `${whole}.${String(rest).padStart(2, "0")}%`;
}

/**
 * Rule 172's line: "Next turn: bill 2, each drawn card 40% Blurred, 50% Reeling; then bill 1", or "Next turn: no bill".
 * Against an enemy that can add Drunk the "then" is said as holding only if no enemy does (verify finding 2).
 */
function nextBillText(bill: number, blur: number, reel: number, then: number, thenMayRise: boolean, mayRise: boolean): string {
  const now = bill === 0 ? "Next turn: no bill" : `Next turn: bill ${bill}, each drawn card ${percent(blur)} Blurred, ${percent(reel)} Reeling`;
  const later = bill === 0 ? "" : `; then ${then === 0 ? "no bill" : `bill ${then}`}${thenMayRise ? " if no enemy adds Drunk" : ""}`;
  return `${now}${later}${mayRise ? "; hidden intents may add Drunk" : ""}`;
}

/** Rule 143: an enemy whose pattern has an action that adds Drunk. */
function pours(es: EncSim, enemy: EnemyId): boolean {
  return enemyDef(es.game.content, enemy).pattern.actions.some((a) => opsIn(a.effect).some((op) => op.op === "addDrunk" && op.n > 0));
}

function billView(es: EncSim, fc: TurnForecast, hidden: boolean): BillView {
  const { tuning } = es.game.content;
  const drunk = es.enc.player.drunk;
  const pourer = es.enc.enemies.some((e) => pours(es, e.enemy));
  // V34f: an enemy whose hidden intent can add Drunk (rule 143) may raise the next bill.
  const mayRise = hidden && pourer;
  const playExtra = blurPlayExtra(es);
  const spend = hasStatic(es, "blurredSpendWild") ? "wild" : tuning.blurSpendable ? "symbols" : "no";
  const base = { free: tuning.drunkFree, cap: tuning.drunkCap, reeling: es.enc.turnState.reeling, blurred: { playExtra, spend } as const };
  const f = fc.drunk;
  if (f === null) return { ...base, next: null };
  const bill = billOf(f.next, tuning);
  if (drunk <= tuning.drunkFree && bill === 0 && !mayRise) return { ...base, next: null };
  const { blur, reel } = billChances(bill, tuning);
  const then = billOf(f.then, tuning);
  return { ...base, next: { bill, blur, reel, then, thenMayRise: pourer, mayRise, text: nextBillText(bill, blur, reel, then, pourer, mayRise) } };
}

// ---------------------------------------------------------------------------
// Screens

function encounterView(es: EncSim, legal: readonly LegalAction[]): EncounterView {
  const { game, enc } = es;
  const cview = (uid: CardUid) => combatCardView(es, uid, "elsewhere");
  const playable = new Set<number>();
  for (const l of legal) if (l.action.t === "play") playable.add(l.action.card);

  // Rules 47, 153-155: what ending the turn now leads to, read from a copy (engine/forecast.ts).
  const fc = forecastTurn(es);
  // V34f: hidden intents show nothing and count for nothing in incoming.
  const hidden = hasStatic(es, "hideIntents");
  const enemies: EnemyView[] = enc.enemies.map((e) => {
    const def = enemyDef(game.content, e.enemy);
    const f = fc.enemies.get(e.uid)!;
    const intent = intentView(es, f);
    return { uid: e.uid, enemy: e.enemy, name: def.name, cast: e.cast, hp: e.hp, maxHp: e.maxHp, block: e.block, statuses: { ...e.statuses }, intent, idle: idleAction(es, f, hidden) };
  });
  const scene = intentView(es, fc.scene);

  const kase = caseDef(game.content, enc.caseId);
  // Rule 138: the on-fill effect, with rule 139's swaps from the moment the step fills (the Scene's, and those of the
  // enemies on the board), happens later, when the step fills, so a count in it prints as its rule.
  const swapsOn = (key: StepKey): Op[] => {
    const out: Op[] = [];
    const add = (actor: ActorRef, pattern: PatternDef | null) => {
      for (const sw of pattern?.swaps ?? []) if (sw.when.swap === "stepFilled" && sw.when.step === key) out.push({ op: "swapAction", actor, from: sw.from, to: sw.to });
    };
    add({ actor: "scene" }, kase.scene.pattern);
    for (const type of new Set(enc.enemies.map((e) => e.enemy))) add({ actor: "enemy", enemy: type }, enemyDef(game.content, type).pattern);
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
  const open = openBeatIndex(enc.progress.beats);
  const beats: BeatView[] = enc.progress.beats.map((b, i) => ({
    state: open === -1 || i < open ? "done" : i === open ? "open" : "locked",
    steps: b.steps.map((s) => {
      const spot = stepStaging(kase, s.key);
      return {
        key: s.key,
        name: s.def.name,
        text: game.rules.caseTrack.describeStep(game, s.def),
        goals: goalsOf(es, s.def),
        at: spot.at,
        pose: spot.pose,
        placed: s.placed,
        size: stepSize(s.def),
        filled: s.filled,
        onFill: onFill(s.key, s.def.onFill),
        onFillParts: onFillParts(s.key, s.def.onFill),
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
          text: game.rules.caseTrack.describeGoal(game, opt.def.goal),
          goals: goalsOf(es, { name: opt.def.name, goals: [opt.def.goal], onFill: [], startProgress: [] }),
          placed: opt.placed,
          size: opt.def.goal.count,
          filled: opt.filled,
          // Its effect when it fills is its reward (rule 43).
          onFill: null,
          onFillParts: [],
          reward: printed(opt.def.reward, { src: "optional", step: opt.def.key }, "it"),
        };
  const meter = enc.progress.meter;
  const pending = enc.pending;
  return {
    view: "encounter",
    case: { id: enc.caseId, name: kase.name },
    turn: enc.turn,
    energy: enc.player.energy,
    // As engine/turn.ts startPlayerTurn sets it (protocol/test/truth/turn-energy.test.ts holds the two together).
    energyPerTurn: Math.max(0, game.content.economy.energy + staticTotal(es, "energyPerTurn")),
    drunk: enc.player.drunk,
    bill: billView(es, fc, hidden),
    drunkStays: null,
    spendLimit: game.rules.caseTrack.spendLimit(es),
    block: enc.player.block,
    statuses: { ...enc.player.statuses },
    hand: enc.piles.hand.map((h) => {
      const face = faceOf(game, es.run, h.uid);
      return { ...combatCardView(es, h.uid, "hand"), cost: face === null ? null : playCost(es, h.uid, face), paired: h.paired, blurred: h.blurred === true, playable: playable.has(h.uid), why: cannotPlay(es, h.uid) };
    }),
    window: enc.piles.window.map(cview),
    unseenCount: enc.piles.unseen.length,
    discard: enc.piles.discard.map(cview),
    exhausted: enc.piles.exhausted.map(cview),
    habits: enc.piles.habits.map((uid) => combatCardView(es, uid, "habits")),
    enemies,
    scene: { name: kase.scene.name, intent: scene, idle: idleAction(es, fc.scene, false), tell: tellView(es, fc.comes) },
    stage: stageView(es),
    ifCleared: ifClearedView(es),
    fightThrough: fightThroughView(es),
    beats,
    optional,
    meter: meter === null || kase.rival === null ? null : { name: kase.rival.name, result: printed(kase.rival.result, { src: "rival" }, "you"), filled: meter.filled, size: meter.size },
    pending:
      pending === null
        ? null
        : pending.choice.choice === "scryPlace"
          ? { choice: "scryPlace", card: cview(pending.choice.card), remaining: pending.choice.remaining }
          : { choice: pending.choice.choice, remaining: pending.choice.remaining },
    intentsHidden: hidden,
    // V11: they happen next turn, so a count in them prints as its rule.
    nextTurn: enc.delayed.map((d) => `Next turn: ${clauses({ game, combat: { es, ctx: { source: d.source, target: null, subject: null, paired: false }, countsUnknown: true }, voice: "you" }, d.effect)}`),
    nextPlayHasBoth: enc.turnState.nextPlayHasBoth,
    bothSpends: enc.turnState.bothPlayed.map(cview),
    floorOff: enc.turnState.placed,
    plays: playsView(game, enc.turnState.played),
    energyCarry: hasStatic(es, "energyCarry") ? Math.min(enc.player.energy, energyCarryCap(es)) : null,
    // Each hit meets your Block as it stands then.
    incoming: {
      total: fc.hits,
      afterBlock: fc.pastBlock,
      bySource: fc.bySource.map((x) => ({ actor: x.actor, total: x.hits, afterBlock: x.pastBlock })),
      unknown: (hidden && enc.enemies.length > 0) || fc.drew,
    },
  };
}

function relicView(game: Game, relic: RelicId): { relic: RelicId; name: string; text: string } {
  const def = relicDef(game.content, relic);
  return { relic, name: def.name, text: relicText({ game, combat: null }, def) };
}

function screenView(game: Game, state: GameState, legal: readonly LegalAction[], wilds: ReadonlySet<CardSymbol>): ScreenView {
  const run = state.run;
  const screen = state.screen;
  switch (screen.screen) {
    case "encounter":
      return encounterView(encSim({ game, state, log: quietLog }), legal);
    case "board":
      return {
        view: "board",
        offDutyLeft: run.offDutyLeft,
        mustFollow: mustFollow(game, state),
        leads: run.leads.map((open): LeadView => {
          const def = leadDef(game.content, open.lead);
          const info = leadInfo(game, run, open);
          // Rule 105: each flag the lead reads that is set, as the sentence the flag means.
          const shown = info.flagsShown.map((f) => ` ${game.content.flags[f as FlagId]?.meaning ?? f}`).join("");
          return {
            lead: open.lead,
            title: def.title,
            text: def.text + shown,
            hints: info.hints,
            routes: def.target.kind === "split" ? def.target.routes.map((r) => r.name) : [],
            lastDay: info.lastDay,
            reward: info.reward,
            cold: info.cold,
            redPencil: info.redPencil,
            soured: open.soured,
            sameCase: info.sameCase.map((l) => leadDef(game.content, l).title),
            pushedOutNext: info.pushedOutNext,
          };
        }),
      };
    case "reward": {
      const choice = screen.queue[0];
      if (choice === undefined || choice.choice === "card") {
        const options = choice === undefined ? [] : choice.options.map((o) => offerView(game, o, wilds));
        return { view: "reward", choice: { choice: "card", options } };
      }
      return { view: "reward", choice: { choice: "bossRelic", options: choice.options.map((r) => relicView(game, r)) } };
    }
    case "fence":
      return {
        view: "fence",
        cards: screen.stock.cards.map((c) => ({ card: offerView(game, c.offer, wilds), price: c.price, sold: c.sold })),
        relics: screen.stock.relics.map((r) => ({ ...relicView(game, r.relic), price: r.price, sold: r.sold })),
        removalPrice: screen.stock.removalPrice,
        removalUsed: screen.stock.removalUsed,
      };
    case "study": {
      const upgrades = legal.flatMap((l) => {
        if (l.action.t !== "upgrade") return [];
        const uid = l.action.card;
        const def = defOf(game, run, uid);
        const symbols = printedSymbols(def).map((x) => (wilds.has(x) ? "wild" : x));
        return [cardViewOf({ game, combat: null }, uid, def, true, symbols)];
      });
      return { view: "study", left: screen.left, upgrades };
    }
    case "over":
      return { view: "over", result: screen.result };
  }
}

export function observe(game: Game, state: GameState): Observation {
  const run = state.run;
  const legal = legalActions(game, state);
  const wilds = relicWilds(game, run);
  return {
    run: {
      act: run.act,
      day: run.day,
      difficulty: run.difficulty,
      hp: run.hp,
      maxHp: run.maxHp,
      gold: run.gold,
      relics: run.relics.map((r) => relicView(game, r)),
      deck: deckCards(run).map((c) => deckCardView(game, run, c.uid, wilds)),
      flags: [...run.flags],
      flagMeanings: Object.fromEntries(Object.values(game.content.flags).map((f) => [f.id, f.meaning])),
    },
    screen: screenView(game, state, legal, wilds),
    legal,
  };
}
