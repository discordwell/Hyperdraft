// The line's and the debt's shapes, shared by the T4 units (the T4 architect, round 1, 2026-12-13). `line` is the
// defining module and `debt` the risk module (docs/yard/only-skating/mechanic/synthesis.md, sections 2, 3, 5, 11 and
// 13; the contract is docs/yard/harness/X4-contract.md). Section numbers below are the synthesis's.
//
// Every state type here is plain JSON: it lives in the save as `enc.mech.line`, `enc.mech.debt` and `run.mech.debt`
// (the line keeps no run state). Hooks mutate the state they are given, so a field is not readonly where a hook
// changes it. A card's or a foe's uid is a number in the state (JSON has no brand).
//
// Where a rule needs content data, the data is the module's `mech` entry on a content definition (core's MechData):
// `mech.line` on a card, an enemy and a case; `mech.debt` on an enemy (a Bailiff). The line parses it at the boundary
// (`line/data.ts`) and its `check` reports what does not parse. Every card of the game but the two plain cover cards
// (Brace, Lockdown) carries `mech.line`, so the line words it (`cardText`) and states what it grows with (`scales`).
//
// The debt reads the line's state (it may read anything public) and never writes it (L62, promise 18). The line reads
// the debt's state for the gifts it changes (Air, Grip), for Owe It, Cracked Deck and Hook Bearings, through
// `debt/public.ts` alone.

import type { Json, Tuning } from "../../../packages/core/src/index.ts";
import type { PartyId, SpotShape } from "../bible/story.ts";

export type { PartyId, SpotShape };

/** The modules' ids, as the plan names them. */
export const LINE = "line";
export const DEBT = "debt";

/** A face's value at each tier the game has: index 0 is tier 0 (the chassis's `base`), index 1 a fixed card (`upgraded`; topTier 1). */
export type ByTier<T> = readonly [T, T];

// ---- tricks (2.2) ----------------------------------------------------------------------------------------------------

/** A trick's kind. A trick with none is plain, and plain is not a kind (2.2). The starter's tricks are plain. */
export type TrickKind = "flip" | "grind" | "grab" | "spin";
export const TRICK_KINDS: readonly TrickKind[] = ["flip", "grind", "grab", "spin"];

/** The kind a spot's shape favours (2.2, "The spot"): a trick of it adds `spotBonus` more while the spot is open. */
export const SPOT_KIND: Readonly<Record<SpotShape, TrickKind>> = {
  stairs: "flip",
  gap: "flip",
  rail: "grind",
  ledges: "grind",
  bowl: "spin",
  ramp: "spin",
  floor: "grab",
};

/**
 * What a reader counts, as the line lands (2.2, promise 4): the whole line, every trick played before and after the
 * reader, this turn and on every turn the line has ridden.
 * - `grinds`, `flips`: tricks of that kind in the line (Pop Out, Roll Away);
 * - `ridden`: the turns the line has ridden (Hang On; T5 closed fork hold-reader on its cut, and Hang On reads the ride
 *   that Crooked Grind, Trench Wheels and Air read beside it);
 * - `spinning`: whether the line holds a half turn (Late Flip: "5 more if the line is spinning");
 * - `kinds`: kinds of trick in the line (Mixtape);
 * - `bails`: whether the line has bailed this fight (Everybody Falls);
 * - `gifts`: gifts of the gods she holds, one whose Bailiff stands among them (Owe It, read from `mechanics/state.ts`).
 */
export type LineCount = "grinds" | "flips" | "ridden" | "spinning" | "kinds" | "bails" | "gifts";
export const LINE_COUNTS: readonly LineCount[] = ["grinds", "flips", "ridden", "spinning", "kinds", "bails", "gifts"];

/** A reader whose count pays once when it is above 0 ("5 more if the line is spinning"); the rest pay `per` for each. */
export const READS_IF: Readonly<Record<LineCount, boolean>> = {
  grinds: false,
  flips: false,
  ridden: false,
  spinning: true,
  kinds: false,
  bails: true,
  gifts: false,
};

