// Game state: plain data that survives JSON.stringify / JSON.parse unchanged,
// so it can be saved at any moment, mid-effect included. No functions, no
// Maps, no undefined values, no class instances. Content is referenced by id.
//
// `step` clones the state once and mutates the clone (tech-core rec 6), so the
// fields below are mutable; a returned state is never mutated again.

import type { ActionId, CardId, CardOrigin, CardUid, CaseId, EnemyId, EnemyOrigin, EnemyUid, FavorId, FlagId, JobId, LeadId, RelicId, Seed, StepKey } from "./ids.ts";
import type { ActNo, CallerGift, CaseTier, Difficulty, FindDef, OptionalStepDef, PieceKind, PrizeThing, StepDef, StopKind } from "./content.ts";
import type { ActorRef, Condition, DeckWork, Effect, RewardGrant, Trigger } from "./ops.ts";
import type { EncounterWay, TriggerSource } from "./events.ts";
import type { Statuses } from "./statuses.ts";
import type { CardSymbol, Sym } from "./symbols.ts";
import type { EncounterKey, RngKey } from "./rng-keys.ts";
import type { TuningName } from "./tunings.ts";
import type { Json, MechanicId } from "./mechanic.ts";

/**
 * The saved state's shape. A save of another shape is refused (client session/save.ts); 2 added card and enemy
 * origins (rule 129); 3 dropped the Heat turn and Survive steps' turns and added the defeated enemies (rule 35);
 * 4 added the waves still to come (rules 176-182); 5 grouped the case's steps in beats (rule 183); 6 added the
 * stage, Augie's step and the line on screen (rules 175, 184); 8 replaced Blurred and Reeling with each hand card's
 * miss and dead symbols, the Drunk this turn read and the Both cards played with dead symbols (rules 165-174); 9 added
 * the enemies a told wave brings (rule 179, ruling 24); 10 was two shapes on two branches, one where a pending scry
 * holds every card it revealed and where it shuffled (rules 86-90, BRIEF 5.12), one with each enemy's just-in mark
 * (rule 54, BRIEF 5.8); 11 holds both. 11 was two shapes again: the trunk's (the two 10s), and the retune's, which added
 * each enemy's kept-Exposed mark (rule 76, BRIEF 5.8) and the cards scried this encounter (Paper Trail, BRIEF 5.10);
 * 12 holds both. 13 (X4, the mechanic contract) gave each card and each card offered a tier in place of `upgraded`
 * (core run/save.ts migrateSave reads a 12) and added the modules' state (`run.mech`, `enc.mech`, absent when none).
 */
export const SCHEMA = 13;

// ---------------------------------------------------------------------------
// Cards

/**
 * When a card leaves the deck on its own: `run` never (unless removed at the
 * Fence), `encounter` at the end of the encounter (temporary cards, rule 144;
 * Bruise), `act` when the act's boss case closes (rule 145). `favor` is no card of the deck: what somebody who owes you
 * one does tonight, on the rack beside the hand (engine/favors.ts).
 */
export type CardLifetime = "run" | "act" | "encounter" | "favor";

/** Immutable, so clones share instances: an upgrade puts a new instance in the deck. */
export type CardInstance = {
  readonly uid: CardUid;
  readonly card: CardId;
  /**
   * Its tier (ask T3-contract 7): 0 as made, one more for each upgrade, up to the game's top (Tuning.topTier, 1 when
   * unset: rule 11, once). A tier of 1 or more plays the card's `upgraded` face; a module reads the tier for numbers past it.
   */
  readonly tier: number;
  readonly lifetime: CardLifetime;
  /** Rule 129: the card's name in every shuffle (engine/lookup.ts createCard). An upgrade keeps it. */
  readonly origin: CardOrigin;
  /**
   * It stands in the fight as a card does and is a foe's: no card of the player's, so nothing counts it among them or says
   * that it joins or leaves the deck (a piece of Delve!'s walking house). Absent: a card of the player's.
   */
  readonly foes?: true;
};

// ---------------------------------------------------------------------------
// Randomness

/**
 * A roll stated in advance, as the bible's playtest states its shuffles and
 * arrivals. The engine checks `run.forced[key]` before hashing, so an
 * executable example is plain state and replays like any other.
 */
export type ForcedRoll =
  /** A shuffle's result, top of the new draw pile first. Must be a permutation of the shuffled cards. */
  | { readonly forced: "order"; readonly uids: readonly CardUid[] }
  /** These first in this order, as many of them as are in the pile, and the rest as rolled: how a sample lays the cards nobody has seen (engine/public-sample.ts). */
  | { readonly forced: "first"; readonly uids: readonly CardUid[] }
  /** A pattern's random pick. */
  | { readonly forced: "pick"; readonly action: ActionId }
  /** Any other roll: the index it lands on. */
  | { readonly forced: "index"; readonly index: number };

// ---------------------------------------------------------------------------
// The run (rules 98-137)

export type OpenLead = {
  readonly lead: LeadId;
  /** The last day it can be followed (rule 112), after Hard's -1. */
  lastDay: number;
  /** Rule 118 / 148: the harder version, which pays gold and no card. */
  readonly soured: boolean;
  /**
   * The hot tip's elite (ops/tip.ts): a follow-up open one day, the day after it joined, that vanishes when it goes cold.
   * Absent on every other lead, so a save from before the tip reads the same.
   */
  readonly tip?: true;
  /** The kind of lead it came as (run/jobs.ts); absent where its case lists none, and in a save from before the kinds. */
  readonly job?: DealtJob;
  /** The other lead it is joined to: follow either and the other goes cold (an act's two openings). */
  joined?: LeadId;
};

/** A kind of lead as it was dealt: the day it came, and which of the kind's things in kind it promises. */
export type DealtJob = { readonly id: JobId; readonly since: number; readonly inKind?: number };

export type EncounterResult = {
  readonly case: CaseId;
  readonly result: "victory" | "loss";
  /** A victory cracked the case (rule 39) or passed it by fighting (rule 181); null for a loss. */
  readonly way: EncounterWay | null;
  /** The turn number the encounter ended on. */
  readonly turns: number;
};

/** Rule 109 (ruling 22): this act's leads followed, and the day of its last off-duty action (0 for none). */
export type ActLog = { followed: number; lastOffDuty: number };

/** Rules 189-192: a piece in the kit: what content named it, where it came from, and whether an elite gave it (rule 191). */
export type KitPiece = FindDef & { readonly from: CaseId | "carried" | "topUp" | "caller"; readonly elite: boolean };
/** A piece as a case or a caller gives it. */
export type FoundPiece = KitPiece & { readonly from: CaseId | "caller" };

/** Who stands in one act's places this run, by the content's own ids (a boss by its fallback case); a place not named is as the act lists it. */
export type DealtPlaces = { readonly boss?: CaseId; readonly midpoint?: LeadId; readonly late?: CaseId; readonly elites?: readonly LeadId[]; readonly openings?: readonly LeadId[]; /** Who may call at the office, in the order they come (content `Callers`). */ readonly callers?: readonly string[]; /** The rooms the act deals early, in the order they come (content `MapRules.early`). */ readonly early?: readonly CaseId[]; /** What the player has met of all the module's event stops ask in the act (content `MapRules.asks`), longest ago first; absent for one who has met none. */ readonly asks?: readonly string[] };

