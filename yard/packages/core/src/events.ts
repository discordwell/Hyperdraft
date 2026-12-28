// The event log: `step`'s second output (bible part 3 section 2). Events are
// notifications that record values at the time; they are not the mechanism.
// Tier 0 checks that folding them over the old view gives the new view
// (view.ts). Blocks nest, as Hearthstone's do, so a Con Artist hit sits inside
// the status that triggered it.
//
// This is the engine's whole record: a shuffle's dealt order and every intent
// rolled, hidden ones included. A client or a narration shows only what
// engine/public-sample.ts `playerEvents` keeps of it.

import type { MechAbout, MechanicId } from "./mechanic.ts";
import type { ActionId, CardId, CardUid, CaseId, EnemyId, EnemyUid, FavorId, FlagId, LeadId, PersonId, RelicId, StepKey } from "./ids.ts";
import type { ActNo, ColdOutcome, FindDef, Line, Mark, Person, Place, StepDef } from "./content.ts";
import type { CardSymbol, Sym } from "./symbols.ts";
import type { StatusId } from "./statuses.ts";
import type { CardLifetime, EffectSource, KitPiece } from "./state.ts";
import type { Trigger } from "./ops.ts";

/** What owns a firing trigger: a relic by id, a Habit by its card, an enemy by uid. */
export type TriggerSource =
  | { readonly src: "relic"; readonly relic: RelicId }
  | { readonly src: "habit"; readonly card: CardUid }
  | { readonly src: "enemy"; readonly enemy: EnemyUid };

/** A step as a client draws it. `size` is the symbol goal's count, or null; a Rewrite changes it. */
export type TrackStep = { readonly key: StepKey; readonly placed: number; readonly size: number | null; readonly filled: boolean; readonly lost?: true; readonly over?: true };
/** Rule 183: one beat of the case track as the fold sees it. */
export type TrackBeat = { readonly steps: readonly TrackStep[] };

/** Why a wave comes in (rules 176, 180, 182). */
export type WaveWhy = "turn" | "called" | "cleared" | "again";

/** How a won encounter ended: its last step filled (rule 39), its room cleared with no wave left (rule 181), or closed for nothing (`getOut`, or a rival who got there first). */
export type EncounterWay = "cracked" | "passed" | "unpaid";

export type UnitRef = { readonly unit: "player" } | { readonly unit: "enemy"; readonly uid: EnemyUid };

/** Where a card is. `revealed` is a card a scry is placing; `deck` is outside an encounter. */
export type Zone = "window" | "unseen" | "hand" | "discard" | "exhausted" | "habits" | "resolving" | "revealed" | "deck" | "rack" | "taken" | "gone";