/**
 * What each count is called by the line's `scales` (13.7; `mechanic.scales-said` reads them against `plan.scalesSaid`).
 * A card whose words say a count states it, and states no other (B5.24-scales-said).
 */
export const SCALE_COUNTS: Readonly<Record<LineCount, string>> = {
  grinds: "grinds in the line",
  flips: "flips in the line",
  ridden: "turns the line has ridden",
  spinning: "spin in the line",
  kinds: "kinds of trick in the line",
  bails: "bails this fight",
  gifts: "gifts you have",
};
export type ScaleCount = (typeof SCALE_COUNTS)[LineCount];

/** A reader on a trick: the count, and what it adds for each (or once, `READS_IF`) at each tier. A fix adds 1 to `per`. */
export type Reader = { readonly count: LineCount; readonly per: ByTier<number> };

/**
 * What a card does to the line or the debt beside its trick and its core operations (section 8):
 * - `windUp`: "If the line has a spin trick when it lands, it turns a half turn more";
 * - `bailOut`: "Take half the line out as Block" (needs a line: `canPlay`);
 * - `scout`: "Look at the top 3 of your draw pile, take the best. If you scouted already this turn, take all 3" (L26,
 *   fork scout-twice);
 * - `drawIfRidden`: "If the line has ridden, draw 1" (Crooked Grind);
 * - `owe`: "You owe one more debt", the debt's card operation (Ask Them, Borrowed Air).
 */
export type CardAct = "windUp" | "bailOut" | "scout" | "drawIfRidden" | "owe";

/**
 * A card's line data, `mech.line` on its definition (section 8). `key` is the card's kind (content/keys.ts `CardKey`):
 * the line reads a card by its key, never by its name. `trick`: its words begin "+N to the line" and it joins the line
 * (`adds` is N at each tier). `half`: the half turns it winds. `hold`: the Hold it gives the line. Its Block, draw,
 * energy and the status it puts on a foe are core operations on its face, beside its one `mech` operation.
 */
export type CardLine = {
  readonly key: string;
  readonly trick: boolean;
  readonly kind: TrickKind | null;
  readonly adds: ByTier<number>;
  readonly half?: number;
  readonly hold?: number;
  readonly reader?: Reader;
  readonly acts?: readonly CardAct[];
};

// ---- foes and fights (4.1) ---------------------------------------------------------------------------------------------

/**
 * A foe's word to the line, the operation `{ op: "mech", id: "line", ev, n }` in its intent (4.1; `line/foes.ts`
 * `enemyOp`). Each is done by the line, on the line's own state or through core's verbs:
 * - `polish` (the Attendants): a riding line loses its last `n` tricks;
 * - `rope` (the Attendants): Roped, no grinds this turn, and the spot is closed until that Attendant falls;
 * - `grab` (the Greedyguts, the Cook): Grabbed, she cannot ride and lands only on the grabber;
 * - `whistle` (the Provosts): Whistled, she cannot ride next turn;
 * - `mark` (the Huntsman): his net falls on a riding line of `n` or more;
 * - `fee` (the Licensed): `n` coin for every turn her line rides (core `gainGold`);
 * - `heave` (Lord Alabaster): a riding line loses `n` tricks;
 * - `sand` (Lord Alabaster): `n` off her next landing;
 * - `eat` (the Teeming): the spot is closed for the fight;
 * - `seize` (the Wrights): a trick of her discard pile is held by that Wright until he falls;
 * - `penance` (the Sisters): this act hits `n` more for each trick she played last turn (its intent shows the sum);
 * - `load` (the Pay Wagon): `n` of her coin into its strongbox, and its cannon 1 more for each 5 in it;
 * - `wages` (the Pay Wagon): it pays `n` of its own health for each foe its act called in (core `loseHp`).
 */