/** The run's deal (run/deal.ts): its places by act, the cases the player's last run met, whose leads are drawn last, the relics its first choice held (content `offersRelics`), and the fights it opened with, which stand on none of this one's first rows (content `MapRules.unlikeLast`). */
export type Deal = { readonly places: Readonly<Partial<Record<ActNo, DealtPlaces>>>; readonly last: readonly CaseId[]; readonly relics?: readonly RelicId[]; readonly opened?: readonly CaseId[] };

export type RunState = {
  readonly seed: Seed;
  readonly forced: Partial<Record<RngKey, ForcedRoll>>;
  /** Only on a copy the screen plays forward (engine/public-sample.ts redrawPiles): what a rule hides must stay unanswered there. */
  readonly ahead?: true;
  readonly difficulty: Difficulty;
  /** The named tuning the run plays under (tunings.ts, BRIEF 5.11), chosen as it starts; absent: the game's default. */
  readonly tuning?: TuningName;
  /** Rules 150, 161: Act 1's cold-open variant, chosen by the profile, or without one by a roll on the seed. */
  readonly coldOpen: CaseId;
  /** What the run was dealt as it started (run/deal.ts); absent where nothing was, and in a run saved before the deal. */
  readonly deal?: Deal;
  act: ActNo;
  /** 1 to 12 (rule 106). */
  day: number;
  hp: number;
  maxHp: number;
  gold: number;
  /** Every card the player owns, keyed by uid (iterates in uid order). */
  deck: Record<CardUid, CardInstance>;
  nextCardUid: number;
  /** In the order they were got (rule 13, rule 95). */
  relics: RelicId[];
  /** Who owes you one, the oldest first (engine/favors.ts); absent until somebody does. */
  favors?: readonly FavorId[];
  /** Everybody who has come under a deal that pays favors for relics, in order (engine/favors.ts `nextToOwe`); absent in any other run. */
  favorsCome?: readonly FavorId[];
  /** Rule 103, in the order they were set. */
  flags: FlagId[];
  /** Open leads on the board, in arrival order. */
  leads: OpenLead[];
  /** Rule 149: leads already offered this run. */
  offered: LeadId[];
  /**
   * The hot tip noted when an optional step's `tip` filled (ops/tip.ts): the elite lead that joins the board as this
   * case's follow-ups do (run/leads.ts addFollowUps). Absent when none is waiting, so a save from before the tip, which
   * has none, reads the same and the save's schema stays.
   */
  tip?: LeadId;
  /** The lead you picked to come next (`RewardGrant` nextLead), until a day brings it; absent when none is waiting. */
  nextLead?: LeadId;
  /** Whose man stands in this act's boss fight for an errand you ran (content `JobDef.sends`). */
  sent?: { readonly act: ActNo; readonly enemy: EnemyId };
  /** Who called at the office, what you answered and when, in order (content `Callers`); absent until somebody has. */
  called?: readonly { readonly id: string; readonly way: string; readonly act: ActNo; readonly day: number }[];
  /** What the module's event stops asked this run (content `MapRules.asks`), in order; absent until one has. */
  asked?: readonly string[];
  /** Who has been to the office door this act, and who stands there today with what he sells and his price (content `Door`); absent until a morning has come. */
  door?: { readonly act: ActNo; readonly came: readonly string[]; readonly now?: { readonly id: string; readonly gift: CallerGift; readonly price: number; readonly sold?: true } };
  /** How often this run has asked for a kind of card (content `Informant`), and the cards laid out for it the last time; absent until it has asked. */
  informant?: { readonly times: number; readonly laid: readonly CardId[] };
  /** How many fights each relic that wears out has been through (content `RelicDef.fights`); absent until one has. */
  worn?: Readonly<Record<RelicId, number>>;
  /**
   * The cards and relics offered to this run and left, in order, in a game with somebody who sells them back (content
   * `CallerGift` leftBehind); the relics alone in one that draws those last (`Economy` leftLast).
   */
  leftBehind?: { readonly cards: readonly CardId[]; readonly relics: readonly RelicId[] };
  /** The relics shown to this run in the act named, and those of its first choice, in a game that offers them `fresh` (content `offersRelics`). */
  shown?: { readonly act: ActNo; readonly relics: readonly RelicId[]; readonly first: readonly RelicId[] };
  /** The relics offered to this run that are offered once (content `RelicDef.is`), taken or not; absent until one has been. */
  seen?: readonly RelicId[];
  /** Rules 122, 146: cases closed this run, in order. */
  closed: CaseId[];
  /** How many ordinary cases of this run ended with everybody on the floor and a step still open. Absent: none. */
  byFists?: number;
  /** Rule 109. */
  offDutyLeft: number;
  /**
   * Rule 109 (ruling 22): what this act has done that decides when an off-duty action may be taken: leads followed, and
   * the day of its last off-duty action (0 for none). Reset as an act starts.
   */
  actLog: ActLog;
  /** Rule 127: removals bought this run. */
  removals: number;
  /** Rule 124, in basis points. */
  rarePity: number;
  /** Fence visits this act, for its roll key. */
  fenceVisits: number;
  /** The acts he has been in the shop of, where whoever keeps one is called by name from then on (content `Unmet.keeps`). Absent before the first, and where nobody is. */
  shops?: ActNo[];
  /** The last encounter's outcome, kept after its screen is gone. */
  lastEncounter: EncounterResult | null;
  /**
   * The run's last fight is won and leads on to this one, and he has not said yet whether he goes: the board lists the ways
   * its module gives him and nothing else (`HubOffer.forced`). The fight begins with the one, and the run is won with any
   * other. Absent at every other time.
   */
  onward?: CaseId;
  /** The choice the next act opens with (content `MapRules.finishes`), from the boss's fall till that act begins. */
  opens?: RewardRoll;
  /** Each module's state in the run (mechanic.ts), by module id; absent when no module keeps any. */
  mech?: Record<MechanicId, Json>;
  /**
   * The act's map, for a game whose run is travelled on one (content `map`; run/map.ts): made from the seed as the act
   * starts, so a save resumes on the same map. Absent on the lead board, so a board save reads the same and the save's
   * schema stays.
   */
  map?: MapState;
  /**
   * Rule 189: the kit of the act that keeps one (the last), in the order its pieces went in. Absent before that act and
   * in a save from before the kit: read as empty.
   */
  kit?: KitPiece[];
};

/** A stop's id on its act's map: its row from 1 and its place in the row as a letter ("2b"). */
export type StopId = string;

