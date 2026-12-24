// The executable example format (bible part 3 section 3; wiki-and-executable-rules R3):
// a starting state built from content plus a stated draw order, a list of
// actions, and typed checks. The wiki prints the example and writes its
// caption from the checks; the build runs it through the real `step`.
//
// Cards and enemies are named by labels so an example reads like the bible's
// playtest: "JabA", "R1". Labels resolve to uids when the state is built.

import type { ActionId, CardId, CardUid, CaseId, FlagId, LeadId, RelicId, StepKey } from "../ids.ts";
import { spendPayload } from "../engine/turn.ts";
import type { ActNo, Difficulty, FindDef, Rarity, RelicRarity, StopKind } from "../content.ts";
import type { StatusId } from "../statuses.ts";
import type { EncounterWay } from "../events.ts";
import type { Sym } from "../symbols.ts";
import type { Json, MechanicId } from "../mechanic.ts";

/** A label for a deck card in the example, such as "JabA". */
export type CardLabel = string;
/** A label for an enemy, such as "R1". */
export type EnemyLabel = string;

/**
 * A deck card in an example: its label and what it is. `tier` is the card's tier where a module reads tiers (X4's
 * `CardInstance.tier`, as `RunSetup.deck` takes it); absent, the tier a card named with no tier starts at (new-run.ts
 * `untiered`).
 */
export type DeckEntry = { readonly label: CardLabel; readonly card: CardId; readonly upgraded: boolean; readonly tier?: number };

/**
 * A stated roll of a module's own stream (core `rollIndex` on a key the module names, as delve's noise names
 * `noise/<encounter>/<turn>`): the key, with `{enc}` in it read as the example's encounter key, and the index it lands on.
 */
export type StatedRoll = { readonly key: string; readonly index: number };

/** Stated random picks: which action an actor's pattern picks for a turn (rule 48). */
export type StatedPick = { readonly actor: "scene" | EnemyLabel; readonly turn: number; readonly action: ActionId };

/** A stated coin (rule 178): the wave at this place in its case's waves comes in on the later of its two turns, or the earlier. */
export type StatedCoin = { readonly wave: number; readonly later: boolean };

export type ExampleSetup = {
  /** The case to start. Built with run/new-run.ts initialRun and encounter.startEncounter. */
  readonly case: CaseId;
  readonly difficulty: Difficulty;
  readonly hp: number;
  readonly gold: number;
  /** The deck, uids 1..n in this order. */
  readonly deck: readonly DeckEntry[];
  readonly relics: readonly RelicId[];
  readonly flags: readonly FlagId[];
  /**
   * The encounter's shuffles in order, each top card first: shuffles[0] is
   * shuffle 1, the one that forms the first draw pile (rule 95). Each must be a
   * permutation of the cards being shuffled at that moment.
   */
  readonly shuffles: readonly (readonly CardLabel[])[];
  readonly picks: readonly StatedPick[];
  /** Rule 178's coins; a wave's coin not stated is rolled on the seed. */
  readonly coins?: readonly StatedCoin[];
  /** Enemy label -> arrival order in the encounter (its EnemyUid). */
  readonly enemies: Readonly<Record<EnemyLabel, number>>;
  /** Rules 189-193: the kit the run holds as the encounter starts, in the order its pieces went in. Absent: none. */
  readonly kit?: readonly FindDef[];
  /**
   * The enemies the case opens with have been in the room a turn, so they act from turn 1 (Tuning.firstInWait aside):
   * an example that is about a blow need not wait a turn for it. Absent: as the game starts a fight.
   */
  readonly acting?: true;
  /** The act the run is in as the encounter starts (a module keys its run state by `run.act`). Absent: the first. */
  readonly act?: ActNo;
  /** Each module's run state as the encounter starts (`run.mech[id]`), by module. Absent: the module's `run.init`. */
  readonly mech?: Readonly<Record<MechanicId, Json>>;
  /** Rolls of a module's own streams, stated. A roll not stated is drawn on the seed. */
  readonly rolls?: readonly StatedRoll[];
};