export type LineFoeEv = "polish" | "rope" | "grab" | "whistle" | "mark" | "fee" | "heave" | "sand" | "eat" | "seize" | "penance" | "load" | "squeeze" | "wages";
export const LINE_FOE_EVS: readonly LineFoeEv[] = ["polish", "rope", "grab", "whistle", "mark", "fee", "heave", "sand", "eat", "seize", "penance", "load", "squeeze", "wages"];

/**
 * A foe's word to the debt (`debt/fight.ts` `enemyOp`):
 * - `push` (the Owing): she owes one more debt unless she landed on that foe this turn;
 * - `sign` (the Oathless): Sign Here into her hand for the fight (core `addCard`, temporary; 11.3 item 8).
 */
export type DebtFoeEv = "push" | "sign";
export const DEBT_FOE_EVS: readonly DebtFoeEv[] = ["push", "sign"];

/**
 * A hit word on a foe's `attack` operation (core `AttackOp.flags`), read by the modules' `beforeBlock` and worded by
 * `hitWords`:
 * - `cue` (the Mummers): bails a riding line through Block; Hold saves it, as Marble Bearings saves a fight's first bail;
 * - `loot` (the Levy, the Licensed, the Pay Wagon): what passes her Block also takes that much coin (ask T1-threat-loot);
 * - `example` (the Provosts): a bail in front of this foe costs her `LineTuning.exampleCost` more.
 */
export type HitFlag = "cue" | "loot" | "example";
export const HIT_FLAGS: readonly HitFlag[] = ["cue", "loot", "example"];

/** A foe's line data, `mech.line` on its definition: its party (the story's `parties`), and what it is in the debt's rules. */
export type FoeLine = { readonly party: PartyId; readonly role?: "bailiff" | "boss" };

/** A fight's line data, `mech.line` on its case: the spot's shape (the story's `page`). Its party and spot marks are the case's `marks` (LN361). */
export type CaseLine = { readonly spot: SpotShape };

// ---- the line's fight state (2.1 to 2.4; 11.1) --------------------------------------------------------------------------

/** One trick in the line: its card, its key and tier, and its kind and number as it was played. A reader is counted at the landing. */
export type LineTrick = {
  readonly uid: number;
  readonly key: string;
  readonly tier: number;
  readonly kind: TrickKind | null;
  /** What it adds, its spot bonus and its parts' bonuses included, as played. */
  readonly adds: number;
};

/** What the line's step decided of a hit on her before Block, done after the hit (T5 r2, looker-screen S2). */
export type LineDue = { readonly step: "held" | "bail" | "saved" | null; readonly by: number | null; readonly example: boolean; readonly loot: number };

/**
 * The line in a fight, `enc.mech.line`. Public: the debt reads `bails`, `ridden` and `cameThrough`; the screen reads it
 * all through `observe`.
 */