/** A stop of an act's map: where it stands, its kind, the case behind it (a fight's), and the paths on from it. */
export type MapStop = {
  readonly id: StopId;
  /** From 0, the first row; the last fight's is the map's `rows`. */
  readonly row: number;
  /** Its place in its row, from 0, left to right: paths never cross (run/map.ts `makeMap`). */
  readonly col: number;
  readonly kind: StopKind;
  /**
   * The case played there, bound as the map is made: a fight's, null for a rest, a study, a fence or a prize, and for a
   * fight dealt as it is entered (`MapState.dealt`). The last fight's is its boss, chosen as it is reached (rule 107).
   */
  readonly case: CaseId | null;
  /** The stops of the next row a path leads to from it, left to right. */
  readonly to: readonly StopId[];
  /** It stands on a side road (content `MapRules.detours`), right of its row's other stops. */
  readonly detour?: true;
  /** What the side road holds, at its last stop (content `Detour.holds`): winning there pays it too. */
  readonly holds?: RelicId;
};

export type MapState = {
  /** The act it is the map of. */
  readonly act: ActNo;
  /** Every stop, row by row, left to right; the last is the act's last fight. */
  readonly stops: readonly MapStop[];
  /** The stop the player stands on: null before the first row is chosen. */
  at: StopId | null;
  /** The stops taken, in order. */
  taken: StopId[];
  /** The whole of the next row is open, for the one step (a module's to give, in a fight): the step taken shuts it again. Absent otherwise. */
  open?: true;
  /** The stops walked past: each row left behind, its stops but the one taken, in order. */
  passed: StopId[];
  /**
   * The cases of the stops dealt as they were entered, or from the stop before (content `StopKindDef.dealt`), by stop; absent until one is. A
   * module may deal one onto a stop still ahead (beast's tip, A4 r1): the plan names it, and entering it keeps it.
   */
  dealt?: Readonly<Record<StopId, CaseId>>;
  /**
   * The scenes played as the run came to its row (content `MapRules.scenes`), as its first choice opened
   * (`FirstChoice.scene`) or as a module had them play (mechanic.ts `HubActs.scenes`, `opens`), by id, showing until the player's next action (engine/step.ts): a save taken on them shows
   * them again. Absent when none shows.
   */
  scenes?: readonly string[];
  /**
   * The stops of a module's act (content `StopDoes` mech) whose one act has been taken, in order (last-train A1): such a
   * stop lists nothing more. Absent until one is.
   */
  acted?: readonly StopId[];
};

// ---------------------------------------------------------------------------
// The encounter (rules 12-95)

/**
 * Rule 14: the hand is a row; rule 93: Paired lasts until the card leaves the
 * hand. Rule 166: `miss` is set on an Attack card of rule 13's draw whose miss
 * roll landed (rule 167), `dead` on a card whose dead-symbols roll landed (rule
 * 168), each absent otherwise; both go when the card leaves the hand or the
 * turn ends (rule 171). Not statuses (rule 78).
 */
export type HandCard = { readonly uid: CardUid; paired: boolean; miss?: true; dead?: true; /** It came back from whoever held it (engine/taken.ts): it costs nothing, and stays in the hand until it is used. */ free?: true };

/**
 * Card zones. The draw pile is `window` followed by `unseen`, top first, so the
 * window (rule 85) is always a prefix of the draw pile by construction. Every
 * deck card is in exactly one zone, or is among a pending scry's `revealed`
 * cards until the scry is answered.
 */
export type Piles = {
  /** Rule 85: cards on top of the draw pile you have seen, in order. Drawn from the front (rule 88). */
  window: CardUid[];
  /** The rest of the draw pile, top first. */
  unseen: CardUid[];
  hand: HandCard[];
  /** Oldest first. */
  discard: CardUid[];
  /** Rule 6, until the encounter ends. */
  exhausted: CardUid[];
  /** Rule 5: Habits in play, in the order played. */
  habits: CardUid[];
  /** Rule 16: the card being played, out of the hand and not yet in the discard pile. */
  resolving: CardUid | null;
};

export type PlayerCombat = {
  energy: number;
  block: number;
  /** 0 to the cap (rules 80-83, 143). Not a status (rule 78). Read for the bill as your turn starts (rule 165). */
  drunk: number;
  statuses: Statuses;
  /** Hip Flask: whether the first Drink card this encounter has been played. */
  firstDrinkUsed: boolean;
};

/** Where a pattern is. Rule 56: a changed intent does not move it. */
export type PatternCursor = {
  /** Actions the pattern has chosen so far, opener included, and those it was past as it came in (`from`). */
  taken: number;
  /** The place in its order it opened on, from 0 (content `EnemySlot.opensOn`); absent, the first. */
  from?: number;
  /** The moves still to make before its order begins (content `EnemySlot.opensWith`), which `taken` does not count; absent, none. */
  first?: readonly ActionId[];
  /** The previous random pick, for "never twice in a row". */
  lastPick: ActionId | null;
  /** The pick before `lastPick`, so the shown intent can be rolled again as it was (publicSample under hideIntents). */
  prevPick: ActionId | null;
};

/** Rule 46: what an actor will do on the next enemy turn. Numbers are computed when shown (rule 47), never stored. */
export type ShownIntent = {
  /** The pattern's action after swaps (rule 139). */
  action: ActionId;
  /** Rule 56: a card changed it to Hesitate for this one turn. */
  hesitate: boolean;
  /** On a forecast's copy alone: the player cannot see it, so its effect does not run there (forecast.ts). */
  unseen?: true;
  /** A swap made it a blow in the middle of your turn: he showed none as the turn began (engine/intents.ts `aboutToSwing`). */
  turned?: true;
};

export type EnemyState = {
  readonly uid: EnemyUid;
  /** Rule 129: the name its intent and cast rolls read: its case slot, or where it arrived (engine/encounter.ts). */
  readonly origin: EnemyOrigin;
  readonly enemy: EnemyId;
  /** Rule 146: a character's name over the enemy, or null. */
  readonly cast: string | null;
  /** Rule 142. */
  readonly ownStep: StepKey | null;
  hp: number;
  /** Changed only as somebody he lives on leaves him (engine/lives.ts). */
  maxHp: number;
  block: number;
  statuses: Statuses;
  cursor: PatternCursor;
  /** Null only for an enemy that arrived during the enemy turn or has made its move already (`moved`), until rule 53 shows it. */
  intent: ShownIntent | null;
  /**
   * Rule 54: it came in during your turn, so it takes no part in the enemy turn that follows, and `intent` is its move
   * in the enemy turn after that; rule 53 clears it (2026-12-06, BRIEF 5.8, the owner: "when you defeat the current
   * enemy and new enemies come in, they should not attack right away.").
   */
  justIn: boolean;
  /** It has made its move in your turn (engine/enemy-turn.ts `movesNow`, `oneGoesFirst`), so it takes no part in the enemy turn that follows; gone as rule 53 shows its next. */
  moved?: true;
  /**
   * Rule 76 (2026-12-06, BRIEF 5.8, the owner: "the giving one, Expose, that ends after the turn ends, is fairly weak"):
   * you put Exposed on it since the enemies' statuses last dropped, so its Exposed loses no stack at the next drop
   * (rule 53), and that drop clears the mark. Spire's own rule for the Vulnerable a player applies.
   */
  exposedFresh: boolean;
  /** How many times it has been beaten and got up again (EnemyDef.getsUp); absent, never. */
  falls?: number;
  /** The move it shows next is stopped already, a turn before it (engine/answer.ts): it Hesitates then, and this is gone. */
  nextStopped?: true;
  /** What it is worth to the case the next time it falls or you make it flee (Pin It on Him), in wilds; absent for nothing. */
  pinned?: number;
  /** It is there beside the room's own and keeps no room open: with nobody else left, the room is cleared (`keepOpen`). Absent for everybody a room is held by. */
  beside?: true;
};

