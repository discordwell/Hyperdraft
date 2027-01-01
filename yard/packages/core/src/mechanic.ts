// The mechanic contract (docs/yard/harness/X4-contract.md; design-generic A.2; DESIGN 6.1). A game's defining module
// and its risk module are data and functions the game supplies in `Rules.mechanics`; the engine reaches them only
// through the members below and the runners at the bottom of this file, by role, never by name.
//
// A module's state is plain JSON in the save: `enc.mech[id]` for the fight, `run.mech[id]` for the run, each absent
// for a module that keeps none. A risk module writes none of the defining module's state (ledger L62): its hooks are
// given only their own state, its `writes` may not name the defining module, and every risk hook runs under
// `riskWrote`'s comparison of the defining module's JSON before and after.

import type { Action } from "./actions.ts";
import type { CaseDef, CardDef, CardFace, CaseTier, RelicDef } from "./content.ts";
import { dealRule, mayGain } from "./content.ts";
import type { Amount, EconomyField, Effect } from "./ops.ts";
import type { UnitRef } from "./events.ts";
import type { StatusId } from "./statuses.ts";
import type { ActionId, CardId, CardUid, CaseId, EnemyId, EnemyUid, RelicId, StepKey } from "./ids.ts";
import type { CardNow, EncSim, EventLog, Game, Sim } from "./rules.ts";
import type { DelayedEffect, EffectCtx, EffectSource, EncounterState, EnemyState, GameState, ListChoice, MapStop, ModuleWord, RewardChoice, RunState, StopId } from "./state.ts";
import { keepOpen } from "./state.ts";
import type { MapStopView, MapView, StopCost } from "./run/map.ts";
import type { CardSymbol } from "./symbols.ts";
import type { Words } from "./text/words.ts";
import { wordsOf } from "./text/words.ts";

/** Plain data: what survives JSON.stringify and JSON.parse unchanged. */
export type Json = null | boolean | number | string | readonly Json[] | { readonly [key: string]: Json };

/** A module's name, unique in its game: "case", "drink", "course", "noise". */
export type MechanicId = string;

export type MechanicRole = "defining" | "risk";

/** A counted amount as it stands: `n`, said right after the words `after` of the card's text; null where what it counts is hidden from her now, which is written "?". */
export type AmountNow = { readonly n: number | null; readonly after: string };

/**
 * What a module's public event is about, each part where the module knows it (HG; ask T7-mech-about): the card that did
 * it, the place it stands in the module's own order (delve's block, from 0), the enemy it touched. A screen stamps the
 * enemy, flies the card from its place and moves the place's numbers on the event's own cue; the narration names none
 * of it (the module's `tell` and `say` word it).
 */
export type MechAbout = {
  readonly card?: CardUid;
  readonly block?: number;
  readonly foe?: EnemyUid;
  /** The relic that did it, for what one of the run's relics does by a module's rule: the screen lights it. */
  readonly relic?: RelicId;
  /**
   * The cards that made what the event lands, each by its share (ask only-skating T5-strength-credit: a line's landing
   * deals damage at the turn's end that no card's play holds). The measures credit the damage that follows the event in
   * its step to these cards by share; a module that lands damage on its own event names them here.
   */
  readonly shares?: readonly { readonly card: CardUid; readonly share: number }[];
  /** The whole of the event as the module holds it, for its own readers alone (its screen, its text, its log). */
  readonly own?: Json;
  /**
   * The event's words tell again what the chassis's own events just before it in the step did: to `foe`, or to her by
   * one. The log says them alone, and not the chassis's lines beside them (protocol narrate.ts). Absent, it says both.
   */
  readonly retells?: true;
  /** It showed her something she could not have known, so no undo takes the step back (takes-back.ts). */
  readonly news?: true;
};

/**
 * A public event a module emits: logged as `{ e: "mech" }`, and heard by the risk module when the defining module emits
 * it. `about`, where the module gave one.
 */
export type MechEvent = { readonly by: MechanicId; readonly ev: string; readonly n: number; readonly about?: MechAbout };

/** A foe as it left the board, the foes that stood behind it in the line then, front to back, and whether it walked (fled, or was taken) and was not put down. */
export type FallenFoe = { readonly was: EnemyState; readonly behind: readonly EnemyUid[]; readonly left: boolean };

/** A foe's attack as its move says it: what each hit deals before statuses, how many hits, and the words on it. */
export type FoeAttack = { readonly amount: number; readonly times: number; readonly flags: readonly string[] };

/**
 * What a foe's word to a module lands for where its number is a hit's (`Mechanic.enemyOp.hit`): `n`, before any status
 * counts. `now`: it is that one hit on the player as the fight stands, and the intent shows a hit (last-train: 2 for each
 * loaded carriage); else the intent keeps the word, its number the hit's (a brake thrown for 40 from the front carriage only).
 * `says`: its clause as the fight stands, given what it lands for with every status counted, where the word alone does not
 * tell it (last-train: a bet on damage, and later in the fight on Block). Absent: `enemyOp.text`.
 */
export type WordHit = { readonly n: number; readonly now: boolean; readonly says?: (lands: number) => string };

/**
 * A foe's attack as a module sizes it (`FoeRules.attack`); `flags`, where given, are its words in place of the move's.
 * `counting`: its hits are counted up as the player plays, so the intent says what each would be while there are none yet.
 * `landed`: the foe has struck already this turn, before its move's place in it, and `amount` is what each hit came to, its
 * statuses in it: the intent says that number, whatever has befallen the foe since.
 * `more`: what the player's own turn may still add to `amount`, in words ("6 for each card you lay"), so that a blow of the
 * turn after is told as the least of it.
 */
export type SizedAttack = { readonly amount: number; readonly times: number; readonly flags?: readonly string[]; readonly counting?: true; readonly landed?: true; readonly more?: string };

/** A trait a rule puts on a foe for as long as it says so (`FoeRules.traits`). */
/** `n`: its number, drawn beside its mark (steps off, cards come back). */
export type FoeTrait = { readonly id: string; readonly name: string; readonly says: string; readonly n?: number };

/**
 * A module's rules for single foes (delve, 2026-12-22: "a rule for each thing"), each asked for every foe; a module
 * answers for the ones it knows. Defining then risk, the risk module's under the L62 comparison.
 */
export type FoeRules<S = Json> = {
  /** It came in once the fight had opened (a wave, a summon, a module's arrival), before it shows a move. */
  readonly came?: (es: EncSim, s: S, foe: EnemyUid) => void;
  /** It has left the board, felled or fled, whatever felled it, to get up again or not (engine/down.ts; `was.was.falls`: how often it fell before); `was` is all the board held of it, for `raiseFallen`. */
  readonly gone?: (es: EncSim, s: S, foe: EnemyUid, was: FallenFoe) => void;
  /** Who picks up what it held of yours (engine/taken.ts) as it leaves the board; null, and it comes back to you. Asked once it is off. */
  readonly heir?: (es: EncSim, s: S, foe: EnemyUid) => EnemyUid | null;
  /** The move it shows for the turn to come, given the one its pattern chose. The pattern has moved on either way. */
  readonly move?: (es: EncSim, s: S, foe: EnemyUid, picked: ActionId) => ActionId;
  /**
   * Its attack as it lands now, read once as the attack starts and wherever its move is shown, so the number on its head
   * is the number that lands. Null: as its move says.
   */
  readonly attack?: (es: EncSim, s: S, foe: EnemyUid, as: FoeAttack) => SizedAttack | null;
  /**
   * Its turn has come and it has a move to make (it does not hesitate): what it does before it, true when that is in the
   * move's place. Asked in a forecast for a foe whose move is hidden too; the move itself does nothing there.
   */
  readonly acts?: (es: EncSim, s: S, foe: EnemyUid) => boolean;
  /** Damage has taken health from it and it still stands; `source` says what did it. Bleeding is none: it comes as the foe is about to act, too late to be shown. */
  readonly hurt?: (es: EncSim, s: S, foe: EnemyUid, source: EffectSource) => void;
  /** You gave it its answer (engine/answer.ts): it Hesitates, and the card or the gold is gone. */
  readonly answered?: (es: EncSim, s: S, foe: EnemyUid) => void;
  /** Whether a hand of yours can reach it now, aimed at it or at all of them (engine/lookup.ts `touchable`). Changes nothing. */
  readonly reach?: (es: EncSim, s: S, foe: EnemyUid) => boolean;
  /**
   * What one of your hits comes to on it, its Block still to meet: read wherever one lands or its number is shown. Changes
   * nothing. `source`: what of yours it comes from, or null for a number shown of a hit that comes on a later turn.
   */
  readonly takes?: (es: EncSim, s: S, foe: EnemyUid, amount: number, source: EffectSource | null) => number;
  /**
   * What its statuses that do damage over time take from it now, all the stacks of one at once (engine/statuses.ts
   * `bleed`): 0, and it loses nothing. Absent: the stacks. It may change what the module keeps of the foe.
   */
  readonly bleeds?: (es: EncSim, s: S, foe: EnemyUid, n: number) => number;
  /** Its health has come to 0, whatever took it: true, and it does not fall. The rule has given it health again and done what that was worth. */
  readonly emptied?: (es: EncSim, s: S, foe: EnemyUid) => boolean;
  /** One of your hits has met it, its Block or its health; `source` says what of yours did it (engine/second.ts `yourDoing`). */
  readonly struck?: (es: EncSim, s: S, foe: EnemyUid, source: EffectSource) => void;
  /** What stands on it now by this rule, shown beside its kind's own traits (content TraitDef). */
  readonly traits?: (es: EncSim, s: S, foe: EnemyUid) => readonly FoeTrait[];
  /** Which of its kind's own traits (content TraitDef), by id, have stopped holding: a sleeper that has woken, a crust knocked off. */
  readonly traitsOver?: (es: EncSim, s: S, foe: EnemyUid) => readonly string[];
  /** Its move is made and it still stands. */
  readonly acted?: (es: EncSim, s: S, foe: EnemyUid) => void;
  /**
   * Whether it makes its next move too before the next foe has its turn, asked once each time it has moved (`acted` first)
   * and still stands. Its Block is not removed again and it does not bleed again. Absent, or false: one move a turn.
   */
  readonly again?: (es: EncSim, s: S, foe: EnemyUid) => boolean;
};

/**
 * A move a foe's own rule puts in the place of its order's (`FoeRules.move`, and `showMove` in the middle of a turn), and
 * when, in the foe's own words: `hard` where Hard's are others. The wiki's order line is these words, and its check holds
 * them in play (packages/wiki `Claim` "put").
 */
export type FoePut = { readonly move: ActionId; readonly says: string; readonly hard?: string };

/** One hit on the player at the step before Block (ask T3-contract 1). `flags` are the words on the attack (`batter`). */
export type IncomingHit = { readonly amount: number; readonly attack: boolean; readonly flags: readonly string[]; readonly source: EffectSource };

/** A hit on the player once it has landed: how much of it Block stopped, and the health it took. */
export type LandedOnYou = IncomingHit & { readonly absorbed?: number; readonly lost?: number };

/**
 * What a module's step before Block lets through: `pass` of the hit goes on (0 to its amount); `block: false` sends it past
 * Block. `to`: the hit lands on that foe and never on the hero, as hard as `pass` says (more than it was, where a game says so), so
 * no step after it is asked and no `afterHit` hears it.
 * `amount`, where the step made the hit itself another (a strike halved): the log says that one, and at 0 there was none.
 * `gold`: the run's money the step took for the part it kept from you (Harrow's Dips on the Trolley).
 * `stops`: the most of it Block stops, where some of it gets past any Block; Block that meets none of it is kept.
 * `half`: each 2 of your Block stop 1 of it (Harrow's Soldier Dace on Hard).
 */
export type HitAnswer = { readonly pass: number; readonly block: boolean; readonly stops?: number; readonly half?: true; readonly to?: EnemyUid; readonly amount?: number; readonly gold?: number };

/** A status put on a figure (`Mechanic.hooks.statusApplied`): `n` is what came, after any cap. */
export type StatusPut = { readonly unit: UnitRef; readonly status: StatusId; readonly n: number; readonly by: EffectSource };

/** One hit on a foe before its Block, `amount` as the statuses leave it (`Mechanic.foeHit`). */
export type FoeHit = { readonly foe: EnemyUid; readonly amount: number; readonly attack: boolean; readonly source: EffectSource };

/** One way to play a card of the hand: the foe it is aimed at, and the module's own text for the rest ("" for nothing). */
export type PlayWay = { readonly target: EnemyUid | null; readonly how: string };

/** What a module reads a typed play or act with: what it shows of itself, and the hand's cards and the foes by their typed names. */
export type TypedAt = {
  readonly view: Json;
  readonly card: (named: string) => CardUid | null;
  readonly foe: (named: string) => EnemyUid | null;
};

/**
 * How the cards of the hand may be played, where a play names more than one foe (a follower, a set of cards, a way to
 * cast it). The defining module's only, and then the whole say: core asks it for every play and reads no target off a
 * card's face (rule 71). Core has checked the turn, the hand, the energy and the module's `canPlay` before it asks.
 */
export type Plays<S extends Json = Json> = {
  /** The ways worth listing for this card now, the likeliest first: few, for the search, the bots and the text game. */
  readonly menu: (es: EncSim, s: S, card: CardUid) => readonly PlayWay[];
  /** Why this way is not one, in words the text game shows, or null: every legal way is, listed or not. */
  readonly problem: (es: EncSim, s: S, card: CardUid, way: PlayWay) => string | null;
  /** The way in words, after the card's name ("on Bosun", "young"); "" for one that names nothing. */
  readonly name: (es: EncSim, s: S, card: CardUid, way: PlayWay) => string;
  /**
   * The way a player typed after the card's name, as the text game takes it, listed or not: the way, why it names none,
   * or null for words that are not a way of this module's. Absent: only the listed ways can be typed.
   */
  readonly read?: (typed: string, card: CardUid, at: TypedAt) => PlayWay | { readonly refused: string } | null;
};

/** A module's acts in the player's turn that are no card's play: action `mech`, with the module's own payload. */
export type Acts<S extends Json = Json> = {
  readonly menu: (es: EncSim, s: S) => readonly string[];
  readonly problem: (es: EncSim, s: S, payload: string) => string | null;
  readonly name: (es: EncSim, s: S, payload: string) => string;
  /** The act a player typed, listed or not: its payload, why it names none, or null for words that are no act's. */
  readonly read?: (typed: string, at: TypedAt) => string | { readonly refused: string } | null;
  /** Does it. It may push effects (`runEffect`), and one that asks for a choice pauses the turn as a card's does. */
  readonly apply: (es: EncSim, s: S, payload: string) => void;
  /**
   * They are weighed with the plays by whoever thinks a turn through (engine/step.ts playActionsOf), and undone like one.
   * Where only some are, which: `is` says it of a payload, and `menu` lists those, which `menu` above leaves to it.
   * Absent: listed alone.
   */
  readonly play?: true | { readonly is: (payload: string) => boolean; readonly menu: (es: EncSim, s: S) => readonly string[] };
};

/** Where a played card goes as its play finishes: the pile's name, "top" for the top of the draw pile. */
export type PlayedTo = "hand" | "discard" | "exhausted" | "top";

/** What a module's `turnEnd` is given: the turn's payload, and the defining module's public events of this turn end (the risk module's to hear). */
export type TurnEnd = { readonly payload: string; readonly heard: readonly MechEvent[] };

/**
 * The defining module's end-turn payload (ask T3-contract 2): a string, so the action `{ t: "endTurn", payload }` and
 * its key `endTurn:<payload>` name no game's fields and a recorded key stays valid.
 */
export type EndTurnPayloads = {
  /** The payload of a turn that does nothing: the forecast's dry turn and a Habit's trial turn end with it. */
  readonly none: (es: EncSim) => string;
  /** What `legalActions` lists, in order. It may list only some of what the module takes; `problem` takes the rest. */
  readonly menu: (es: EncSim) => readonly string[];
  /** The first payload `menu` lists is the turn as the screen has it ready, so a bare "end turn" typed is that one. Absent: a bare one names no payload, and `problem` may refuse it (beast: which end of the cage). */
  readonly ready?: true;
  /** Why the module does not take this payload now, or null. */
  readonly problem: (es: EncSim, payload: string) => string | null;
  /** The payload's name in the text game and the client: "spend Jab #2 + Duck #3". `card` names a card as the screen does. */
  /**
   * `fight`, the fight under way where the payload is named on one (ask beast T4-door-heads: "End turn: shut the door on
   * two" says what the press does now); a module that reads none of it names the payload as before.
   */
  readonly name: (payload: string, card: (uid: CardUid) => string, fight?: EncSim) => string;
  /**
   * What the payload does where it does not end the turn (a relic's "your first landing each turn does not end it"): done
   * in the turn, which goes on, with `turnEnd` not run for it; the risk module hears it through `cardHeard`. Null for a
   * payload that ends the turn. Absent: every one does.
   */
  readonly goesOn?: (es: EncSim, payload: string) => (() => void) | null;
  /** The cards the payload commits, in its order (the screen marks them; an example's `canSpend` reads them). */
  readonly cards: (payload: string) => readonly CardUid[];
  /**
   * Whether a turn that ends on `payload` now goes along the hand from the left, so that its order says which card stays
   * or acts. Then the end of the turn may say how the player has laid it (actions.ts `hand`; BRIEF 5.182). Absent: never.
   */
  readonly readsHand?: (es: EncSim, payload: string) => boolean;
  /**
   * The payload a typed name names, or null when the text is not in `name`'s words: the text game takes a turn typed as
   * its action list words one ("Work: Pick #1 on 1, Chisel #4 on 2"), though `menu` lists only some (T5 r1 finding F6).
   * `card` reads a card as the screen names it ("Mattock+ #3", "Mattock", "#3"), each card once, or null. `step` still
   * checks the payload with `problem`. Text in `name`'s words that names what the module refuses before any payload
   * exists (a card not in the hand, a block off the course) is answered `{ refused }` in the module's words: it read
   * "unknown command" (T5 r3, LN32 (3)). `view`: what the module shows of itself (`observe`), for the names on it.
   */
  readonly read?: (typed: string, card: (named: string) => CardUid | null, view?: Json) => string | { readonly refused: string } | null;
  /**
   * What ending the turn on this payload would fire, in the order it fires (HG; ask T5-forecast-member; delve's rule 2.3
   * and promise 3, "what is shown is what happens"): each fire's place in the module's own order, its card, the tier it
   * fires at and which fire of that card this is. A screen draws it before the turn ends. Called only through core's
   * `payloadForecast`, on a copy of the fight drawn from public information with the log off, and only for a payload
   * `problem` takes: it may run the turn's end itself (delve's Work on a recording port), and nothing it writes reaches
   * the game. Null: the module refuses the payload after all.
   */
  readonly forecast?: (es: EncSim, payload: string) => readonly PayloadFire[] | null;
  /** What a forecast fire at place -1 is, in the module's words ("a thing beside the course"). Absent: no fire is at -1. */
  readonly before?: string;
  /**
   * What ending the turn on this payload leaves when the player next acts, as the game's own page foretells it. For a game
   * whose turn starts with more than a hand: core's forecast ends with the foes' turn, and Last Train's train activates once
   * more before the player does. Read from public information alone, and it writes nothing. Null: the module refuses the end.
   */
  readonly leaves?: (es: EncSim, payload: string) => TurnLeaves | null;
  /**
   * The turn search's options (sim turn-search.ts leafValue): every seed is valued at the leaf; with `grow`, the best
   * `beam` payloads of each round are grown again until none grows, and the best of all is the turn's end. `grow` adds
   * each card it can in every place that card can go, before, between and after the cards in the payload, so a card
   * worth nothing alone (a set-up, a pay-off) can be the last one added: growth in one order loses it to the beam
   * (X4-contract.md, "Growth in every order"; sim grow-order.ts holds it).
   */
  readonly search: {
    readonly seeds: (es: EncSim, all: boolean) => readonly string[];
    readonly grow?: (es: EncSim, payload: string) => readonly string[];
    /**
     * The order of a turn's card plays matters past what the turn search's beam keeps: the search plays its best line
     * again with one play moved, one left out, or an aimed one at another thing, and keeps a line the leaf rates higher
     * (sim turn-search.ts `polish`). A depth's beam keeps the lines that are best to end the turn on, so a card worth
     * more later (a calm after the noise that panics the cage, a doubler after the Fright it doubles) was played first
     * in every kept line (A2 r1, beast: the measuring player held the door for 2 to 4 health more than the same cards in
     * another order). Absent: the search keeps its beam's best, as the earlier games' players and records play.
     */
    readonly reorder?: true;
  };
};