export type LineState = {
  /** The open line, oldest first. Empty: nothing to land, and the turn's end is `none`. */
  tricks: LineTrick[];
  /** Half turns wound into the line (2.3). */
  half: number;
  /** Wind Ups played into this line, each a half turn more at the landing while the line holds a spin trick. */
  windUps: number;
  /** Turns the line has ridden (Ridden; closing in, 2.2). */
  ridden: number;
  /** Hold left. */
  hold: number;
  /**
   * Of the Hold left, Grip's: it holds only while Grip works, so a Bailiff of Grip's who comes in takes it off the line
   * (promise 15; T5 finding 6). A hit spends the other Hold first.
   */
  gripHold: number;
  /**
   * A Hold was spent in this foes' turn: the line holds through the rest of it (T5 finding 12: one Hold took one hit, so
   * two hitters past her Block always bailed the line, and a ride was seldom worth its risk).
   */
  holding: boolean;
  /** Bails this fight (Everybody Falls; the debt's Bailiff after a bail reads it). */
  bails: number;
  /** The line came through their turn as this turn started (Speed; Trench Wheels). */
  cameThrough: boolean;
  /** This turn's tricks and spin tricks so far (Shrine Nose, Trench Wheels, Bell-Metal Bearings; the Sisters' penance reads her turn's in theirs). */
  tricksThisTurn: number;
  spinsThisTurn: number;
  /** Scouted already this turn (L26). */
  scouted: boolean;
  /** The fight's spot: its shape, the kind it favours, and whether it is open (a rope closes it until `ropedBy` falls; the Teeming eat it). */
  spot: { readonly shape: SpotShape; readonly kind: TrickKind; open: boolean; ropedBy: number | null };
  /** Her marks (13.4): Grabbed by that foe, Roped this turn, Whistled this turn. */
  grabbedBy: number | null;
  roped: boolean;
  whistled: boolean;
  /** What the lord's sand takes from her next landing. */
  sand: number;
  /** Tricks a Wright holds out of her discard pile, by the Wright's uid. */
  seized: { readonly by: number; readonly uid: number }[];
  /** Marble Bearings' save is spent this fight. */
  marbleSpent: boolean;
  /** Each foe she landed on this turn (the Owing's push reads it). */
  landedOn: number[];
  /**
   * What the line's step decided of the hit under way, done once that hit has landed (`ride.ts` `lineAfterHit`): a Hold
   * spent, a bail, Marble Bearings' save, and the coin a loot hit takes. Null between hits.
   */
  due: LineDue | null;
  /**
   * By arrival (a foe's uid less 1), the most health a landing has left that foe down: what `progress` keeps through a
   * mend (promise 23), never lowered.
   */
  mostTaken: number[];
};

/** The landing a payload would make, as `observe` shows it and the `landed` and `spun` events carry it (promise 3). */
export type Landing = {
  /** What the line deals before any foe's Block, with spin, Air and sand. */
  readonly deals: number;
  /** The line's count before spin. */
  readonly count: number;
  /** Half turns at the landing, Wind Ups included, and the multiplier they give. */
  readonly half: number;
  readonly times: number;
  /** Whether it lands at 720 or more (`LineTuning.seven20`). */
  readonly seven20: boolean;
  /** What it deals before this foe's own share (a Rattled foe takes half again): the line's number for every foe. */
  readonly raw: number;
};

// ---- the end of the turn (2.1 step 6; 11.1 `endTurn`) ---------------------------------------------------------------------

/** The end-turn payload: land on a foe (`land:<uid>`), ride on (`ride`), or end with an empty line (``). */
export type LinePayload = { readonly t: "land"; readonly foe: number } | { readonly t: "ride" } | { readonly t: "none" };

export function payloadText(p: LinePayload): string {
  return p.t === "land" ? `land:${p.foe}` : p.t === "ride" ? "ride" : "";
}

/** The payload a string names, or null for one that names none. */
export function parsePayload(text: string): LinePayload | null {
  if (text === "") return { t: "none" };
  if (text === "ride") return { t: "ride" };
  const m = /^land:(\d+)$/.exec(text);
  return m === null ? null : { t: "land", foe: Number(m[1]) };
}

/** The line's public events (`emitMech(es, "line", ev, n, say, about)`), heard by the debt in this order at a landing: `landed`, then `spun`. */
export const LINE_EV = {
  /** A trick joined the line; n: the line's count now. */
  trick: "trick",
  /** A landing; n: what it deals before any foe's Block; about.foe: the foe landed on. */
  landed: "landed",
  /** A landing that held spin; n: its half turns (the debt lets a debt go at `seven20` or more). */
  spun: "spun",
  /** A ride; n: turns ridden. */
  rides: "rides",
  /** A hit that would bail spent a Hold; n: Hold left. */
  held: "held",
  /** A bail; n: the count lost. */
  bailed: "bailed",
  /** Marble Bearings saved the fight's first bail; n: the line's count kept. */
  saved: "saved",
} as const;
export type LineEv = (typeof LINE_EV)[keyof typeof LINE_EV];