/** How many of those on the board keep the room open: everybody but who is only there beside them (`EnemyState.beside`). */
export const keepOpen = (enc: { readonly enemies: readonly Pick<EnemyState, "beside">[] }): number => enc.enemies.reduce((n, e) => n + (e.beside === true ? 0 : 1), 0);

/** Somebody beaten who gets up again (engine/down.ts), and the turn he stands on. */
export type DownState = { readonly enemy: EnemyState; readonly up: number };

export type SceneState = {
  cursor: PatternCursor;
  /** Null when the Scene's pattern is null (it does nothing). */
  intent: ShownIntent | null;
};

/** One step of the case as it now stands. A Rewrite (rule 44) replaces `def` and keeps `key`. */
/** What gave a step symbols as the encounter started (rules 141, 193): a set flag, a piece the kit held, or a relic of yours (the Press Card). */
export type StartSource = { readonly flag: FlagId } | { readonly piece: PieceKind } | { readonly relic: RelicId };

export type StepState = {
  readonly key: StepKey;
  def: StepDef;
  /** Symbols placed on its symbol goal (rule 34). */
  placed: number;
  /** Nothing more is asked of it: it is filled, or lost, or passed over. */
  filled: boolean;
  /** Its deed (content DeedGoal): how often it is done, and what the last came to (the blow's damage, the health he was left with). Absent until it is. */
  deeds?: { readonly times: number; readonly last: number };
  /** Another step of its beat was enough (BeatDef `any`), so it was passed over; absent otherwise. */
  over?: true;
  /** Somebody's life (StepDef `life`) that his health fell past before their step was filled; absent otherwise. */
  lost?: true;
  /** Rules 141, 193: what gave it its start as the encounter started, in order, each once; absent when nothing did. */
  startedBy?: readonly StartSource[];
};

export type OptionalState = {
  readonly def: OptionalStepDef;
  placed: number;
  filled: boolean;
};

export type MeterState = {
  readonly size: number;
  filled: number;
  /** Rule 61: the result happens once. */
  done: boolean;
};

/** Rule 183: one beat of the case as it now stands, its steps in the case's order. */
export type BeatState = {
  readonly steps: StepState[];
  /** Any one of them closes it (BeatDef `any`). */
  readonly any?: true;
  /** It has yet to open, which it does as a turn starts (BeatDef `nextTurn`); gone once it has. */
  nextTurn?: true;
};

/** Rules 30, 183: the open beat is the first whose steps have not all filled, so it is derived, not stored (query.ts openSteps). */
export type CaseProgress = {
  beats: BeatState[];
  optional: OptionalState | null;
  meter: MeterState | null;
  /**
   * Rule 28 (ruling 10, 2026-12-04): symbols and wilds no open step took that
   * a later step still needs, held to be placed when the next beat opens.
   */
  held: HeldSymbols;
  /** The step you marked: whatever comes goes there before anywhere else, for as long as it takes it (query.ts `firstStep`). */
  first?: StepKey;
  /**
   * What relics of yours filled as the encounter started, where more than one step could take it: which one is yours to
   * say, so it goes down with the first card you play or as that turn ends (mechanics case/given.ts).
   */
  given?: readonly Given[];
};

/** So many wilds of a relic's. */
export type Given = { readonly relic: RelicId; readonly n: number };

/** Held symbols (rule 28): the real symbols in rule 1's order, and wilds. */
export type HeldSymbols = { symbols: Sym[]; wilds: number };

/**
 * Rules 176-182: one of the case's later waves (CaseDef.waves, same index).
 * The first wave still to come is the first with `came` 0.
 */
/**
 * Staging the screen draws that no rule reads (rules 175, 184; encounter v2
 * 2.6). The picture and the bystanders follow the open beat, so only these two
 * are kept.
 */
export type StageState = {
  /** The step whose spot and pose Augie holds: the one he last put symbols on, or the first of the beat that opened after that. */
  augie: StepKey;
  /**
   * The line on screen until your next action: rule 175's opening, the line of the beat that opened (its index), or the
   * line of the step that filled (CaseStepDef.line); null when none shows. A save from before step lines holds one of
   * the first three, so it reads as it did (no schema change).
   */
  line: "opening" | number | { readonly step: StepKey } | null;
};

export type WaveState = {
  /**
   * The turn it comes in on its own (rule 177), after Hard, souring and the
   * tuning (rules 134, 148): one turn, the two turns its coin chooses between
   * until the coin is tossed as the intents of the turn before the first are
   * shown (rule 178), or null when only a step's call or a cleared room
   * brings it.
   */
  due: number | readonly [number, number] | null;
  /** How many times it has come in: an elite's or boss's last wave comes in again each time its room is cleared, up to mechanic.ts LAST_WAVE_AGAIN times (rule 182). */
  came: number;
  /**
   * Rule 179 (ruling 24, 2026-12-04: "Who a wave brings is fixed when its tell first shows; what a later fill changes
   * applies from the next wave on"): the places in its CaseDef wave of the enemies it brings, fixed as its tell first
   * shows (the slots its flags let in then); absent until then, and for a wave that comes in untold. Rule 55's cap
   * still applies as it comes in.
   */
  brings?: readonly number[];
  /**
   * Rule 182's growth (Tuning.lastWaveGrows): how many times in a row it has come in again with no step filled since it
   * last came (0 for its first coming and for a return after a fill), and how many steps had filled when it last came.
   * Kept for an elite's or boss's last wave from its first coming; absent for every other wave.
   */
  again?: { readonly streak: number; readonly filled: number };
};

/** Rule 139, from a `swapAction` operation. Pattern-declared swaps are derived from state instead. */
export type ActiveSwap = { readonly actor: ActorRef; readonly from: ActionId; readonly to: ActionId };