/** A thing the run holds beside its cards and relics, and what it does (`run.holds`). */
export type HeldThing = { readonly name?: string; readonly says: string };

/**
 * What holds of single cards and foes as the fight stands, by uid, and neither their words nor the observation has it
 * (`things`): a page has it on the card and over the foe. `says`: whole sentences.
 * A card: `adds`, what playing it now adds to a number of the board, and what that is made of.
 * A foe: `turn`, the turn it makes its move on where that is further off than its next, and why; `then`, what its hit will
 * be the time after with nothing done about it; `traits`, what a trait of its comes to now, by the trait's id, in place of its words.
 * `here`: what the room does all through the fight, which is told once a fight.
 */
export type ThingsNow = {
  readonly here?: readonly string[];
  readonly cards?: Readonly<Record<string, { readonly says?: readonly string[]; readonly adds?: { readonly to: string; readonly n: number; readonly why: string } }>>;
  readonly foes?: Readonly<Record<string, { readonly says?: readonly string[]; readonly turn?: { readonly n: number; readonly says: string }; readonly then?: { readonly damage: number; readonly times?: number; readonly says: string }; readonly traits?: Readonly<Record<string, string>> }>>;
};

/** A health that the end of a turn leaves. `orLess`: it hangs on what nobody can know yet, and this is the most it can be. */
export type HealthLeft = { readonly hp: number; readonly orLess?: true };

/**
 * What an end of the turn leaves when the player next acts (`EndTurnPayloads.leaves`), and where it wins the fight (`won`: with
 * whatever is hidden) what stands as it is won, before what a win heals. `you.unknown`: a foe acts whose move is hidden, so it
 * can't be told. `you.onTheWay`: what becomes of your health before it stands so, in the module's words. `falls`: before the
 * foe acts, after it has, or it leaves by itself, or is spared and stands as the fight is won. `comes`: the name of one that is not on the board yet, and is by then.
 * `opens`: what the next turn starts with on the player's side before the player acts, and `also`: what else holds then, in
 * the module's words.
 */
export type TurnLeaves = {
  readonly you: HealthLeft & { readonly falls?: true; readonly unknown?: true; readonly onTheWay?: string };
  readonly foes: readonly (HealthLeft & { readonly uid: EnemyUid; readonly falls?: "before" | "after" | "leaves" | "spared"; readonly comes?: string })[];
  readonly won: boolean;
  readonly also?: readonly string[];
  readonly opens?: string;
};

/**
 * One fire of a forecast turn (`EndTurnPayloads.forecast`): `at`, its place in the module's own order from 0 (delve's
 * block), or -1 where the module says what -1 is (`EndTurnPayloads.before`: delve's thing beside the course); `card`,
 * the card that fires; `tier`, the tier it fires at, any whole number from 0 (a module may raise a card past the game's
 * top tier: delve's gained tier "has no top"; ask A1-forecast-bounds); `times`, which fire of that card this is in the
 * turn, from 1.
 */
export type PayloadFire = { readonly at: number; readonly card: CardUid; readonly tier: number; readonly times: number };

/** What a step between fights did as `Mechanic.run.settle` is asked: the deck changed, a card reward was passed, a day starts, or one was rested away. */
export type RunStep = "card" | "pass" | "day" | "rest";

/**
 * The place of a card reward being filled, as `Mechanic.offerWeight` reads it: `place` of `of`, counted from 0, on the page
 * of a fight of this tier. `roll`: a whole number below `below` from the page's own stream, the same at every place of the
 * page for the same `n` (0 to 99), so a module may choose which place keeps a rule and no other roll of the run moves.
 */
export type OfferPlace = {
  readonly place: number;
  readonly of: number;
  readonly tier: CaseTier | "rare" | "power";
  readonly roll: (n: number, below: number) => number;
};

/**
 * One thing a module offers between fights (X4b): its payload, and its name and price ("" where it asks nothing) as the board says them; `gives`,
 * what taking it makes, in a sentence (delve's forge: the card's words a tier up), where the name alone does not say.
 * `forced`: the game gives it, and the player takes it before going on: while one is listed the board offers only the
 * forced acts, no way on and no day's action (only-skating T4 fixer, 2026-12-13; LN318, LN319: the dark gods' gift given
 * unasked, which a person could walk past while it was an act like any other). At an event stop they are its ways, and
 * its day ends once none is listed (run/map.ts `eventAt`; ask T3-ways).
 * `instead`: one of the choices of the stop the run stands on (content `StopDoes` either, its `acts`), listed only while
 * that stop waits (`choosingAt`): taking it is the stop's one choice, so it ends the day as the stop's rest would
 * (delve's bunk, 2026-12-22). Every other act leaves the day as it was.
 * `leave`: this one may be left, in a module whose other offers are only to be taken (`HubActs.leave` says it of them
 * all): delve's dig on stands beside its forge. Its `worth` is its price for the sim's players, as `HubActs.leave.worth`
 * is, read on the run it is offered on. 0 or less: the cheap policy leaves it.
 * `heals`: it is a better rest (mothlight's warm bed, 2026-12-22): the health it gives this run now and the gold it asks,
 * in numbers for the sim's players, which weigh it as the rest it stands beside. Its words stay in `price` and `gives`.
 * `worth`: what the module reckons it is worth to this run, in health a fight, for the sim's players (`HubActs.leave`), where
 * that hangs on the run and its payload alone does not say. The observation carries it and no page shows it.
 * `NEVER_WORTH`: they never take it (a way back to the choice before, which would be chosen again).
 */
export type HubOffer = { readonly payload: string; readonly name: string; readonly price: string; readonly gives?: string; readonly forced?: true; readonly instead?: true; readonly leave?: { readonly worth: number }; readonly worth?: number; readonly heals?: HubHeal };
export type HubHeal = { readonly hp: number; readonly gold: number };
export const NEVER_WORTH = -1000;

/**
 * Where a module's acts between fights are listed (`HubActs.menu`): the board; a reward screen, the run's opening
 * choice or another; the Fence, the shop with its removal (ask T3-button-screens; LN2066 (3): an act that answers the
 * deck, such as pelagic's button, stands after a buy and a removal too), where only a module that says so is asked
 * (`HubActs.atFence`); or a stop of the map whose kind is the module's act (content `StopDoes` mech, last-train A1): the
 * act's name and the stop, so the module lists what that stop offers (a Pick-up's riders, The Offer's prices) and
 * nothing of the board's own (a Berth's card). A stop's offers are listed only by the module the kind names, only
 * while the player stands there with its next row ahead (`stopActHere`), and only until one is taken (`MapState.acted`).
 * `opening` is false at the Fence and at a stop: the run's opening choice is a reward screen's, so a menu that reads
 * `opening` past the board reads both as any later screen (only-skating's stash offer). `choice`: what the reward screen
 * offers now, for a menu that keeps off a page with no room for it (last-train's Berth, beside fittings).
 */
export type HubAt =
  | { readonly screen: "board" }
  | { readonly screen: "reward"; readonly opening: boolean; readonly choice?: RewardChoice["choice"] }
  | { readonly screen: "fence"; readonly opening: false }
  | { readonly screen: "stop"; readonly act: string; readonly stop: StopId; readonly opening: false };
export const ON_BOARD: HubAt = { screen: "board" };
export const AT_FENCE: HubAt = { screen: "fence", opening: false };

/**
 * The screen a state stands on, as `HubAt` names it, or null where no act or setting between fights is listed (a fight,
 * the Study, the run's end). A reward screen's choice is the run's opening where its open choice says so.
 */
export function hubAtOf(state: GameState): HubAt | null {
  const s = state.screen;
  if (s.screen === "board") return ON_BOARD;
  if (s.screen === "fence") return AT_FENCE;
  if (s.screen !== "reward") return null;
  const head = s.queue[0];
  const opening = (head?.choice === "card" || head?.choice === "prizeRelic") && head.opening === true;
  return { screen: "reward", opening, ...(head === undefined ? {} : { choice: head.choice }) };
}

/**
 * A module's act between fights (X4b; delve's forge, its promise 23): listed on the board after the day's actions and
 * taken without ending the day, as the action `{ t: "mech", id, payload }` (key `mech:<id>:<payload>`), recorded and
 * replayed as any action. `menu` lists only what the player can take now, best first (the sim's run policy takes the
 * first listed), and lists nothing once it has nothing left to sell; `apply` takes one payload the menu listed, writes
 * the run through `sim` (a card's tier with `raiseTier`, gold) and returns the module's run state. A risk module's
 * both run under the L62 comparison, as its fight members do.
 */
export type HubActs<R extends Json = Json> = {
  /**
   * `at`: the screen the acts are listed on, the board, a reward screen with whether its choice is the run's opening
   * (only-skating T5 finding 15: the dark gods' stash offer stood on the first fight's card screen, before the stash it
   * stands beside), or the Fence where the module asks for it (`atFence`). A module that lists the same acts everywhere
   * ignores it.
   */
  readonly menu: (game: Game, run: RunState, r: R | null, at?: HubAt) => readonly HubOffer[];
  readonly apply: (sim: Sim, r: R | null, payload: string) => R;
  /**
   * The module's offers are ones a player may leave (only-skating's dark gods' gifts, each with a price; ask
   * T3-hub-refuse): the sim's players weigh each against leaving it, never take the first listed. `worth` prices an
   * offer for the cheap run policy in health a fight, as `relicWorth` prices a relic (taken when above 0, the best
   * first); without it the cheap policy leaves every offer and the lookahead decides by its rollouts, leaving among
   * them. Absent: the module lists only what is to be taken, and the first listed is taken (delve's forge).
   */
  readonly leave?: { readonly worth?: (game: Game, payload: string) => number };
  /**
   * What a stop of the module's act holds, in its words, as the map says it before the stop is chosen (the map's
   * `MapStopView.says`; last-train A1: a Pick-up's "one more flatcar", or its riders' scrip at the cap). Absent: the
   * map says nothing of such a stop but its kind's word.
   */
  readonly says?: (game: Game, run: RunState, r: R | null, act: string) => string;
  /**
   * The module's acts are listed at the Fence too (`HubAt` fence; ask T3-button-screens), after its own actions, and
   * taken there as on the board: none leaves the Fence, and the Fence's own one-way rule (a buy or removal that leaves
   * nothing to pay for leaves it) waits until the module lists none there. Absent: the module is never asked at the
   * Fence, so a module that ignores `at` (delve's forge) keeps off the shop.
   */
  readonly atFence?: true;
  /**
   * Whether an act is a gift with a catch: it gives the run something good and takes health, or may take it, or leaves
   * the run something that hurts it. Said from what the act does in the module's own data, never by its id (the sim's
   * bold player takes every one: sim habits.ts). Absent: the module lists none.
   */
  readonly trap?: (game: Game, payload: string) => boolean;
  /**
   * What stands at an event stop of the map (content `StopDoes` event), for the map's page: its name and what it does,
   * in place of its kind's own words; or of a fight there or the act's last, a name of the module's own (who waits in it,
   * and who comes after them) and what the module adds to it, said after what it pays, or, `instead`, in its place. Asked of a stop whose kind the
   * player knows: whether they know the fight too is the module's to tell. Null for a stop that is not the module's.
   * Absent: the kind's words.
   */
  readonly stands?: (game: Game, run: RunState, r: R | null, stop: MapStop) => { readonly name?: string; readonly says: string; readonly instead?: true } | null;
  /** The scenes (content `MapRules.stopScenes`) an event stop that waits shows as the run comes to it, by id. Absent: none. */
  readonly scenes?: (game: Game, run: RunState, r: R | null, stop: MapStop) => readonly string[];
  /**
   * The scenes (content `MapRules.stopScenes`) played as the module's acts come to stand on the board, by id: asked as a day
   * begins on the map, and as the run comes to a stop that waits on its choice (`StopDoes` either). Absent: none.
   */
  readonly opens?: (game: Game, run: RunState, r: R | null) => readonly string[];
  /**
   * A fight the act just taken on the board starts, once its run state is kept: at an event stop, in the place of what is
   * left of its day, which ends as that fight's rewards do. The module forgets it as the fight closes. Absent, or null: none.
   */
  readonly starts?: (game: Game, run: RunState, r: R | null) => CaseId | null;
  /** What the run owes or is owed further up the line, each in a sentence, as the map says them (`MapView.owes`). Absent: nothing. */
  readonly owes?: (game: Game, run: RunState, r: R | null) => readonly string[];
};

/**
 * One setting a module lists between fights (`Settings.menu`): its payload, and its name as the screens and the text
 * game say it ("Add a Glow Source"). `now`: what it stands at now, where the name alone does not say ("4 Glow Sources").
 * `over`: what holds of it and of those listed after it, in a sentence, for whoever reads them as text.
 */
export type SettingOffer = { readonly payload: string; readonly name: string; readonly now?: string; readonly over?: string };

/**
 * A module's setting between fights (ask T3-settings; LN2066 (2); pelagic's basic sources, LN2005, LN2030): a change the
 * player makes free and as often as they like, such as how many basic sources the deck holds. Unlike an act (`HubActs`)
 * it is never in `legalActions`, so no bot and no walk of every action loops on it: the observation and the text game
 * list it, and it is taken by its key `setting:<id>:<payload>` (the action `{ t: "setting", id, payload }`) through
 * `legalAction` and `step`, recorded and replayed as any action, on each screen `menu` lists it on (the board, a reward
 * screen, the Fence; `HubAt`). The screen stays: a setting ends no day and answers no choice, except at an event stop
 * whose ways it takes away: that stop's day then ends (run/map.ts `settleEvent`). `menu` lists what may be set now;
 * `apply` takes one payload it lists, writes the run through `sim` (the deck's cards) and returns the module's run state.
 * A risk module's both run under the L62 comparison. A card the setting adds and removes is marked `basic` (content
 * `CardDef`), so the shop's paid removal and the Study leave it to the setting. A card it adds takes a gain place of
 * its own (`gainPlace` with a slot no card was gained at, such as the run's next uid): one screen may add, take out and
 * add again, and rule 129 names each card by its origin.
 */
export type Settings<R extends Json = Json> = {
  readonly menu: (game: Game, run: RunState, r: R | null, at: HubAt) => readonly SettingOffer[];
  readonly apply: (sim: Sim, r: R | null, payload: string) => R;
};

/**
 * A module's say as a cleared room would end (X4c; ask T4-won-fight): `say` may bring in what the module told (core
 * `addEnemy`, as at a turn's start); while anyone it brought stands, the room is not cleared and the fight goes on.
 * `heard` is what the risk module would hear of the turn end that cleared the room, as far as it went (the defining
 * module's public events of it, `TurnEnd.heard`), empty when no turn end cleared it: so a risk module can bill the
 * winning Work's own noise, which its `turnEnd` hears only after (and must not bill twice). It holds a room open at most
 * `most` times in one fight, a whole number from 1 to CLEARED_MOST (`mechanic.contract` holds it), so a room cannot be
 * held open for ever.
 */
export type ClearedSay<S extends Json = Json> = { readonly most: number; readonly say: (es: EncSim, s: S, heard: readonly MechEvent[]) => void };

/** The most times one module may hold a cleared room open in a fight (X4c): a room held longer is a fight that does not end. */
export const CLEARED_MOST = 3;

/** One rule a module states, with its text (A.3). `title`: what a page of the rules calls it, in the words the screen uses; absent, the last part of its id ("course.work-order": "Work order"). */
export type MechRule = { readonly id: string; readonly text: string; readonly title?: string };

/**
 * Where a card's `mech` operation is worded for a run (Mechanic.cardOp's `text`): the game, and the relics the run holds,
 * as `cardText` is given them. A relic may set a number the clause says for the whole run (the third game's dare stakes
 * under Stunt Mat, Prize Budget and Double or Nothing; beast A3 r2 referee, G1). Absent, the clause is said at the
 * module's own numbers, as its rules say them. `now`: what `cardOp.now` read, said in the place of the number printed.
 */
export type CardOpTextAt = { readonly game: Game; readonly held: readonly string[]; readonly now?: number };

/** How a screen and the text game say a module's choice of cards from the hand: taking one, before its name, and stopping; `what`, with no name after it, where `pick` needs one. */
export type HandChoiceWords = { readonly pick: string; readonly done: string; readonly what?: string };

/** A card of a module's list (`Mechanic.picks`), and why it cannot be taken now: words for the player, or null where it can. */
export type ListedCard = { readonly card: CardUid; readonly why: string | null };

/** What a module is asked of an open list: its word and the number its card prints, how many cards were taken, and those laid out for it alone that are left. */
export type PickAsk = { readonly ev: string; readonly n: number; readonly taken: number; readonly laid: readonly CardUid[] };

/**
 * How a screen and the text game say a list: taking one, before its name, and leaving once one was taken, as a choice from
 * the hand; what it asks ("Pick a card"), what a card costs, where it costs anything ("3 Hype each"), and leaving with
 * nothing done.
 */
export type PickWords = HandChoiceWords & { readonly title: string; readonly cost?: string; readonly back: string };

/** A fault a module's `check` finds in the game's content. */
export type MechFault = { readonly code: string; readonly path: string; readonly message: string };

/**
 * Rule 182: the most times an elite's or boss's last wave comes in again; a room cleared after that passes the case
 * (rule 181). Without a bound the fight had no end for a player who fought and never filled the last steps: in
 * Ashworth's Mirrors and the Spur two Guests from Below came back at full HP each time the last fell, and the trace's
 * expert, and greedy in 4 runs of 300, killed them for thousands of turns (notes/her-mark-4a.pays.notes.md, D). It
 * sits above every fight that ended on its own in the census behind it (1,946 elite and boss fights in 469 runs): most
 * met 0 to 3 returns, the trace's most is 32 (run expert regular 1063024, the Spur, cracked on turn 34) and the
 * census's 39 (greedy, the Spur, cracked on turn 80). So a player who closes the case plays it as before.
 */
export const LAST_WAVE_AGAIN = 40;

/** A card of a deck read as a whole, and whether it is upgraded (`Mechanic.deckWorth`). */
export type DeckCard = { readonly card: CardId; readonly upgraded: boolean };

/**
 * How many cards a fight's own card reward shows, by how it was fought (`Mechanic.offer`). Relics that change `offerSize`
 * change this number too. The fight's page and its reward read one number: run/rewards.ts `fightOffer`.
 */
export type FightOffer<S extends Json = Json> = {
  /** The number were the fight won as it stands. */
  readonly now: (es: EncSim, s: S) => number;
  /** The least and the most a fight of this tier can give, for a page read before the fight. */
  readonly span: (game: Game, tier: CaseTier) => { readonly least: number; readonly most: number };
  /** The rule in a line, for the wiki: "One card more than your fullest cell held." */
  readonly says: string;
};