export type GameEvent =
  // Cards
  /** `index` is the position in the destination zone after the move. */
  /** `by`: who takes it, or who had it (zone "taken"). */
  | { readonly e: "cardMoved"; readonly card: CardUid; readonly from: Zone; readonly to: Zone; readonly index: number; readonly by?: EnemyUid }
  /** Rule 19: the discard pile became the draw pile in this order, top first. */
  /** `from`: the whole deck as the encounter starts (rule 95), or the discard pile (rule 19). */
  | { readonly e: "shuffled"; readonly from: "deck" | "discard"; readonly order: readonly CardUid[] }
  /** Rule 91. */
  | { readonly e: "paired"; readonly cards: readonly CardUid[] }
  /**
   * Rules 166-168: a hand card's marks as they now stand, after its `cardMoved` into the hand as rule 13's draw rolls
   * them, or when an effect changes them (Hair of the Dog): whether it misses if played, and whether its symbols are
   * dead. Marks end with the turn (rule 171) with no event.
   */
  | { readonly e: "marked"; readonly card: CardUid; readonly miss: boolean; readonly dead: boolean }
  /** Rule 18: a draw stopped because the hand is full. */
  | { readonly e: "handFull" }
  /** A new card joins the deck. Inside an encounter a `cardMoved` from "deck" then puts it in its pile. `foes`: a foe's thing, no card of the player's (state.ts `CardInstance.foes`). */
  | { readonly e: "cardGained"; readonly card: CardUid; readonly def: CardId; readonly tier: number; readonly lifetime: CardLifetime; readonly foes?: true }
  | { readonly e: "cardRemoved"; readonly card: CardUid; readonly foes?: true }
  /** Somebody owes you one now, or no longer: he did it, or you let him go for another. */
  | { readonly e: "favor"; readonly favor: FavorId; readonly how: "owed" | "used" | "letGo" }
  | { readonly e: "cardUpgraded"; readonly card: CardUid }
  // Units
  /**
   * One hit after rule 65's pipeline. `hp` and `block` events follow it. `taken` is what modules took of a hit on the
   * player before Block (mechanic.ts, ask T3-contract 1), absent when they took nothing; Block absorbed of the rest.
   * `gold`: the run's money that went for it, absent for none.
   */
  | { readonly e: "hit"; readonly target: UnitRef; readonly amount: number; readonly attack: boolean; readonly absorbed: number; readonly taken?: number; readonly gold?: number; readonly late?: true }
  /**
   * A module's public event (mechanic.ts emitMech): what it did, and how much. `told`: the module's own words for it
   * (Mechanic.tell, X4b), where it has some. `about`: what it is about (the card, its place, the enemy), where the module
   * says (HG; ask T7-mech-about), so a screen can stamp, fly and count it on its own cue.
   */
  | { readonly e: "mech"; readonly by: MechanicId; readonly ev: string; readonly n: number; readonly told?: string; readonly about?: MechAbout }
  /**
   * `by`: what made a loss that is no hit (core `loseHp`), where its caller names it: a module's card (the third game's
   * press takes a foe's nerve) is credited to that card, not to Bleeding (HS-a; HQ's not-built 3). Absent otherwise.
   * `most`: the most you can have went down by so much, and your health came down to it (run/most-health.ts).
   */
  | { readonly e: "hp"; readonly unit: UnitRef; readonly delta: number; readonly after: number; readonly cause: "damage" | "bleeding" | "late" | "heal"; readonly by?: EffectSource; readonly most?: number }
  /** `from`: who put it up, or had it, where that is somebody else: your Block covering another (Walk Tuesday Home), and coming back. `to`, on what is lost: who has it from now on. */
  | { readonly e: "block"; readonly unit: UnitRef; readonly delta: number; readonly after: number; readonly from?: UnitRef; readonly to?: UnitRef }
  | { readonly e: "status"; readonly unit: UnitRef; readonly status: StatusId; readonly delta: number; readonly after: number }
  | { readonly e: "energy"; readonly delta: number; readonly after: number }
  | { readonly e: "drunk"; readonly delta: number; readonly after: number }
  /** An enemy was given what his intent asks (engine/answer.ts), a card pitched at him or `gold`: his `intent` event follows. `ahead`: for the move he makes next turn, and it follows then. */
  | { readonly e: "answered"; readonly enemy: EnemyUid; readonly card: CardUid | null; readonly gold: number; readonly ahead?: true; readonly acts?: true; /** He asked nothing, or not for this card: he is held by the `bribe` rule. */ readonly bribe?: true }
  | { readonly e: "spendLimit"; readonly delta: number; readonly lasts: "turn" | "encounter" }
  /**
   * `from`: where it comes in, a spot of the picture: its wave's waiting spot or way in (core/src/stage.ts waveMark),
   * the room's own spot for one the Scene brings (SceneDef.at), or null for the right edge. `at`: its place in the row
   * from 0, for a fallen one that got up where it lay (engine/encounter.ts `raiseFallen`) and one called to stand in front of its caller (SummonOp `before`); absent, the right end.
   * `was`: its uid when a module caged it this fight, of one the module lets out again: it is among the caged no more.
   * `name`: its kind's, since no screen shows one that falls in the step it came in (absent in a log from before 2026-12-23).
   */
  | { readonly e: "arrived"; readonly enemy: EnemyUid; readonly def: EnemyId; readonly name?: string; readonly hp: number; readonly cast: string | null; readonly from: Mark | null; readonly at?: number; readonly was?: EnemyUid; /** A card of yours called him in, and the page said who would come before it was played (ops/call.ts). */ readonly told?: true }
  /**
   * Rule 58: an enemy leaves the fight. `how` is what the chassis draws: "killed", down where it stood; "fled", gone off
   * the edge. `caged` (ask T3-caged): a module took it alive and holds it (`defeatEnemies(es, uids, "caged")`); it is
   * drawn down where it stood, as a kill is, and told apart from one by this field, the narration (`Words.caged`) and the
   * observation (`EncounterView.caged`). `taken` (Pelagic): it goes off as one that fled, but a module has it now, on your
   * side or inside another, and says so itself. Read the four ways back with `defeatHow`. Fields and not more words for
   * `how`, so a client whose tables name the two ways is unchanged (the first game's).
   */
  | { readonly e: "defeated"; readonly enemy: EnemyUid; readonly how: "killed" | "fled"; readonly caged?: undefined; readonly taken?: undefined; readonly up?: undefined }
  | { readonly e: "defeated"; readonly enemy: EnemyUid; readonly how: "killed"; readonly caged: true; readonly taken?: undefined; readonly up?: undefined }
  | { readonly e: "defeated"; readonly enemy: EnemyUid; readonly how: "fled"; readonly caged?: undefined; readonly taken: true; readonly up?: undefined }
  /**
   * Beaten, and he will get up on turn `up` as things stand (engine/down.ts): he lies where he fell till then. `own`: the
   * turn he gets up on by himself, where somebody here has him up sooner (`DownState.up`).
   */
  | { readonly e: "defeated"; readonly enemy: EnemyUid; readonly how: "killed"; readonly caged?: undefined; readonly taken?: undefined; readonly up: number; readonly own?: number }
  /** Somebody who lay beaten stands again, with this health. */
  | { readonly e: "stoodUp"; readonly enemy: EnemyUid; readonly hp: number }
  /** A part of his move that had to get through your Block (ops.ts `isThroughBlock`) did not; `card` is the name of the one it would have put in your deck, if any. */
  | { readonly e: "keptOut"; readonly enemy: EnemyUid; readonly card: string | null }
  /** An enemy changed its place in the row, from 0, the others keeping their order (engine/damage.ts `moveEnemy`). */
  | { readonly e: "moved"; readonly enemy: EnemyUid; readonly at: number }
  /**
   * Rules 176-182: a later wave (its place in the case's waves) comes in, and why: on its turn, called by a
   * step's on-fill effect, because the room was cleared, or an elite's or boss's last wave again. Its enemies'
   * `arrived` events follow. `from`: where they are seen coming from, the spot their figures waited at (rule 184) or
   * the way they come in by, so a screen walks them from there; null for the right edge.
   */
  | { readonly e: "waveIn"; readonly wave: number; readonly why: WaveWhy; readonly from: Mark | null }
  /** A relic's, Habit's or enemy's trigger fires (rule 79), so a client can flash it. */
  | { readonly e: "triggered"; readonly by: TriggerSource; readonly on: Trigger["on"] }
  /** Rule 46 / 53: an intent shown. `actor` null is the Scene. */
  /** One the player has seen: `again`, a move it had lost this turn and has back (changeIntent.ts `resume`); `second`, the one that stood beside the first (engine/second.ts); `goaded`, the next blow of his own order, which his pattern shows (ops/goad.ts); these two unless his moves are hidden. */
  | { readonly e: "intent"; readonly actor: EnemyUid | null; readonly action: ActionId; readonly hesitate: boolean; readonly again?: true; readonly second?: true; readonly goaded?: true }
  /** Pin It on Him: `n` wilds go to the case when it falls or you make it flee, `total` with what was on it already. */
  | { readonly e: "pinned"; readonly enemy: EnemyUid; readonly n: number; readonly total: number }
  /** You mean to sleep on it: end the turn with none of its spend limit used, and next turn counts twice what you spend, or `all` that goes on the case. */
  | { readonly e: "sleepsOn"; readonly all: boolean }
  /** You slept on it: it counts twice from here to the end of the turn. */
  | { readonly e: "countsTwice"; readonly all: boolean }
  /** It is gone, and its wilds go to the case now: the `placed` after it. */
  | { readonly e: "pinPaid"; readonly enemy: EnemyUid; readonly n: number }
  // The case (rules 21-45, 60-62)
  | { readonly e: "spent"; readonly cards: readonly CardUid[]; readonly symbols: readonly CardSymbol[] }
  | { readonly e: "hunch"; readonly wilds: number }
  | { readonly e: "floor"; readonly wilds: number }
  /** After its `hit`: so much of a blow got through to you and comes off your health later (`blowsLate`); `waits`: what waits with it. */
  | { readonly e: "late"; readonly n: number; readonly waits: number }
  /** Symbols that fit nothing are matched, two by two (`misfitsMatch`): so many wilds were made of them, none as one is counted, and `left` of them wait. */
  | { readonly e: "matched"; readonly wilds: number; readonly left: number }
  /**
   * Symbols or wilds going onto a step. `optional` marks the optional step. `symbols` and `wilds`: which they are, where
   * they come out of a pool; `own`: how many of them are those of the cards put on this step by hand, the wilds these made with them.
   */
  | { readonly e: "placed"; readonly step: StepKey; readonly optional: boolean; readonly n: number; readonly after: number; readonly symbols?: readonly Sym[]; readonly wilds?: number; readonly own?: number }
  /** A room took `n` of what was on a step off it again (Harrow's tide): no progress, and the room says it in its own words. */
  | { readonly e: "unplaced"; readonly step: StepKey; readonly n: number; readonly after: number }
  /** Rule 28: what no step took and no later step needs, `n` of them: the real symbols in rule 1's order, and wilds. */
  | { readonly e: "symbolsLost"; readonly n: number; readonly symbols: readonly Sym[]; readonly wilds: number }
  /**
   * Rule 28 (ruling 10, 2026-12-04): the symbols held for later steps changed: `added` held now (negative when taken
   * out to be placed as the next beat opens), and the held symbols after, real ones in rule 1's order and wilds.
   */
  | { readonly e: "held"; readonly added: number; readonly symbols: readonly Sym[]; readonly wilds: number }
  /**
   * `line`: the step's own line (rule 175, CaseStepDef.line), said as it fills, absent when it has none or its enemy
   * speaker is gone. `leaves`: the bystanders whose `until` is this step, who leave the picture now (rule 184). `lost`: it
   * was somebody's life, and it was not filled in time (StepDef `life`).
   */
  | { readonly e: "stepFilled"; readonly step: StepKey; readonly optional: boolean; readonly lost?: true; /** The other steps of its beat, which now ask nothing more (BeatDef `any`). */ readonly over?: readonly StepKey[]; readonly line?: Line; readonly leaves?: readonly PersonId[] }
  | { readonly e: "rewritten"; readonly step: StepKey; readonly to: StepDef; readonly placed: number }
  /**
   * Rule 183: the next beat opens, its steps now taking progress, and Augie walks to its first step (encounter v2
   * 2.6). `place` and `people` are the beat's own when it changes the picture or moves the bystanders, null when it
   * keeps them; `line` is said as it opens. The owner, 2026-12-04: "often this might mean changing the background."
   * `over`: what was left of the beat before it, where a room goes on without it (mechanics case/rooms/act2/lines.ts).
   */
  | { readonly e: "beatOpened"; readonly beat: number; readonly over?: readonly StepKey[]; readonly augie: StepKey; readonly place: Place | null; readonly people: readonly Person[] | null; readonly line: Line | null; readonly panel?: string }
  /** Augie goes to work a step he puts symbols on: to its spot, in its pose (encounter v2 2.6). Only when he moves. */
  | { readonly e: "stepWorked"; readonly step: StepKey }
  /** `page`: a page you owe on, not a race (content RivalDef `page`); `after` null once it is torn out. */
  | { readonly e: "meter"; readonly delta: number; readonly after: number | null; readonly page?: true }
  | { readonly e: "meterFull" }
  // Turn structure
  /**
   * The case track as it starts (rule 141's starting progress included), so a client can draw it; the step Augie
   * stands at; rule 175's opening line, said before your first turn; and the energy and the Drunk he walks in with where
   * the deal gives him any (content `DealRules` goldForEnergy, drunkAtLeast), absent where he has none.
   */
  | { readonly e: "encounterStarted"; readonly case: CaseId; readonly beats: readonly TrackBeat[]; readonly meter: number | null; readonly augie: StepKey; readonly opening: Line | null; readonly energy?: number; readonly drunk?: number }
  | { readonly e: "turnStarted"; readonly turn: number }
  /** `way`: a victory cracked the case (rule 39) or passed it by fighting (rule 181); null for a loss. `onward`: the fight it leads on to with nothing paid (content CaseDef `leadsOn`), which begins at once, or where `asks` once he has said that he goes. */
  | { readonly e: "encounterEnded"; readonly result: "victory" | "loss"; readonly way: EncounterWay | null; readonly turn: number; readonly onward?: CaseId; readonly asks?: true }
  // The run
  /** `usual`: a fight's pay before the things held changed it, and which they are; absent where none did. */
  | { readonly e: "gold"; readonly delta: number; readonly after: number; readonly usual?: { readonly gold: number; readonly by: readonly RelicId[] } }
  | { readonly e: "flag"; readonly flag: FlagId }
  | { readonly e: "relic"; readonly relic: RelicId; /** Drawn as the case closed, not named and not chosen (rule 43). */ readonly drawn?: true }
  /** A relic that was good for so many fights has been through the last of them, and is gone (content `RelicDef.fights`). */
  | { readonly e: "relicWorn"; readonly relic: RelicId }
  /** Rules 190-192: a piece went into the kit (as a case closed, as the act started, or as its boss case started); `replaced`, the piece it put out (rule 191), or null. */
  | { readonly e: "piece"; readonly piece: KitPiece; readonly replaced: KitPiece | null }
  /** Rule 190: a case's find the kit did not take; its 15 gold follows as a `gold` event in the same block. */
  | { readonly e: "pieceRefused"; readonly find: FindDef; readonly case: CaseId | "caller" }
  /** `scenes`: on a map, the scenes of the row the day comes to (run/map.ts `MapRules.scenes`), in order; absent when none. */
  | { readonly e: "day"; readonly act: ActNo; readonly day: number; readonly scenes?: readonly MapSceneShown[] }
  | { readonly e: "leadArrived"; readonly lead: LeadId; readonly lastDay: number; readonly soured: boolean }
  /** `pushedOut`: rule 116, the board was full. `closedRoute`: rule 122, every case it leads to is closed. */
  /** `title`: the lead as the board showed it, for narration after it has left the board. */
  /**
   * `straightOn`: the lead was the day's one way on and nothing else, and the run went straight on to it (content
   * `oneWay`, days.ts `goStraightOn`), as a boss's day does: by the rule that forced the day (120, 132), or `one` where
   * the board held no other. Absent on a lead the player chose.
   */
  | { readonly e: "leadGone"; readonly lead: LeadId; readonly title: string; readonly why: "followed" | "closedRoute" | "pushedOut" | ColdOutcome["cold"]; readonly straightOn?: 120 | 132 | "one" }
  | { readonly e: "runEnded"; readonly result: "won" | "lost" }
  /** CaseDef.told: said in the log as the case closes (Act 2's twist; run-whole.md R1, R8). */
  | { readonly e: "told"; readonly case: CaseId; readonly says: string }
  /** Rule 186: the act ends after its boss case's rewards, and its closing cutscene plays these pictures (ActDef.closing). */
  | { readonly e: "actEnded"; readonly act: ActNo; readonly panels: readonly EndingPanel[] }
  /**
   * Rule 186: a new act begins, after the heal between acts and before its day 1; its card shows its number and `name`,
   * then its opening cutscene plays these pictures (ActDef.opening).
   */
  | { readonly e: "actStarted"; readonly act: ActNo; readonly name: string; readonly panels: readonly EndingPanel[] }
  /** Run-whole.md R9: the run is won, and the last act's ending shows these pictures in order. */
  | { readonly e: "ending"; readonly panels: readonly EndingPanel[] };