/** Reset at the start of every player turn. */
export type TurnState = {
  /** Rule 24: spend limit changes for this turn. */
  spendDelta: number;
  /** Cards pitched at an enemy this turn as an answer (engine/answer.ts): each uses one of the turn's spends. Absent while none. */
  answered?: number;
  /** The card somebody has his eye on this turn, and no other will do for him in place of his price (engine/answer.ts); null where the hand held none. Absent where he takes the dearest. */
  eyed?: CardUid | null;
  /** A symbol was bought this turn (mechanics case/buy.ts). Absent while none was. */
  bought?: true;
  /** Rule 7: Both cards played this turn, in play order, whose symbols are spent at the end of the turn. */
  bothPlayed: CardUid[];
  /** V19: which of `bothPlayed`, by its place there, was Paired as it left the hand to be played: one card can be played twice. */
  bothPaired: number[];
  /** Rule 168: which of `bothPlayed`, by its place there, had dead symbols as it left the hand to be played, so it spends nothing. */
  bothDead: number[];
  /** Rule 29: whether anything went onto a step this turn (a Fill during the turn counts), the optional step included. */
  placed: boolean;
  /** V2: cards whose play has finished this turn. */
  played: number;
  /** The modules' acts done this turn (mechanic.ts Acts), which are no card's play. Absent while none is. */
  acts?: number;
  /** V16: the next card played this turn has Both. */
  nextPlayHasBoth: boolean;
  /** Every card played this turn has Both, each card drawn is Paired, and the hand is not discarded as the turn ends, your Block not taken off as the next starts (the `thisTurn` operation). Absent while not so. */
  allBoth?: true;
  drawsPaired?: true;
  handStays?: true;
  blockStays?: true;
  /** Every symbol on a card in your hand is a wild (the `thisTurn` operation), the Both cards played this turn too. Absent while not so. */
  allWild?: true;
  /** You mean to sleep on it (the `sleepOn` operation): end this turn with none of its spend limit used, and the next counts twice what this names. Absent while you do not. */
  sleepsOn?: CountsTwice;
  /** You slept on it: what counts twice this turn. Absent for nothing. */
  twice?: CountsTwice;
  /** The cards spent this turn, those pitched in the middle of it too. Absent for none. */
  spentNow?: readonly CardUid[];
  /** The symbols each card showed that you spent in the middle of this turn over the limit: the Hunch and the Floor at its end count them. Absent for none. */
  early?: readonly (readonly CardSymbol[])[];
  /** Some of them went onto the case. Absent while none has. */
  earlyFit?: true;
  /** The symbols the card being played took off the open steps, by step (`takeSymbols`), until its play finishes. Absent for none. */
  torn?: Readonly<Record<StepKey, number>>;
  /** How many the card being played has made attack you (`goad`), until its play finishes. Absent where it does no such thing. */
  goaded?: number;
  /** Whom the card being played has called in (`call`), until its play finishes: all of them, also one who fell in the doorway. Absent where it calls nobody. */
  cameIn?: readonly EnemyUid[];
  /** Where the card being played goes as its play finishes (the `comeBack` operation; "free": to the hand, and it costs nothing, as a step it filled brings it). Absent: where it goes by itself. */
  comesBack?: "hand" | "drawTop" | "free";
  /** The damage the card being played has dealt (or the last one played), and how much of it was left over from what it felled. Absent for none. */
  dealt?: number;
  over?: number;
  /** Cards Exhausted this turn. Absent for none. */
  exhausted?: number;
  /** The next card played this turn happens twice (the `twice` operation). Absent while none is to. */
  nextPlayTwice?: true;
  /** V15: while rule 21 steps 2 and 3 run, a Fill's wilds wait here to be placed with the turn's symbols; null otherwise. */
  pooledWilds: number | null;
  /** V2's drink filter: cards with a `drink` operation whose play has finished this turn, Hip Flask's free one included. */
  drinksPlayed: number;
  /** Attacks among them; absent for none. */
  attacksPlayed?: number;
  /** Rule 165: the Drunk read as this turn started, before it dropped, which gave this turn's draw its chances. */
  drunkRead: number;
  /** Fork 2's margin (Tuning.margin, engine/forks.ts): the different symbols of the cards played this turn. Absent while the margin is off. */
  margin?: readonly Sym[];
  /**
   * Ask T3-played-out (Tuning.playedStaysOut): the cards whose play has finished this turn, which a shuffle leaves in the
   * discard pile until the turn ends. A deal whose cards are free (content `DealRules` playsFree) keeps it too, and so does
   * a card played once a turn (Keyword `onceATurn`); none of these is played again. Absent while none does.
   */
  out?: CardUid[];
  /** Cards a module uses up as their play finishes, whatever their face says (zones.ts `useUpAsPlayed`). Absent while none is. */
  usedUp?: CardUid[];
  /** The health the attack being made on you has taken so far; absent outside an enemy's move. */
  tookFromYou?: number;
};

/** The turn state every player turn starts with (rule 24). */
export function freshTurnState(): TurnState {
  return { spendDelta: 0, bothPlayed: [], bothPaired: [], bothDead: [], placed: false, played: 0, nextPlayHasBoth: false, pooledWilds: null, drinksPlayed: 0, drunkRead: 0 };
}

// Resolution as data (bible part 3 section 2: "A choice that pauses an effect ... is stored as data").

/** What started an effect. Rule 64: `attack` marks damage that is an attack. */
export type EffectSource =
  | { readonly src: "card"; readonly card: CardUid; readonly attack: boolean }
  | { readonly src: "habit"; readonly card: CardUid }
  | { readonly src: "relic"; readonly relic: RelicId }
  | { readonly src: "enemy"; readonly enemy: EnemyUid }
  | { readonly src: "scene" }
  | { readonly src: "step"; readonly step: StepKey }
  | { readonly src: "optional"; readonly step: StepKey }
  | { readonly src: "rival" }
  | { readonly src: "case" }
  /**
   * A module's own effect (ask beast T7-pen-source: the scarecrow's Fright took a foe's nerve through loseHp with no
   * source, and the narration said "loses 1 to Bleeding"): its id; the narration names it by `Mechanic.cause`.
   */
  | { readonly src: "module"; readonly id: MechanicId };

/** Stacks of a status on a unit that one source put on (`Tuning.tickCredit`): what its ticks are credited to. */
export type StatusLot = { readonly by: EffectSource; n: number };

/** The thing a trigger's event touched. */
export type Subject =
  | { readonly subj: "player" }
  | { readonly subj: "enemy"; readonly uid: EnemyUid }
  | { readonly subj: "card"; readonly uid: CardUid };

export type EffectCtx = {
  readonly source: EffectSource;
  /** The enemy chosen when the card was played (rule 71), or null. */
  readonly target: EnemyUid | null;
  /** What else the play named, in the defining module's text (actions.ts `play.how`). Absent: nothing. */
  readonly how?: string;
  readonly subject: Subject | null;
  /** Rule 94: whether the played card was Paired as it left the hand. */
  readonly paired: boolean;
  /** Rule 167: this play of an Attack card misses, so its damage deals nothing and the rest of its text happens. Absent otherwise. */
  readonly misses?: true;
  /** It cost nothing as it was played, whatever made it so: a room may ask something for that. Absent of one that cost energy, and of a favor. */
  readonly free?: true;
  /** With `misses`: its damage lands on every enemy instead, so many times over (`drunkSweep`). Absent: it lands on nobody. */
  readonly sweeps?: 1 | 2;
  /**
   * It is read in the hands of somebody who plays it at you (ops/playsYours.ts): nobody is about to attack him, so what
   * counts blows to come counts none, `dealt` is what this card's own hits have dealt you so far, and `grit` the Grit of
   * whoever plays it, which the card reads for yours. Absent otherwise.
   */
  readonly his?: { readonly dealt: number; readonly grit: number };
  /**
   * Rule 70 where the game re-aims (Tuning.repeatHitsRetarget): a hit of a damage part on all enemies, or on any enemy
   * but the chosen one, aimed at one of them (`target`), so it is not re-aimed once that enemy is gone. Absent otherwise,
   * and always where the game does not re-aim.
   */
  readonly fixedAim?: true;
  /**
   * On a `cardSpent` trigger's frame, the symbols the card was spent with (rule 21 step 1; V34c's 1 wild for a card with
   * dead symbols), which a `subjectHas` condition reads (form F2). Absent elsewhere.
   */
  readonly shows?: readonly CardSymbol[];
  /** The cards that lay on each side of this one as it was played, the nearest first, for a card that asks for them (`spendBeside`). Absent otherwise. */
  readonly beside?: { readonly left: readonly CardUid[]; readonly right: readonly CardUid[] };
};