export type ExampleAction =
  | { readonly do: "play"; readonly card: CardLabel; readonly target: EnemyLabel | null }
  /** The first game's spend (engine/turn.ts spendPayload). */
  | { readonly do: "endTurn"; readonly spend: readonly CardLabel[]; readonly optionalFirst: boolean }
  /** Any game's end-turn payload (mechanic.ts), with each `{label}` in it read as that card's uid: "{pick}@0,{hone}@1". */
  | { readonly do: "endTurn"; readonly payload: string }
  /** The one answer to a scry (rules 86-87): the window as it is to be, front first; each card the scry shows and this leaves out is discarded. */
  | { readonly do: "scry"; readonly keep: readonly CardLabel[] };

/** A step's expected progress: "done", "open" (not filled, for a step with no symbol count), or [placed, size] as the bible writes "1/2". */
export type StepCheck = "done" | "open" | readonly [number, number];

/** Checks that read what the player sees (observe), so they go in an `expect`, never in an `afterEnemyTurn`. */
export const OBSERVED_CHECKS: ReadonlySet<Check["check"]> = new Set(["intent", "incoming", "canPlay", "spendLimit", "optional", "canSpend", "cast", "nextTurn", "misses", "dead", "debuff", "nextDrunk", "tell", "line", "people", "scry"]);

