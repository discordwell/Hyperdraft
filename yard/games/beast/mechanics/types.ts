// The pen's shapes, shared by the T4 units (the T4 architect, 2026-12-10). `pen` is the defining module and `dare` the
// risk module (docs/yard/beast/mechanic/synthesis.md, sections 2, 5 and 11; the contract is
// docs/yard/harness/X4-contract.md, HR-A's members included). Section numbers below are the synthesis's.
//
// Every state type here is plain JSON: it lives in the save as `enc.mech.pen`, `enc.mech.dare`, `run.mech.pen` and
// `run.mech.dare`. Hooks mutate the state they are given, so a field is not readonly where a hook changes it. An
// enemy's uid is a number in the state (JSON has no brand); a record keyed by a thing is keyed by its uid as text.
//
// Fright is the chassis's health under the game's word (11): a thing's nerve is its max health, the nerve it has left
// is its health. What runs past the nerve is the pen's own count (`PenState.past`, panic), because the chassis holds
// health at 0 (LN36: every scare and every Loud number is the pen's event, the pen lowers health itself through core's
// `loseHp`, so the lab still reads each as health lost, and keeps the rest).
//
// Where a rule needs content data, the data is a module's `mech` entry on a content definition (core's MechData):
// `mech.pen` on a card and an enemy, `mech.dare` on a card. Each module parses it at the boundary (`pen/data.ts`,
// `dare/index.ts`) and its `check` reports what does not parse. A card's act is its faces' operations: core's `block`
// and `draw`, and `{ op: "mech", id: "pen" | "dare", ev, n, target? }` for everything a module does.
//
// Keys keep no word of the title (LN12; test/story.test.ts): no "everybody", no "back".

import type { EnemyUid, Json, Tuning } from "../../../packages/core/src/index.ts";

/** The modules' ids, as the plan names them. */
export const PEN = "pen";
export const DARE = "dare";

// ---- a thing: `mech.pen` on an enemy definition (2.1) -------------------------------------------------------------

/** A thing's class: how hard it is to hold, never how hard it hits (research finding 2). */
export type ThingClass = "safe" | "euclid" | "keter";
export const CLASSES: readonly ThingClass[] = ["safe", "euclid", "keter"];

/**
 * A thing's pen data. Its nerve is the enemy's `hp`. `strain` is what it pushes the bars with (before panic and the
 * prize). `hides`: its intent is hidden until a card is aimed at it (8). `porter`: it has no nerve and is never
 * frightened; it walks into an empty pen held open when nothing else is loose (10.4, promise 21). `rattle`, when given,
 * is the thing's own and overrides its class's (no thing in the probe pack gives one).
 */
export type ThingData = {
  readonly strain: number;
  readonly cls: ThingClass;
  readonly hides?: boolean;
  readonly porter?: boolean;
};

/**
 * A case's pen data (8): `hides`, the enemy ids in its room that hide there. A thing hides where its own data says so
 * or where its case lists it (the coat rack's chair among the coats; content/fights.ts). The integrator, 2026-12-10:
 * the map writes hiders on the case, so the pen reads both places (pen/data.ts `hidersIn`).
 */
export type CaseData = { readonly hides?: readonly string[] };

// ---- a card: its faces' operations, and `mech.pen` on its definition (3) ------------------------------------------

/** The plan's archetypes (7.1): a card's route. Core's `Archetype` names the first game's, so beast's is pen data. */
export type Route = "pot" | "days" | "hype";
export const ROUTES: readonly Route[] = ["pot", "days", "hype"];

/** What a card is for, as section 3 groups it: the starter, a plain find, a route's card, a held door's, variety, a dare. */
export type CardGroup = "starter" | "plain" | Route | "held" | "variety" | "dare";

/**
 * A card's pen data on its definition. `group` is section 3's column; `route` is set for a route's card only (A3 reads
 * it for the archetypes). `loud` repeats the Loud number of the card's `loud` operation at each face, for screens and
 * the check (pen.check holds that the two agree).
 */
export type CardData = {
  readonly group: CardGroup;
  readonly route?: Route;
  readonly loud: { readonly base: number; readonly upgraded: number };
};