export type Mechanic<S extends Json = Json, R extends Json = Json> = {
  readonly id: MechanicId;
  readonly role: MechanicRole;
  /** Whether the module alone can finish a fight (DESIGN 6.1, L18). With one, a cleared elite or boss room brings its last wave again, up to LAST_WAVE_AGAIN times (rule 182). */
  readonly secondWay: boolean;
  /** What it writes: its own id, chassis parts ("arrivals", "drunk", "hand"). A risk module's may not name the defining module. */
  readonly writes: readonly string[];
  readonly tuning: Readonly<Record<string, Json>>;
  readonly rules: readonly MechRule[];
  /**
   * Its rules as a game's tuning plays them (a fork's arm, a variant: content overrides reach the tuning and never the
   * module), where a rule says a number or a switch of the tuning (only-skating T4 fixer, 2026-12-13: a fork arm's rules
   * read the built arm beside cards worded for its own). Absent: `rules`. Read through `rulesOf`.
   */
  readonly rulesAt?: (game: Game) => readonly MechRule[];
  readonly check: (game: Game) => readonly MechFault[];
  /** Its state in a fight, from its state in the run (null when it keeps none). Absent: no fight state. */
  readonly init?: (es: EncSim, run: R | null) => S;
  /**
   * A copy of its state in a fight that shares nothing with it that either may change, its members in their order (engine/clone.ts
   * `cloneState`). For a big state alone: a search copies it at every play, and by name that is five times quicker than
   * core's copy of any plain JSON. Absent: that.
   */
  readonly copy?: (s: S) => S;
  /**
   * Its state in the run (ask 4): made as the run starts, and changed as each fight closes, before the case's rewards.
   * `carried`: what the player carries of it, in a few words beside the run's gold on every screen ("ore: 5
   * bluesilver"), or null for nothing (T5 r1 finding F9: the pack's ore was on no screen). `fight`: the fight under way
   * and the module's state in it, on a fight's screen, so a debt the fight has already paid stops showing (ask beast
   * T4-owed-line: "owes a forfeit: 7" stood through the fight whose first turn took it); a module that reads none of it
   * says its run state as before. `run`: the run it is carried in, so a line can name the run's cards (last-train T5 r1
   * finding 13: a Berth's card was named nowhere once chosen).
   */
  readonly run?: {
    readonly init: (game: Game, run: RunState) => R;
    readonly close: (es: EncSim, s: S | null, r: R) => R;
    readonly carried?: (game: Game, r: R, fight?: { readonly es: EncSim; readonly s: S | null }, run?: RunState) => string | null;
    /**
     * What of it does something all through the run as a relic does, and is none: who rides along, a blessing. Each with what
     * the page says of it when it is pointed at. `fight`: as `carried` has it. Absent: nothing.
     */
    readonly holds?: (game: Game, r: R, fight?: { readonly es: EncSim; readonly s: S | null }) => readonly HeldThing[];
    /**
     * What the map says of a stop still ahead when it is pointed at, beside its name and what it pays: who waits there and
     * what the place does. Out of the stop as the map shows it, so what the map hides stays hidden. Absent, or null: nothing.
     */
    readonly atStop?: (game: Game, r: R, run: RunState, map: MapView, stop: MapStopView) => string | null;
    /**
     * The fight as this run meets it: its case, or one with other numbers for those who stand in it or are still to come. Asked as it
     * starts and whenever somebody is read or let in (run/difficulty.ts `effectiveCase`, run/jobs.ts `caseHere`), so what it gives goes by
     * the run alone and is the same each time. Only-skating's daemons, bigger with every gift held. Absent: the case.
     */
    readonly meets?: (game: Game, r: R, run: RunState, kase: CaseDef) => CaseDef;
    /**
     * What the stops still ahead cost beyond what their kinds do, by stop, for the sim's players to weigh a route by
     * (run/map.ts `MapStopView.costs`): only-skating's fights that are a debt's. Absent: nothing.
     */
    readonly costs?: (game: Game, r: R, run: RunState) => ReadonlyMap<StopId, StopCost>;
    /**
     * How many times over the fights still ahead pay their coin, by stop (run/map.ts `coinTimesAt`): the map says it, and the
     * fight pays what the map said as she went in. Only-skating's fights under a god's mark. Absent: once.
     */
    readonly coinTimes?: (game: Game, r: R, run: RunState) => ReadonlyMap<StopId, number>;
    /**
     * Sets right what follows the deck by itself, as a step between fights changes it: pelagic's plain sources, which no
     * player sets. Asked after a card is taken, bought, taken out or made better, after a card is passed, and as each
     * day starts, before the run goes straight on into a fight. Its run state is stored back. Asked twice on one deck, it
     * changes nothing the second time. A module's own `hub` and `settings` set it right themselves, in their `apply`.
     */
    readonly settle?: (sim: Sim, r: R, after: RunStep) => R;
    /**
     * She has set out for the stop `to` (the last in `map.taken`), and nothing there has begun: moult's climb where no
     * road leads costs health. It may change the run, not the map. Its run state is stored back.
     */
    readonly setsOut?: (sim: Sim, r: R, to: MapStop) => R;
    /**
     * A stop between fights made `made`, a double of `card`, in the deck: what the module keeps of a card by its uid (a
     * trick's own points, a card that costs nothing) the double has too. Its run state is stored back.
     */
    readonly doubled?: (r: R, card: CardUid, made: CardUid) => R;
  };
  /** Its act between fights, on the board (X4b): delve's forge. */
  readonly hub?: HubActs<R>;
  /** Its setting between fights, never in `legalActions` (ask T3-settings): pelagic's basic sources. */
  readonly settings?: Settings<R>;
  readonly hooks: {
    readonly turnStart?: (es: EncSim, s: S) => void;
    /**
     * After rule 13's energy and the turn's draw (its draw triggers included), before the turn-start triggers and the
     * first play (ask last-train T3-run-after-draw, built at its T4): last-train's train runs here, so a car's draw lands
     * in the hand about to be played and a car's energy is spent the turn it comes (rule 13 sets the energy before it).
     * Defining then risk, the risk module's under the L62 comparison. Its events are logged and heard by no one.
     */
    readonly afterDraw?: (es: EncSim, s: S) => void;
    /**
     * Once all a turn starts with is done, the turn-start triggers and the effects stored for this turn (V11) included, and
     * before the first play: Mothlight's foe that came in as the turn began stands from your first card on. Where one of them
     * stops for a choice, it waits for the answer and for what was still to come after it. Defining then risk. END TURN's
     * forecast reads as far as the draw: health this takes is not in it.
     */
    readonly turnBegun?: (es: EncSim, s: S) => void;
    /**
     * As each card is drawn, whoever drew it (a card, the turn's draw, a module), after the card's own draw triggers
     * (ask last-train T3-drawn-this-turn: the Dining Car pays on the third card drawn this turn). The turn's opening
     * draw calls it too, before `afterDraw`, so a module that counts the cards drawn after the opening draw starts its
     * count in `afterDraw`. Defining then risk, the risk module's under the L62 comparison.
     */
    readonly cardDrawn?: (es: EncSim, s: S, card: CardUid) => void;
    /** Once a scry is done, its cards back where they were put, before what waits for one happens. */
    readonly scried?: (es: EncSim, s: S) => void;
    /** After a card's text has finished and the card has left play, with the foe it went to (a foe that counts cards), and whether it cost nothing as it was played. */
    readonly cardDone?: (es: EncSim, s: S, card: CardUid, target: EnemyUid | null, free?: boolean) => void;
    /**
     * The discard pile has just become the draw pile, by a draw or a scry (never the shuffle that opens a fight), once
     * the card that was being drawn is in the hand, or the scry is answered. Defining then risk, the risk module's under
     * the L62 comparison.
     */
    readonly shuffled?: (es: EncSim, s: S) => void;
    /** As the hero gains Block, whatever gave it, once it is hers: `n` is what came. Defining then risk, the risk module's under the L62 comparison. */
    readonly blockGained?: (es: EncSim, s: S, n: number, by?: EffectSource) => void;
    /** So much of the hero's Block has fallen off as a new turn started (engine/turn.ts `openPlayerTurn`). */
    readonly blockFell?: (es: EncSim, s: S, n: number) => void;
    /**
     * As the player's energy changes during the turn, by a cost or an effect (engine/energy.ts). The energy a turn starts
     * with, and what is lost as it ends, are no such change.
     */
    readonly energyChanged?: (es: EncSim, s: S, before: number, after: number) => void;
    /** As a card reaches the exhausted pile, from anywhere: played, chosen, or taken by a module. */
    readonly cardExhausted?: (es: EncSim, s: S, card: CardUid) => void;
    /** As a status is put on a figure, whatever put it there, with how much came. */
    readonly statusApplied?: (es: EncSim, s: S, put: StatusPut) => void;
    /** Block the hero is about to gain, and how much of it becomes Block: a module that turns it into something else keeps the rest, and nothing hears what never came. Absent: all of it. */
    readonly blockComing?: (es: EncSim, s: S, n: number) => number;
    /**
     * As a card is played, once it has left the hand and is paid for, before what it says happens: `next` is the card that
     * stood on its right in the hand, or null (a room rule: the card beside the one you play is pitched with it).
     * Defining then risk, the risk module's under the L62 comparison.
     */
    readonly cardPlayed?: (es: EncSim, s: S, card: CardUid, next: CardUid | null) => void;
    /**
     * As her turn ends. The relics' and Powers' "At the end of your turn" has been done, with her energy and her hand
     * still there (engine/turn.ts `runTurnEnd`), but for a module that does them itself (`firesTurnEnd`).
     */
    readonly turnEnd?: (es: EncSim, s: S, end: TurnEnd) => void;
    /**
     * Once every foe and the Scene have had their turn, where the fight goes on: before a wave comes in and before any of
     * them shows what it does next, so what this does is in END TURN's forecast as their own moves are (Pelagic's Pram Bug
     * takes whoever lived through its turn). Defining then risk.
     */
    readonly foesDone?: (es: EncSim, s: S) => void;
    /**
     * After a card's operation of the defining module, an end of its own that left the turn going on
     * (`EndTurnPayloads.goesOn`), or its `afterHit` in the enemies' turn, what that module said in public while it ran,
     * where it said anything: the risk module's hook, as `turnEnd`'s `heard` is for a turn's end (only-skating: a card
     * that lands the line in the middle of a turn, hers or theirs, which the gods must see as they see any landing). It is
     * called when that won the fight too. Under the L62 comparison. Absent: the risk module hears turn ends alone.
     */
    readonly cardHeard?: (es: EncSim, s: S, heard: readonly MechEvent[]) => void;
  };
  /**
   * Its own `hooks.turnEnd` fires the relics' and Powers' `turnEnd` triggers, at a place of its own order that they must
   * keep: core then leaves them to it, and it must fire them once, whatever the payload. The defining module's only.
   */
  readonly firesTurnEnd?: true;
  /**
   * On a copy the forecast reads, as the turn after the enemies' starts: what of the module's own moves with it, so that
   * the number over one just in is the one he will hit for (a pot that grows each turn). Absent: nothing of it does.
   */
  readonly turnAhead?: (es: EncSim, s: S) => void;
  /**
   * The number the module counts, as the forecast's copy leaves it once your next turn starts, or the case has closed: a page
   * says beside the count what it comes to (Down Number Nine: how many ride up). Absent, or null: nothing is said.
   */
  readonly comesTo?: (es: EncSim, s: S) => number | null;
  /** Why this card, or this favor thrown as one, cannot be played now, or null. */
  readonly canPlay?: (es: EncSim, s: S, card: CardUid, face: CardFace) => string | null;
  /**
   * The cost printed on this hand card as the run plays it, before anything takes off it (a relic's "every card costs 1").
   * The defining module's only; read without changing the state. Absent: its face's.
   */
  readonly costs?: (es: EncSim, s: S, card: CardUid, face: CardFace) => number;
  /**
   * What a hand card's cost may be paid with where her energy is `short` of it by so much: `health` it takes, or null for
   * nothing; read without changing the state. A price that would leave her with none is refused. `pay` takes it, as the
   * card leaves the hand. The defining module's only. Absent: a card she has too little energy for is refused.
   */
  readonly shortOf?: { readonly health: (es: EncSim, s: S, short: number) => number | null; readonly pay: (es: EncSim, s: S, health: number) => void };
  /**
   * She is at 0 health: true where the module kept her up, her health set above 0 by it, and the fight goes on (a
   * relic's "pay 75 and stay at 1"). The defining module's only. Absent: she is lost.
   */
  readonly keepsUp?: (es: EncSim, s: S) => boolean;
  /**
   * What the module's run adds to one of the run's numbers (run/economy.ts), beside the relics' own changes, read from the
   * run as it stands. The defining module's only. Absent: nothing.
   */
  readonly economy?: (game: Game, run: RunState, field: EconomyField) => number;
  /** The run has earned money, `n` of it, wherever it came from: what it owes takes its part here, with `gainGold`. The defining module's only. */
  readonly earned?: (sim: Sim, r: R | null, n: number) => R;
  /** Whether a run may be offered this relic now, as it stands: one that would do nothing for it is not. The defining module's only. Absent: any. */
  readonly offersRelic?: (game: Game, run: RunState, relic: RelicId) => boolean;
  /** Whether a relic suits what the run holds now: a hard fight's, a boss's and a shop's choice has one that does, as rare as any other it draws, while one of that rarity is left to offer. The defining module's only. Absent: none is looked for. */
  readonly relicSuits?: (game: Game, run: RunState) => (relic: RelicId) => boolean;
  /**
   * How many times as likely this relic is in any draw of relics, and this card on a shop's shelf, read from the run as it
   * stands: so a run that has met one half of a pair may meet the other (asked for by pelagic, 2026-12-23). A whole number
   * from 1 to `WEIGHT_MOST` (rng.ts `drawWeighted`). A reward's cards have `offerWeight`. The defining module's only. Absent: 1.
   */
  readonly likelier?: (game: Game, run: RunState, thing: CardId | RelicId) => number;
  /**
   * Whether a run may be offered this card now, in a reward or a shop (a relic's "never offered"). A place it would leave with none offers any.
   * `laid`: the cards that lie in the same reward already, so a card may wait for its partner beside it; a shop gives none. The defining module's only. Absent: any.
   */
  readonly offersCard?: (game: Game, run: RunState, card: CardId, laid: readonly CardId[]) => boolean;
  /**
   * How much less energy this hand card costs now (ask only-skating T4-cost-less: a blessing's "the first card you play
   * each turn costs 1 less"). Read by `playCost`, so the hand's cost, the refusal and the play itself all read it, and
   * never below 0. Read without changing the state; a risk module's under the L62 comparison. Absent: nothing off.
   */
  readonly costLess?: (es: EncSim, s: S, card: CardUid, face: CardFace) => number;
  /**
   * The face a hand card with none of its own (junk) is played with now, or null where it can't be: the defining module's
   * only (last-train's Slingshot: "You can play Cinders"). Its cost, its target and its play are read off it as off any
   * card's. Read without changing the state. Absent: none, and junk is never played.
   */
  readonly junkFace?: (es: EncSim, s: S, card: CardUid) => CardFace | null;
  /**
   * What a hand card's counted words come to now, where it counts one of the module's things (ask beast T5-card-now:
   * "(15 now)" in the hand and the text game), and the words of its text it stands `after`; null where it counts none.
   * Read without changing the state. Absent: none.
   */
  readonly amountNow?: (es: EncSim, s: S, card: CardUid) => AmountNow | null;
  /**
   * What a relic this module reads by its id is worth to a run, in the leaf's unit (one point of the hero's health) a
   * fight, as the run policy weighs a relic's passives (ask beast T5-relic-value: every trophy the cage reads by its id
   * scored 0, so no run took or bought one). 0 for a relic it does not read. `deck`: the run's, where the policy reads one;
   * a relic made for some decks is worth more to those. Absent: none.
   */
  readonly relicWorth?: (game: Game, relic: RelicId, deck?: readonly DeckCard[]) => number;
  /**
   * What one play of a card does through this module's operations (its `mech` data or a `{ op: "mech" }` in its face),
   * in the leaf's unit (one point of the hero's health), as the run policy weighs a card's damage and Block (ask beast
   * T5-run-blind: the cage's and the dare's operations had no feature, so the measuring player's draft, shop and rest
   * never saw what most of the game's cards do; last-train T5 r1 finding 1: a card whose face only hands it to the
   * module scored its cost and the take, below a skip, and every harness player skipped every card reward). 0 for a card
   * it does not fire. Absent: none.
   */
  readonly cardWorth?: (game: Game, card: CardId, upgraded: boolean) => number;
  /**
   * What a whole deck is worth in a fight of the acts to come, in the leaf's unit a fight (less than nothing: what the
   * fight costs it). A module that says it has a card priced by the deck it joins: the run policy takes the deck with the
   * card less the deck without, in place of the card's face and `cardWorth`. Absent: a card is priced by itself.
   */
  readonly deckWorth?: (game: Game, deck: readonly DeckCard[]) => number;
  /**
   * What a relic is worth to a deck, in the same unit, where one card's relic is another's waste. Read in place of its
   * passives' features and `relicWorth`. Absent: those.
   */
  readonly relicInDeck?: (game: Game, relic: RelicId, deck: readonly DeckCard[]) => number;
  /**
   * What a Habit in hand is worth in play for the rest of the fight after this turn, in the leaf's unit, by what this
   * module makes it do. The search tries a Habit for one turn and counts turns by the case's steps, which sees nothing of
   * a fight won on its foes' health alone; it takes the higher of the two. 0 for a Habit the module does not fire. Absent:
   * none.
   */
  readonly habitWorth?: (es: EncSim, card: CardUid) => number;
  /**
   * How many turns the fight is taken to last from here, this one included, for a game whose fights have no steps to fill
   * and end with their foes: the sim's players count a Habit's worth over them. Absent: none, so there they see what a
   * Habit does in the turn it is played and no more.
   */
  readonly turnsLeft?: (es: EncSim) => number;
  /**
   * An enemy's operation `{ op: "mech", id, ev, n }` naming this module (X4b; ops.ts MechOp): what it does to the
   * module's state (delve's rime, a move with no hit), and its words in an intent, a clause ("rimes 1 block"). `now` is
   * the n its intent shows and says in play, from the n as written and the foe as it stands (beast, 2026-12-22: a boss
   * whose hits grow says a turn ahead what his next one comes to). Absent: n as written. `hit`: what a word whose number
   * is a hit's lands for (`WordHit`) at the n it shows, as the fight stands; null for a word that deals none. `text` is
   * then given what that comes to with every status counted (`lands`). An empty `text` is a word that comes to nothing at
   * that n (beast, 2026-12-25: a call with nobody left to come), and neither the intent nor its parts hold it.
   */
  readonly enemyOp?: {
    readonly apply: (es: EncSim, s: S, ev: string, n: number, by: EnemyUid | null) => void;
    readonly text: (ev: string, n: number, lands?: number) => string;
    readonly now?: (es: EncSim, s: S, ev: string, n: number, by: EnemyUid) => number;
    readonly hit?: (es: EncSim, s: S, ev: string, n: number, by: EnemyUid) => WordHit | null;
    /**
     * Whether the word comes to something as things stand that no event of its move shows: a state of the module's own that
     * it sets, or what its rule does as the turn ends. A move with such a word is no move that does nothing (rule 155).
     * Absent: what the move logs says it. Regression (players of Santa Claude at the text, 2026-12-25): Krampus's basket took
     * the dearest card of the hand and his chain grew, and the screen had said that the move changes nothing.
     */
    readonly unlogged?: (es: EncSim, s: S, ev: string, n: number, by: EnemyUid) => boolean;
  };
  /** What a foe does by a rule of its own beside its moves (`FoeRules`; delve, 2026-12-22). Absent: a foe is its moves. */
  readonly foes?: FoeRules<S>;
  /**
   * A card's operation `{ op: "mech", id, ev, n }` naming this module (ask T3-card-mech; ops.ts MechOp): what it does to
   * the module's state, with `n` read as the card plays (a number, or core's amount `per` a count), the card, and the
   * enemy the card was aimed at while it stands on the board, else null (ask T3-card-aim: a card aimed by any of its
   * operations, a mech operation's own `target` included); and its words on the card, a clause ("put up 3 bars"), with
   * `said` giving the amount as core words every amount ("3 bars", "1 bar, plus 1 for each card played this turn"). A
   * risk module's runs under the L62 comparison. One card may carry both modules' operations, each firing its own part.
   */
  readonly cardOp?: {
    readonly apply: (es: EncSim, s: S, ev: string, n: number, at: { readonly card: CardUid; readonly target: EnemyUid | null; readonly how?: string }) => void;
    readonly text: (ev: string, n: Amount, said: (noun: (n: number) => string) => string, at?: CardOpTextAt) => string;
    /** The number of the operation's words that this fight changes, as it is played now, and as the card prints it (beast 2026-12-25: a dare's forfeit, more for each that lies open). Null where it has none. */
    readonly now?: (es: EncSim, s: S, ev: string) => { readonly n: number; readonly was: number } | null;
  };
  /**
   * What of its state decides what the rest of the fight can come to, for the players that search a turn (sim model.ts
   * outcomeKey): two positions it says the same of are one to them, and they go on from the first they found. A count
   * kept for telling, a number that only names a follower or a copy of a card and an order nothing reads each make every
   * order of the same cards a position of its own, and leaving them out is what lets a search look at more turns. `run`
   * is its state in the run (null for none): what is said here stands for that too, so what the fight reads of it is
   * given with the rest. What it gives is read and never kept. Absent: all of both states.
   */
  readonly position?: (es: EncSim, s: S, run: R | null) => Json;
  /** How a card of the hand may be played (`Plays`). Absent: at the foe its face aims at, or at none. */
  /**
   * This module's own operations from any source: a card, a card in play, a relic, a line set for next turn. `ctx` says
   * which, and whom it was aimed at. A module that states it is asked in place of `cardOp` and `enemyOp`; false hands the
   * operation on to them. `text`: its words where core words an effect, a clause.
   */
  readonly ownOp?: { readonly apply: (es: EncSim, s: S, ev: string, n: number, ctx: EffectCtx) => boolean; readonly text: (ev: string, n: Amount) => string };
  /** A number this module keeps or works out, for an amount or a condition that reads `{ count: "mech", id, of }`. It changes nothing. */
  readonly counter?: (es: EncSim, s: S, of: string, ctx: EffectCtx) => number;
  /**
   * As a card is played, once its cost is paid (`cost`, 0 for a card that was free): what the play then does, `effect`
   * being the card's own. `given`: it lay in the hand for nothing (`HandCard.free`).
   */
  readonly playing?: (es: EncSim, s: S, card: CardUid, cost: number, effect: Effect, given: boolean) => Effect;
  /** What a card of this run does, where something the run holds changes it: every card of a kind, or one alone by its uid. Defining only; it reads the run alone. */
  readonly face?: (run: RunState, card: CardId, face: CardFace, uid: CardUid) => CardFace;
  /** What the module adds to each hit of the player's attack on `foe`, before the statuses that raise or lower it. */
  readonly hitBonus?: (es: EncSim, s: S, foe: EnemyUid, source: EffectSource) => number;
  /**
   * What is set for next turn (V11). `set`: a line as it goes on the list, as the module leaves it. `times`: how many
   * times each line happens when it is due. `text`: a line's words on the page; empty for one the module tells in `narrate`.
   */
  readonly lines?: {
    readonly set?: (es: EncSim, s: S, line: DelayedEffect) => DelayedEffect;
    readonly times?: (es: EncSim, s: S) => number;
    readonly text: (es: EncSim, line: DelayedEffect) => string;
  };
  /** The tier a card found or sold now arrives at, from the tier the chassis gives it. */
  readonly offerTier?: (game: Game, run: RunState, r: R, tier: number) => number;
  readonly plays?: Plays<S>;
  /** What the player may do in the turn that is no card's play (`Acts`). Absent: nothing. */
  readonly acts?: Acts<S>;
  /**
   * The defining module's only: where the card whose play is finishing goes, or null for where its face sends it (a card
   * that came back to the hand by its own words; one that stood on a board and has already fallen).
   */
  readonly playedTo?: (es: EncSim, s: S, card: CardUid) => PlayedTo | null;
  /**
   * The cards she owns that sit out: in the run's deck, and in no fight's draw pile. Absent: none, so the whole deck is
   * shuffled up.
   */
  readonly sitsOut?: (run: RunState, r: R | null) => readonly CardUid[];
  /**
   * Choices of cards from the hand that its cards' words ask for (choose.ts `beginModuleChoice`; beast, 2026-12-22):
   * core's one pause for up to n cards of the hand, on every screen, for every player and for undo, where the module
   * says what becomes of each card. `take` moves a chosen card out of the hand; `words` say the choice ("discard",
   * "discard no more"); `pick` is the test players' answer: the next card to choose, none that is marked, or null to stop. Where a card goes on
   * the case, `steps` are those it may be put on by hand, and `foes` the enemies it may be given to; `take` is told which;
   * not told, the module says.
   */
  readonly handChoice?: {
    readonly take: (es: EncSim, s: S, ev: string, card: CardUid, on?: StepKey, to?: EnemyUid) => void;
    readonly steps?: (es: EncSim, s: S, ev: string, card: CardUid) => readonly StepKey[];
    readonly foes?: (es: EncSim, s: S, ev: string, card: CardUid) => readonly EnemyUid[];
    /** One symbol comes off a step, where the word asks for those and not for cards (choose.ts `beginStepChoice`); `pickStep` is the test players' next. */
    readonly takeOff?: (es: EncSim, s: S, ev: string, step: StepKey) => void;
    readonly words: (ev: string) => HandChoiceWords;
    readonly pick: (es: EncSim, s: S, ev: string) => CardUid | null;
    readonly pickStep?: (es: EncSim, s: S, ev: string) => StepKey | null;
    /** What the card is worth with none of them, then what each one taken so far has added, for the page to say. */
    readonly sum?: (es: EncSim, s: S, ev: string) => readonly number[];
  };
  /**
   * Choices of cards from a list its cards' words ask for (engine/pick.ts; beast, 2026-12-24): of a pile, of those used
   * up, or of cards laid out for it. A list stays open while anything on it can be taken; how many that is, and for what
   * price, is `list`'s to say.
   */
  readonly picks?: {
    /** The word of a card that asks before anything of the play is paid or done, with its number; null for a card that asks nothing so. Its own operation asks again (`beginPick`), and is given the card taken. */
    readonly first: (es: EncSim, s: S, card: CardUid) => { readonly ev: string; readonly n: number } | null;
    /** Cards made for this list alone (core `createCard`), in no pile. Asked each time it opens: what was shown once must come again. Absent: none. */
    readonly lays?: (es: EncSim, s: S, ev: string, n: number) => readonly CardUid[];
    /** Every card the list shows, in the order it shows them, which must not tell the draw pile's. */
    readonly list: (es: EncSim, s: S, ask: PickAsk) => readonly ListedCard[];
    readonly take: (es: EncSim, s: S, ask: PickAsk, card: CardUid) => void;
    readonly words: (ask: PickAsk) => PickWords;
    /** The test players' next card, or null to leave; never null before the card is played, or they would open it again. */
    readonly pick: (es: EncSim, s: S, ask: PickAsk) => CardUid | null;
  };
  /**
   * Whether an enemy whose health runs out is defeated (ask T3-zero-say; the defining module's only): absent, it is, as
   * killed, when the chassis settles (rule 58); "stays", it stays on the board at 0, showing its intent, until this
   * module removes it (core `defeatEnemies`), and no card aims at it meanwhile.
   */
  readonly atZero?: "stays";
  /**
   * Where the harness's measures must read this game otherwise than a fight of the reference game's kind (the defining
   * module's only; docs/yard/harness/X4-contract.md). Absent, or a key absent: that measure reads it as any other game.
   * - `stress: "named"` (ask T3-stress-hunter), for a game whose lesser foes must die in a fight (what falls feeds its
   *   count): the measures' stress raises only the foes `fellToWin` names as a case's fight opens; the rest keep their
   *   own health.
   * - `baseWindow: "late"` (ask T3-routes-board-growth), for a game whose creatures stay on the board: the routes measure
   *   reads its base over the late window, as every deck, since the board filling up is growth no route makes.
   * - `strikesFrom` (ask T3-wait-first-strike), for a game whose creatures cannot strike the turn they join: the first
   *   turn of a fight one of the player's could strike (2 where it joins on turn 1); the waiter's held turns start there.
   */
  readonly measures?: { readonly stress?: "named"; readonly baseWindow?: "late"; readonly strikesFrom?: number };
  /**
   * Its words for a hit word on an enemy's attack (ops.ts AttackOp `flags`, which its `beforeBlock` reads), a clause the
   * intent shows after the hit ("reaches past your walls"), or null for a word it does not read. An intent showed only a
   * hit's name and number, and a reach, a batter and rime were never seen until they landed (T5 r1 finding F1).
   * `at`: on a fight's intent, the fight and the foe whose hit it is, so the words can say what the hit does now
   * (last-train T5 r1 finding 8: "on the car it stands on" was shown for a foe that stood on no car, and the hit landed
   * on the hero); a module that reads none of it words the flag as before.
   */
  readonly hitWords?: (game: Game, flag: string, at?: { readonly es: EncSim; readonly enemy: EnemyUid }) => string | null;
  /**
   * The run as whoever plays it by hand has it, from its first step on: what the module follows an advice in for a search, it asks of a player (Pelagic: who
   * stays at home for a card taken). Pelagic's page and a model player's session (`RunSetup.byHand`) begin with it. Absent: nothing is chosen for anybody.
   */
  readonly byHand?: (run: RunState) => RunState;
  /**
   * A foe's body in the game's words, for a foe its health alone does not say (Pelagic's kin are creatures, with power
   * and toughness: "1/5"; its hunter is a player with a life total, and gives null). `now`: as it stands in a fight;
   * absent, as it is printed. The text game and the wiki say it where they say a foe's health. Absent: health.
   */
  readonly foeBody?: (game: Game, enemy: EnemyId, now?: { readonly es: EncSim; readonly uid: EnemyUid }) => string | null;
  /**
   * A foe's shown move in the game's words as things stand now, where the module works out a strike by rules core does not
   * know (Pelagic: a Dazzled strike is halved, and a hunter that eats its fill and leaves strikes first). Core reads each
   * number on a copy as the foe comes to it, and would say one the module's own screen does not. Null, or absent: core's words.
   */
  readonly intentText?: (es: EncSim, s: S, enemy: EnemyUid) => string | null;
  /** The move a kind of foe's own rule puts in the place of its order's, and when; null for a kind that makes its order's alone. */
  readonly foePuts?: (game: Game, enemy: EnemyId) => FoePut | null;
  /** The defining module's only. */
  readonly endTurn?: EndTurnPayloads;
  /** Ask 1: takes what it takes of a hit on the player before Block; says what passes on, and whether Block meets it. */
  readonly beforeBlock?: (es: EncSim, s: S, hit: IncomingHit) => HitAnswer;
  /** Its events that only mark for the page where something begins or ends, and do nothing: an example's list of events passes them over. */
  readonly marks?: ReadonlySet<string>;
  /**
   * After a hit on the player its `beforeBlock` met has landed (its `hit`, `block` and `hp` events said), before the
   * fight settles: what the step decided that the hit caused, said after the hit (only-skating T5 r2, looker-screen S2:
   * a bail and a spent Hold were told before the hit that caused them).
   */
  readonly afterHit?: (es: EncSim, s: S, hit: LandedOnYou) => void;
  /** What of a hit on a foe reaches its Block and health (a shell, a hide): the hit's shown number is what this leaves. */
  readonly foeHit?: (es: EncSim, s: S, hit: FoeHit) => number;
  /** After a hit on a foe has landed, `lost` its health, before the fight settles: the foe is still on the board, at 0 too. */
  readonly afterFoeHit?: (es: EncSim, s: S, hit: FoeHit & { readonly lost: number }) => void;
  /** As a foe has fallen, off the board already, before the room is read as cleared: one it brings in holds the room open. */
  readonly foeFell?: (es: EncSim, s: S, foe: EnemyState) => void;
  /** A foe's own number for each hit of its attack, from its move's, before statuses. Its intent shows it, so it reads what holds if the turn ended now. */
  readonly foeDeals?: (es: EncSim, s: S, foe: EnemyUid, amount: number) => number;
  /** The foe a card goes to when it is aimed at `target`: another foe standing in the way. Every aimed part of the card follows. */
  readonly aimed?: (es: EncSim, s: S, card: CardUid, target: EnemyUid) => EnemyUid;
  /** Ask 3: the turn's draw, from the chassis's (rule 13's draw and its statics). */
  readonly draw?: (es: EncSim, s: S, chassis: number) => number;
  /**
   * Whether your energy is one store for the whole fight: what is left as a turn ends stays, and a turn's start adds only
   * what the statics do. Absent, or false: a turn starts with the chassis's own, and what is left is lost.
   */
  readonly keepsEnergy?: (es: EncSim, s: S) => boolean;
  /**
   * How much of what is left of that store the next turn finds, where the module's own rule sets it anew at times: for the
   * screen alone. Absent: all of it. Regression (a reader of Santa Claude's text, 2026-12-25): on the turn before the clock
   * makes the limit whole, "Energy carried to next turn if you end now: 1".
   */
  readonly energyStays?: (es: EncSim, s: S) => number;
  /**
   * The hero's Block it keeps through the next turn's start, read before rule 13 drops the rest (ask delve
   * A3-guard-stays: a guard that stands). Absent, or 0: rule 13 drops all of it.
   */
  readonly keepsBlock?: (es: EncSim, s: S) => number;
  /**
   * Its `blockComing` is asked of the Block a relic gives as the fight opens as well, before the module keeps anything for
   * the fight: its state is null then. Absent: that Block is hers, whatever the module says of the rest.
   * Regression (2026-12-24): the Umbrella's Block stayed yours where your Block covers somebody else.
   */
  readonly blockAsItOpens?: true;
  /** Whether the Block of this enemy stays as it acts, where rule 52 takes it away. Absent: it goes. */
  readonly foesKeepBlock?: (es: EncSim, s: S, foe: EnemyUid) => boolean;
  /** How many cards this turn's end may take, from the chassis's own limit (engine/turn.ts `spendLimit`). Absent: as many. */
  readonly spendLimit?: (es: EncSim, s: S, chassis: number) => number;
  /**
   * The cards of the hand that stay there as the turn ends, read at rule 21 step 7 beside Pocket and the `endOfTurnKeep`
   * statics (delve's Set Aside, 2026-12-22: a card stays for tomorrow). A card not in the hand is passed over.
   */
  readonly keepsHand?: (es: EncSim, s: S) => readonly CardUid[];
  /** The symbols a card shows where it is in play for the turn (engine/triggers.ts `effectiveSymbols`): `shows` are its own, dead ones and Junk's left out. A room's tune makes one of them two. */
  readonly symbolsOf?: (es: EncSim, s: S, card: CardUid, shows: readonly CardSymbol[]) => readonly CardSymbol[];
  /**
   * X4c: its say as a cleared room would end, when no enemy stands and no written wave is left, before the fight is won
   * (or an elite's or boss's last wave comes again, rule 182): delve's noise bringing in what it told (fork won-fight).
   */
  readonly cleared?: ClearedSay<S>;
  /** Ask 6: whether this enemy's intent is hidden now. */
  readonly intentHidden?: (es: EncSim, s: S, enemy: EnemyUid) => boolean;
  /**
   * The defining module's only: whether a card may aim at this enemy now (rule 71). Absent: every enemy on the board, but
   * one at 0 under `atZero: "stays"`. beast's pen aims at any thing not behind its door, one at its nerve included (T5
   * r2, finding L1: a loose thing at its nerve could not be aimed at, so Surprise! and Room for One More went dead).
   * `card`: the card in hand being aimed (LN2066, the architect's item 5: pelagic's Grab and Long Jet aim at a kin alone,
   * never the hunter); a module that lets every card aim alike ignores it.
   */
  readonly aimable?: (es: EncSim, s: S, enemy: EnemyUid, card: CardUid) => boolean;
  /**
   * The defining module's only: whether this aimed card goes out at nobody now, for what it does with no target (beast's
   * Switcheroo with nobody in the cage). It is then one play, at no target, and `aimable` says no to every enemy for it.
   */
  readonly atNobody?: (es: EncSim, s: S, card: CardUid) => boolean;
  /**
   * The defining module's only: a card's weight in the roll of a card reward, read from the run as the choice comes up
   * (ask T3-weights, T3-reward-weight; LN2066 (1), narrowed by LN2068a: pelagic's rewards lean toward the deck's colours,
   * LN2008, LN2031). Every roll `rollCardOffer` makes reads it: a fight's card reward, an elite's take and a prize stop's
   * rolled card. The shop's stock does not (its shelves are the trunk's). The rarity is rolled first, as before; then
   * each card of that rarity is drawn with odds in proportion to its weight (rng.ts `drawWeighted`). A weight is a
   * whole number from 1 to `WEIGHT_MOST` (1000), or 0 for a card that may not stand at this place: the place then holds
   * one of the others, of the rarity rolled or the nearest to it, and where every card weighs 0 the
   * place is drawn as if none did. A module whose every weight is 1 rolls what a module with no weight rolls. Absent:
   * every card even, the draw as before.
   */
  readonly offerWeight?: (game: Game, run: RunState, card: CardId, at: OfferPlace) => number;
  /**
   * The defining module's only: how many cards a won fight's own card reward shows, in place of the economy's
   * `offerSize` (beast, 2026-12-22: one more than its fullest cell held). Absent: `offerSize`.
   */
  readonly offer?: FightOffer<S>;
  /**
   * How many arrivals it has told that have not come in yet (HG; ask T5-chassis-text 1: delve's noise's told and owed).
   * The screen then does not say the last of the fight's foes are in: beating those standing wins the fight only before
   * what was told comes. Absent: none.
   */
  readonly coming?: (es: EncSim, s: S) => number;
  /**
   * How many come in only as those standing fall (Mothlight's Moon Drop, which leaves two; one that gets up again once).
   * They must be beaten too, so the screen counts them with those standing, and never among `coming`, which clearing the
   * room first keeps away. Absent: none.
   */
  readonly onFall?: (es: EncSim, s: S) => number;
  /**
   * The foes whose fall alone wins the fight now, where the module's rules end it before every foe falls (ask
   * last-train T4-fell-to-win: the Company Town's models leave as it falls, LN284, and the screen said "Beat the 3
   * standing to win the fight." while felling the Town alone won it). The goal line names them in place of a count of
   * those standing. Absent, or none: the count.
   */
  readonly fellToWin?: (es: EncSim, s: S) => readonly EnemyUid[];
  /**
   * What wins the fight now, in one sentence with no full stop, where that is neither a clear room nor a foe's fall (the
   * Beast's last fight, which a script ends). The goal line is this sentence. Absent, or null: what the room asks for.
   */
  readonly wonWhen?: (es: EncSim, s: S) => string | null;
  /**
   * The cards of the exhausted pile that stand on its board now, not spent (HH; ask T5-chassis-text: delve's course
   * keeps what stands on it in the exhausted pile, so a Cairn standing on the course read "Exhausted: 1"). The screen
   * counts them apart from the spent. Absent: none stands.
   */
  readonly standing?: (es: EncSim, s: S) => readonly CardUid[];
  /**
   * How far its own objective has come in this fight, 0 to 1 (A.2; delve's seam dug over the seam). Nothing a foe or
   * the risk module does lowers it: `mechanic.contract`'s probe fails a module whose progress falls inside a fight.
   */
  readonly progress?: (es: EncSim, s: S) => number;
  /**
   * What its state in this fight is worth to the player where a search stops to value a position (X4b; sim eval.ts
   * `evaluate`, at every leaf, a won fight's included), in the leaf's unit: one point of the player's health. Delve's ore
   * dug is worth what the forge turns it into; a told arrival costs what it will hit for. Sized from the game's own
   * rules, never fitted to a win rate (docs/yard/harness/X4-contract.md). It reads and writes nothing else:
   * `mechanic.contract`'s probe fails one that changes the state it reads. `runWorth` is the players' price of what the
   * fight carries into the run (its resource: delve's ore), as a multiple of the module's own price of it: the module
   * multiplies those terms by it, and no other, and reads 1 when it is not given (HS-a; the game's `Tuning.runWorth`).
   * The turn search reads it once a line has ended the turn and the foes' turn has run (sim turn-search.ts `leafValue`):
   * the hand is discarded, the next not yet drawn, and whatever the turn's end resolves is resolved, so a term that prices a
   * mid-turn state (a card still in hand, something the turn's end has not judged yet) never applies there; price the
   * state the foes' turn leaves (ask beast T5-leaf-after-end). A won fight is read where its last play leaves it.
   */
  readonly value?: (es: EncSim, s: S, runWorth?: number) => number;
  /**
   * What `value` would be at a won leaf now: the part of the module's worth the run carries out of the fight (delve's ore
   * dug and pack), not the fight yet to come (what stands yields past the leaf, a status on hits to come), which a win
   * makes moot. The leaf bends an open state under the win with this (sim eval.ts `evaluate`), so an open state that
   * holds a large worth of the fight to come never outranks winning now (A3 r2, delve's fixer, 2026-12-17: on delve's
   * fire census the open state's worth 255 against 31 won left a Lake Serpent standing a hundred turns). Absent: `value`,
   * the whole worth counted at the win as at the open leaf (X4c 7).
   */
  readonly wonValue?: (es: EncSim, s: S, runWorth?: number) => number;
  /**
   * The words of a card this module fires, at a tier (X4b), or null for a card it leaves to the chassis (whose text is
   * read from the face's operations). The one place a game words such a card: the observation's every face (hand, deck,
   * reward, the Fence, Study), the text game, the wiki's card page and the client's card read it. `now`: the run and the
   * fight the card is read in, so a card that counts something can say its number (rules.ts `CardNow`).
   */
  readonly cardText?: (game: Game, card: CardDef, tier: number, held?: readonly string[], now?: CardNow) => string | null;
  /** What a card printed at `cost` costs whoever holds these relics, on every face of the run's but the hand's (`costs`), as `cardText` words it by them. Absent: what is printed. */
  readonly cardCost?: (game: Game, card: CardDef, tier: number, cost: number, held: readonly string[]) => number;
  /**
   * What a face costs and is, in the game's words, for a game whose cost is no energy number (X4b): pelagic's
   * "1 Glow, 1/1 follower". Every face the observation shows carries it (`CardFaceView.head`) and the text game prints
   * it beside the name; null, or no member, leaves the energy cost alone. (Pelagic T4 fixer, 2026-12-19: the text game
   * showed a card's cost only once it could not be paid.) `now`: the hand it is read in, so a card that costs less or has
   * grown there says what it is as she would play it; absent, the card as printed.
   */
  readonly cardHead?: (game: Game, card: CardDef, tier: number, now?: CardNow) => string | null;
  /** What one card of the fight says after its own words, wherever it lies: what the fight has made of it, which is not in its definition ("Cached."). Null: nothing. */
  readonly cardAlso?: (es: EncSim, card: CardUid) => string | null;
  /**
   * The words of a relic this module reads by its id, from its data (RelicDef.mech; ask delve A3-relic-words), or null
   * for a relic it leaves to the chassis. Every screen that words a relic reads them in place of its passives' words.
   * `run`: the run it is held in or offered to, for words that say what it comes to there; absent, the relic by itself.
   */
  readonly relicText?: (game: Game, relic: RelicDef, run?: RunState) => string | null;
  /**
   * The game's word for a card's tier (X4c; ask T4-tier-word): delve's slate, bluesilver, salt-iron, roots-metal. A card
   * then reads by the word, "Pick (bluesilver)", with no "+" (core observe.ts `tierMark`, the one reading of every
   * screen, the text game and the wiki). Absent: a card is marked "+" for each tier above the game's starting tier. It
   * words every tier from 0 to the game's top tier (`mechanic.contract` holds it), or answers null for a tier whose
   * cards read by their name alone (Pelagic's plain ones; only its practised ones wear a word).
   */
  readonly tierWord?: (tier: number) => string | null;
  /**
   * What a card this module fires grows with (BRIEF 5.24; harness unit HJ): the counts the card's effect grows with, each
   * in the module's words ("fires before it this Work"), or core's "turns" for a thing that grows each turn by itself;
   * none for a card that grows with nothing. `pnpm discover:routes` reads it for every card carrying this module's `mech`
   * data, to find the game's scalers and the routes that feed them. Absent on a module whose game's cards carry its data,
   * those cards are unread: `mechanic.scales` fails at T4 and the bold checks fail by `bold.unread`.
   */
  readonly scales?: (game: Game, card: CardDef) => readonly string[];
  /**
   * What winning a fight pays in this module's own run resource beyond what it pays for every fight (ask T7-pay-module,
   * 2026-12-11; BRIEF 5.24, the owner: "does that give you any reward?"): delve's ore for a harder fight. The module's
   * `run.close` pays it; this says the same as data, so the readings of a fight's pay (sim fight-pay.ts;
   * `fights.harder-pays`, `screen.harder-way`) count it beside the content's rewards. Absent, or none for a fight: the
   * module pays that fight nothing more. The game's own test holds that the close pays what this says.
   */
  readonly pays?: (game: Game, caseId: string) => readonly ModulePay[];
  /**
   * What winning a fight of a tier carries into the run, as health the act's last fight costs less (delve's ore, which
   * raises the deck; priced as `value` prices the resource at `runWorth`). The sim's route planner counts it at a fight
   * stop, so a fight is weighed against a rest with what it carries (ask delve A1-route-carry: the planner took the
   * house's stops over fights, 1,092 fights in 200 runs where the lead board met 2,316). Absent: a fight carries nothing.
   */
  readonly carry?: (game: Game, tier: "normal" | "elite") => number;
  /**
   * Whether the run sees what is at a stop of its map (Mothlight's lantern lights the chart ahead): a stop hidden on
   * purpose (content `StopKindDef.hidden`) then shows what it is, and a fight who waits there. It changes what is shown,
   * never what stands there. Absent: the map shows what its kinds say.
   */
  readonly sees?: (game: Game, run: RunState, r: R | null, stop: MapStop) => boolean;
  /**
   * Every count it keeps on a fight's screen (BRIEF 5.33; rows LN172, LN174, LN177): what a person sees and must be
   * able to explain after a run. The harness reads each in play (sim counts.ts): what raises it, and what it does,
   * found by taking it away on a copy of the fight and playing on. A module that shows a count and declares none is read
   * as declaring nothing: the checks of counts read it as unexamined. Absent: no count.
   */
  readonly counts?: readonly CountDef<S>[];
  /**
   * The words the narration names its own effects by, a source of its own (EffectSource "module"; ask beast
   * T7-pen-source): "the pen", so a loss it causes is said "loses 1 to the pen". Absent: its effects name no source.
   */
  readonly cause?: string;
  /** What a player sees of its state, in the observation's `mech[id]`; null for nothing to see, and then it has no entry. */
  readonly observe?: (es: EncSim, s: S) => Json;
  /** The text game's lines for its view. `es`: the fight they are told of, for what only the text tells and no page draws from the view. */
  readonly narrate?: (view: Json, words: Words, es: EncSim) => readonly string[];
  /** What a page says on a card or over a foe out of its view, and a reader of text is told beside it. */
  readonly things?: (view: Json, es: EncSim) => ThingsNow;
  /** Its words for one of its public events in the text game's narration (X4b): "the wall takes 5", or null for the chassis's plain line. */
  readonly tell?: (ev: MechEvent, words: Words) => string | null;
};