// ---- the gods' gifts and the debts (2.5; 5; 11.2) ------------------------------------------------------------------------

/** The five gifts (the story's words, 2.5). */
export type Gift = "speed" | "air" | "grip" | "nerve" | "luck";
export const GIFTS: readonly Gift[] = ["speed", "air", "grip", "nerve", "luck"];

/** Where a debt was opened: a gift taken at the stash or a Rest (or given unasked, `DebtTuning.offer` "unasked"), or a card or a foe in a fight with no gift behind it. */
export type DebtFrom = "stash" | "rest" | "unasked" | "card" | "foe";

/** One debt, a crack in her board: its gift (null for a bare debt), and where it came from. `id` counts from 1 in the run. */
export type Debt = { readonly id: number; readonly gift: Gift | null; readonly from: DebtFrom };

/** Where the gods' offer stands: Act 1's stash (after the first fight) or a Rest, by the map's stop id. */
export type OfferPlace = { readonly at: "stash" | "rest"; readonly stop: string };

/** The offer under way at a place: the gifts shown, those taken, and whether it is ended (Walk on, or every gift taken). */
export type Offer = { readonly place: OfferPlace; readonly shown: readonly Gift[]; taken: Gift[]; ended: boolean };

/**
 * The debt's run state, `run.mech.debt`. `owed`: oldest first (a 720 lets the oldest go, promise 12). `free`: gifts a
 * 720 let off, hers for good. `letOff`: debts let go this run (the ending's fact, ask T2-ending-by-fact; fork gift-size's
 * rising bar). `offers`: each offer answered this run, for the measures (LN322, LN323: the share refused, by act).
 */
export type DebtRun = {
  owed: Debt[];
  free: Gift[];
  letOff: number;
  nextId: number;
  offer: Offer | null;
  offers: { readonly act: number; readonly shown: number; readonly taken: number }[];
};

/** A Bailiff on the board: his uid, and the debt he collects. */
export type Bailiff = { readonly uid: number; readonly debt: number };

/**
 * The debt in a fight, `enc.mech.debt`. `owed` is the run's list as the fight started, changed by the fight (a debt
 * opened by a card or a foe, a debt let go, a debt paid); `run.close` writes it back. `told`: debts whose Bailiff comes
 * at her next turn (after a bail). `queued`: at a boss, debts whose Bailiffs come one a turn. `standing`: Bailiffs on
 * the board. `bailsSeen`: the line's bail count at the debt's last look. `hpAtEnd`, `owedAtEnd`: her health and whether
 * she owed at her last turn's end (breath). `winded`: she draws a card fewer this turn.
 */
export type DebtState = {
  owed: Debt[];
  free: Gift[];
  letOff: number;
  nextId: number;
  boss: boolean;
  told: number[];
  queued: number[];
  standing: Bailiff[];
  paid: number[];
  bailsSeen: number;
  hpAtEnd: number;
  owedAtEnd: boolean;
  winded: boolean;
  /** The owner's line is said once a let-off (promise 12): the let-offs this fight, for the screen. */
  letOffNow: number;
};

/** The debt's public events (`emitMech(es, "debt", ev, n, say, about)`). */
export const DEBT_EV = {
  /** A debt opened; n: debts owed now. */
  owed: "owed",
  /** A gift taken at the gods' offer, between fights; n: debts owed now. */
  taken: "taken",
  /** A Bailiff is told (after a bail); n: Bailiffs told. */
  told: "told",
  /** A Bailiff came in; n: his debt's id; about.foe: him. */
  bailiff: "bailiff",
  /** A 720 let a debt go; n: its id. The owner's line is said with it, once. */
  letOff: "letOff",
  /** A Bailiff beaten: the debt paid and its gift gone; n: its id. */
  paid: "paid",
  /** She is Winded this turn; n: 1. */
  winded: "winded",
} as const;
export type DebtEv = (typeof DEBT_EV)[keyof typeof DEBT_EV];