export type Check =
  | { readonly check: "case"; readonly steps: readonly StepCheck[] }
  | { readonly check: "hp"; readonly is: number }
  | { readonly check: "block"; readonly is: number }
  | { readonly check: "drunk"; readonly is: number }
  | { readonly check: "energy"; readonly is: number }
  | { readonly check: "gold"; readonly is: number }
  /** The enemies on the board, left to right. */
  | { readonly check: "enemies"; readonly are: readonly EnemyLabel[] }
  /** Exactly these hand cards are Paired. */
  | { readonly check: "paired"; readonly are: readonly CardLabel[] }
  /** The hand, left to right. */
  | { readonly check: "hand"; readonly is: readonly CardLabel[] }
  /** The encounter ended this way (read from run.lastEncounter), and a victory by cracking the case or passing it by fighting (rules 39, 181) if `way` is given. */
  | { readonly check: "ended"; readonly result: "victory" | "loss"; readonly way?: EncounterWay }
  /** The current turn, or the turn the encounter ended on once it has. */
  | { readonly check: "turn"; readonly is: number }
  /** A unit's stacks of one status (rule 78). */
  | { readonly check: "status"; readonly unit: "player" | EnemyLabel; readonly status: StatusId; readonly is: number }
  /** The Scene's tell (rule 179), the wave that comes in at the end of this enemy turn ("2 Yard Bulls come in"), or null for none. `expect` only. */
  | { readonly check: "tell"; readonly is: string | null }
  /** The line of story on the screen (rule 175), as "Bridget: It locks behind you, mister.", or null for none. `expect` only. */
  | { readonly check: "line"; readonly is: string | null }
  /** The people drawn in the picture who are not in the fight (rule 184), by name, in the case's order. `expect` only. */
  | { readonly check: "people"; readonly are: readonly string[] }
  /**
   * The intent an enemy or the Scene shows, as text with rule 47's numbers ("Bite 2", "1 Sewer Rat arrives"); an
   * action that would do nothing now as written, then " (does nothing now)" (rule 155); "none" for no intent. `expect` only.
   */
  | { readonly check: "intent"; readonly actor: "scene" | EnemyLabel; readonly is: string }
  /** The sum of the shown intents' damage to you (observe's incoming total), and if given what is left after your Block (rule 154). `expect` only. */
  | { readonly check: "incoming"; readonly is: number; readonly afterBlock?: number }
  /** An enemy's HP (rules 64-70). */
  | { readonly check: "enemyHp"; readonly enemy: EnemyLabel; readonly is: number }
  /** An enemy's Block (rule 13). */
  | { readonly check: "enemyBlock"; readonly enemy: EnemyLabel; readonly is: number }
  /**
   * A pile's cards in order. The window and the draw pile list the top card
   * first; the draw pile is the window, then the unseen cards in their stated
   * order (rules 85-90). The discard and exhausted piles list the oldest first.
   */
  | { readonly check: "pile"; readonly pile: "draw" | "window" | "discard" | "exhausted" | "habits"; readonly is: readonly CardLabel[] }
  /**
   * A pending scry (rules 86-90): the window it shows, front first, and the cards it revealed, in the order revealed,
   * and if given the place in `revealed` where it shuffled the discard pile in (null: it did not). `expect` only.
   */
  | { readonly check: "scry"; readonly window: readonly CardLabel[]; readonly revealed: readonly CardLabel[]; readonly shuffledAt?: number | null }
  /** Whether a card in hand can be played now (rules 9, 15, 71, 81). `expect` only. */
  | { readonly check: "canPlay"; readonly card: CardLabel; readonly is: boolean }
  /** Whether a card in hand can be among the cards spent this turn (rules 9, 22). `expect` only. */
  | { readonly check: "canSpend"; readonly card: CardLabel; readonly is: boolean }
  /** The character's name shown over an enemy, or null for none (rule 146). `expect` only. */
  | { readonly check: "cast"; readonly enemy: EnemyLabel; readonly is: string | null }
  /** What the screen lists as happening next turn, such as "Next turn: gain 5 Block" (rule 162). `expect` only. */
  | { readonly check: "nextTurn"; readonly are: readonly string[] }
  /** How many cards you may spend this turn (rules 23, 24). `expect` only. */
  | { readonly check: "spendLimit"; readonly is: number }
  /** Exactly these hand cards will miss if played now (rules 166, 167), as the screen marks them. `expect` only. */
  | { readonly check: "misses"; readonly are: readonly CardLabel[] }
  /** Exactly these hand cards have dead symbols this turn (rules 166, 168), as the screen marks them. `expect` only. */
  | { readonly check: "dead"; readonly are: readonly CardLabel[] }
  /** The Drunk debuff under you, "Drunk 5: 40% miss, 20% dead symbols", or null when it shows none (rule 172). `expect` only. */
  | { readonly check: "debuff"; readonly is: string | null }
  /** The screen's line for the next turn, "Next turn reads Drunk 4: 20% miss, 20% dead symbols; then Drunk 3: 20% miss, 0% dead symbols", or null when it shows none (rule 172). `expect` only. */
  | { readonly check: "nextDrunk"; readonly is: string | null }
  /** The rival's meter: boxes filled (rules 60-61). */
  | { readonly check: "meter"; readonly is: number }
  /** The optional step: "done", or [placed, size] (rules 41-43). `expect` only. */
  | { readonly check: "optional"; readonly is: StepCheck };

/**
 * A check of a game's modules (mechanic.ts), for a game whose rules live in its modules' state. `expect` only. Kept out
 * of `Check`, so a reader of the first game's examples (the wiki) still meets every check it words: a module's
 * examples are `ModuleExample`s.
 */