/**
 * A thing a module pays for a fight in its own run resource: the name the harness counts it under ("ore"), how much, and
 * the words a page draws it by ("3 bluesilver ore").
 */
export type ModulePay = { readonly what: string; readonly n: number; readonly words: string };

/**
 * What a count moves in a fight, in the engine's own terms: what changes when it is taken away (set to 0) on a copy of
 * the fight and the same plays go on to the next turn's start, or as many turns past it as the count's work takes to land
 * (`CountDef.lands`; sim counts.ts). Each is said from the count's side:
 * - "out": it takes a foe out of the fight (killed, fled or caged); taken away, the foe stays;
 * - "keeps": it keeps a foe in; taken away, the foe leaves;
 * - "stops": it stops a foe's move; taken away, the foe makes a move it did not;
 * - "spurs": it makes a foe move; taken away, a move is not made;
 * - "guards": it saves the hero health; taken away, the hero loses more;
 * - "costs": it costs the hero health; taken away, the hero loses less;
 * - "hurts": it takes a foe's health; taken away, the foe keeps more;
 * - "pays": it pays the run money; taken away, the run has less (the third game's won dare, ask T5-count-money);
 * - "charges": it takes the run's money; taken away, the run keeps more;
 * - "hand": it changes the cards drawn or the energy;
 * - "count": it moves another count (it converts);
 * - "objective": it moves the module's own progress;
 * - "ends": it changes how or whether the fight ends;
 * - "play": it lets a play be made, or refuses it.
 */
