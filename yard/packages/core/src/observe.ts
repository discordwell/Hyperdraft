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
import { cardDef, caseDef, defOf, deckCards, encSim, enemyDef, faceOf, leadDef, relicDef } from "./engine/lookup.ts";
import { cannotPlay } from "./engine/encounter.ts";
import { legalActions } from "./engine/step.ts";
import type { ActorForecast, NothingWhy } from "./engine/forecast.ts";
export type { NothingWhy };
import { forecastTurn, intentAction } from "./engine/forecast.ts";
import { baseSymbols, effectiveSymbols, hasStatic, staticTotal } from "./engine/triggers.ts";
import { deadSpendable, drunkChances, drunkFree, missPaidExtra, playCost, willMiss } from "./engine/drunk.ts";
import type { TurnForecast } from "./engine/forecast.ts";
import { openBeatIndex, opsIn } from "./query.ts";
import { toldWave, waveSlots } from "./engine/waves.ts";
import { idiv } from "./math.ts";
import { energyCarryCap } from "./engine/turn.ts";
import { actionText, cardText, clauses, relicText } from "./text/render.ts";
import { handCardText } from "./text/hand.ts";
import { andList, capitalize, enemyCount, withVoice } from "./text/grammar.ts";
import { leadInfo } from "./run/leads.ts";
import { mustFollow, offDutyBar, offDutyUsable } from "./run/days.ts";
import { stepSize } from "./view.ts";
import type { ArrivalView, GoalView, PartView } from "./parts.ts";
import { goalsOf, partsOf, waveArrivals, zeroed } from "./parts.ts";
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

/** A hand card: `cost` is what playing it costs now (Iron Liver's extra on an Attack card marked to miss, V34d). */
export type HandCardView = CardView & {
  readonly paired: boolean;
  /**
   * Rule 167: this turn's draw marked this Attack card to miss. "misses": played now it deals no damage and does the
   * rest of its text (its `text` says "Miss."); "paid": Iron Liver's extra energy, already in `cost`, makes it hit;
   * null: not marked. It can still be spent.
   */
  readonly miss: "misses" | "paid" | null;
  /**
   * Rule 168: this turn's draw marked this card's symbols dead: these are the symbols it shows on other turns, and
   * `symbols` is empty, so it cannot be spent (unless `drinking.relief.deadSpendsWild`) and pairs with nothing. Empty
   * when not marked. It can still be played.
   */
  readonly deadSymbols: readonly CardSymbol[];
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
  readonly hesitate: boolean;
  /** Rule 155: why it would do nothing now, its parts' numbers then all 0; null when it does something, and for Hesitate. */
  readonly nothing: NothingWhy | null;
  /** What it does in order (rule 68), each number as it lands if you end your turn now (rule 47). Empty for Hesitate. */
  readonly parts: readonly PartView[];
};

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
export type IfClearedView = {
  readonly then: "next" | "again" | "passed";
  readonly comes: readonly ArrivalView[];
  /** For the log: "2 Yard Bulls come in", "1 Debtor comes in again", "the case is passed". */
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
  /** Rule 80: the drinks in you now. */
  readonly drunk: number;
  /** Rules 81, 165-172: what your Drunk does: its chances, the debuff, the refusal at the cap, and the next turn's. */
  readonly drinking: DrinkingView;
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
  readonly scene: { readonly name: string; readonly intent: IntentView | null; readonly tell: TellView | null };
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
  /**
   * Rule 28 (ruling 10, 2026-12-04): the symbols (rule 1's order) and wilds held for later steps, placed when the
   * next beat opens. They count toward no step's pips until then.
   */
  readonly held: { readonly symbols: readonly Sym[]; readonly wilds: number };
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
  /** Rule 29: something already went onto the case this turn (onto a step, or held, rule 28), so the Floor cannot happen. */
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
  /**
   * Rule 109 (the maintainer's ruling 22, 2026-12-04: "Days off are earned"): why no off-duty action may be taken today
   * though some are left, as the board says it ("no day off until you have followed a lead this act"); null when one
   * may, or none is left.
   */
  readonly offDutyNot: string | null;
  /** Rule 109 (ruling 22): how many of the off-duty actions left can still be taken this act, each as soon as the rule allows. */
  readonly offDutyUsable: number;
  /** Rules 120 and 132: the one lead that must be followed today, and the rule that makes it so; null on a free day. */
  readonly mustFollow: { readonly lead: LeadId; readonly rule: 120 | 132 } | null;
};