export type MechCheck =
  /**
   * What the module shows of its fight state (its `observe(es, s)`, the JSON the observation carries), the value at a
   * dotted path into it ("blocks.2.stands.name", "level"), compared as JSON. A path that reaches nothing reads null.
   */
  | { readonly check: "observed"; readonly id: MechanicId; readonly at: string; readonly is: Json }
  /**
   * The module's run state (`run.mech[id]`) at a dotted path ("ore.bluesilver"), compared as JSON: in a fight, or after
   * it has ended, once its `run.close` has run.
   */
  | { readonly check: "carried"; readonly id: MechanicId; readonly at: string; readonly is: Json }
  /**
   * The module's public events of the last action, in order (`{ e: "mech", by: id }`), each written `ev:n`, then
   * `@block` where its `about` names a place, then `/Label` where it names a card: "fire:1@0/Pick", "dug:3@3/Pick".
   */
  | { readonly check: "events"; readonly id: MechanicId; readonly are: readonly string[] }
  /**
   * What ending the turn on `payload` (each `{label}` read as that card's uid) would fire, in order (core
   * `payloadForecast`): each fire written `Label@at:tier`, then `x2` for a card's second fire and so on; `["refused"]`
   * where the defining module refuses the payload.
   */
  | { readonly check: "forecast"; readonly payload: string; readonly fires: readonly string[] }
  /** The defining module's words refusing `payload` (`endTurn.problem`), or null where it takes it. */
  | { readonly check: "refused"; readonly payload: string; readonly is: string | null }
  /** A deck card's tier (`CardInstance.tier`). */
  | { readonly check: "tier"; readonly card: CardLabel; readonly is: number }
  /**
   * Whether an action is legal now (core `legalAction`), as the step would take or reject it: a card played on a
   * target ("no card can aim at a thing in the cage"), an end of the turn on a payload, a card chosen for a pending
   * choice. Beast's A1 (2026-12-17): a rule that says what cannot be done is shown by the action refused, which `canPlay`
   * (the card on any target) cannot say.
   */
  | { readonly check: "can"; readonly do: ExampleAction | MechAction; readonly is: boolean }
  /**
   * The modules' offers the page lists now, by name, in order (observe's `hub`, HubView `name`): on the board, at a stop
   * of a module's act, or on a reward screen. Last-train's A1: a Pick-up at the cap names the scrip its riders pay, and
   * The Offer names each card's price.
   */
  | { readonly check: "offered"; readonly are: readonly string[] }
  /** Whether a card of the example's deck is still in the run's deck (The Offer's card gone for the run; a car lost to the hook). */
  | { readonly check: "inDeck"; readonly card: CardLabel; readonly is: boolean };

/** The module checks, by name: none is a name of `Check`, so a step's check is told by its name. */
export const MECH_CHECKS: ReadonlySet<MechCheck["check"]> = new Set(["observed", "carried", "events", "forecast", "refused", "tier", "can", "offered", "inDeck"]);

/** Whether a step's check is a module check. */
export function isMechCheck(c: Check | MechCheck): c is MechCheck {
  return (MECH_CHECKS as ReadonlySet<string>).has(c.check);
}

/**
 * An action of a game's modules: an act between fights (`hub`), taken where the run lists it (after a fight won, on the
 * reward screen), its payload with each `{label}` read as that card's uid. The engine's `{ t: "mech", id, payload }`.
 *
 * `choose`: the card of the hand a pending hand choice takes next (core `topdeck`, `exhaustFromHand`; the engine's
 * `{ t: "chooseCard", card }`), as a card that puts a card back pauses for it. Beast's A1 (2026-12-17): Read Me the
 * Rules puts a card of his hand on top of his draw pile, which no encounter example could answer.
 */
export type MechAction =
  | { readonly do: "hub"; readonly id: MechanicId; readonly payload: string }
  | { readonly do: "choose"; readonly card: CardLabel }
  /**
   * Last-train's A1 (promises 22 and 24): once the example's fight is over and won, the run stands on the first stop of
   * `kind` on its act's map (content `MapRules.kinds`), entered as travel enters it (run/map.ts `standOnStop`): a
   * module's stop takes its one forced offer at once, or lists its offers for a `hub` action to take through `step`.
   */
  | { readonly do: "stop"; readonly kind: StopKind }
  /**
   * Last-train's A1 (promise 23): the content's row scene `id` (`MapRules.scenes`) plays as the run comes to its row,
   * its module act (`RowScene.does`) done as it plays (run/map.ts `playSceneAct`). Between fights only.
   */
  | { readonly do: "scene"; readonly id: string };