export type CountMove = "out" | "keeps" | "stops" | "spurs" | "guards" | "costs" | "hurts" | "pays" | "charges" | "hand" | "count" | "objective" | "ends" | "play";
export const COUNT_MOVES: readonly CountMove[] = ["out", "keeps", "stops", "spurs", "guards", "costs", "hurts", "pays", "charges", "hand", "count", "objective", "ends", "play"];

/** Where in a turn a count's move first shows: a card's play, the turn's end (its payload's rule), the foes' turn, or the next turn's start. */
export type CountGate = "card" | "turn-end" | "foes" | "turn-start";
export const COUNT_GATES: readonly CountGate[] = ["card", "turn-end", "foes", "turn-start"];

/** What raises or lowers a count: a card's play or another act of the player's in the turn, or the turn (its end's rule, the foes' turn, the next turn's start). */
export type CountSource = "card" | "turn";

/**
 * What a count's sentence claims, in the terms play can show (sim counts.ts): what raises it, what lowers it, and each
 * move it makes and where. A claim play never shows, or a source play shows that is not claimed, contradicts the
 * sentence; the claims are read, never trusted (DESIGN 3.5).
 */
export type CountClaims = {
  readonly raisedBy: readonly CountSource[];
  readonly loweredBy: readonly CountSource[];
  readonly does: readonly { readonly move: CountMove; readonly when: CountGate }[];
};

/**
 * One count a module keeps on a fight's screen (`Mechanic.counts`; BRIEF 5.33, rows LN172, LN174, LN177). `read` and
 * `set` let the engine find what raises it and what it does by itself; `says` and `claims` are what the game holds it
 * to. `mechanic`: the core mechanic it belongs to, by the name the game's plan gives its core mechanics (`plan.core`),
 * absent for a count that is no core mechanic's.
 */
export type CountDef<S extends Json = Json> = {
  /** Its id in the module ("bars"). */
  readonly id: string;
  /** The word the screen says it by ("bars", "the days on the door"). */
  readonly name: string;
  /** One number for the fight, or one on each foe. */
  readonly on: "fight" | "foe";
  /** The number it turns at, where it has one: a screen draws it after the count ("4/10"). Absent: it runs on. */
  readonly of?: number;
  /** Its value now: a number, or each foe's by uid (a foe it is not on is left out). */
  readonly read: (es: EncSim, s: S) => number | Readonly<Record<number, number>>;
  /** Sets it (one foe's, for a count on each foe), as a card or a rule would. */
  readonly set: (es: EncSim, s: S, n: number, foe?: EnemyUid) => void;
  /** The one sentence a player would say of it after a run, in the game's words. */
  readonly says: string;
  readonly claims: CountClaims;
  readonly mechanic?: string;
  /**
   * "turn-end": the module empties it at every turn's end by rule (the third game's cage: the door shuts or the cage
   * bursts, and a shut door takes every bar), so it is back where it began each turn whatever the player did; the
   * reading of fights that cannot end does not read that as his work undone (ask beast T5-loss-read-as-lock). Absent:
   * nothing empties it by rule.
   */
  readonly empties?: "turn-end";
  /**
   * The cases whose fights alone it stands in, where that is a few cases' (a boss's own count: last-train's hardest car's
   * damage last run, read only while the Devil stands). A reading whose runs reach none of them lists it apart, never as
   * raised by nothing or showing nothing (ask last-train T4-counts-reading). Absent: it can stand in any fight.
   */
  readonly standsIn?: readonly string[];
  /**
   * The turns past the next turn's start its work may take to show, a whole number from 1 (ask delve A3-counts-later:
   * the noise passes a mark as a turn ends, tells what it woke as the next turn starts, and the arrival comes in a turn
   * or two after and hits a turn after that). The reading follows the fight it was taken away on along the plays as
   * made, through the rest of that turn and `lands` turns more, and reads every later step for what it moved. Absent:
   * its work is read on the step it is taken away on alone.
   */
  readonly lands?: number;
};

/** The members of a state that may hold a list or a record: what a module that copies its own state (`Mechanic.copy`) copies by name. */
export type Nested<T> = { [K in keyof T]-?: [Exclude<Extract<T[K], object>, string | number>] extends [never] ? never : K }[keyof T];

/** A game's modules: one defining, at most one risk. */
export type Mechanics = { readonly defining: Mechanic; readonly risk?: Mechanic };

// ---------------------------------------------------------------------------
// Order and state

/** A module's rules in a game, as its tuning plays them (`Mechanic.rulesAt`, else `rules`). */
export const rulesOf = (game: Game, m: Mechanic): readonly MechRule[] => m.rulesAt?.(game) ?? m.rules;

const NO_MODULES: readonly Mechanic[] = [];
/** The game asked about last: a search asks one game, some hundreds of times for each card it plays. */
let asked: { readonly of: Mechanics; readonly modules: readonly Mechanic[] } | null = null;

/** The modules in the order of a turn's end, a hit and a draw: the defining module, then the risk module. */
export function modulesOf(game: Game): readonly Mechanic[] {
  const of = game.rules.mechanics;
  if (asked === null || asked.of !== of) asked = { of, modules: of.risk === undefined ? [of.defining] : [of.defining, of.risk] };
  return asked.modules;
}

/** A module's fight state, or null for one that keeps none. */
export function mechState(es: EncSim, m: Mechanic): Json {
  return es.enc.mech?.[m.id] ?? null;
}

/** A module's run state, or null for one that keeps none. */
export function mechRunState(run: RunState, m: Mechanic): Json {
  return run.mech?.[m.id] ?? null;
}

/** The run's module state as a run starts, or undefined when no module keeps any (so a save without it is unchanged). */
export function initRunMech(game: Game, run: RunState): Record<string, Json> | undefined {
  const out: Record<string, Json> = {};
  for (const m of modulesOf(game)) if (m.run !== undefined) out[m.id] = m.run.init(game, run);
  return Object.keys(out).length === 0 ? undefined : out;
}

/**
 * The fight's module state as a fight starts, defining then risk, or undefined when no module keeps any. The risk
 * module's `init` runs after the defining module's state is made, so it runs under the L62 comparison too.
 */
export function initEncMech(es: EncSim): Record<string, Json> | undefined {
  let any = false;
  for (const m of modulesOf(es.game)) {
    const init = m.init;
    if (init === undefined) continue;
    // The opening (delve round 2's first hand): an init may order the draw pile, never change what is in it (X4b): the
    // same cards, each the card and tier it was (the X4b check: one that rewrote a card in the deck kept its uid).
    const pile = pileCards(es);
    const s = guardedAt(es.game, es.run, es.enc, m, "init", () => init(es, mechRunState(es.run, m)));
    if (pileCards(es) !== pile) throw new Error(`the ${m.role} module ${m.id}'s init changed the cards in the draw pile: an opening may only order them`);
    es.enc.mech ??= {};
    es.enc.mech[m.id] = s;
    any = true;
  }
  return any ? es.enc.mech : undefined;
}

/** The draw pile's cards in uid order, each with the card and tier its uid holds: what an opening may not change. */
function pileCards(es: EncSim): string {
  return [...es.enc.piles.unseen]
    .sort((a, b) => a - b)
    .map((u) => `${u}:${es.run.deck[u]?.card ?? "-"}:${es.run.deck[u]?.tier ?? "-"}`)
    .join(",");
}

/** The defining module's state as JSON text, in the fight (null between fights) and in the run: what a risk hook may not change (L62). */
function definingJson(game: Game, run: RunState, enc: EncounterState | null): string {
  const id = game.rules.mechanics.defining.id;
  return JSON.stringify([enc?.mech?.[id] ?? null, run.mech?.[id] ?? null]);
}

let comparing = true;

/** Leaves the L62 comparison out for the rest of a process or thread, for a measure that plays thousands of fights of a pack the gates have read: it is an eighth of their time. On unless told. Code others call uses `uncompared`. */
export function compareRiskWrites(on: boolean): void {
  comparing = on;
}

/** Whether it is on: the shared tests ask it of each file they have run (loops/shared-worker.ts). */
export const comparesRiskWrites = (): boolean => comparing;

/** `body` without the L62 comparison, for a copy that is thrown away: what a hook wrote there it writes again in the fight itself, where it is compared. */
export function uncompared<T>(body: () => T): T {
  const was = comparing;
  comparing = false;
  try {
    return body();
  } finally {
    comparing = was;
  }
}

/** The risk hook running now, by the defining state it must leave (L62): what that state was, moved on by the defining module's own writes in it (`ownWrite`). */
let held: { readonly enc: EncounterState | null; before: string } | null = null;

/** Runs a member of `m`; a risk module's runs under the L62 comparison and throws `riskWrote`'s error on a write. */
function guardedAt<T>(game: Game, run: RunState, enc: EncounterState | null, m: Mechanic, hook: string, body: () => T): T {
  if (!comparing) return body();
  if (m.role !== "risk") return ownWrite(game, run, enc, body);
  const outer = held, start = definingJson(game, run, enc);
  const mine = { enc, before: start };
  held = mine;
  try {
    const out = body();
    const after = definingJson(game, run, enc);
    if (after !== mine.before) throw new Error(riskWrote(m.id, game.rules.mechanics.defining.id, hook, mine.before, after));
    // What the defining module wrote of its own in here is no write of the hook outside this one either: a blow that goes on through two falls (Mothlight, 2026-12-28).
    if (outer !== null && outer.enc === enc && outer.before === start) outer.before = after;
    return out;
  } finally {
    held = outer;
  }
}

/**
 * The defining module answers something a risk hook made happen: the noise brings a foe in as the turn starts and the
 * course gives that foe its state, or a blessing gives Block and a card in play puts a grind on the bar for it. What it
 * writes of its own there is no write of the risk module's.
 */
function ownWrite<T>(game: Game, run: RunState, enc: EncounterState | null, body: () => T): T {
  const guard = held;
  const clean = guard !== null && guard.enc === enc && definingJson(game, run, enc) === guard.before;
  const out = body();
  if (clean) guard.before = definingJson(game, run, enc);
  return out;
}

/**
 * Asks `m` in a fight: its member `f` with its state and up to four things more, under `guardedAt`. A function and what it
 * is given, and no closure: a search plays without the comparison, and then nothing is made to ask.
 */
function ask<T, A = undefined, B = undefined, C = undefined, D = undefined>(es: EncSim, m: Mechanic, hook: string, f: (es: EncSim, s: Json, a: A, b: B, c: C, d: D) => T, a?: A, b?: B, c?: C, d?: D): T {
  if (!comparing) return f(es, mechState(es, m), a as A, b as B, c as C, d as D);
  return guardedAt(es.game, es.run, es.enc, m, hook, () => f(es, mechState(es, m), a as A, b as B, c as C, d as D));
}

/** The L62 fault: the message the engine throws when a risk module's hook changed the defining module's state. */
export function riskWrote(risk: MechanicId, defining: MechanicId, hook: string, before: string, after: string): string {
  return `L62: the risk module ${risk} wrote the defining module ${defining}'s state in ${hook} (before ${before}, after ${after})`;
}

// ---------------------------------------------------------------------------
// The runners the engine calls

/** Turn start (ask 8): the risk module bills, then the defining module starts. */
export function runTurnStart(es: EncSim): void {
  const { defining, risk } = es.game.rules.mechanics;
  for (const m of risk === undefined ? [defining] : [risk, defining]) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.turnStart;
    if (hook !== undefined) ask(es, m, "turnStart", hook);
  }
}

/** The turn after, on a forecast's copy (`Mechanic.turnAhead`). */
export function mechTurnAhead(es: EncSim): void {
  for (const m of modulesOf(es.game)) m.turnAhead?.(es, mechState(es, m));
}

/** What the defining module's count comes to, on a forecast's copy (`Mechanic.comesTo`). */
export function mechComesTo(es: EncSim): number | null {
  const m = es.game.rules.mechanics.defining;
  return m.comesTo?.(es, mechState(es, m)) ?? null;
}

/**
 * After the turn's draw (ask last-train T3-run-after-draw): each module's `afterDraw`, defining then risk, the risk
 * module's under the L62 comparison. A game whose modules state none plays as before.
 */
export function runAfterDraw(es: EncSim): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.afterDraw;
    if (hook !== undefined) ask(es, m, "afterDraw", hook);
  }
}

/** Whether a module waits for the turn to have begun (`hooks.turnBegun`). */
export const hearsTurnBegun = (game: Game): boolean => modulesOf(game).some((m) => m.hooks.turnBegun !== undefined);

/** Once all a turn starts with is done (`hooks.turnBegun`): each module's, defining then risk. */
export function runTurnBegun(es: EncSim): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.turnBegun;
    if (hook !== undefined) ask(es, m, "turnBegun", hook);
  }
}

/** Once every foe has had its turn (`hooks.foesDone`): each module's, defining then risk. */
export function runFoesDone(es: EncSim): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.foesDone;
    if (hook !== undefined) ask(es, m, "foesDone", hook);
  }
}

/** As a card is drawn (`hooks.cardDrawn`): each module's, defining then risk, the risk module's under the L62 comparison. */
export function runCardDrawn(es: EncSim, card: CardUid): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.cardDrawn;
    if (hook !== undefined) ask(es, m, "cardDrawn", hook, card);
  }
}

/** As a scry is done (`hooks.scried`). */
export function runScried(es: EncSim): void {
  for (const m of modulesOf(es.game)) {
    const hook = m.hooks.scried;
    if (hook !== undefined) ask(es, m, "scried", hook);
  }
}

/** As a card's play has finished (`hooks.cardDone`). */
export function runCardDone(es: EncSim, card: CardUid, target: EnemyUid | null, free: boolean): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.cardDone;
    if (hook !== undefined) ask(es, m, "cardDone", hook, card, target, free);
  }
}

/** What of a hit on a foe passes each module's step (`foeHit`). */
export function runFoeHit(es: EncSim, hit: FoeHit): number {
  let amount = hit.amount;
  for (const m of modulesOf(es.game)) {
    const step = m.foeHit;
    if (step !== undefined && amount > 0) amount = Math.max(0, ask(es, m, "foeHit", step, { ...hit, amount }));
  }
  return amount;
}

/** After a hit on a foe has landed (`afterFoeHit`). */
export function runAfterFoeHit(es: EncSim, hit: FoeHit & { readonly lost: number }): void {
  for (const m of modulesOf(es.game)) {
    const after = m.afterFoeHit;
    if (after !== undefined) ask(es, m, "afterFoeHit", after, hit);
  }
}

/** As a foe has fallen (`foeFell`). */
export function runFoeFell(es: EncSim, foe: EnemyState): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const fell = m.foeFell;
    if (fell !== undefined) ask(es, m, "foeFell", fell, foe);
  }
}