export type RewardView = {
  readonly view: "reward";
  readonly choice:
    | { readonly choice: "card"; readonly options: readonly CardFaceView[] }
    /** Rule 100 (ruling 23): an elite case's relic, one of two; rule 101: a boss's, one of three. */
    | { readonly choice: "eliteRelic" | "bossRelic"; readonly options: readonly { readonly relic: RelicId; readonly name: string; readonly text: string }[] };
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
 * An intent as shown, its numbers read as the actor comes to act (rule 47):
 * what it does part by part, and its sentence for the log. Rule 155 (the
 * maintainer's decision 1, 2026-12-04): an action that would do nothing now
 * shows its glyph with 0 and says why: an enemy that will not live to act, a
 * case that closes first, the Ragman's Foreclose with no Debtor, Call in a
 * Debt with both Debtors standing, an Advance on a full meter. Its sentence
 * is then the action as written ("Call the Boys: 1 Goon arrives, up to 2
 * Goons"), so its condition shows. No intent: none shown, hidden (V34f), or
 * an action that never does anything (a Scene's Quiet).
 */
function intentView(now: EncSim, f: ActorForecast): IntentView | null {
  if (f.intent === null || !f.shown) return null;
  const { def, ctx } = intentAction(f.at, f.actor, f.intent);
  const parts = partsOf({ es: f.at, ctx, how: def.how ?? null, now }, def.effect);
  const text = actionText({ game: f.at.game, combat: f.nothing === null ? { es: f.at, ctx } : null }, def, f.actor.actor);
  return { action: def.id, name: def.name, text, hesitate: f.intent.hesitate, nothing: f.nothing, parts: f.nothing === null ? parts : zeroed(parts) };
}

/**
 * Rule 179: the told wave's enemies (one wave a turn, rule 177), by type in the order they first come, and where they
 * come in: those fixed as its tell first showed (ruling 24), with rule 55's cap when it can cut them, read on the board
 * as it stands and as the enemy turn after ending your turn now leaves it (`comes`, the forecast's arrivals).
 */
function tellView(es: EncSim, comes: readonly EnemyId[]): TellView | null {
  const wave = toldWave(es.enc);
  if (wave === null) return null;
  const slots = waveSlots(es, wave);
  if (slots.length === 0) return null;
  const arrivals: ArrivalView[] = [];
  for (const { enemy } of slots) {
    const at = arrivals.findIndex((a) => a.enemy === enemy);
    if (at === -1) arrivals.push({ enemy, name: enemyDef(es.game.content, enemy).name, count: 1 });
    else arrivals[at] = { ...arrivals[at]!, count: arrivals[at]!.count + 1 };
  }
  const kase = caseDef(es.game.content, es.enc.caseId);
  const cap = kase.waves[wave]!.upTo;
  const standing = (enemy: EnemyId) => es.enc.enemies.filter((e) => e.enemy === enemy).length;
  const cuts = cap !== undefined && (comes.length < slots.length || arrivals.some((a) => standing(a.enemy) + a.count > cap));
  const upTo = cuts ? cap : null;
  const tc: TextCtx = { game: es.game, combat: null };
  const capText = upTo === null ? "" : `, up to ${andList(arrivals.map((a) => enemyCount(tc, a.enemy, upTo)))} on the board`;
  const text = `${capitalize(comeInText(es, arrivals))}${capText}${onInText(es, wave)}`;
  return { wave, arrivals, upTo, text, at: waveMark(kase, openBeatIndex(es.enc.progress.beats), wave) };
}

// ---------------------------------------------------------------------------
// The stage (rules 175, 184) and the room (rules 180-182)

function stageView(es: EncSim): StageView {
  const { game, enc } = es;
  const kase = caseDef(game.content, enc.caseId);
  const open = openBeatIndex(enc.progress.beats);
  const augie = enc.stage.augie;
  const spot = stepStaging(kase, augie);
  const told = toldWave(enc);
  const waiting: WaitingView[] = [];
  kase.waves.forEach((w, i) => {
    const at = w.waits;
    if (at === undefined || enc.waves[i]!.came > 0) return;
    // Rule 179 (ruling 24): a told wave's figures are those fixed as its tell showed.
    for (const slot of waveSlots(es, i)) {
      // Rule 146: a fixed cast name is known; one rolled from the cases closed is chosen as it comes in.
      const cast = slot.cast?.cast === "fixed" ? slot.cast.name : null;
      waiting.push({ wave: i, enemy: slot.enemy, name: enemyDef(game.content, slot.enemy).name, cast, at, due: told === i });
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
  const name = who.by === "augie" ? "Augie" : who.by === "person" ? personName(game, who.person) : (who.cast ?? enemyDef(game.content, who.enemy).name);
  return { who, name, says: line.says };
}

function personName(game: Game, who: PersonId): string {
  const def = game.content.people[who];
  if (def === undefined) throw new Error(`unknown person ${who}`);
  return def.name;
}

/** Rule 176 (ruling 27): what wave `i` does as it first comes in, as "; then ..." after who it brings, or nothing. */
function onInText(es: EncSim, i: number): string {
  const effect = caseDef(es.game.content, es.enc.caseId).waves[i]?.onIn;
  if (effect === undefined || effect.length === 0 || es.enc.waves[i]!.came > 0) return "";
  return `; then ${clauses({ game: es.game, combat: { es, ctx: { source: { src: "case" }, target: null, subject: null, paired: false }, countsUnknown: true } }, effect)}`;
}

/** "2 Yard Bulls and 1 Goon come in": who arrives, as the tell says it (rule 179). */
function comeInText(es: EncSim, arrivals: readonly ArrivalView[]): string {
  const tc: TextCtx = { game: es.game, combat: null };
  const n = arrivals.reduce((k, a) => k + a.count, 0);
  return `${andList(arrivals.map((a) => enemyCount(tc, a.enemy, a.count)))} ${n === 1 ? "comes" : "come"} in`;
}

/** Rules 180 to 182: what clearing the room now brings, as engine/waves.ts checkCleared does it. */
function ifClearedView(es: EncSim): IfClearedView | null {
  const { enc } = es;
  const kase = caseDef(es.game.content, enc.caseId);
  if (kase.enemies.length === 0 && kase.waves.length === 0) return null;
  for (let i = 0; i < kase.waves.length; i++) {
    const w = kase.waves[i]!;
    if (enc.waves[i]!.came > 0) continue;
    // A wave that would bring no one leaves the room cleared, and the next is brought. A told wave brings what its tell said (ruling 24).
    const comes = waveArrivals(es, waveSlots(es, i), w.upTo, true);
    if (comes.length > 0) return { then: "next", comes, text: `${comeInText(es, comes)}${onInText(es, i)}` };
  }
  const last = kase.waves[kase.waves.length - 1];
  if (enc.tier === "normal" || last === undefined) return { then: "passed", comes: [], text: "the case is passed" };
  const comes = waveArrivals(es, last.enemies, last.upTo, true);
  return { then: "again", comes, text: `${comeInText(es, comes)} again` };
}

/** Rule 181's fist: an ordinary case with enemies, once no wave is left to come. */
function fightThroughView(es: EncSim): EncounterView["fightThrough"] {
  const { enc } = es;
  const kase = caseDef(es.game.content, enc.caseId);
  if (enc.tier !== "normal" || (kase.enemies.length === 0 && kase.waves.length === 0)) return null;
  // A wave whose every enemy its flag leaves out (the Jungle's Goon without fire_unanswered) brings no one, so it is not still to come.
  const brings = (i: number) => kase.waves[i]!.enemies.some((slot) => slot.ifFlag === undefined || es.run.flags.includes(slot.ifFlag));
  if (enc.waves.some((w, i) => w.came === 0 && brings(i))) return null;
  return { standing: enc.enemies.length };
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
  const base = {
    free,
    cap: tuning.drunkCap,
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
    return { uid: e.uid, enemy: e.enemy, name: def.name, cast: e.cast, hp: e.hp, maxHp: e.maxHp, block: e.block, statuses: { ...e.statuses }, intent };
  });
  const scene = intentView(es, fc.scene);

  const kase = caseDef(game.content, enc.caseId);
  // Rule 138: the on-fill effect, with rule 139's swaps from the moment the step fills (the Scene's, and those of the
  // enemies on the board or in a wave still to come), happens later, when the step fills, so a count in it prints as
  // its rule. A wave's enemies are told too: in Sorkin's Vault the Ragman is in the loft until the tickets bring him
  // down, and his read swaps hold from the moment the step fills (batch B3, 2026-12-04).
  const swapsOn = (key: StepKey): Op[] => {
    const out: Op[] = [];
    const add = (actor: ActorRef, pattern: PatternDef | null) => {
      for (const sw of pattern?.swaps ?? []) if (sw.when.swap === "stepFilled" && sw.when.step === key) out.push({ op: "swapAction", actor, from: sw.from, to: sw.to });
    };
    add({ actor: "scene" }, kase.scene.pattern);
    const coming = kase.waves.flatMap((w, i) => (enc.waves[i]?.came === 0 ? w.enemies.map((s) => s.enemy) : []));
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
    drinking: drinkingView(es, fc, hidden),
    spendLimit: game.rules.caseTrack.spendLimit(es),
    block: enc.player.block,
    statuses: { ...enc.player.statuses },
    hand: enc.piles.hand.map((h) => {
      const face = faceOf(game, es.run, h.uid);
      // Rule 166 marks only Attack cards to miss.
      const miss = h.miss !== true ? null : willMiss(es, h.uid) ? "misses" : "paid";
      return {
        ...combatCardView(es, h.uid, "hand"),
        cost: face === null ? null : playCost(es, h.uid, face),
        paired: h.paired,
        miss,
        deadSymbols: h.dead === true ? baseSymbols(es, h.uid) : [],
        refused: face !== null && !game.rules.drink.canPlay(es, face),
        playable: playable.has(h.uid),
        why: cannotPlay(es, h.uid),
      };
    }),
    window: enc.piles.window.map(cview),
    unseenCount: enc.piles.unseen.length,
    discard: enc.piles.discard.map(cview),
    exhausted: enc.piles.exhausted.map(cview),
    habits: enc.piles.habits.map((uid) => combatCardView(es, uid, "habits")),
    enemies,
    scene: { name: kase.scene.name, intent: scene, tell: tellView(es, fc.comes) },
    stage: stageView(es),
    ifCleared: ifClearedView(es),
    fightThrough: fightThroughView(es),
    beats,
    held: { symbols: [...enc.progress.held.symbols], wilds: enc.progress.held.wilds },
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

/** Rule 109 (ruling 22): the board's words for a day when no off-duty action may be taken though some are left. */
function offDutyNotText(game: Game, run: RunState): string | null {
  switch (offDutyBar(game, run)) {
    case "noLeadYet":
      return "No day off until you have followed a lead this act";
    case "yesterday":
      return "No day off two days running";
    case "notEarned": {
      const when = game.content.economy.offDutyWhen;
      const per = when.when === "perCases" ? when.cases : 1;
      return `No day off earned yet: one comes with every ${per} cases closed this act`;
    }
    default:
      return null;
  }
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
        offDutyNot: offDutyNotText(game, run),
        offDutyUsable: offDutyUsable(game, run),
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
      return { view: "reward", choice: { choice: choice.choice, options: choice.options.map((r) => relicView(game, r)) } };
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