/** One effect part-way through. `next` is the index of the next operation. */
export type Frame = {
  readonly effect: Effect;
  next: number;
  readonly ctx: EffectCtx;
  /** What the engine does when this frame finishes: a played card moves on (rule 16), or the turn has begun (`hooks.turnBegun`). */
  readonly done: { readonly done: "cardPlayed"; readonly card: CardUid } | { readonly done: "turnBegun" } | null;
  /**
   * A trigger's frame: its condition is read when the frame starts, after the
   * triggers before it on the same hook have run (rule 13: relics in the order
   * you got them), and the frame is dropped if it fails. Cleared once read.
   */
  gate?: { readonly when: Condition | null; readonly by: TriggerSource; readonly on: Trigger["on"] };
};

/**
 * A choice that pauses an effect. Rules 86-90: a scry shows the window (still
 * in `piles.window`) with the cards it `revealed`, in the order revealed, and
 * waits for one answer that arranges them all; `shuffledAt` is the index in
 * `revealed` of the first card revealed after the scry shuffled the discard
 * pile in (rule 90), or null. V12: `remaining` cards of the hand still to put
 * on top of the draw pile. V13: up to `remaining` more cards of the hand to
 * Exhaust, or, where a module's word asked (`by`), to hand to that module (mechanic.ts `handChoice`), one of `cards`
 * where it names them; with `steps` it asks for no card but for symbols off the case, a step named once for each that can
 * be taken off it. With `marked` a card chosen is only marked, in that order, and may be taken back: they are taken together as
 * the choice is done, and none before. A scry with
 * `take` (ask pelagic, 2026-12-21, the owner: "always show them the next 3 cards and then let them pick one") takes the
 * one card of its answer into the hand: its game puts it there, and says where the others go.
 */
export type Choice =
  | { readonly choice: "scryPlace"; readonly revealed: readonly CardUid[]; readonly shuffledAt: number | null; readonly take?: 1 }
  | { readonly choice: "topdeck"; readonly remaining: number }
  | { readonly choice: "exhaustFromHand"; readonly remaining: number; readonly by?: ModuleWord; readonly must?: true; readonly cards?: readonly CardUid[]; readonly steps?: readonly StepKey[]; readonly marked?: readonly CardUid[] }
  | ListChoice;

/** Cards of a list, one at a time, as the module whose word asked says (engine/pick.ts). */
export type ListChoice = {
  readonly choice: "fromList";
  readonly by: ModuleWord;
  /** The word's number, as the card prints it. */
  readonly n: number;
  readonly taken: number;
  /** Cards laid out for this list alone, in no pile: each not taken goes with it. */
  readonly laid: readonly CardUid[];
  /** The play that waits for the first card taken: nothing of it has happened. Absent once the card is played. */
  readonly play?: { readonly card: CardUid; readonly target: EnemyUid | null; readonly how?: string };
};

/** A module's word that asks for cards: the module, and the word its card said to it. */
export type ModuleWord = { readonly id: MechanicId; readonly ev: string };

/** What counts twice on the case the turn after you slept on it: the symbols on the cards you spend, or every wild and Fill besides. */
export type CountsTwice = "symbols" | "all";

/** V11: an effect stored to happen at the end of rule 13 on `turn`. */
/**
 * `turns`: how many turns it still happens on, 1 where absent. `target`: the enemy its card was played on, where the
 * effect names one. `open`: its numbers are read as this turn ends (ops.ts `DelayOp`).
 */
export type DelayedEffect = { readonly effect: Effect; readonly source: EffectSource; readonly turn: number; readonly turns?: number; readonly target?: EnemyUid; readonly open?: true };

/** A paused resolution: the open choice and the frames to resume, top of the stack last. */
export type Pending = { readonly choice: Choice; readonly stack: Frame[] };