// ---- tunings ---------------------------------------------------------------------------------------------------------------

/**
 * The line's numbers and switches (`line/tuning.ts`). Every fork's built arm is the default; a fork's other arm is a
 * value of its switch, set by path (`tuning.mech.line.<key>`) from `bible/forks.json`.
 */
export type LineTuning = {
  /** The owner's 720: four half turns (LN263, LN264; 2.3). Built first exactly as given. */
  readonly seven20: number;
  /** A quarter more a half turn below the 720; four times at it; a half more for each half turn past it (2.3). */
  readonly spinStep: number;
  readonly at720: number;
  readonly pastStep: number;
  /** Fork step-720: `four` (×4 at the 720) or `curve` (three times, on a curve). */
  readonly step720: "four" | "curve";
  /** The curve arm's multiplier at the 720 (13.3: "three times, on a curve"). */
  readonly curveAt720: number;
  /** Fork unwind: `half` (a riding line loses a half turn a ride) or `turn` (spin counts one turn's tricks). */
  readonly unwind: "half" | "turn";
  /** Closing in: every hit on her is this much more for each turn the line has ridden (promise 8). */
  readonly closing: number;
  /** A trick of the spot's kind adds this much more while the spot is open (promise 26). */
  readonly spotBonus: number;
  /** A fix: a trick's number, a reader's step and a cover card's Block (section 8). */
  readonly fix: { readonly adds: number; readonly per: number; readonly block: number };
  /**
   * Fork quick-line: Roll Away at `six` a flip (built) or `seven`. 13.3's "or a free flip that draws" is not an arm: the
   * page gives it no card or rule to play (the T4 integrator).
   */
  readonly quickLine: "six" | "seven";
  /** Fork scout-twice: a second Scout takes `all` three (built), or `drawOne` more. */
  readonly scoutTwice: "all" | "drawOne";
  /** Fork draw-grows: the hand is five whatever the deck (`flat`), or one more for each four cards past ten (`perFour`). */
  readonly drawGrows: "flat" | "perFour";
  /** Fork ride-pays: a ride earns nothing by itself (`gifts`: three gifts pay one), or 1 energy on a turn the line came through for everyone (`energy`). */
  readonly ridePays: "gifts" | "energy";
  /** Bell-Metal Bearings turns the `second` spin trick of a turn (built, 2.3) or the `first` (round 1's; LN346, the T3 r2 referee's T1). */
  readonly bellMetal: "second" | "first";
  /** A bail in front of a Provost (`example` hit word) costs her this much more health. */
  readonly exampleCost: number;
  /** The board parts' numbers (section 8), by part key (content/keys.ts `PartKey`). */
  readonly parts: {
    readonly trucksBlock: number;
    readonly shrineNose: number;
    readonly trenchWheels: number;
    readonly kicktailBlock: number;
    readonly patchworkKinds: number;
    readonly patchworkMore: number;
    readonly wirePadsKeeps: number;
    /** Slate Grip Tape: the Hold every new line starts with. */
    readonly slateGrip: number;
    readonly crackedDeck: number;
    readonly hookBearings: number;
  };
};

/** One gift's size (2.5; fork gift-size reads two tables). */
export type GiftSizes = {
  /** Speed: energy on a turn her line came through (`everyTurn` in round 1's table: every turn). */
  readonly speed: { readonly energy: number; readonly everyTurn: boolean };
  /** Air: a riding line's spin does not unwind; a line that has ridden lands for `lands` more (0 in round 1's). */
  readonly air: { readonly lands: number };
  /** Grip: every new line starts with `hold` Hold; a hit that spends a Hold passes `pass` of itself (1 in round 1's). */
  readonly grip: { readonly hold: number; readonly pass: number };
  /** Nerve: Block at the start of each turn. */
  readonly nerve: { readonly block: number };
  /** Luck: cards more each turn. */
  readonly luck: { readonly cards: number };
};