/**
 * A card's words to the pen (11.1, "a card's word to it"): the `ev` of `{ op: "mech", id: "pen", ev, n }`.
 * - `aimed` (n 0, target chosen): leads every card aimed at a thing; finds a hider (promise 14) and, with Megaphone
 *   down, frightens the target by his Hype (promise 15). A card with no target never carries it.
 * - `scare` (target chosen): frighten the card's target n.
 * - `loud`: frighten every loose thing n (the card's Loud number; its target too). Always the card's last operation.
 * - `bars`, `days` (only while someone is behind the door, unless `days: "any-pen"`), `pot`, `hype`: add n.
 * - `daysDouble`, `potDouble`: double the count (n 0).
 * - `still` (n 0): nothing rattles this turn (Hold the Door).
 * - `calm` (n 0): everything past its nerve, loose or in the pen, loses its panic and stands at its nerve again (Duck;
 *   T7 r4, LN153: a means every deck holds from the first fight to deal with a thing frightened too far).
 * - `megaphone` (n 0): for the rest of the fight each card aimed at a thing frightens it by his Hype as well.
 * - `chain` (n Fright a thing in the pen): for the rest of the fight each thing that runs in frightens every loose
 *   thing by n for each thing in the pen (the shout whose card is named after the game, 7.4). Both power cards are
 *   used up (`exhaust`); the pen keeps the chain's n.
 * - readers: `barsByHype` (n bars a point of Hype), `barsByHeld` (n bars a thing in the pen), `barsByKinds` (n bars a
 *   different kind in the pen), `drawByHeld` (a card a thing in the pen, at most n), `frightByDays` (every loose
 *   thing, by the days on the door plus n), and on the card's target `frightByPot` (n plus the pot; the pot is not
 *   spent), `frightByHype` (n a point of Hype) and `frightByStatuses` (n for each different status on it).
 */
export type PenCardEv =
  | "aimed" | "scare" | "loud"
  | "bars" | "days" | "pot" | "hype"
  | "daysDouble" | "potDouble" | "still" | "megaphone" | "chain"
  | "barsByHype" | "barsByHeld" | "barsByKinds" | "drawByHeld" | "frightByDays"
  | "frightByPot" | "frightByHype" | "frightByStatuses" | "calm";
export const PEN_CARD_EVS: readonly PenCardEv[] = [
  "aimed", "scare", "loud", "bars", "days", "pot", "hype", "daysDouble", "potDouble", "still", "megaphone", "chain",
  "barsByHype", "barsByHeld", "barsByKinds", "drawByHeld", "frightByDays", "frightByPot", "frightByHype", "frightByStatuses", "calm",
];
/** The events that need the card's target: a card carrying one of them carries `aimed` first (pen.check holds it). */
export const AIMED_EVS: readonly PenCardEv[] = ["aimed", "scare", "frightByPot", "frightByHype", "frightByStatuses"];

/**
 * An enemy's word to the pen (11.1 `enemyOp`): `open` (the Porter's *After you*: the pen bursts now), `cut` (a guard:
 * n bars come down), `shut` (the Hall Monitor: the door is shut at this press, whoever is in).
 */
export type PenEnemyEv = "open" | "cut" | "shut";
export const PEN_ENEMY_EVS: readonly PenEnemyEv[] = ["open", "cut", "shut"];

/** A card's word to the dare (5): `bet`, n the head count the door must shut on by the end of his next turn. */
export type DareCardEv = "bet";

// ---- what the pen's `scales` names (11.1; LN14) -------------------------------------------------------------------

/** The counts a pen card grows with, in `scales`'s words. `plan.scalesSaid` gives each its words on a card. */
export type ScalesCount = "the pot" | "days on the door" | "your Hype" | "things in the pen" | "kinds in the pen";
export const SCALES_COUNTS: readonly ScalesCount[] = ["the pot", "days on the door", "your Hype", "things in the pen", "kinds in the pen"];

// ---- the pen's fight state and run state (2.3 to 2.7, 10.3) -------------------------------------------------------

/** The door's two settings: the end-turn payload (2.4). */
export type Door = "hold" | "shut";
export const DOORS: readonly Door[] = ["hold", "shut"];

/** One cell shut this fight (10.2): its head count, the kinds in it (enemy ids), and the days on its door. */
export type Cell = { readonly heads: number; readonly kinds: readonly string[]; readonly days: number };