/** A fight. A field that goes from here is named in tunings.ts `asKeptNow`, or the runs saved with it lose their UNDO. */
export type EncounterState = {
  readonly key: EncounterKey;
  /**
   * Where the game credits ticks (`Tuning.tickCredit` "stacks"): each unit's stacks of each damage-over-time status, by
   * the source that put them on, keyed "player" or the enemy's uid. Absent otherwise.
   */
  lots?: Record<string, Record<string, StatusLot[]>>;
  readonly caseId: CaseId;
  readonly tier: CaseTier;
  /** Rules 118, 148: the harder version of a soured lead, which pays no card. */
  readonly soured: boolean;
  /** The kind of lead that brought you here; it says what the case pays. */
  readonly job?: DealtJob;
  /** Rule 12. */
  turn: number;
  phase: "player" | "enemy";
  /** Set the moment the encounter ends (rules 39, 69); `step` then leaves the encounter screen. */
  outcome: "victory" | "loss" | null;
  player: PlayerCombat;
  piles: Piles;
  /** Rule 46: the row, left to right. */
  enemies: EnemyState[];
  /** Drink cards whose play has finished this encounter. Absent for none. */
  drinks?: number;
  /** How often each card that counts its own plays (the `timesPlayed` count) has been played this encounter, by card. Absent for none. */
  timesPlayed?: Readonly<Record<string, number>>;
  /** The cards spent last turn, in the order spent (the `takeBack` operation). Absent for none. */
  spentLast?: readonly CardUid[];
  /** How much of last turn's spend limit was left and is kept for this one (the `roomCarry` rule), as the turn goes over. Absent for none. */
  roomLeft?: number;
  /** You ended the last turn as the `sleepOn` operation asks, and this is what counts twice in the next, as the turn goes over. Absent where you did not. */
  sleptOn?: CountsTwice;
  /** A card has called the last wave in once more, with nobody left to come (ops.ts `CallOp.again`). Absent until one has. */
  calledAgain?: true;
  /** The symbols each thing in play that waits for a first one (the `symbolSpent` hook) has had, by Habit card or relic. Absent for none. */
  symbolsSeen?: Readonly<Record<string, readonly Sym[]>>;
  /** What blows took of you and you do not feel yet (engine/late.ts): `due` comes off your health as this turn ends, `waits` as the next one does. Absent for none. */
  late?: { readonly due: number; readonly waits: number };
  /** The symbols you spent that fitted nothing and made no wild yet (`misfitsMatch`): one at most, between two placements. Absent for none. */
  misfits?: number;
  /** Those lying where they fell, who will get up (engine/down.ts); absent until somebody has. */
  down?: DownState[];
  /** The favors still to be thrown in this fight, and the card each is thrown as (engine/favors.ts); absent when nobody owes you one. */
  rack?: { readonly favor: FavorId; readonly card: CardUid }[];
  /** Won, it leads on to the fight its case names (content CaseDef `leadsOn`): at once, or he is asked first (`RunState.onward`). Absent: it closes and pays. */
  onward?: "now" | "asked";
  /** The case closes and pays nothing (`getOut`, or a rival who got there first); absent otherwise. */
  unpaid?: true;
  /** Relics somebody here has tagged (ops.ts TagOp), in the order tagged: off for this fight. Absent: none. */
  tagged?: RelicId[];
  /** Habits in play that happen twice (the `twice` operation), as if you had played two of each. Absent: none. */
  habitsTwice?: readonly CardUid[];
  /** Cards of yours that somebody holds, in the order taken (engine/taken.ts): in no pile until they come back. Absent until one is. */
  taken?: { readonly card: CardUid; readonly by: EnemyUid; /** He took it to keep: it leaves the deck as the case closes. */ readonly keeps?: true }[];
  /** Cuffs closed on you (ops.ts CuffOp); the second ends the fight. Absent: none. */
  cuffs?: number;
  /** It takes no day: the morning it began on goes on after it (content `CallerGift` tonight). */
  tonight?: true;
  /** You have been hit this case, and what waited for the first hit has happened (the `firstHit` hook). Absent before that, and where nothing waits. */
  wasHit?: true;
  /** Your turn is over with every step filled: those who had a blow ready land it, and the case closes (content CaseDef `lastBlows`). Absent before that. */
  closing?: true;
  /** The fight cost you a day: you wake with so much more health. */
  lostDay?: { heals: number };
  /** Every enemy's origin in the order they arrived, the defeated included: an enemy's uid is its place here, from 1. */
  arrived: EnemyOrigin[];
  /** Whoever was pinned and has just gone, and his wilds, which the case places once the steps his going fills are filled (the case's settle). Absent for none. */
  pinsDue?: { readonly enemy: EnemyUid; readonly n: number }[];
  /** Rule 35: every enemy defeated so far (rule 58: a fled one included), in order, so a Defeat step fills on a kill made before it became current. */
  defeated: { readonly enemy: EnemyId; readonly cast: string | null; readonly caged?: EnemyUid; /** He walked out on his own feet. */ readonly left?: true; /** And had been put down before that, and got up. */ readonly fell?: true }[];
  scene: SceneState;
  /** Rules 176-182: the case's later waves, in the case's order. */
  waves: WaveState[];
  progress: CaseProgress;
  stage: StageState;
  swaps: ActiveSwap[];
  turnState: TurnState;
  /** Spend limit changes that last the encounter (`spendLimit` with lasts: "encounter"). */
  encounterSpendDelta: number;
  /** The case pays no relic as it closes: whoever it says to spare went down (content CaseDef `spare`). Absent: it pays. */
  noRelic?: true;
  /** How many times over it pays its coin, as the map said it (`Mechanic.run.coinTimes`). Absent: once. */
  coinTimes?: number;
  /** Gold paid in this encounter, to an enemy (engine/answer.ts) or onto the case. Absent while none is. */
  goldPaid?: number;
  /** The cards of the deck this fight is played without (content CaseDef.dealt). Absent where all are in it. */
  undealt?: readonly CardUid[];
  /** Symbols bought with your own health in this fight: each costs more than the one before it. */
  pints?: number;
  /** How often each enemy has been paid off this encounter (engine/answer.ts), by uid, for a price that grows. Absent while none has. */
  paidOff?: Readonly<Record<EnemyUid, number>>;
  /** How often you have spent a card on each to hold him, by the `bribe` rule. Absent: nobody. */
  bribed?: Readonly<Record<EnemyUid, number>>;
  /** Cards spent so far, for the `spentThisEncounter` count. Absent while none is. */
  spent?: number;
  /** Shuffles so far, for the shuffle roll key. */
  shuffles: number;
  /** Cards scries have revealed this encounter (rule 86), for the `scriedThisEncounter` count (Paper Trail). */
  scried: number;
  /** Granted by `reward` operations (and modules as the fight closes), paid out when the case closes. */
  bonusRewards: RewardGrant[];
  /** Each module's state in this fight (mechanic.ts), by module id; absent when no module keeps any. */
  mech?: Record<MechanicId, Json>;
  /**
   * How many times each module has held a cleared room open in this fight (mechanic.ts `cleared`, X4c), by module id;
   * absent until one has. Replaced whole on each change, never changed in place.
   */
  held?: Readonly<Record<MechanicId, number>>;
  /** V11: effects that happen next turn, in the order stored. Lost if the encounter ends first. */
  delayed: DelayedEffect[];
  pending: Pending | null;
};

// ---------------------------------------------------------------------------
// Screens

/** A card offered, at its tier (CardInstance.tier). */
export type CardOffer = { readonly card: CardId; readonly tier: number };

/** A card of a card choice. `partner`: the card that comes with it (content `FirstChoice.partners`), both in one take. */
export type RewardOffer = CardOffer & { readonly partner?: CardOffer };

/** The cards one take gives: the card offered, and its partner where it has one. Reads an offer of the state or of the view. */
export const cardsTaken = <T extends object>(offer: T & { readonly partner?: T }): readonly T[] => (offer.partner === undefined ? [offer] : [offer, offer.partner]);

/** Rule 96 / 101: a choice to make after closing a case, with what it offers. */
export type RewardChoice =
  /** `take`: an elite's take (rule 100's second card choice, its grant's from the case's close), named on screen. */
  /** `picks`: how many of the cards may still be taken, where it is more than one. `all`: one take takes them all (`Economy` "wholeOffer"). `any`: as many as he likes may be taken, one after another, till he goes on, and so many are (`Economy` "anyOffered"). `own`: the cards shown are the run's own, by uid; the one taken stays and the rest go (`Content.carves`). */
  | { readonly choice: "card"; readonly options: readonly RewardOffer[]; readonly take?: true; readonly opening?: true; readonly picks?: number; readonly all?: true; readonly any?: number; readonly own?: readonly CardUid[]; /** The optional step paid them. */ readonly beside?: true; /** A page of a draft: none of it may be passed (content `DealRules` opens). */ readonly draft?: true; /** The word they were asked for by (content `Informant`). */ readonly asked?: string }
  /** Rule 100 (ruling 23): an elite case's relic, chosen of `economy.eliteRelicOffer` drawn as rule 100 draws one. */
  /** `picks`: how many of them may still be taken, on a page of a draft (content `DealRules` opens). */
  | { readonly choice: "eliteRelic"; readonly options: readonly RelicId[]; readonly picks?: number; readonly draft?: true }
  | { readonly choice: "bossRelic"; readonly options: readonly RelicId[]; readonly picks?: number; readonly draft?: true }
  /** A prize stop's relics (content `StopDoes` prize): one may be taken, or the choice left (`leaveRelic`). */
  | { readonly choice: "prizeRelic"; readonly options: readonly RelicId[]; readonly opening?: true }
  /** The things a prize stop holds (content `StopDoes` prize `oneOf`), one of which is taken (`takeThing`). */
  | { readonly choice: "thing"; readonly options: readonly ThingOffer[] };