/** Each hit's number of a foe's attack (`foeDeals`), before statuses; `amount` itself for anyone else's. */
export function foeDeals(es: EncSim, source: EffectSource, amount: number): number {
  if (source.src !== "enemy") return amount;
  let n = amount;
  for (const m of modulesOf(es.game)) {
    const deals = m.foeDeals;
    if (deals !== undefined) n = Math.max(0, ask(es, m, "foeDeals", deals, source.enemy, n));
  }
  return n;
}

/** The foe a card aimed at `target` goes to (`aimed`), always one on the board. */
export function aimedTo(es: EncSim, card: CardUid, target: EnemyUid): EnemyUid {
  let to = target;
  for (const m of modulesOf(es.game)) {
    const aimed = m.aimed;
    if (aimed === undefined) continue;
    const next = ask(es, m, "aimed", aimed, card, to);
    if (es.enc.enemies.some((e) => e.uid === next)) to = next;
  }
  return to;
}

/** As a card is played (`hooks.cardPlayed`): each module's, defining then risk, the risk module's under the L62 comparison. */
export function runCardPlayed(es: EncSim, card: CardUid, next: CardUid | null): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.cardPlayed;
    if (hook !== undefined) ask(es, m, "cardPlayed", hook, card, next);
  }
}

/** As the discard pile becomes the draw pile (`hooks.shuffled`): each module's, defining then risk, the risk module's under the L62 comparison. */
export function runShuffled(es: EncSim): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.shuffled;
    if (hook !== undefined) ask(es, m, "shuffled", hook);
  }
}

/** How much of the Block coming to the hero becomes hers (`hooks.blockComing`), each module's in turn. */
export function blockComing(es: EncSim, n: number): number {
  let left = n;
  for (const m of modulesOf(es.game)) {
    if (es.enc.mech === undefined && m.blockAsItOpens !== true) continue;
    const hook = m.hooks.blockComing;
    if (hook !== undefined && left > 0) left = ask(es, m, "blockComing", hook, left);
  }
  return left;
}

/** As the hero gains Block (`hooks.blockGained`): each module's, defining then risk, the risk module's under the L62 comparison. */
export function runBlockGained(es: EncSim, n: number, by?: EffectSource): void {
  // A fight may give Block before its modules' state is made.
  if (es.enc.mech === undefined) return;
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.blockGained;
    if (hook !== undefined) ask(es, m, "blockGained", hook, n, by);
  }
}

/** As the hero's Block falls off with a new turn (`hooks.blockFell`), in the same order. */
export function runBlockFell(es: EncSim, n: number): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.blockFell;
    if (hook !== undefined) ask(es, m, "blockFell", hook, n);
  }
}

export function runEnergyChanged(es: EncSim, before: number, after: number): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.energyChanged;
    if (hook !== undefined) ask(es, m, "energyChanged", hook, before, after);
  }
}

export function runCardExhausted(es: EncSim, card: CardUid): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.cardExhausted;
    if (hook !== undefined) ask(es, m, "cardExhausted", hook, card);
  }
}

export function runStatusApplied(es: EncSim, put: StatusPut): void {
  for (const m of modulesOf(es.game)) {
    if (es.enc.outcome !== null) return;
    const hook = m.hooks.statusApplied;
    if (hook !== undefined) ask(es, m, "statusApplied", hook, put);
  }
}

/** Whether the module `op` names has done it as its own operation (`Mechanic.ownOp`). */
export function mechOwnOp(es: EncSim, op: { readonly id: MechanicId; readonly ev: string }, n: number, ctx: EffectCtx): boolean {
  const m = modulesOf(es.game).find((x) => x.id === op.id);
  const own = m?.ownOp;
  return m !== undefined && own !== undefined && ask(es, m, "ownOp", own.apply, op.ev, n, ctx);
}

export const mechOwnOpText = (game: Game, op: { readonly id: MechanicId; readonly ev: string; readonly n: Amount }): string | null =>
  modulesOf(game).find((m) => m.id === op.id)?.ownOp?.text(op.ev, op.n) ?? null;

export function mechCount(es: EncSim, id: MechanicId, of: string, ctx: EffectCtx): number {
  const m = modulesOf(es.game).find((x) => x.id === id);
  if (m?.counter === undefined) throw new Error(`no module ${id} keeps a count`);
  return m.counter(es, mechState(es, m), of, ctx);
}

export function mechPlaying(es: EncSim, card: CardUid, cost: number, effect: Effect, given: boolean): Effect {
  let out = effect;
  for (const m of modulesOf(es.game)) {
    const playing = m.playing;
    if (playing !== undefined) out = ask(es, m, "playing", playing, card, cost, out, given);
  }
  return out;
}

export function mechHitBonus(es: EncSim, foe: EnemyUid, source: EffectSource): number {
  let n = 0;
  for (const m of modulesOf(es.game)) if (m.hitBonus !== undefined) n += m.hitBonus(es, mechState(es, m), foe, source);
  return n;
}

export function mechLineSet(es: EncSim, line: DelayedEffect): DelayedEffect {
  let out = line;
  for (const m of modulesOf(es.game)) {
    const set = m.lines?.set;
    if (set !== undefined) out = ask(es, m, "lines.set", set, out);
  }
  return out;
}

export function mechLineTimes(es: EncSim): number {
  let n = 1;
  for (const m of modulesOf(es.game)) n = Math.max(n, m.lines?.times?.(es, mechState(es, m)) ?? 1);
  return n;
}

export function mechLineText(es: EncSim, line: DelayedEffect): string | null {
  for (const m of modulesOf(es.game)) if (m.lines !== undefined) return m.lines.text(es, line);
  return null;
}

export const mechOfferTier = (game: Game, run: RunState, tier: number): number =>
  modulesOf(game).reduce((n, m) => m.offerTier?.(game, run, mechRunState(run, m), n) ?? n, tier);

/** The defining module's public events of what it does now for the risk module to hear: a turn end, a card's operation, its answer to a hit; null outside one. `waits`: a wave that waits for it (content `WaveDef.afterTurnEnd`) holds back meanwhile. */
let hearing: { readonly by: MechanicId; readonly heard: MechEvent[]; readonly waits: boolean } | null = null;

/** Whether the defining module's turn end, or what it does in the middle of her turn, runs now: a wave that waits for it holds back. */
export const definingTurnEnds = (): boolean => hearing?.waits === true;

/**
 * The defining module's half of the turn end (engine/turn.ts `runTurnEnd`); returns what it told, for the risk module.
 * `triggers` fires the relics' and Powers' first, unless the module does (`firesTurnEnd`): a room they clear waits for
 * the module's turn end as one it clears does, and a fight they end has none.
 */
export function runDefiningTurnEnd(es: EncSim, payload: string, triggers: () => void): readonly MechEvent[] {
  const { defining } = es.game.rules.mechanics;
  const heard: MechEvent[] = [];
  const outer = hearing;
  hearing = { by: defining.id, heard, waits: true };
  try {
    if (defining.firesTurnEnd !== true) triggers();
    if (es.enc.outcome === null) defining.hooks.turnEnd?.(es, mechState(es, defining), { payload, heard });
  } finally {
    hearing = outer;
  }
  return heard;
}

/** The risk module's half of the turn end (engine/turn.ts `runTurnEnd`), given what the defining module told in its own. */
export function runRiskTurnEnd(es: EncSim, payload: string, heard: readonly MechEvent[]): void {
  const { risk } = es.game.rules.mechanics;
  const hook = risk?.hooks.turnEnd;
  if (risk !== undefined && hook !== undefined) ask(es, risk, "turnEnd", hook, { payload, heard });
}

/**
 * A module's public event: logged, with the module's words for it (`tell`) while the log is on, and heard by the risk
 * module when the defining module emits it in a turn end, a card's operation or its answer to a hit. Between fights (a hub act) it is logged only. `say`, when
 * given, is the module's words for this one event, naming what `tell` cannot see (the card and the block: delve's Work,
 * T5 r3 looker-screen S17); it is called only while the log is on. `about`: what the event is about (`MechAbout`), carried
 * on the logged event and on what the risk module hears; absent, the event is as it was before the member existed.
 */
export function emitMech(es: { readonly game: Game; readonly log: EventLog }, by: MechanicId, ev: string, n: number, say?: () => string | null, about?: MechAbout): void {
  if (!es.log.enabled && hearing?.by !== by) return;
  const event: MechEvent = about === undefined ? { by, ev, n } : { by, ev, n, about };
  if (es.log.enabled) {
    const tell = modulesOf(es.game).find((m) => m.id === by)?.tell;
    const told = say?.() ?? (tell === undefined ? null : tell(event, wordsOf(es.game)));
    es.log.emit({ e: "mech", by, ev, n, ...(told === null ? {} : { told }), ...(about === undefined ? {} : { about }) });
  }
  if (hearing !== null && hearing.by === by) hearing.heard.push(event);
}

/** What a Habit in hand is worth in play for the rest of the fight by the modules that fire it (`habitWorth`). */
export function mechHabitWorth(es: EncSim, card: CardUid): number {
  return modulesOf(es.game).reduce((n, m) => n + (m.habitWorth?.(es, card) ?? 0), 0);
}

/** The turns a fight without steps has left, by the module that says so (`turnsLeft`); 0 where none does. */
export function mechTurnsLeft(es: EncSim): number {
  return modulesOf(es.game).reduce((n, m) => Math.max(n, m.turnsLeft?.(es) ?? 0), 0);
}

/** The cost on this hand card before anything comes off it (`costs`), or its face's. */
export function mechCosts(es: EncSim, card: CardUid, face: CardFace): number {
  const m = es.game.rules.mechanics.defining;
  return m.costs?.(es, mechState(es, m), card, face) ?? face.cost;
}

/** The health a hand card takes for the energy she is `short` of (`shortOf`), or null where she cannot pay for it. */
export function mechShort(es: EncSim, short: number): number | null {
  const m = es.game.rules.mechanics.defining;
  const health = m.shortOf?.health(es, mechState(es, m), short) ?? null;
  return health === null || health >= es.run.hp ? null : health;
}

/** Takes what `mechShort` priced. */
export function payShort(es: EncSim, health: number): void {
  const m = es.game.rules.mechanics.defining;
  m.shortOf?.pay(es, mechState(es, m), health);
}

/** Whether the defining module keeps her up at 0 health (`keepsUp`), whatever took the health: a risk module's hook may have. */
export function mechKeepsUp(es: EncSim): boolean {
  const m = es.game.rules.mechanics.defining;
  if (m.keepsUp === undefined) return false;
  let kept = false;
  ownWrite(es.game, es.run, es.enc, () => void (kept = m.keepsUp!(es, mechState(es, m))));
  return kept && es.run.hp > 0;
}

/** What the defining module's run adds to a run number (`economy`). */
export function mechEconomy(game: Game, run: RunState, field: EconomyField): number {
  const m = game.rules.mechanics.defining;
  return m.economy?.(game, run, field) ?? 0;
}

/** The defining module hears that the run earned money (`earned`). */
export function mechEarned(sim: Sim, n: number): void {
  const m = sim.game.rules.mechanics.defining;
  if (m.earned === undefined) return;
  const next = m.earned(sim, mechRunState(sim.state.run, m), n);
  sim.state.run.mech = { ...(sim.state.run.mech ?? {}), [m.id]: next };
}

/** The fight an act just taken starts (`HubActs.starts`), the first module's that names one. */
export function hubStarts(game: Game, run: RunState): CaseId | null {
  for (const m of modulesOf(game)) {
    const kase = m.hub?.starts?.(game, run, mechRunState(run, m)) ?? null;
    if (kase !== null) return kase;
  }
  return null;
}

/** Whether the defining module lets a run be offered this relic (`offersRelic`). */
export function mechOffersRelic(game: Game, run: RunState, relic: RelicId): boolean {
  return game.rules.mechanics.defining.offersRelic?.(game, run, relic) ?? true;
}

/** Which relics suit the run as it stands (`relicSuits`), or null where the module looks for none. */
export const mechRelicSuits = (game: Game, run: RunState): ((relic: RelicId) => boolean) | null => game.rules.mechanics.defining.relicSuits?.(game, run) ?? null;

/** How many times as likely a relic, or a card on a shop's shelf, is to be drawn for the run as it stands (`likelier`). */
export const mechLikelier = (game: Game, run: RunState, thing: CardId | RelicId): number => game.rules.mechanics.defining.likelier?.(game, run, thing) ?? 1;

/** The cards of a pool the defining module lets a run be offered (`offersCard`), or all of them where it would leave none; never the one of a kind the run holds. */
export function mechOfferCards<C extends { readonly id: CardId }>(game: Game, run: RunState, pool: readonly C[], laid: readonly CardId[] = []): readonly C[] {
  const offers = game.rules.mechanics.defining.offersCard;
  const free = pool.every((c) => mayGain(game, run, c.id)) ? pool : pool.filter((c) => mayGain(game, run, c.id));
  const may = offers === undefined ? free : free.filter((c) => offers(game, run, c.id, laid));
  return may.length > 0 ? may : free;
}

/** How much less a play of this hand card costs by the modules' `costLess`, each the risk module's under the L62 comparison; 0 for a game with none. */
export function mechCostLess(es: EncSim, card: CardUid, face: CardFace): number {
  let n = 0;
  for (const m of modulesOf(es.game)) {
    const less = m.costLess;
    if (less !== undefined) n += Math.max(0, ask(es, m, "costLess", less, card, face));
  }
  return n;
}

/** The face the defining module gives a hand card that has none (`junkFace`), or null. */
export function mechJunkFace(es: EncSim, card: CardUid): CardFace | null {
  const m = es.game.rules.mechanics.defining;
  return m.junkFace?.(es, mechState(es, m), card) ?? null;
}

/** A card's words, and what the fight has made of it after them (`cardAlso`). */
export function mechTextAlso(es: EncSim, card: CardUid, text: string): string {
  return modulesOf(es.game).reduce((t, { cardAlso }) => { const also = cardAlso?.(es, card) ?? null; return also === null ? t : `${t} ${also}`; }, text);
}

/** A hand card's words with what each module's count in them comes to now (`amountNow`): "for each spin on the bar (9 now)". */
export function mechTextNow(es: EncSim, card: CardUid, text: string): string {
  let out = text;
  for (const m of modulesOf(es.game)) {
    const now = m.amountNow;
    const said = now === undefined ? null : ask(es, m, "amountNow", now, card);
    const at = said === null ? -1 : out.indexOf(said.after);
    if (said !== null && at >= 0) out = `${out.slice(0, at + said.after.length)} (${said.n ?? "?"} now)${out.slice(at + said.after.length)}`;
  }
  return out;
}

/** Why a module refuses this play, or null. */
export function mechRefusal(es: EncSim, card: CardUid, face: CardFace): string | null {
  for (const m of modulesOf(es.game)) {
    const canPlay = m.canPlay;
    const why = canPlay === undefined ? null : ask(es, m, "canPlay", canPlay, card, face);
    if (why !== null) return why;
  }
  return null;
}

/** Ask 1: what of a hit on the player passes each module's step, and whether Block still meets it (every module must agree). */
export function runBeforeBlock(es: EncSim, hit: IncomingHit): HitAnswer {
  let pass = hit.amount;
  let block = true;
  let { amount } = hit;
  let gold = 0;
  let stops = Infinity;
  let half = false;
  for (const m of modulesOf(es.game)) {
    const step = m.beforeBlock;
    if (step === undefined || pass <= 0) continue;
    const a = ask(es, m, "beforeBlock", step, { ...hit, amount: pass });
    if (a.to !== undefined) return { pass: Math.max(0, a.pass), block, to: a.to };
    pass = Math.max(0, Math.min(pass, a.pass));
    block &&= a.block;
    amount = a.amount ?? amount;
    gold += a.gold ?? 0;
    stops = Math.min(stops, a.stops ?? Infinity);
    half ||= a.half === true;
  }
  return { pass, block, amount, ...(gold === 0 ? {} : { gold }), ...(stops === Infinity ? {} : { stops }), ...(half ? { half } : {}) };
}

/** After a hit on the player that `runBeforeBlock` met: each module's `afterHit`, defining then risk. What the defining one says in public there is heard by the risk module at once, but for a hit inside something it hears already. */
export function runAfterHit(es: EncSim, hit: LandedOnYou): void {
  for (const m of modulesOf(es.game)) {
    const after = m.afterHit;
    if (after === undefined) continue;
    const answers = (): void => void ask(es, m, "afterHit", after, hit);
    if (hearing === null && m.id === es.game.rules.mechanics.defining.id) heardAsItRuns(es, answers, false);
    else answers();
  }
}

/**
 * X4c: each module's say as a cleared room would end, defining then risk (a risk module's under the L62 comparison),
 * while it has held the room open fewer than its `most` times this fight. True when the room does not end as cleared:
 * someone a say brought now stands, or what it did ended the fight itself (last-train's herd, felled with the last foe,
 * runs the player down). A say that brings no one is not counted.
 */
export function runCleared(es: EncSim): boolean {
  const heard = hearing === null ? [] : [...hearing.heard];
  for (const m of modulesOf(es.game)) {
    const c = m.cleared;
    if (c === undefined || es.enc.outcome !== null || keepOpen(es.enc) > 0) continue;
    const held = es.enc.held?.[m.id] ?? 0;
    if (held >= c.most) continue;
    ask(es, m, "cleared", c.say, heard);
    if (keepOpen(es.enc) > 0) es.enc.held = { ...(es.enc.held ?? {}), [m.id]: held + 1 };
  }
  return es.enc.outcome !== null || keepOpen(es.enc) > 0;
}

/** Ask 3: the turn's draw after each module's say. */
export function mechDraw(es: EncSim, chassis: number): number {
  let n = chassis;
  for (const m of modulesOf(es.game)) {
    const draw = m.draw;
    if (draw !== undefined) n = Math.max(0, ask(es, m, "draw", draw, n));
  }
  return n;
}

/** The turn's spend limit after the modules (`spendLimit`), never below 0. */
export function mechSpendLimit(es: EncSim, chassis: number): number {
  let n = chassis;
  for (const m of modulesOf(es.game)) {
    const limit = m.spendLimit;
    if (limit !== undefined) n = Math.max(0, ask(es, m, "spendLimit", limit, n));
  }
  return n;
}

/** Whether a module keeps this enemy's Block where it would lose it (`foesKeepBlock`). */
export function mechFoesKeepBlock(es: EncSim, foe: EnemyUid): boolean {
  return modulesOf(es.game).some((m) => m.foesKeepBlock !== undefined && ask(es, m, "foesKeepBlock", m.foesKeepBlock, foe));
}

/** Whether a module keeps your energy from turn to turn (`keepsEnergy`). */
export function mechKeepsEnergy(es: EncSim): boolean {
  // Gold is kept (engine/energy.ts `paysGold`).
  if (dealRule(es.game, "goldForEnergy") !== undefined) return true;
  return modulesOf(es.game).some((m) => m.keepsEnergy !== undefined && ask(es, m, "keepsEnergy", m.keepsEnergy));
}

/** How much of your energy the next turn finds where a module keeps it (`energyStays`). */
export function mechEnergyStays(es: EncSim): number {
  return modulesOf(es.game).reduce((n, m) => (m.energyStays === undefined ? n : Math.min(n, ask(es, m, "energyStays", m.energyStays))), es.enc.player.energy);
}

/** The hero's Block the modules keep through the turn's start (`keepsBlock`), summed; 0 when none states it. */
export function mechKeptBlock(es: EncSim): number {
  let n = 0;
  for (const m of modulesOf(es.game)) {
    const keeps = m.keepsBlock;
    if (keeps !== undefined) n += Math.max(0, ask(es, m, "keepsBlock", keeps));
  }
  return n;
}

/** The cards of the hand the modules keep there as the turn ends (`keepsHand`); empty when none names any. */
export function mechKeptHand(es: EncSim): ReadonlySet<CardUid> {
  const out = new Set<CardUid>();
  for (const m of modulesOf(es.game)) {
    const keeps = m.keepsHand;
    if (keeps !== undefined) for (const uid of ask(es, m, "keepsHand", keeps)) out.add(uid);
  }
  return out;
}

/** A card's symbols after the modules (`symbolsOf`). */
export function mechSymbols(es: EncSim, card: CardUid, shows: CardSymbol[]): CardSymbol[] {
  if (shows.length === 0) return shows;
  let out: readonly CardSymbol[] = shows;
  for (const m of modulesOf(es.game)) {
    const of = m.symbolsOf;
    if (of !== undefined) out = ask(es, m, "symbolsOf", of, card, out);
  }
  return out as CardSymbol[];
}