export type PenState = {
  /** The open pen's bars. */
  bars: number;
  /** The things behind the door (held), by uid, in the order they ran in. */
  inside: number[];
  /** The days chalked on the door; the fight's tally (4.1). */
  days: number;
  /** The prize in the pot (2.4, 7.1). */
  pot: number;
  /** His Hype (7.1, 7.5): a count only the pen keeps. */
  hype: number;
  /** The powers down for the rest of the fight: Megaphone, and the chain's Fright a thing in the pen (0: not down). */
  megaphone: boolean;
  chain: number;
  /** Hold the Door was played this turn: nothing rattles at the next rattle. */
  still: boolean;
  /** Fright past each thing's nerve, by uid (panic, 2.1): what the chassis's health cannot hold. */
  past: Record<string, number>;
  /** What each thing in the pen took of the prize, by uid (2.4): it does not push with it. */
  took: Record<string, number>;
  /** Hiders a card has been aimed at, by uid (8): their intents show from then on. */
  found: number[];
  /** The things a burst let out at this press, by uid: they act this turn harder by the burst's count (2.4 step 3). */
  riled: number[];
  /** This fight's bursts so far (2.4 step 3; T5 r4 S21, LN43): the k-th lets what it holds out riled by k halves of its hit. */
  bursts: number;
  /** The door an enemy's `shut` set for this press, overriding the payload (the Hall Monitor). */
  forcedShut: boolean;
  /** The cells shut this fight, in order. */
  cells: Cell[];
  /** Trophies that act once a fight (7.3), each true once spent: the Old Padlock's first shut, the Biscuit Tin's first prize, the Bullhorn's first Hype. */
  spent: { padlock: boolean; biscuit: boolean; bullhorn: boolean };
  /** Indoor Voice (7.3): cards played this turn, so the first is quiet. */
  playedThisTurn: number;
  /** The things the fight writes, counted as it starts and as waves come in: `progress`'s denominator. */
  written: number;
};

/** The block (10.3): every cell shut this run. Nothing the Beast shuts comes out of it. */
export type PenRun = { cells: Cell[] };

// ---- the press, a pure function on a port (19.1, 2) ---------------------------------------------------------------

/** A thing as the press reads it. `fright` is its nerve less the nerve it has left, plus `past`. */
export type ThingView = {
  readonly uid: number;
  readonly enemy: string;
  readonly nerve: number;
  readonly fright: number;
  readonly strain: number;
  readonly cls: ThingClass;
  readonly porter: boolean;
};

/**
 * The press's port onto the fight: the one way the press, the rattle and the scarecrow read and write the encounter.
 * The pen module gives the real port over core's verbs (`pen/port.ts`); the press unit's tests give a fake one.
 */
export type PressPort = {
  /** The things on the board, loose and held alike, in board order. */
  readonly things: () => readonly ThingView[];
  /** Lower a thing's nerve left by n through the chassis (core `loseHp`), at most to 0; returns what it took. */
  readonly loseNerve: (uid: number, n: number) => number;
  /** Raise a thing's nerve left to `left` (a burst's half nerve: core `healEnemy`). */
  readonly restoreNerve: (uid: number, left: number) => void;
  /** The held lose their next move (core `hesitate`). */
  readonly hold: (uid: number) => void;
  /**
   * A burst riles a thing for the things' turn: each of its hits lands harder by `halves` halves of its shown hit (the
   * pack's `riled` status): one half at a fight's first burst, two at its second, and one more at each after (S21).
   */
  readonly rile: (uid: number, halves: number) => void;
  /** Set each thing's Shaken from its Fright (2.1): on at half its nerve or more, off below. */
  readonly shake: (uid: number, on: boolean) => void;
  /** Cage these things as one batch before one settle (core `defeatEnemies(es, uids, "caged")`). */
  readonly cage: (uids: readonly number[]) => void;
  /**
   * A public event of the pen (`emitMech`, with `about.foe` where a thing is named). `by` names the trophy that changed
   * the number the event tells, so its line names it (T5 r4, S25); it changes the words alone.
   */
  readonly emit: (ev: PenEvent, n: number, foe?: number, by?: TrophyKey) => void;
};

/**
 * The pen's public events (11.1): what the risk module hears, the narration tells and `endTurnPlan` carries. `paid` (n
 * the cells' pay) is told as a fight under Mixed Bag closes, before the gold.
 */