/**
 * The weighing (2.5; LN345): what a gift is worth against its debt, in health, from the module's own terms. `share`:
 * the share of a fight's health a gift saves, by gift (Air's doubled with three spin cards). `fightCost`: what each
 * fight is expected to cost, by act and tier, the table LN345 asks to be stated (`debt/weigh.ts` states its rule).
 * `perFight`: the chance a deck that holds `halvesFor` half turns lets a debt go in one fight where a let-off can come
 * (every fight left in the act under fork letoff-when's `owes`, the boss alone under `standing`), and for each debt
 * ahead of it the same again; `pBlind` otherwise. `breath`: breath's cost a
 * fight. `bailiffHits`: a Bailiff's cost in his hits. `laterPlain`: plain fights counted in each later act beside its
 * table. `margin`: what a gift's worth must clear.
 */
export type Weigh = {
  readonly share: Readonly<Record<Gift, number>>;
  readonly airSpinCards: number;
  readonly fightCost: Readonly<Record<"1" | "2" | "3", { readonly plain: number; readonly hard: number; readonly boss: number }>>;
  readonly perFight: number;
  readonly pBlind: number;
  readonly halvesFor: number;
  readonly breath: number;
  readonly bailiffHits: number;
  readonly laterPlain: number;
  readonly margin: number;
};

/**
 * The debt's numbers and switches (`debt/tuning.ts`). `offer`: the offer's arm (2.5): `weighed` (built: the menu lists
 * first what the weighing answers, Walk on among the acts), `always`, `never` (T5's arms through the harness's own
 * players), `unasked` (LN318's example, built as given: a gift given at the stash and at each Rest with no offer).
 */
export type DebtTuning = {
  readonly offer: "weighed" | "always" | "never" | "unasked";
  /** Gifts shown at Act 1's stash and at a Rest (2.5). */
  readonly shown: { readonly stash: number; readonly rest: number };
  /** Fork letoff-when: a 720 lets a debt go whenever she `owes` (built), or only while its Bailiff is `standing`. */
  readonly letoffWhen: "owes" | "standing";
  /** Fork gift-size: the `small` gifts (built) or `round1`'s; `bar` the 720's bar, `flat` (built) or `rise` (a half turn more each let-off). */
  readonly gifts: "small" | "round1";
  readonly bar: "flat" | "rise";
  readonly sizes: { readonly small: GiftSizes; readonly round1: GiftSizes };
  /** Fork breath: `winded` (built: a hit through while she owes costs a card next turn) or `hardFight` (the oldest debt's Bailiff at every hard fight). */
  readonly breath: "winded" | "hardFight";
  /** A Bailiff by act (Acts 1 to 3): health and hit, both `perOwed` more for each other debt she owes as he comes in (promise 16); `scale`, per cent (round 1's: 150). */
  readonly bailiff: { readonly hp: readonly [number, number, number]; readonly hit: readonly [number, number, number]; readonly perOwed: number; readonly scale: number };
  /** Winded: cards fewer, never more than this (promise 28). */
  readonly winded: number;
  readonly weigh: Weigh;
  /** The parts that lean into debts (5): Bailiff's Receipt brings a Bailiff in at this share of his health. */
  readonly receipt: number;
};

/** The content's tuning with the modules' own under `mech`, as the pack states it and a fork's arm sets it by path. */
export type SkateGameTuning = Tuning & { readonly mech: { readonly line: LineTuning; readonly debt: DebtTuning } };

// ---- state access (read-only helpers; no rule) --------------------------------------------------------------------------

/** A state type is plain JSON (checked at compile time). */
export type IsJson<T extends Json> = T;
export type _LineStateIsJson = IsJson<LineState>;
export type _DebtStateIsJson = IsJson<DebtState>;
export type _DebtRunIsJson = IsJson<DebtRun>;
export type _CardLineIsJson = IsJson<CardLine>;
export type _FoeLineIsJson = IsJson<FoeLine>;
export type _CaseLineIsJson = IsJson<CaseLine>;