/**
 * `expect` checks the state after the previous action. `afterEnemyTurn` checks
 * the moment the bible's replay describes after an end of turn: the enemy turn
 * done, the next turn not yet started (Block still up, Drunk not yet dropped).
 * It is read from view.ts: projectView of the state before the last action,
 * folded over that action's events up to the last `turnStart` block.
 *
 * `C` and `A` are the further checks and actions a step may hold: none for the first game's examples (`Example`), the
 * modules' for a `ModuleExample`.
 */
export type ExampleStep<C = never, A = never> =
  | { readonly act: ExampleAction | A }
  | { readonly expect: readonly (Check | C)[] }
  | { readonly afterEnemyTurn: readonly Check[] };

export type Example<C = never, A = never> = {
  readonly id: string;
  readonly title: string;
  /** Rule numbers of bible part 1 this example shows. The wiki checks every rule is covered (lint 10). A game whose rules are `rules.json`'s ids names them there and leaves this empty. */
  readonly teaches: readonly number[];
  readonly setup: ExampleSetup;
  readonly script: readonly ExampleStep<C, A>[];
};

/** An example of a game whose rules live in its modules: its checks may read the modules, its actions take their acts. `runExample` runs it. */
export type ModuleExample = Example<MechCheck, MechAction>;

// ---------------------------------------------------------------------------
// Run-level examples (rules 96-150): days, leads, rewards, the Fence, Study,
// Rest and difficulty. A run example starts from a stated run (the day, the
// board, gold, deck, relics, flags) and its script mixes board, reward, Fence
// and Study actions with the encounter actions above, so it can play a case
// and go on to what closing it gives. Rolls it does not state come from its
// seed; checks on rolled results (offers, the Fence's stock) check what the
// rules promise about them, not which cards came up.

/** Where a run example starts. */
export type RunStart =
  /** The board of `day`, exactly as `board` states it: the day has started, its cold leads are gone and its new lead is listed. */
  | { readonly at: "board"; readonly day: number }
  /**
   * The morning of `day`: the day starts as the game starts it, with `board`
   * as the leads left from the day before. From day 3, leads past their last
   * day go cold, then the day's new lead arrives (rule 115); day 2 brings the
   * three opening leads (rule 114); day 1 starts the cold open and day 12 the
   * boss (rule 107).
   */
  | { readonly at: "morning"; readonly day: number }
  /** Playing `case` on `day`, as if its lead had just been followed (rule 119); soured if the lead had soured (rule 148). */
  | { readonly at: "case"; readonly day: number; readonly case: CaseId; readonly soured: boolean; /** As ExampleSetup's. */ readonly acting?: true };

/** A lead on the board: the last day it is open (rule 112) and whether it has soured (rule 118). */
export type BoardLead = { readonly lead: LeadId; readonly lastDay: number; readonly soured: boolean };

/** Stated rolls for one encounter the example plays, as an encounter example states them. */
export type StatedEncounter = {
  readonly case: CaseId;
  /** The day a street case is played on, since a street case's rolls are named by act and day (rules 122, 129); null for any other case. */
  readonly day: number | null;
  readonly shuffles: readonly (readonly CardLabel[])[];
  readonly picks: readonly StatedPick[];
  /** Rule 178's coins; a wave's coin not stated is rolled on the seed. */
  readonly coins?: readonly StatedCoin[];
  readonly enemies: Readonly<Record<EnemyLabel, number>>;
};