export type PenEvent =
  | "ran" | "lured" | "locked" | "burst" | "shut" | "held" | "short" | "rattled" | "chalked" | "walked" | "cut" | "sagged" | "cheered"
  | "panicked" | "forced" | "barsUp" | "daysUp" | "potUp" | "hypeUp" | "megaphone" | "chain" | "still" | "scared" | "hushed" | "found" | "paid"
  | "calmed";
export const PEN_EVENTS: readonly PenEvent[] = [
  "ran", "lured", "locked", "burst", "shut", "held", "short", "rattled", "chalked", "walked", "cut", "sagged", "cheered",
  "panicked", "forced", "barsUp", "daysUp", "potUp", "hypeUp", "megaphone", "chain", "still", "scared", "hushed", "found", "paid",
  "calmed",
];

/**
 * What one press did, for tests and the forecast: the runners, a lock, a burst's let-out, a cell, the held, and whether
 * the pen was short and unburst (The One with the High Ceiling): then nothing in it is held, and each keeps its move.
 */
export type PressResult = {
  readonly ran: readonly number[];
  readonly lured: readonly { readonly uid: number; readonly took: number }[];
  readonly locked: boolean;
  readonly burst: readonly number[];
  readonly cell: readonly number[];
  readonly held: readonly number[];
  readonly short: boolean;
};

/**
 * What the run's trophies change in the press and the rattle (7.3), read by the pen from `es.run.relics` at each call:
 * The One with the High Ceiling (the pen never bursts; what the bars cannot hold stays in, keeps its move and rattles
 * twice as hard, a short pen cannot be shut, and when the rattle has taken the last bar, or a short pen has none,
 * everything in it walks out calmed as a burst lets things out, `PenTuning.burst`); The Old Padlock
 * (the first door shut each fight leaves its bars standing); the Tally Stick (each thing shut in leaves days on the next
 * door by its class, `PenTuning.tallyStick`); Indoor Voice's price (`louder`: his last card each turn is
 * `PenTuning.indoorLast` louder, so every loose thing takes that Fright as the press begins; 0 without the trophy or on
 * a turn he played no card), and its other half (`hushFirst`: no card is played yet this turn, so the next is quiet;
 * the press reads nothing of it, the screen says it: T5 r3, N2).
 */
export type PressRules = { readonly ceiling: boolean; readonly padlock: boolean; readonly tallyStick: boolean; readonly louder: number; readonly hushFirst: boolean };
export const NO_TROPHIES: PressRules = { ceiling: false, padlock: false, tallyStick: false, louder: 0, hushFirst: false };

/** The press (2.4): the run, the hundred days, hold or burst, shut or held. Mutates `pen`; writes the fight only through `port`. */
export type PressFn = (pen: PenState, door: Door, port: PressPort, t: PenTuning, r: PressRules) => PressResult;

// ---- the dare's fight state and run state (5, 11.2) ---------------------------------------------------------------

/** One open dare: the head count it bets on, the turn it is judged at the end of, its forfeit and its prize. */
export type OpenDare = { readonly bet: number; readonly by: number; readonly forfeit: number; readonly pays: number; readonly card: number };

export type DareState = {
  open: OpenDare[];
  /**
   * The biggest head count one shut door caught at the last press heard (the heard `shut` events). That press came after
   * every dare that is due at the next one, so one number covers them all.
   */
  bestShut: number;
  /** Forfeits booked: each lands at the start of turn `at`. */
  due: { readonly at: number; readonly n: number }[];
  /** The Stunt Mat (5) has taken a forfeit this fight: it takes only the first. */
  mat: boolean;
};

/** What the run owes: forfeits of dares lost as a room cleared, landing at the next fight's first turn. */
export type DareRun = { owed: number[] };

// ---- tuning: `content.tuning.mech.pen` and `content.tuning.mech.dare` ---------------------------------------------

/**
 * The pen's numbers and switches at the synthesis's draft numbers. Each switch names a fork's arm or a rule's other
 * way (14.4, 22): a variant file or an override reaches each by path (`tuning.mech.pen.hand`).
 */