/**
 * A scene of an act's map (content `MapRules.scenes`) as it plays: the run has come to its row, and it plays there
 * whatever stop is taken, these pictures as the flags chose them. Carried on the row's `day` event, so a client's table
 * of event kinds needs no new row.
 */
export type MapSceneShown = { readonly scene: string; readonly panels: readonly EndingPanel[] };

/**
 * A picture of a cutscene as chosen (ActDef.closing, opening or ending), and its lines in order (none, one or two), each with its speaker
 * named as the screen names them. A line of the hero's is his narration (`narrated`), shown plain as the intro's
 * panels show theirs, not quoted as a speaker's (Her Mark's court: "I swore to what I'd witnessed...").
 */
export type EndingPanel = { readonly panel: string; readonly lines: readonly { readonly name: string; readonly says: string; readonly narrated?: true }[] };

export type GameEventKind = GameEvent["e"];

/** The ways an enemy leaves a fight (rule 58; ask T3-caged): killed at 0, fled, caged alive by a module, or taken over by one. */
export type DefeatHow = "killed" | "fled" | "caged" | "taken";

/** A `defeated` event's way: its `how`, or what a module did with it. */
export const defeatHow = (e: Extract<GameEvent, { readonly e: "defeated" }>): DefeatHow => (e.caged === true ? "caged" : e.taken === true ? "taken" : e.how);

export type BlockKind =
  | "play"
  | "trigger"
  | "turnStart"
  | "endTurn"
  | "spend"
  | "enemyTurn"
  | "enemyAct"
  | "sceneAct"
  | "deaths"
  | "caseStep"
  | "encounterStart"
  | "encounterEnd"
  | "day"
  | "reward"
  | "fence"
  | "study";

export type EventBlock = {
  readonly block: BlockKind;
  /** A short label for logs, such as a card name. */
  readonly label: string;
  /** Whose act an `enemyAct` is. Absent on every other block. */
  readonly actor?: EnemyUid;
  readonly children: readonly (GameEvent | EventBlock)[];
};

export type LogEntry = GameEvent | EventBlock;