/** The arrivals the modules have told that have not come in (`coming`), or that come as those standing fall (`onFall`), defining then risk; 0 when none states any. */
export function mechComing(es: EncSim, hook: "coming" | "onFall" = "coming"): number {
  let n = 0;
  for (const m of modulesOf(es.game)) {
    const count = m[hook];
    if (count !== undefined) n += Math.max(0, ask(es, m, hook, count));
  }
  return n;
}

/** What wins the fight now in a module's own words (`wonWhen`), the first that says it; null where none does. */
export function mechWonWhen(es: EncSim): string | null {
  for (const m of modulesOf(es.game)) {
    const says = m.wonWhen === undefined ? null : ask(es, m, "wonWhen", m.wonWhen);
    if (says !== null) return says;
  }
  return null;
}

/** The foes on the board whose fall alone wins the fight (`fellToWin`), defining then risk, each once; empty when no module names any. */
export function mechFellToWin(es: EncSim): readonly EnemyUid[] {
  const out: EnemyUid[] = [];
  for (const m of modulesOf(es.game)) {
    const fell = m.fellToWin;
    if (fell === undefined) continue;
    for (const uid of ask(es, m, "fellToWin", fell)) if (!out.includes(uid) && es.enc.enemies.some((e) => e.uid === uid)) out.push(uid);
  }
  return out;
}

/**
 * The exhausted pile's cards the modules say stand on a board (`standing`), in the pile's order; null when no module
 * states the member, so a game with none observes as before.
 */
export function mechStanding(es: EncSim): readonly CardUid[] | null {
  let out: CardUid[] | null = null;
  for (const m of modulesOf(es.game)) {
    const standing = m.standing;
    if (standing === undefined) continue;
    out ??= [];
    out.push(...ask(es, m, "standing", standing));
  }
  if (out === null) return null;
  const said = new Set<CardUid>(out);
  return es.enc.piles.exhausted.filter((uid) => said.has(uid));
}

/** Whether the defining module lets this card aim at this enemy now (`aimable`), or null where it does not say. */
export function mechAimable(es: EncSim, enemy: EnemyUid, card: CardUid): boolean | null {
  const m = es.game.rules.mechanics.defining;
  const say = m.aimable;
  return say === undefined ? null : ask(es, m, "aimable", say, enemy, card);
}

/** Whether the defining module plays this aimed card at nobody now (`atNobody`). */
export function mechAtNobody(es: EncSim, card: CardUid): boolean {
  const m = es.game.rules.mechanics.defining;
  return m.atNobody !== undefined && ask(es, m, "atNobody", m.atNobody, card);
}

/**
 * A card's weight in a card reward's roll for this run (`offerWeight`), or null where the defining module states none:
 * the roll then draws every card even, as before.
 */
export function mechOfferWeight(game: Game, run: RunState): ((card: CardId, at: OfferPlace) => number) | null {
  const weigh = game.rules.mechanics.defining.offerWeight;
  return weigh === undefined ? null : (card, at) => weigh(game, run, card, at);
}

/** How many cards the defining module gives this fight's own card reward, were it won as it stands; undefined where it leaves that to the economy. */
export function mechOffer(es: EncSim): number | undefined {
  const m = es.game.rules.mechanics.defining;
  return m.offer?.now(es, mechState(es, m));
}

/** Ask 6: whether a module hides this enemy's intent (core's `intentHidden` adds the `hideIntents` static). */
export function mechHidesIntent(es: EncSim, enemy: EnemyUid): boolean {
  for (const m of modulesOf(es.game)) {
    const hides = m.intentHidden;
    if (hides !== undefined && ask(es, m, "intentHidden", hides, enemy)) return true;
  }
  return false;
}

/** A foe's shown move from the first module that words it (Mechanic.intentText), or null: core's words. */
export function mechIntentText(es: EncSim, enemy: EnemyUid): string | null {
  for (const m of modulesOf(es.game)) {
    const says = m.intentText;
    const text = says === undefined ? null : ask(es, m, "intentText", says, enemy);
    if (text !== null) return text;
  }
  return null;
}

/**
 * The modules asked for their rules for foes: none before a fight's modules have their state, as its first foes come to
 * stand. From the first turn on, no state at all means that no module here keeps any, and a rule is asked all the same.
 */
const foeRulers = (es: EncSim): readonly Mechanic[] => (es.enc.mech === undefined && es.enc.turn === 0 ? NO_MODULES : modulesOf(es.game));

/** Asks one module's rule for a foe: a risk module's as `ask` does, and what the defining module writes there is its own (`ownWrite`). */
function askFoe<T, B = undefined, C = undefined>(es: EncSim, m: Mechanic, k: keyof FoeRules, rule: (es: EncSim, s: Json, foe: EnemyUid, b: B, c: C) => T, foe: EnemyUid, b?: B, c?: C): T {
  if (!comparing && held === null) return rule(es, mechState(es, m), foe, b as B, c as C);
  const asking = (): T => rule(es, mechState(es, m), foe, b as B, c as C);
  return m.role === "risk" ? guardedAt(es.game, es.run, es.enc, m, `foes.${k}`, asking) : ownWrite(es.game, es.run, es.enc, asking);
}

/** Tells every module with the rule `k` of a foe. */
function tellFoe<K extends "came" | "answered">(es: EncSim, k: K, foe: EnemyUid): void {
  for (const m of foeRulers(es)) {
    const rule = m.foes?.[k];
    if (rule !== undefined) askFoe(es, m, k, rule, foe);
  }
}

/** A foe came in once the fight had opened (`FoeRules.came`). */
export const runFoeCame = (es: EncSim, foe: EnemyUid): void => tellFoe(es, "came", foe);

/** A foe has left the board (`FoeRules.gone`). */
export function runFoeGone(es: EncSim, was: FallenFoe): void {
  for (const m of foeRulers(es)) {
    const rule = m.foes?.gone;
    if (rule !== undefined) askFoe(es, m, "gone", rule, was.was.uid, was);
  }
}

/** Who picks up what a foe held of yours as it leaves the board (`FoeRules.heir`); null where it comes back to you. */
export function mechHeir(es: EncSim, foe: EnemyUid): EnemyUid | null {
  let heir: EnemyUid | null = null;
  for (const m of foeRulers(es)) {
    const rule = m.foes?.heir;
    if (rule !== undefined) heir ??= askFoe(es, m, "heir", rule, foe);
  }
  return heir;
}

/** The move a foe shows, given the one its pattern chose (`FoeRules.move`). */
export function mechFoeMove(es: EncSim, foe: EnemyUid, picked: ActionId): ActionId {
  let move = picked;
  for (const m of foeRulers(es)) {
    const rule = m.foes?.move;
    if (rule !== undefined) move = askFoe(es, m, "move", rule, foe, move);
  }
  return move;
}

/** A foe's attack as it lands now (`FoeRules.attack`); null where no module sizes it. */
export function mechFoeAttack(es: EncSim, foe: EnemyUid, as: FoeAttack): SizedAttack | null {
  let sized: SizedAttack | null = null;
  for (const m of foeRulers(es)) {
    const rule = m.foes?.attack;
    if (rule === undefined) continue;
    const now: FoeAttack = sized === null ? as : { ...as, ...(sized as SizedAttack) };
    sized = askFoe(es, m, "attack", rule, foe, now) ?? sized;
  }
  return sized;
}

/** What a foe does before its move (`FoeRules.acts`); true when it is in the move's place. */
export function runFoeActs(es: EncSim, foe: EnemyUid): boolean {
  let instead = false;
  for (const m of foeRulers(es)) {
    const rule = m.foes?.acts;
    if (rule !== undefined) instead = askFoe(es, m, "acts", rule, foe) || instead;
  }
  return instead;
}

/** Damage has taken a foe's health and it still stands (`FoeRules.hurt`). */
export function runFoeHurt(es: EncSim, foe: EnemyUid, source: EffectSource): void {
  for (const m of foeRulers(es)) {
    const rule = m.foes?.hurt;
    if (rule !== undefined) askFoe(es, m, "hurt", rule, foe, source);
  }
}

/** This foe was given its answer (`FoeRules.answered`). */
export const runFoeAnswered = (es: EncSim, foe: EnemyUid): void => tellFoe(es, "answered", foe);

/** Whether your hands can reach this foe (`FoeRules.reach`), for all the modules know. */
export function mechFoeReach(es: EncSim, foe: EnemyUid): boolean {
  for (const m of foeRulers(es)) {
    const rule = m.foes?.reach;
    if (rule !== undefined && !askFoe(es, m, "reach", rule, foe)) return false;
  }
  return true;
}

/** What one of your hits comes to on this foe (`FoeRules.takes`), never below 0. */
export function mechFoeTakes(es: EncSim, foe: EnemyUid, amount: number, source: EffectSource | null): number {
  let n = amount;
  for (const m of foeRulers(es)) {
    const rule = m.foes?.takes;
    if (rule !== undefined) n = Math.max(0, askFoe(es, m, "takes", rule, foe, n, source));
  }
  return n;
}

/** What damage over time takes from this foe now (`FoeRules.bleeds`), never below 0. */
export function mechFoeBleeds(es: EncSim, foe: EnemyUid, stacks: number): number {
  let n = stacks;
  for (const m of foeRulers(es)) {
    const rule = m.foes?.bleeds;
    if (rule !== undefined) n = Math.max(0, askFoe(es, m, "bleeds", rule, foe, n));
  }
  return n;
}

/** Whether a rule keeps this foe up, whose health has come to 0 (`FoeRules.emptied`). */
export function mechFoeStands(es: EncSim, foe: EnemyUid): boolean {
  return foeRulers(es).some((m) => { const rule = m.foes?.emptied; return rule !== undefined && askFoe(es, m, "emptied", rule, foe); });
}

/** One of your hits has met this foe (`FoeRules.struck`). */
export function runFoeStruck(es: EncSim, foe: EnemyUid, source: EffectSource): void {
  for (const m of foeRulers(es)) {
    const rule = m.foes?.struck;
    if (rule !== undefined) askFoe(es, m, "struck", rule, foe, source);
  }
}

/** What stands on this foe by the modules' rules now (`FoeRules.traits`). */
export function mechFoeTraits(es: EncSim, foe: EnemyUid): readonly FoeTrait[] {
  const out: FoeTrait[] = [];
  for (const m of foeRulers(es)) {
    const rule = m.foes?.traits;
    if (rule !== undefined) out.push(...askFoe(es, m, "traits", rule, foe));
  }
  return out;
}

/** Which of its kind's own traits hold no longer (`FoeRules.traitsOver`). */
export function mechFoeTraitsOver(es: EncSim, foe: EnemyUid): readonly string[] {
  const out: string[] = [];
  for (const m of foeRulers(es)) {
    const rule = m.foes?.traitsOver;
    if (rule !== undefined) out.push(...askFoe(es, m, "traitsOver", rule, foe));
  }
  return out;
}

/** What a foe does after its move (`FoeRules.acted`), for each module in turn as long as it stands and the fight goes on. */
export function runFoeActed(es: EncSim, foe: EnemyUid): void {
  for (const m of foeRulers(es)) {
    const rule = m.foes?.acted;
    if (rule !== undefined && es.enc.outcome === null && es.enc.enemies.some((e) => e.uid === foe)) askFoe(es, m, "acted", rule, foe);
  }
}

/** Whether this foe, having moved, makes its next move too this turn (`FoeRules.again`). */
export function runFoeAgain(es: EncSim, foe: EnemyUid): boolean {
  let again = false;
  for (const m of foeRulers(es)) {
    const rule = m.foes?.again;
    if (rule !== undefined && askFoe(es, m, "again", rule, foe)) again = true;
  }
  return again;
}

/** The module an enemy's `mech` operation names, with its `enemyOp`; throws for one the game lacks (the content check refuses it first). */
function enemyOpOf(game: Game, id: MechanicId): { readonly m: Mechanic; readonly op: NonNullable<Mechanic["enemyOp"]> } {
  const m = modulesOf(game).find((x) => x.id === id);
  if (m?.enemyOp === undefined) throw new Error(`no module ${id} takes an enemy's operation`);
  return { m, op: m.enemyOp };
}

/** An enemy's `mech` operation, done by the module it names (X4b), at `n` as read; a risk module's under the L62 comparison. */
export function mechEnemyOp(es: EncSim, op: { readonly id: MechanicId; readonly ev: string }, n: number, by: EnemyUid | null): void {
  const { m, op: take } = enemyOpOf(es.game, op.id);
  ask(es, m, "enemyOp", take.apply, op.ev, n, by);
}

/** The n of an enemy's `mech` operation as its intent shows it now (`enemyOp.now`). */
export function mechEnemyOpNow(es: EncSim, op: { readonly id: MechanicId; readonly ev: string }, n: number, by: EnemyUid | null): number {
  const { m, op: take } = enemyOpOf(es.game, op.id);
  const now = take.now;
  return now === undefined || by === null ? n : ask(es, m, "enemyOp.now", now, op.ev, n, by);
}

/** Whether a word of an enemy's move comes to something that its move logs nothing of (`enemyOp.unlogged`). */
export function mechEnemyOpUnlogged(es: EncSim, op: { readonly id: MechanicId; readonly ev: string }, n: number, by: EnemyUid): boolean {
  const { m, op: take } = enemyOpOf(es.game, op.id);
  return take.unlogged !== undefined && ask(es, m, "enemyOp.unlogged", take.unlogged, op.ev, n, by);
}

/** What an enemy's `mech` operation whose number is a hit's lands for (`enemyOp.hit`), at the n it shows; null for one that deals none. */
export function mechEnemyOpHit(es: EncSim, op: { readonly id: MechanicId; readonly ev: string }, n: number, by: EnemyUid): WordHit | null {
  const { m, op: take } = enemyOpOf(es.game, op.id);
  return take.hit === undefined ? null : ask(es, m, "enemyOp.hit", take.hit, op.ev, n, by);
}

/** The module's words for an enemy's `mech` operation, a clause: as written, or in play at the n it shows (`n`) and what a word whose number is a hit's lands for (`lands`). An enemy's takes a whole number (the module words it). */
export function mechEnemyOpText(game: Game, op: { readonly id: MechanicId; readonly ev: string; readonly n: Amount }, now?: { readonly n: number; readonly lands?: number; readonly says?: WordHit["says"] }): string {
  if (typeof op.n !== "number") throw new Error(`an enemy's mech operation ${op.id}.${op.ev} takes a whole number, not an amount per a count`);
  if (now?.says !== undefined && now.lands !== undefined) return now.says(now.lands);
  return enemyOpOf(game, op.id).op.text(op.ev, now?.n ?? op.n, now?.lands);
}

/** The module a card's `mech` operation names, with its `cardOp`; throws for one the game lacks or that takes none. */
function cardOpOf(game: Game, id: MechanicId): { readonly m: Mechanic; readonly op: NonNullable<Mechanic["cardOp"]> } {
  const m = modulesOf(game).find((x) => x.id === id);
  if (m?.cardOp === undefined) throw new Error(`no module ${id} takes a card's operation`);
  return { m, op: m.cardOp };
}

/** A card's `mech` operation, done by the module it names (ask T3-card-mech); a risk module's under the L62 comparison. */
export function mechCardOp(es: EncSim, op: { readonly id: MechanicId; readonly ev: string }, n: number, at: { readonly card: CardUid; readonly target: EnemyUid | null; readonly how?: string }): void {
  const { m, op: take } = cardOpOf(es.game, op.id);
  if (m.id === es.game.rules.mechanics.defining.id) heardAsItRuns(es, () => take.apply(es, mechState(es, m), op.ev, n, at), true);
  else ask(es, m, "cardOp", take.apply, op.ev, n, at);
}

/** Something the defining module does outside a turn's end, and then what it said in public heard by the risk module (`cardHeard`). `waits`: whether a wave that waits for the turn's end waits for this too. */
function heardAsItRuns(es: EncSim, body: () => void, waits: boolean): void {
  const { defining, risk } = es.game.rules.mechanics;
  const hook = risk?.hooks.cardHeard;
  if (risk === undefined || hook === undefined) return body();
  const heard: MechEvent[] = [];
  const outer = hearing;
  hearing = { by: defining.id, heard, waits };
  try {
    body();
  } finally {
    hearing = outer;
  }
  if (heard.length > 0) ask(es, risk, "cardHeard", hook, heard);
}

/** Whether the plain end of the turn leaves it going on (`EndTurnPayloads.goesOn`): another turn of hers comes before anybody acts. */
export const mechGoesOn = (es: EncSim): boolean => (es.game.rules.mechanics.defining.endTurn?.goesOn?.(es, payloadsOf(es.game).none(es)) ?? null) !== null;

/** Does an end of the turn that leaves it going on (`EndTurnPayloads.goesOn`); false for one that ends it, with nothing done. */
export function runGoesOn(es: EncSim, payload: string): boolean {
  const does = es.game.rules.mechanics.defining.endTurn?.goesOn?.(es, payload) ?? null;
  if (does === null) return false;
  heardAsItRuns(es, does, true);
  return true;
}

/** The module's words for a card's `mech` operation, a clause, its amount said by `said`; `held`, the relics the run holds where the words are read for a run. */
export function mechCardOpText(game: Game, op: { readonly id: MechanicId; readonly ev: string; readonly n: Amount }, said: (noun: (n: number) => string) => string, held?: readonly string[]): string {
  return cardOpOf(game, op.id).op.text(op.ev, op.n, said, { game, held: held ?? [] });
}

/** What a card's `mech` operation comes to now by the module it names (`cardOp.now`), or null where that says none. */
export function mechCardOpNow(es: EncSim, op: { readonly id: MechanicId; readonly ev: string }): { readonly n: number; readonly was: number } | null {
  const { m, op: takes } = cardOpOf(es.game, op.id);
  return takes.now?.(es, mechState(es, m), op.ev) ?? null;
}

/** The ways the defining module lists for playing this card of the hand (`Plays.menu`), or null where it states none. */
export function mechPlayWays(es: EncSim, card: CardUid): readonly PlayWay[] | null {
  const m = es.game.rules.mechanics.defining;
  return m.plays === undefined ? null : m.plays.menu(es, mechState(es, m), card);
}

/** Why the defining module does not take this way of playing the card, or null; asked only of one that states `plays`. */
export function mechPlayProblem(es: EncSim, card: CardUid, way: PlayWay): string | null {
  const m = es.game.rules.mechanics.defining;
  if (m.plays === undefined) throw new Error(`the defining module ${m.id} states no plays`);
  return m.plays.problem(es, mechState(es, m), card, way);
}

/** The way a card is played in words, after its name; "" where the module states no `plays` or the way names nothing. */
export function mechPlayName(es: EncSim, card: CardUid, way: PlayWay): string {
  const m = es.game.rules.mechanics.defining;
  return m.plays === undefined ? "" : m.plays.name(es, mechState(es, m), card, way);
}

/** Whether an action is a module's act that counts as a play (Acts `play`): undone like one. */
export function isPlayAct(game: Game, a: Action): boolean {
  if (a.t !== "mech") return false;
  const play = modulesOf(game).find((m) => m.id === a.id)?.acts?.play;
  return play === true || play?.is(a.payload) === true;
}

/** Every act the modules list in the player's turn now, defining first; empty for a game whose modules state none. `plays`: only those a turn's search weighs (Acts `play`), or only the rest. */
export function mechActs(es: EncSim, plays?: "plays" | "rest"): readonly Extract<Action, { t: "mech" }>[] {
  const out: Extract<Action, { t: "mech" }>[] = [];
  for (const m of modulesOf(es.game)) {
    const acts = m.acts;
    if (acts === undefined) continue;
    const { play } = acts;
    const list = (menu: Acts["menu"]): void => {
      for (const payload of ask(es, m, "acts.menu", menu)) out.push({ t: "mech", id: m.id, payload });
    };
    if (plays !== "rest" && typeof play === "object") list(play.menu);
    if (plays === undefined || (play === true) === (plays === "plays")) list(acts.menu);
  }
  return out;
}

/** The module an act in a fight names, with its `acts`, or null for one no module takes. */
function actsOf(game: Game, id: MechanicId): { readonly m: Mechanic; readonly acts: Acts } | null {
  const m = modulesOf(game).find((x) => x.id === id);
  return m?.acts === undefined ? null : { m, acts: m.acts };
}

/** Why no module takes this act in the player's turn now, or null. */
export function mechActProblem(es: EncSim, id: MechanicId, payload: string): string | null {
  const at = actsOf(es.game, id);
  return at === null ? `nothing here is called ${id}` : ask(es, at.m, "acts.problem", at.acts.problem, payload);
}

/** An act in words, as the text game lists it. */
export function mechActName(es: EncSim, id: MechanicId, payload: string): string {
  const at = actsOf(es.game, id);
  return at === null ? payload : at.acts.name(es, mechState(es, at.m), payload);
}