export type PenTuning = {
  /** The rattle by class (2.1; fork `rattle`). */
  readonly rattle: Readonly<Record<ThingClass, number>>;
  /** The scarecrow (2.6): Fright on each loose thing for each thing in the pen, at a turn's start. */
  readonly scarecrow: number;
  /** LN7, as given: a door with this many days locks by itself (4.1). Its comment in pen/tuning.ts is the owner's row. */
  readonly hundred: number;
  /** As given, or the variant with no lock (4.2; fork `hundred-days`). */
  readonly hundredDays: "as-given" | "count-up";
  /** The variant: a bar that rattling cannot take for every this many days. */
  readonly countUpEvery: number;
  /**
   * A burst (2.4 step 3; fork `burst`): things fall to half their nerve; stay as frightened as they were; a quarter
   * braver; or spend only their Fright past the nerve, back at it (T7 r4, LN156's second arm).
   */
  readonly burst: "half" | "stays" | "braver" | "spent";
  /** A thing at this share of its nerve or more is Shaken (bps of nerve; 2.1). */
  readonly shakenAt: number;
  /** The hand (2.2): half the deck by count, or the chassis's five. */
  readonly hand: "half" | "five";
  /** The fewest cards a hand of half the deck draws. */
  readonly handLeast: number;
  /** Panic (2.1, round 3): Fright past the nerve is pushed with; off is round 2's rule. */
  readonly panic: "on" | "off";
  /** What a thing takes of the prize it does not push with (2.4, round 3); "pushes" is round 2's rule. */
  readonly prize: "not-pushed" | "pushes";
  /** What the pot brings in takes its share (round 2); "stays" is round 1's. */
  readonly pot: "taken" | "stays";
  /** A day card chalks only while someone is behind the door (round 2); "any-pen" is round 1's. */
  readonly days: "held" | "any-pen";
  /** Megaphone works through a card aimed at a thing; or any card, at the thing nearest its nerve (fork `megaphone`). */
  readonly megaphone: "aimed" | "nearest";
  /** Hiders hide until a card is aimed at them; or nothing hides (fork `hidden`). */
  readonly hidden: "found-by-aim" | "none";
  /** Every thing's strain, in bps of its data's (fork `strain`'s first axis). */
  readonly strainBps: number;
  /** The first hand holds a quiet Block card when the deck has one (promise 13). */
  readonly firstHandBlock: boolean;
  /** The Tally Stick (7.3): days a thing shut in leaves on the next door, by its class. */
  readonly tallyStick: Readonly<Record<ThingClass, number>>;
  /** Indoor Voice's price (7.3): his first card each turn is quiet, and his last is this much louder. */
  readonly indoorLast: number;
  /**
   * What an empty pen's bars do as the things' turn ends (LN37 (1); T5 r2): "stand" (round 3's: nothing takes a bar
   * from an empty pen, so bars pile with no top); "sag" (an empty pen loses half its bars, rounded up); "knocked" (each
   * loose thing knocks its class's rattle off an empty pen). Hold the Door's still stops it as it stops the rattle.
   */
  readonly openBars: "stand" | "sag" | "knocked";
};

/** The dare's numbers (5; fork `dare`). */
export type DareTuning = {
  /** A lost dare's forfeit, in health. */
  readonly forfeit: number;
  /** What each dare already open adds to a new one's forfeit. */
  readonly step: number;
  /** Prize money a won dare pays for each head of its bet. */
  readonly paysPerHead: number;
  /** A dare bet by card and paid in money; or draft-1's: two shut in for every dare, paid in two cards (fork `dare`). */
  readonly rule: "by-card" | "two-for-cards";
};

/** The relic ids the modules read (7.3, 5): each is the pack's relic of that key under the pack's prefix. */
export type TrophyKey =
  | "ceiling" | "indoor" | "padlock" | "tally_stick" | "biscuit" | "bullhorn" | "stunt_mat" | "double" | "pleaser" | "mixed_bag";
export const TROPHY_KEYS: readonly TrophyKey[] = ["ceiling", "indoor", "padlock", "tally_stick", "biscuit", "bullhorn", "stunt_mat", "double", "pleaser", "mixed_bag"];

/** The content's tuning with the modules' numbers under `mech` (core's `Tuning` has no `mech` field). */
export type BeastTuning = Tuning & { readonly mech: { readonly pen: PenTuning; readonly dare: DareTuning } };

/** A thing's uid as the state keys it. */
export const key = (uid: EnemyUid | number): string => String(uid);

/** Plain JSON, checked at compile time: every state type above must be assignable to it. */
export type IsJson<T extends Json> = T;
export type _PenStateIsJson = IsJson<PenState>;
export type _PenRunIsJson = IsJson<PenRun>;
export type _DareStateIsJson = IsJson<DareState>;
export type _DareRunIsJson = IsJson<DareRun>;