export type RunExampleSetup = {
  readonly difficulty: Difficulty;
  /** The seed for every roll the example does not state. */
  readonly seed: number;
  readonly start: RunStart;
  /** The act the run is in (rules 106, 136). Default: the first. */
  readonly act?: ActNo;
  /** Rules 189-193: the kit the run holds, in the order its pieces went in, in the act that keeps one. Default: none. */
  readonly kit?: readonly FindDef[];
  /** Rule 150: Act 1's cold-open variant as a seeded replay names it. Without it, the profile chooses, or without a profile a roll on the seed (rule 161). */
  readonly coldOpen?: CaseId;
  /** Rule 150: the player's profile: runs finished and the cold opens seen. */
  readonly profile?: { readonly runsPlayed: number; readonly coldOpensSeen: readonly CaseId[] };
  /** Default: max HP. */
  readonly hp?: number;
  /** Default: the starting gold (rule 128). */
  readonly gold?: number;
  /** Default: the starter deck (with rule 135's Hangover on Hard), each card labelled by its name, numbered when the name repeats ("Jab1", "Jab2"). */
  readonly deck?: readonly DeckEntry[];
  readonly relics?: readonly RelicId[];
  readonly flags?: readonly FlagId[];
  /** The leads on the board, in arrival order. */
  readonly board?: readonly BoardLead[];
  /**
   * The act's pool leads not yet offered this run (rule 149); every other
   * pool lead counts as already offered. Default: every pool lead not on the
   * board.
   */
  readonly unoffered?: readonly LeadId[];
  /** Cases already closed this run (rules 122, 146). */
  readonly closed?: readonly CaseId[];
  /** Off-duty actions left this act (rule 109). Default: all of them. */
  readonly offDutyLeft?: number;
  /**
   * Rule 109 (ruling 22): leads followed this act and the day of its last off-duty action (0 for none). Default: from
   * day 3 on, one lead followed and no day off yesterday, as a run that reached the day by following leads; none before.
   */
  readonly actLog?: { readonly followed: number; readonly lastOffDuty: number };
  /** Removals already bought this run (rule 127). */
  readonly removals?: number;
  readonly encounters?: readonly StatedEncounter[];
};

/** Board, reward, Fence and Study actions, and the encounter choices V12 and V13 pause for. Offers are named by place, since they are rolled. */
export type RunAction =
  /** Rules 119, 147: `route` 0 or 1 for a split lead. */
  | { readonly do: "follow"; readonly lead: LeadId; readonly route?: 0 | 1 }
  /** Rule 110. */
  | { readonly do: "rest" }
  | { readonly do: "study" }
  | { readonly do: "fence" }
  /** Rule 111. */
  | { readonly do: "walkBeat" }
  /** Take the offered card at `at` (0 = first), and call it `label` from then on. */
  | { readonly do: "takeCard"; readonly at: number; readonly label: CardLabel }
  | { readonly do: "skipCard" }
  /** Take the offered boss relic at `at`. */
  | { readonly do: "takeRelic"; readonly at: number }
  /** Buy the Fence's card at `at` (both shelves in one row, the second's after the first's), and call it `label`. */
  | { readonly do: "buyCard"; readonly at: number; readonly label: CardLabel }
  | { readonly do: "buyRelic"; readonly at: number }
  | { readonly do: "removeCard"; readonly card: CardLabel }
  | { readonly do: "leaveFence" }
  | { readonly do: "upgrade"; readonly card: CardLabel }
  | { readonly do: "finishStudy" }
  /** A card of your hand for a pending "put on top" or Exhaust choice. */
  | { readonly do: "choose"; readonly card: CardLabel }
  /** A symbol taken off a step for a card that asks for them. */
  | { readonly do: "takeOff"; readonly step: StepKey }
  | { readonly do: "doneChoosing" };