/** Does an act in the player's turn: its module's `apply`; a risk module's under the L62 comparison. */
export function mechAct(es: EncSim, id: MechanicId, payload: string): void {
  const at = actsOf(es.game, id);
  if (at === null) throw new Error(`no module ${id} acts in a fight`);
  ask(es, at.m, "acts.apply", at.acts.apply, payload);
}

/** Where the defining module sends the card whose play is finishing (`playedTo`), or null for where its face does. */
export function mechPlayedTo(es: EncSim, card: CardUid): PlayedTo | null {
  const m = es.game.rules.mechanics.defining;
  return m.playedTo?.(es, mechState(es, m), card) ?? null;
}

/** The cards of the run's deck that sit this fight out (`sitsOut`). */
export function mechSitsOut(game: Game, run: RunState): ReadonlySet<CardUid> {
  const m = game.rules.mechanics.defining;
  return new Set(m.sitsOut?.(run, mechRunState(run, m)) ?? []);
}

/** The module whose word asked for cards of the hand, with its `handChoice`; throws for one that takes none. */
function handChoiceOf(game: Game, id: MechanicId): { readonly m: Mechanic; readonly choice: NonNullable<Mechanic["handChoice"]> } {
  const m = modulesOf(game).find((x) => x.id === id);
  if (m?.handChoice === undefined) throw new Error(`no module ${id} takes cards chosen from the hand`);
  return { m, choice: m.handChoice };
}

/** A card chosen from the hand for a module's word: the module moves it out of the hand (choose.ts `chooseCard`). */
export function mechTakeChosen(es: EncSim, by: ModuleWord, card: CardUid, on?: StepKey, to?: EnemyUid): void {
  const { m, choice } = handChoiceOf(es.game, by.id);
  ask(es, m, "handChoice", choice.take, by.ev, card, on, to);
}

/** One symbol off a step for a module's word (choose.ts `chooseStep`). */
export function mechTakeOff(es: EncSim, by: ModuleWord, step: StepKey): void {
  const { m, choice } = handChoiceOf(es.game, by.id);
  if (choice.takeOff === undefined) throw new Error(`${by.id}: ${by.ev} takes no symbols off the case`);
  ask(es, m, "handChoice", choice.takeOff, by.ev, step);
}

/** The steps a card the open choice may take can be put on by hand; none where the choice puts nothing on the case. */
export function mechChoiceSteps(es: EncSim, card: CardUid): readonly StepKey[] {
  const open = es.enc.pending?.choice;
  if (open?.choice !== "exhaustFromHand" || open.by === undefined) return [];
  const { m, choice } = handChoiceOf(es.game, open.by.id);
  return choice.steps === undefined ? [] : ask(es, m, "handChoice", choice.steps, open.by.ev, card);
}

/** The enemies a card the open choice may take can be given to; none where the choice gives nothing to anybody. */
export function mechChoiceFoes(es: EncSim, card: CardUid): readonly EnemyUid[] {
  const open = es.enc.pending?.choice;
  if (open?.choice !== "exhaustFromHand" || open.by === undefined) return [];
  const { m, choice } = handChoiceOf(es.game, open.by.id);
  return choice.foes === undefined ? [] : ask(es, m, "handChoice", choice.foes, open.by.ev, card);
}

/** How the module says its choice (`HandChoiceWords`). */
export const mechChoiceWords = (game: Game, by: ModuleWord): HandChoiceWords => handChoiceOf(game, by.id).choice.words(by.ev);

/** The test players' next card for a module's choice, or null to stop (sim turn-search.ts `handChoice`). */
export function mechChoicePick(es: EncSim, by: ModuleWord): CardUid | null {
  const { m, choice } = handChoiceOf(es.game, by.id);
  return ask(es, m, "handChoice", choice.pick, by.ev);
}

/** The test players' next step to take a symbol off, or null to stop. */
export function mechStepPick(es: EncSim, by: ModuleWord): StepKey | null {
  const { m, choice } = handChoiceOf(es.game, by.id);
  return choice.pickStep === undefined ? null : ask(es, m, "handChoice", choice.pickStep, by.ev);
}

/** What the card that asks is worth with no symbol, then what each one taken has added; empty where its module says nothing of it. */
export function mechStepSum(es: EncSim, by: ModuleWord): readonly number[] {
  const { m, choice } = handChoiceOf(es.game, by.id);
  return choice.sum === undefined ? [] : ask(es, m, "handChoice", choice.sum, by.ev);
}

function picksOf(game: Game, id: MechanicId): { readonly m: Mechanic; readonly picks: NonNullable<Mechanic["picks"]> } {
  const m = modulesOf(game).find((x) => x.id === id);
  if (m?.picks === undefined) throw new Error(`no module ${id} takes cards chosen from a list`);
  return { m, picks: m.picks };
}

const askOf = ({ by, n, taken, laid }: ListChoice): PickAsk => ({ ev: by.ev, n, taken, laid });

/** The list a card opens as it is played, before anything of the play happens, or null. */
export function mechFirstPick(es: EncSim, card: CardUid): { readonly by: ModuleWord; readonly n: number } | null {
  for (const m of modulesOf(es.game)) {
    const first = m.picks === undefined ? null : ask(es, m, "picks", m.picks.first, card);
    if (first !== null) return { by: { id: m.id, ev: first.ev }, n: first.n };
  }
  return null;
}

/** The cards a module lays out for a list alone (engine/pick.ts). */
export function mechLays(es: EncSim, by: ModuleWord, n: number): readonly CardUid[] {
  const { m, picks } = picksOf(es.game, by.id);
  return picks.lays === undefined ? [] : ask(es, m, "picks", picks.lays, by.ev, n);
}

/** What an open list shows, and what of it can be taken. */
export function mechListed(es: EncSim, open: ListChoice): readonly ListedCard[] {
  const { m, picks } = picksOf(es.game, open.by.id);
  return ask(es, m, "picks", picks.list, askOf(open));
}

/** A card taken from a list, which the module puts where its word says. */
export function mechTakeListed(es: EncSim, open: ListChoice, card: CardUid): void {
  const { m, picks } = picksOf(es.game, open.by.id);
  ask(es, m, "picks", picks.take, askOf(open), card);
}

/** How the module says a list (`PickWords`). */
export const mechPickWords = (game: Game, open: ListChoice): PickWords => picksOf(game, open.by.id).picks.words(askOf(open));

/** The test players' next card of a list, or null to leave it. */
export function mechListPick(es: EncSim, open: ListChoice): CardUid | null {
  const { m, picks } = picksOf(es.game, open.by.id);
  return ask(es, m, "picks", picks.pick, askOf(open));
}

/** The words of an attack's hit words (`hitWords`), each from the first module that words it, in the flags' order; a word none words is left out. */
export function mechHitWords(game: Game, flags: readonly string[] | undefined, at?: { readonly es: EncSim; readonly enemy: EnemyUid }): string[] {
  if (flags === undefined || flags.length === 0) return [];
  const out: string[] = [];
  for (const f of flags) {
    for (const m of modulesOf(game)) {
      const w = m.hitWords?.(game, f, at) ?? null;
      if (w === null) continue;
      out.push(w);
      break;
    }
  }
  return out;
}

/** The move a kind of foe's own rule puts in the place of its order's (Mechanic.foePuts), from the first module that has one; null where none does. */
export function mechFoePuts(game: Game, enemy: EnemyId): FoePut | null {
  for (const m of modulesOf(game)) {
    const put = m.foePuts?.(game, enemy) ?? null;
    if (put !== null) return put;
  }
  return null;
}

/** A foe's body from the first module that says it (Mechanic.foeBody), or null: its health says it. */
export function mechFoeBody(game: Game, enemy: EnemyId, now?: { readonly es: EncSim; readonly uid: EnemyUid }): string | null {
  for (const m of modulesOf(game)) {
    const body = m.foeBody?.(game, enemy, now) ?? null;
    if (body !== null) return body;
  }
  return null;
}

/**
 * A card's words at a tier from the first module that words it (X4b), or null: the chassis renders it from its face.
 * `held`: the relics the run holds, where the words are read for a run (a relic may change what a card does: delve's
 * Keld's Stamp, Mason's Plumb, Dovetail Gauge; the A3 r2 referee's F8); absent, the card as printed. `now`: where the
 * card is read, for a number a count makes (rules.ts `CardNow`); absent, a count prints as its rule.
 */
export function mechCardText(game: Game, card: CardDef, tier: number, held?: readonly string[], now?: CardNow): string | null {
  const { defining, risk } = game.rules.mechanics;
  return defining.cardText?.(game, card, tier, held, now) ?? risk?.cardText?.(game, card, tier, held, now) ?? null;
}

/** What a card printed at `cost` costs by the relics held (Mechanic.cardCost). */
export function mechCardCost(game: Game, card: CardDef, tier: number, cost: number, held: readonly string[]): number {
  const { defining, risk } = game.rules.mechanics;
  return (defining.cardCost ?? risk?.cardCost)?.(game, card, tier, cost, held) ?? cost;
}

/** A face's cost and kind in the game's words (Mechanic.cardHead), the defining module's first, or null. */
export function mechCardHead(game: Game, card: CardDef, tier: number, now?: CardNow): string | null {
  const { defining, risk } = game.rules.mechanics;
  return defining.cardHead?.(game, card, tier, now) ?? risk?.cardHead?.(game, card, tier, now) ?? null;
}

/** A relic's words from the module that reads it (Mechanic.relicText), the defining module's first, or null. */
export function moduleRelicText(game: Game, relic: RelicDef, run?: RunState): string | null {
  const { defining, risk } = game.rules.mechanics;
  return defining.relicText?.(game, relic, run) ?? risk?.relicText?.(game, relic, run) ?? null;
}

/** The game's word for a tier from the first module that words tiers (X4c), or null: the chassis marks it with "+". */
export function mechTierWord(game: Game, tier: number): string | null {
  const { defining, risk } = game.rules.mechanics;
  return (defining.tierWord ?? risk?.tierWord)?.(tier) ?? null;
}

/**
 * The modules' worth at a search's leaf: the sum of each `value` (X4b), 0 when none states one, with what a fight carries
 * into the run priced at the game's `Tuning.runWorth` (1 when unset) times the module's own price.
 */
/**
 * The modules' worth as a won leaf now would hold it (`Mechanic.wonValue`, else `value`), or null where no module states
 * a `wonValue` (the leaf then reads `mechValue`, which it holds already).
 */
export function mechWonValue(es: EncSim): number | null {
  if (!modulesOf(es.game).some((m) => m.wonValue !== undefined)) return null;
  const runWorth = es.game.content.tuning.runWorth ?? 1;
  let v = 0;
  for (const m of modulesOf(es.game)) {
    const f = m.wonValue ?? m.value;
    if (f !== undefined) v += f(es, mechState(es, m), runWorth);
  }
  return v;
}

export function mechValue(es: EncSim): number {
  const { defining, risk } = es.game.rules.mechanics;
  const runWorth = es.game.content.tuning.runWorth ?? 1;
  let v = 0;
  if (defining.value !== undefined) v += defining.value(es, mechState(es, defining), runWorth);
  if (risk?.value !== undefined) v += risk.value(es, mechState(es, risk), runWorth);
  return v;
}

/** Ask 4: each module's run state as the fight closes, before the case's rewards. */
export function runFightClose(es: EncSim): void {
  for (const m of modulesOf(es.game)) {
    const close = m.run?.close;
    if (close === undefined) continue;
    const before = mechRunState(es.run, m);
    const next = ask(es, m, "run.close", close, before);
    es.run.mech = { ...(es.run.mech ?? {}), [m.id]: next };
  }
}

/** What the player carries of each module's run state, as the run line says it (`run.carried`), defining first; empty when nothing. */
export function carriedOf(game: Game, run: RunState, es?: EncSim): string[] {
  const out: string[] = [];
  for (const m of modulesOf(game)) {
    const carried = m.run?.carried;
    if (carried === undefined) continue;
    const text = carried(game, mechRunState(run, m), es === undefined ? undefined : { es, s: mechState(es, m) }, run);
    if (text !== null && text !== "") out.push(text);
  }
  return out;
}

/** What each module's run state holds that does something all through the run (`run.holds`), defining first. */
export const heldOf = (game: Game, run: RunState, es?: EncSim): readonly HeldThing[] =>
  modulesOf(game).flatMap((m) => m.run?.holds?.(game, mechRunState(run, m), es === undefined ? undefined : { es, s: mechState(es, m) }) ?? []);

/** A case as this run meets it (`run.meets`). */
export const caseMet = (game: Game, run: RunState, kase: CaseDef): CaseDef =>
  modulesOf(game).reduce((k, m) => (m.run?.meets === undefined || run.mech?.[m.id] === undefined ? k : m.run.meets(game, run.mech[m.id] as never, run, k)), kase);

/** What the modules say of each stop still ahead on the act's map (`run.atStop`), by its id. */
export const stopsTold = (game: Game, run: RunState, map: MapView): ReadonlyMap<string, string> =>
  new Map(map.stops.flatMap((s) => {
    const says = s.been !== undefined ? [] : modulesOf(game).flatMap((m) => m.run?.atStop?.(game, mechRunState(run, m), run, map, s) ?? []);
    return says.length === 0 ? [] : [[s.id as string, says.join(" ")] as const];
  }));

/** The defining module's payload rules. Throws for a game whose defining module has none: it could never end a turn. */
export function payloadsOf(game: Game): EndTurnPayloads {
  const p = game.rules.mechanics.defining.endTurn;
  if (p === undefined) throw new Error(`the defining module ${game.rules.mechanics.defining.id} has no end-turn payload`);
  return p;
}

/**
 * What each module shows of its state, or undefined when none shows anything (so an observation without it is
 * unchanged). The observation reads the state it is given, so the risk module's `observe` runs under the L62
 * comparison as its hooks do.
 */
export function observeMech(es: EncSim): Record<string, Json> | undefined {
  let out: Record<string, Json> | undefined;
  for (const m of modulesOf(es.game)) {
    const observe = m.observe;
    if (observe === undefined) continue;
    const view = ask(es, m, "observe", observe);
    if (view === null) continue;
    out ??= {};
    out[m.id] = view;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Between fights (X4b)

/**
 * What each module offers on this screen now (the board by default), as actions with the offer each names, defining
 * first; empty for a game with no hub. At the Fence only the modules that say so (`HubActs.atFence`) are asked. On a
 * map's board, the module whose act the stop stood on holds (`stopActHere`) lists that stop's offers first, then its
 * board's own.
 */
export function hubOffers(game: Game, run: RunState, at: HubAt = ON_BOARD): readonly { readonly action: Extract<Action, { t: "mech" }>; readonly offer: HubOffer }[] {
  const out: { action: Extract<Action, { t: "mech" }>; offer: HubOffer }[] = [];
  const here = at.screen === "board" ? stopActHere(game, run) : null;
  for (const m of modulesOf(game)) {
    const hub = m.hub;
    if (hub === undefined || (at.screen === "fence" && hub.atFence !== true)) continue;
    const atStop = here !== null && here.id === m.id ? stopOffers(game, run, here) : [];
    const offers = guardedAt(game, run, null, m, "hub.menu", () => hub.menu(game, run, mechRunState(run, m), at));
    for (const offer of [...atStop, ...offers]) out.push({ action: { t: "mech", id: m.id, payload: offer.payload }, offer });
  }
  return out;
}

/** A module's act at a stop of the map (content `StopDoes` mech): the module, the act's name and the stop. */
export type StopAct = { readonly id: MechanicId; readonly act: string; readonly stop: StopId };

/**
 * The module act the stop the player stands on offers (content `StopDoes` mech; last-train A1): its kind's, while the
 * board lists the stop's next row and none of its offers is taken (`MapState.acted`); else null. Entering such a stop
 * ends its own day, as a rest does (run/map.ts `enterMechStop`), so its offers stand on the next day's board, beside the
 * ways on, and go once the player travels on.
 */
export function stopActHere(game: Game, run: RunState): StopAct | null {
  const map = run.map;
  const rules = game.content.map;
  if (map === undefined || rules === undefined || map.at === null) return null;
  const here = map.stops.find((s) => s.id === map.at);
  if (here === undefined || run.day !== here.row + 2 || map.acted?.includes(here.id) === true) return null;
  const does = rules.kinds[here.kind]?.does;
  return does?.does === "mech" ? { id: does.id, act: does.act, stop: here.id } : null;
}

/** What a stop of a module's act offers now (its module's `hub.menu` at the stop), whether or not the player stands there; empty where the module has no hub. */
export function stopOffers(game: Game, run: RunState, at: StopAct): readonly HubOffer[] {
  const m = modulesOf(game).find((x) => x.id === at.id);
  const hub = m?.hub;
  if (m === undefined || hub === undefined) return [];
  return guardedAt(game, run, null, m, "hub.menu", () => hub.menu(game, run, mechRunState(run, m), { screen: "stop", act: at.act, stop: at.stop, opening: false }));
}

/** What a stop of a module's act holds, in its module's words (`HubActs.says`), for the map before the stop is chosen; empty where the module says nothing. */
export function stopSays(game: Game, run: RunState, id: MechanicId, act: string): string {
  const m = modulesOf(game).find((x) => x.id === id);
  const says = m?.hub?.says;
  if (m === undefined || says === undefined) return "";
  return guardedAt(game, run, null, m, "hub.says", () => says(game, run, mechRunState(run, m), act));
}

/**
 * What each module lets the player set on this screen now (`Settings.menu`), as actions with the setting each names,
 * defining first; empty for a game whose modules state none.
 */
export function settingOffers(game: Game, run: RunState, at: HubAt): readonly { readonly action: Extract<Action, { t: "setting" }>; readonly offer: SettingOffer }[] {
  const out: { action: Extract<Action, { t: "setting" }>; offer: SettingOffer }[] = [];
  for (const m of modulesOf(game)) {
    const settings = m.settings;
    if (settings === undefined) continue;
    const offers = guardedAt(game, run, null, m, "settings.menu", () => settings.menu(game, run, mechRunState(run, m), at));
    for (const offer of offers) out.push({ action: { t: "setting", id: m.id, payload: offer.payload }, offer });
  }
  return out;
}

/** Takes a module's setting: its `apply`, its run state stored back; a risk module's under the L62 comparison. */
export function applySetting(sim: Sim, id: MechanicId, payload: string): void {
  const m = modulesOf(sim.game).find((x) => x.id === id);
  const settings = m?.settings;
  if (m === undefined || settings === undefined) throw new Error(`no module ${id} has a setting`);
  const run = sim.state.run;
  const next = guardedAt(sim.game, run, null, m, "settings.apply", () => settings.apply(sim, mechRunState(run, m), payload));
  run.mech = { ...(run.mech ?? {}), [m.id]: next };
}

/** Takes a module's act between fights: its `apply`, its run state stored back; a risk module's under the L62 comparison. */
export function applyHub(sim: Sim, id: MechanicId, payload: string): void {
  const m = modulesOf(sim.game).find((x) => x.id === id);
  const hub = m?.hub;
  if (m === undefined || hub === undefined) throw new Error(`no module ${id} acts between fights`);
  const run = sim.state.run;
  const next = guardedAt(sim.game, run, null, m, "hub.apply", () => hub.apply(sim, mechRunState(run, m), payload));
  run.mech = { ...(run.mech ?? {}), [m.id]: next };
}

/** Tells each module that `made` is a double of `card` (`run.doubled`), its run state stored back. */
export function doubledCard(sim: Sim, card: CardUid, made: CardUid): void {
  const run = sim.state.run;
  for (const m of modulesOf(sim.game)) if (m.run?.doubled !== undefined) run.mech = { ...(run.mech ?? {}), [m.id]: m.run.doubled(mechRunState(run, m), card, made) };
}

/** Tells each module that she has set out for `to` (`run.setsOut`), its run state stored back. */
export function setOut(sim: Sim, to: MapStop): void {
  const run = sim.state.run;
  for (const m of modulesOf(sim.game)) {
    const setsOut = m.run?.setsOut;
    if (setsOut === undefined) continue;
    const next = guardedAt(sim.game, run, null, m, "run.setsOut", () => setsOut(sim, mechRunState(run, m), to));
    run.mech = { ...(run.mech ?? {}), [m.id]: next };
  }
}

/** Asks each module to set right what follows the deck by itself (`run.settle`), its run state stored back. */
export function settleRun(sim: Sim, after: RunStep): void {
  const run = sim.state.run;
  for (const m of modulesOf(sim.game)) {
    const settle = m.run?.settle;
    if (settle === undefined) continue;
    const next = guardedAt(sim.game, run, null, m, "run.settle", () => settle(sim, mechRunState(run, m), after));
    run.mech = { ...(run.mech ?? {}), [m.id]: next };
  }
}