/** A thing a prize stop holds (content `PrizeThing`), its card and its relic dealt; or a lead still to come (`RewardGrant` nextLead). */
export type ThingOffer = Exclude<PrizeThing, { gives: "card" | "relic" }> | { readonly gives: "card"; readonly card: CardOffer } | { readonly gives: "relic"; readonly relic: RelicId } | { readonly gives: "lead"; readonly lead: LeadId };

/**
 * A choice still to come after closing a case, rolled only when it comes up,
 * so what the choices before it gave counts: a relic taken at one changes the
 * card offers after it (V32), and is never offered again.
 */
export type RewardRoll =
  /**
   * `joins`: the case's own card reward, joined to this take as one choice (rule 100; run/economy.ts offerSlots).
   * `cards`: how many the defining module gave the fight's own card reward (mechanic.ts `Mechanic.offer`), before relics.
   */
  | { readonly choice: "card"; readonly key: RngKey; readonly tier: CaseTier | "rare" | "power"; readonly beside?: true; readonly take?: true; readonly joins?: CaseTier; readonly picks?: number; readonly cards?: number; /** So many of them come made better, whatever their own roll said. */ readonly upgraded?: number }
  /** `of`: the fight that pays it, whose own relic is always among them (content `RelicPlace`). */
  | { readonly choice: "eliteRelic"; readonly key: RngKey; readonly more?: number; readonly of?: CaseId }
  | { readonly choice: "bossRelic"; readonly key: RngKey; readonly of?: CaseId }
  /** `of`: these and no others, the ones held already left out. `from`: `count` drawn from these (`StopDoes` prize `relicsOf`). */
  | { readonly choice: "prizeRelic"; readonly key: RngKey; readonly count: number; readonly of?: readonly RelicId[]; readonly from?: readonly RelicId[] }
  /** What the side road held (`MapStop.holds`): this one, to take or leave. */
  | { readonly choice: "roadRelic"; readonly relic: RelicId }
  | { readonly choice: "thing"; readonly key: RngKey; readonly shows: number; readonly of: readonly PrizeThing[] }
  /** So many of the leads still to come (`RewardGrant` nextLead). */
  | { readonly choice: "nextLead"; readonly key: RngKey; readonly from: number }
  /** One of these by name (`RewardGrant` relicOf), those he holds by then left out: no roll. */
  | { readonly choice: "relicOf"; readonly relics: readonly RelicId[] }
  /**
   * A prize stop's stated cards (content `PrizeCard` cards), offered as a card choice as the data lists them. `key`: the
   * roll of each card's tier under `Economy.offerTierByAct` (A4 r2 fixer, 2026-12-19; the second game's LN439); a roll
   * saved before it has none, and its cards arrive at the found tier.
   */
  | { readonly choice: "prizeCards"; readonly cards: readonly CardId[]; readonly key?: RngKey; /** They all come at this tier, whatever their own roll says. */ readonly tier?: number }
  /** What somebody was asked for (content `Informant`), by its word, and how often the run had asked before. */
  | { readonly choice: "asked"; readonly word: string; readonly nth: number }
  /** Work on the deck a case paid (`RewardGrant` deck), done on the study screen, which comes back to these choices. */
  | { readonly choice: "deck"; readonly does: DeckWork; readonly n: number; /** Only these cards. */ readonly of?: readonly CardUid[]; /** The money each costs. */ readonly costs?: number }
  /** Somebody owes you one; past the rack's room, which one goes is picked on the study screen. */
  | { readonly choice: "favor"; readonly favor: FavorId }
  /** A piece for a kit that is full (rule 191): which one stays behind is picked on the study screen. */
  | { readonly choice: "leavePiece"; readonly piece: FoundPiece }
  /** A page of the draft a run under a deal opens with (content `DealRules` opens). */
  | { readonly choice: "draft"; readonly of: "cards" | "relics" | "bossRelics"; readonly page: number }
  /** The run's own first choice (content `FirstChoice`), its cards or its relics, as the data lists them: no roll. */
  | { readonly choice: "opening"; readonly of: "cards" | "relics" };

/** A card for sale at the Fence: what it is, its price, and whether it is sold this visit. */
/** `full`: what it would cost, where it is sold at half price. `with`: the card on its tray, which comes with it (content `FenceDef.trays`). */
export type FenceCard = { readonly offer: CardOffer; readonly price: number; readonly full?: number; readonly with?: CardOffer; sold: boolean };
export type FenceRelic = { readonly relic: RelicId; readonly price: number; readonly full?: number; readonly with?: CardOffer; sold: boolean };

export type FenceStock = {
  cards: FenceCard[];
  /**
   * The second shelf (content `Fence.secondShelf`, LN538): cards only the Fence sells (CardDef `fenceOnly`), so no card
   * is on both shelves. Absent where the game's Fence has none, and in a save written before there was one.
   */
  secondShelf?: FenceCard[];
  relics: FenceRelic[];
  readonly removalPrice: number;
  removalUsed: boolean;
};

export type Screen =
  | { readonly screen: "encounter"; enc: EncounterState }
  /** Days 2-11: follow a lead, go off duty, or walk the beat. */
  | { readonly screen: "board" }
  | {
      readonly screen: "reward";
      /** The choice open now, rolled as it came up; empty once every choice is made. */
      queue: RewardChoice[];
      /** The choices after it, in order (rules 96, 101). */
      later: readonly RewardRoll[];
      /** Rule 96: they join the board once the choices are made. */
      readonly followUps: readonly LeadId[];
      /** Closing a boss case ends the act, or the run after the last act. */
      readonly bossClosed: boolean;
      /** The run's first choice before its first fight (content `FirstChoice` at "start"): once made, day 1 starts. */
      readonly opening?: true;
      /** What somebody gave you at the office, no fight's pay: once chosen, the same morning goes on. */
      readonly stays?: true;
      /** The pay of a fight that took no day (content `CallerGift` tonight): the same morning goes on. */
      readonly tonight?: true;
    }
  | { readonly screen: "fence"; stock: FenceStock }
  /**
   * `back`: opened at a stop that offers one thing or another (run/map.ts choosingAt) with a card to make better; until
   * one is, finishing goes back to the stop's choices (ask only-skating T5-fix-back: a player who opened the fix list to
   * look lost both the fix and the rest). With `then`, the work is one of a stop's things, still
   * open there, and the way back is to them. Absent everywhere else.
   */
  /**
   * `does`: what each pick does to a card in place of Study's upgrade, or "letGo": which of those who owe you one goes,
   * the rack being full, or "leavePiece": which of the full kit's pieces and the new one (`piece`) stays behind.
   * `then`: work a case paid, not a day off; done, the case's other choices come. `costs`: the money each pick costs.
   */
  | { readonly screen: "study"; left: number; back?: true; readonly does?: DeckWork | "letGo" | "leavePiece"; readonly of?: readonly CardUid[]; readonly costs?: number; readonly piece?: FoundPiece; readonly then?: Extract<Screen, { screen: "reward" }> }
  | { readonly screen: "over"; readonly result: "won" | "lost" };

export type ScreenKind = Screen["screen"];

export type GameState = {
  readonly schema: typeof SCHEMA;
  /** Content hash; a replay must match it (bible part 3, Determinism). */
  readonly contentHash: string;
  run: RunState;
  screen: Screen;
};