/** What a run example can check, beyond the encounter checks. Each reads the state or what the player sees. */
export type RunCheck =
  /** Rule 106. */
  | { readonly check: "day"; readonly is: number }
  /** The screen shown: a board, an encounter, a reward choice, the Fence, Study, or the run won or lost (rules 99, 102). */
  | { readonly check: "screen"; readonly is: "board" | "encounter" | "reward" | "fence" | "study" | "won" | "lost" }
  /** The case being played, or "street" for any street case (rule 111). */
  | { readonly check: "playing"; readonly case: CaseId | "street" }
  /** The leads on the board, in arrival order. */
  | { readonly check: "board"; readonly leads: readonly LeadId[] }
  /** What the board shows for one lead (rule 112); only the fields given are checked. */
  | {
      readonly check: "lead";
      readonly lead: LeadId;
      readonly lastDay?: number;
      readonly soured?: boolean;
      /** "vanishes", "sours", "never goes cold", or a consequence's words. */
      readonly cold?: string;
      readonly reward?: string;
      readonly hints?: readonly Sym[];
      readonly redPencil?: boolean;
      /** Words the lead's text shows, such as a flag it reads (rule 105). */
      readonly shows?: string;
    }
  /** Rule 109. */
  | { readonly check: "offDuty"; readonly is: number }
  /** Whether an action is legal now. */
  | { readonly check: "can"; readonly do: RunAction | ExampleAction; readonly is: boolean }
  /** The run's flags, in the order they were set (rule 103). */
  | { readonly check: "flags"; readonly are: readonly FlagId[] }
  /** How many relics you own. */
  | { readonly check: "relics"; readonly count: number }
  /** Cards in your deck (Exhausted cards and Habits count, rule 97). */
  | { readonly check: "deck"; readonly size: number }
  /** Whether a card is in your deck, and whether it is upgraded. */
  | { readonly check: "card"; readonly card: CardLabel; readonly inDeck: boolean; readonly upgraded?: boolean }
  /** The card choice shown: how many different cards, all of `rarity` if given, their rarities in order if given, and how many come upgraded if given (rules 101, 123, 124, 125). */
  | { readonly check: "offer"; readonly cards: number; readonly rarity?: Rarity; readonly rarities?: readonly Rarity[]; readonly upgraded?: number }
  /** The boss relic choice shown: how many different relics, all of `rarity` (rule 101). */
  | { readonly check: "relicOffer"; readonly relics: number; readonly rarity: RelicRarity }
  /**
   * The Fence's stock (rules 126, 127): how many cards, how many of them at
   * half price, how many relics, and the removal's price. It also checks
   * every price against its rarity, half price included.
   */
  | { readonly check: "fence"; readonly cards: number; readonly halfPrice: number; readonly relics: number; readonly removal: number }
  /** Upgrades left to make on the Study screen (rule 110). */
  | { readonly check: "study"; readonly left: number }
  /** Rule 124's pity bonus, in percentage points. */
  | { readonly check: "pity"; readonly is: number }
  /** Rules 189-192: the kit's pieces by name, in the order they went in. */
  | { readonly check: "kit"; readonly pieces: readonly string[] };

export type RunExampleStep =
  | { readonly act: ExampleAction | RunAction }
  | { readonly expect: readonly (Check | RunCheck)[] }
  | { readonly afterEnemyTurn: readonly Check[] };

/** An example of the run around the encounters. `kind` tells it from an encounter example. */
export type RunExample = {
  readonly kind: "run";
  readonly id: string;
  readonly title: string;
  /** Rule numbers of bible part 1 this example shows. */
  readonly teaches: readonly number[];
  readonly setup: RunExampleSetup;
  readonly script: readonly RunExampleStep[];
};

/** An example's end of the turn as its payload: the spend form's (engine/turn.ts spendPayload), or the payload with each `{label}` read as its card's uid. */
export function examplePayload(a: Extract<ExampleAction, { readonly do: "endTurn" }>, uidOf: (label: CardLabel) => CardUid): string {
  if ("spend" in a) return spendPayload(a.spend.map(uidOf), a.optionalFirst);
  return payloadOfLabels(a.payload, uidOf);
}

/** A module's payload as an example writes it, with each `{label}` in it read as that card's uid. */
export function payloadOfLabels(payload: string, uidOf: (label: CardLabel) => CardUid): string {
  return payload
    .split("{")
    .map((part, i) => {
      if (i === 0) return part;
      const close = part.indexOf("}");
      if (close < 0) throw new Error(`example payload "${payload}": a "{" has no "}"`);
      return `${uidOf(part.slice(0, close))}${part.slice(close + 1)}`;
    })
    .join("");
}
