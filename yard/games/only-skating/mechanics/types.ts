// The line's and the debt's shapes, shared by the T4 units (the T4 architect, round 4, 2026-12-20). `line` is the
// defining module and `debt` the risk module (docs/yard/only-skating/mechanic/synthesis.md, round 5; the contract is
// docs/yard/harness/X4-contract.md). Section numbers below are the synthesis's. This file replaces round 1's: half
// turns, the bail, Hold, Breath, Winded, Ridden and the five gifts are gone (synthesis 17).
//
// Every state type here is plain JSON: it lives in the save as `enc.mech.line`, `enc.mech.debt` and `run.mech.debt`
// (the line keeps no run state). Hooks mutate the state they are given, so a field is not readonly where a hook changes
// it. A card's or a foe's uid is a number in the state (JSON has no brand).
//
// Content data is the module's `mech` entry on a definition (core MechData): `mech.line` on a card, a foe and a case;
// `mech.debt` on a Bailiff. The line parses it at the boundary (`line/data.ts`), and its `check` reports what does not
// parse. The debt never writes the line's state (L62, promise 27); the line reads the debt's public state through
// `mechanics/state.ts` alone. The one function both read for the feats is `mechanics/feats.ts` `settle`.
//
// Owned by the T4 architect: a unit that finds it wrong works to it as written and names the change it needs; the
// integrator makes it.

import type { CardId, Json, Tuning } from "../../../packages/core/src/index.ts";
import type { Kind, PartyId, SpotShape } from "../bible/story.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import type { AskWay } from "./feats.ts";

export type { Kind, PartyId, SpotShape };

/** The modules' ids, as the plan names them. */
export const LINE = "line";
export const DEBT = "debt";

/** A value at each tier the game has: index 0 is tier 0 (the chassis's `base`), index 1 a fixed card (`upgraded`; topTier 1). */
export type ByTier<T> = readonly [T, T];

// ---- the four kinds and the bar (2.2) -------------------------------------------------------------------------------

/** The kinds in the order every screen and every rule lists them (2.2's table). A kind is also its god's key (story 3.2). */
export const KINDS: readonly Kind[] = ["spin", "grind", "hands", "flip"];

/** Symbols by kind: the bar in a fight, a card's print, a feat's needs. */
export type Bar = Record<Kind, number>;
export type BarRead = Readonly<Bar>;
/** What a card prints at one tier: a kind left out prints none. A card that prints nothing is plain (2.1). */
export type Symbols = Readonly<Partial<Record<Kind, number>>>;

export const emptyBar = (): Bar => ({ spin: 0, grind: 0, hands: 0, flip: 0 });
export const barOf = (s: Symbols): Bar => ({ spin: s.spin ?? 0, grind: s.grind ?? 0, hands: s.hands ?? 0, flip: s.flip ?? 0 });
export const barSize = (b: BarRead): number => b.spin + b.grind + b.hands + b.flip;
/** The kinds the bar holds at least one of, in `KINDS` order. */
export const kindsOn = (b: BarRead): Kind[] => KINDS.filter((k) => b[k] > 0);

/**
 * The lead kind (2.5, promise 16): four or more symbols and more than any other kind. A line has one lead or none; the
 * Emperor's Own Groove (four of each) has none. The definition every unit reads: the ride's god trick, the 4x4
 * "led by his god's kind", the button's words.
 */
export function leadOf(b: BarRead, at = 4): Kind | null {
  const top = KINDS.filter((k) => b[k] >= at).sort((x, y) => b[y] - b[x]);
  if (top.length === 0) return null;
  const [first, second] = [top[0]!, KINDS.filter((k) => k !== top[0]).reduce((m, k) => Math.max(m, b[k]), 0)];
  return b[first] > second ? first : null;
}

/** The bar packed in one event number (`landed`'s `n`): eight bits a kind, in `KINDS` order. A kind past 255 is held at 255. */
export const packBar = (b: BarRead): number => KINDS.reduce((n, k, i) => n + Math.min(255, Math.max(0, Math.floor(b[k]))) * 256 ** i, 0);
export const unpackBar = (n: number): Bar => {
  const out = emptyBar();
  KINDS.forEach((k, i) => (out[k] = Math.floor(n / 256 ** i) % 256));
  return out;
};

/** Each kind's god trick at four (2.5): the 720 lands; the other three cover a ride while their kind leads. */
export type GodTrick = "seven20" | "lastRail" | "deadHang" | "fourUnder";
export const GOD_TRICK_OF: Readonly<Record<Kind, GodTrick>> = { spin: "seven20", grind: "lastRail", hands: "deadHang", flip: "fourUnder" };

/** The kind a spot's shape favours first (story 6.9; synthesis 2.9). A case's `kinds[0]` is its shape's. */
export const SHAPE_KIND: Readonly<Record<SpotShape, Kind>> = { rail: "grind", ledges: "grind", ramp: "flip", bowl: "spin", floor: "spin", stairs: "hands", gap: "hands" };

// ---- cards (2.1, 6.3) ----------------------------------------------------------------------------------------------------

/**
 * What a reader counts as it is played (5.2, promise 18): never a symbol its own card puts on the bar, never a plain card.
 * - `otherSpins`, `otherGrinds`, `otherFlips`: that kind on the bar beside the card's own print (Carve, Dig In,
 *   Darkslide, Showboat);
 * - `handsWithGrip`: the lesser of Hands on the bar beside its own and the Grip she holds (Hold Tight, Late Grab);
 * - `kinds`: kinds on the bar, its own print left out;
 * - `ridden`: rides on this line so far, the one under way included, and the laps it has done (Let It Ride);
 * - `grindBlock`: the Block printed on the grind tricks in the line, each card that put a grind its face's Block at its
 *   tier (Lean On It: half of it). The T4 r4 fixer (verifier, finding 3): it read the Block she held, which the starter's
 *   Brace and Boneless and the plain Tuck and Roll give, against this promise and LN297;
 * - `blessings`: blessings she holds (Count Your Blessings);
 * - `debtsLetGo`: debts let go this run (Pay Them Back).
 */
export type ReaderCount = "otherSpins" | "otherGrinds" | "otherFlips" | "handsWithGrip" | "kinds" | "ridden" | "grindBlock" | "blessings" | "debtsLetGo";
export const READER_COUNTS: readonly ReaderCount[] = ["otherSpins", "otherGrinds", "otherFlips", "handsWithGrip", "kinds", "ridden", "grindBlock", "blessings", "debtsLetGo"];

/**
 * A reader on a card: its count, what it pays (points to the line, which are trick points, or Block as it is played) and
 * how much for each at each tier. `per` 0.5 with count `grindBlock` is "half the Block of your grind tricks" (Lean On It).
 */
export type Reader = { readonly count: ReaderCount; readonly pays: "points" | "block"; readonly per: ByTier<number> };

/**
 * A card's clause that is the line's rule and no core operation (6.3), as the operation `{ op: "mech", id: "line", ev,
 * n: 1 }` after its trick:
 * - `windUp`: the next spin trick this turn has `n` more spin;
 * - `scabOver`: her Block does not fall at her next turn's start;
 * - `deathGrip`: the first wipe-out this fight costs nothing.
 */
export type CardAct = "windUp" | "scabOver" | "deathGrip";
export const CARD_ACTS: readonly CardAct[] = ["windUp", "scabOver", "deathGrip"];
// ---- what a card does besides its points and its print ----------------------------------------------------------------------

/**
 * When a card's clause happens. A trick's clause listens while the trick is in the line, a Style's from the moment it is
 * in play until the fight ends. `line/effects.ts` `MOMENTS` holds each one's words and how often a fight brings it.
 * - `play`: as the card is played, its own print already on the bar;
 * - `ride`: she rides on, before the closing-in hit and their turn;
 * - `land`: she has landed, the line is empty and the fight goes on;
 * - `hurt`: she lost health; - `hit`: a foe's hit reached her, through her Block or not;
 * - `turn`: her turn starts, decay taken; - `gripSpent`: a Grip was spent, once for each;
 * - `third`: the turn's third, sixth, ninth trick was played;
 * - `wipeOut`: she wiped out, from a ride or a card, a fall that cost her nothing too;
 * - `shuffle`: her discard pile became her draw pile (never the shuffle that opens a fight), once a turn: a deck small enough
 *   to be shuffled by every card she draws would do it without end;
 * - `paid`: her cards spent coin.
 */
export type Moment = "shed" | "end" | "wipeOut" | "shuffle" | "play" | "ride" | "land" | "hurt" | "hit" | "turn" | "gripSpent" | "third" | "first" | "seven20" | "fell" | "blockGained" | "paid" | "while" | "held";

/** What a clause may count (`line/effects.ts` `COUNTS`): a reader's counts, and these, which count the card's own print too. */
export type CountKey = ReaderCount | "grinds" | "hands" | "grip" | "block" | "tricksThisTurn" | "tricksInLine" | "before" | "lost" | "spent" | "gained" | "landings" | "onBar" | "flips" | "inHand" | "foes" | "moreFoes" | "coming" | "spins" | "styles" | "felled" | "linePoints" | "otherFlipsTurn";

/** What a clause may do (`line/effects.ts` `ACTS`); a card act is one of them. */
export type ActKey = CardAct | "points" | "times" | "again" | "block" | "grip" | "put" | "lose" | "strike" | "draw" | "energy" | "top" | "hand" | "twice" | "scry" | "redeal" | "drain" | "nick" | "halve" | "fill" | "double" | "clear" | "shave" | "turn" | "become" | "suits" | "heal" | "pebble" | "later" | "wipe" | "land" | "landAll" | "mult" | "add" | "coin" | "spray" | "flinch" | "lap" | "topAll" | "sharpens" | "crumple" | "learns" | "weakest" | "keepsOut" | "fixes" | StandKey;

/** What a clause may say is so for as long as its card is in the line, in play or in the hand (`line/effects.ts` `standing` reads it): nothing is done as it happens. */
export type StandKey = "pastTwo" | "gripTimes" | "flipTimes" | "handTimes" | "styleTimes" | "allSpin" | "stays" | "softFall" | "hang" | "freeGrind" | "cheaper" | "holdBar" | "noFall" | "blockPoints" | "neverStale" | "plainTimes" | "plainAdds" | "closingTimes";

/** What a card that `stays` keeps when she lands: itself, itself and the trick before it, every spin on the bar, or the whole line but itself. */
export type StayKey = "this" | "pair" | "spins" | "rest";

/**
 * One thing done: `n` of it, for each `per` counted where it names a count (for each `every` of it, rounded down, where
 * it goes by steps); `kind`, the symbol `put` puts; `keeps`, what `stays` keeps; `card`, the card `add` adds, by its key; `to`, the pile a Pebble goes in.
 */
export type Do = { readonly act: ActKey; readonly n: number; readonly per?: CountKey; readonly every?: number; readonly kind?: Kind; readonly keeps?: StayKey; readonly card?: CardKey; readonly to?: "top" | "discard" };

/** What a clause is paid in: her Grip, the run's coin, the cards left in her hand, her Block, or her energy (`line/effects.ts` `PURSES`). */
export type Purse = "grip" | "coin" | "hand" | "block" | "energy";

/** One clause of a card: when it happens, what it spends first, of its `purse` (Grip where it names none; it does nothing where she holds too little; `all` is what she has), and what it does; `next`, that the cards and energy it gives come next turn. */
export type Clause = { readonly on: Moment; readonly if?: IfKey; readonly spend?: number | "all"; readonly purse?: Purse; readonly next?: true; readonly do: readonly Do[] };

/** What a clause may ask before it does anything (`line/effects.ts` `IFS`). */
export type IfKey = "untouched" | "early" | "once";

/** What a card does by tier, for a trick and a Style alike: the rule, the words, the preview, the wiki and the price all read it. */
export type CardFx = { readonly key: string; readonly kind: Kind | null; readonly fx: ByTier<readonly Clause[]> };

/** The debt's card operation `{ op: "mech", id: "debt", ev: "call", n }` (Sign Here). */
export type DebtCardAct = "call";

/**
 * A card's line data, `mech.line` on its definition (`line/cards.ts`). The line reads a card by its `key` (content/keys.ts
 * `CardKey`), never by its name. A trick prints symbols and joins the line with its points as trick points; a plain card
 * prints none and its points add after spin (2.3, promise 11). Its face carries `{ op: "mech", id: "line", ev: "trick", n:
 * points }` and then its core operations (Block, a draw, energy) in the order its words read; `kind` is the kind the
 * pool files it under (its first symbol's), null for a plain card. Cost is the face's, at each tier.
 */
export type CardLine = {
  readonly key: string;
  readonly kind: Kind | null;
  readonly points: ByTier<number>;
  readonly symbols: ByTier<Symbols>;
  readonly reader?: Reader;
  readonly acts?: readonly CardAct[];
  readonly fx?: ByTier<readonly Clause[]>;
};

// ---- foes and fights (2.12) ----------------------------------------------------------------------------------------------

/**
 * A foe's word to the line, the operation `{ op: "mech", id: "line", ev, n }` in its intent (`line/foes.ts` `enemyOp`):
 * - `polish` (the Attendants): a riding line loses its last trick;
 * - `pocket` (Her Highness): a riding line loses a trick, the last the crowd did not call while it holds one (`line/crowd.ts`);
 * - `rope` (the Attendants): no grinds on her next turn;
 * - `grab` (the Greedyguts): no riding while that foe stands, and she lands on him;
 * - `whistle` (the Provosts): no riding on her next turn;
 * - `fee` (the Licensed): `n` coin for every turn her line rides (core `gainGold`);
 * - `sand` (the Collector): `n` off her next landing;
 * - `eat` (the Teeming): the spot's bonus is eaten for the fight; a move its intent shows, never a turn count (LN651);
 * - `seize` (the Wrights): a trick of her discard pile is held until that Wright falls;
 * - `penance` (the Sisters): this act hits `n` more for each trick she played this turn (the intent shows the sum);
 * - `mark` (the Bought): her next landing is a fifth smaller;
 * - `heckle` (whoever steps in at The Stairs of Old): on her next turn a trick of the same kind as the one before it scores nothing;
 * - `frame` (the Magnet): the best trick of a riding line scores only when she lands on him, while he stands;
 * - `aim` (the Huntsman): the move is lost when she takes `n` or more of his health in the turn before it;
 * - `collect` (Her Highness, and its arm out of Velvet; the Magnet): the Block she has left goes on that foe, who wears it;
 * - `strip` (Her Highness): if she rides, the same before it hits and not only after;
 * - `lift` (the Licensed, the Gunner): `n` of the cards her next turn would draw, never the last of them.
 */
export type LineFoeEv = "polish" | "pocket" | "rope" | "grab" | "whistle" | "fee" | "sand" | "eat" | "seize" | "penance" | "mark" | "heckle" | "frame" | "aim" | "collect" | "strip" | "lift";
export const LINE_FOE_EVS: readonly LineFoeEv[] = ["polish", "pocket", "rope", "grab", "whistle", "fee", "sand", "eat", "seize", "penance", "mark", "heckle", "frame", "aim", "collect", "strip", "lift"];

/** A foe's word to the debt: `sign` (the Oathless), Sign Here into her hand for the fight (core `addCard`, temporary). */
export type DebtFoeEv = "sign";
export const DEBT_FOE_EVS: readonly DebtFoeEv[] = ["sign"];

/**
 * A hit word on a foe's `attack` (core `AttackOp.flags`), worded by the modules' `hitWords`:
 * - `cue` (the Crushers): doubled on a riding line (line);
 * - `loot` (the Levy, the Licensed, the Pay Wagon): what passes her Block also takes that much coin (line);
 * - `lantern` (the Lantern Men): 2 harder for each blessing she holds (line, read from the debt's public state);
 * - `oath` (the Oathless): harder for each debt she owes (line, the same; `foes.ts` `OATH_PER`);
 * - `past` (four of the gods' daemons): it goes past her Block, since she could have kept it off altogether (debt, `beforeBlock`).
 */
export type HitFlag = "cue" | "loot" | "lantern" | "oath" | "past";
export const HIT_FLAGS: readonly HitFlag[] = ["cue", "loot", "lantern", "oath", "past"];

/**
 * A foe's line data, `mech.line` on its definition: its party (the story's), and what it is in the line's rules:
 * `velvet` stops at 1 (2.10, promise 30), `receiver` stands up out of her when she is hit at 1 (promise 31), `rails` is a
 * rails' Bailiff on Velvet's account (LN633), `boss` an act's boss. `getsUp`: the first time it falls it gets back up
 * with half its health, unless a landing with three kinds of trick felled it (`line/habits.ts` `getsUpTrait`): a hard
 * fight's or a boss's second part, and the deck and the line that answer it.
 */
export type FoeLine = { readonly party: PartyId; readonly role?: "boss" | "velvet" | "receiver" | "rails"; readonly habit?: FoeHabit; readonly getsUp?: true; readonly takes?: FoeTakes; /** His moves after the first, by id, where they hit harder than it (content/level.ts `later`). */ readonly later?: readonly string[] };
/** Her Highness's, on each setting: the most it does to her in one turn, by the turns it has been out of her (`line/park.ts` `turnsTop`), and the Block it comes out in for each debt she has not paid (content/park-level.ts has the numbers). */
export type FoeTakes = Readonly<Record<"regular" | "hard", { readonly turn: { readonly first: number; readonly more: number }; readonly owed: number }>>;

/**
 * What one of the undercity's, or a boss, does to her skating for as long as it stands (`line/habits.ts`, its words from `habitTrait`).
 * It is no move, so no turn of its cycle is without it:
 * - `worms` (a Tangle): in her bearings, `n` spins of each landing count for nothing;
 * - `upLate` (the Hungry Tick): its hits are `n` more for each turn she rides on, until she lands on it;
 * - `hush` (the Lapse her third, a Forewarned Spear her first): her `n`th trick of each turn scores nothing;
 * - `unimpressed` (the Limpet): a landing under `n` does nothing to it;
 * - `keeps` (the Picker): it takes the last card left in her hand as her turn ends, `n` at most, until it falls;
 * - `bans` (The Great No's signs): each trick of its `kind` hits her for `n`;
 * - `fat` (Suet the Cook): a landing on him burns her for 1 for each `n` health it takes, so one huge line is paid for in Block;
 * - `seen` (the Collector): a landing no bigger than the biggest she has put on him counts for one part in `n`, so her lines
 *   have to climb;
 * - `long` (the Gunner): each trick past her `n`th of a turn hits her for `hits`, so a deck that never stops drawing is asked
 *   when it will;
 * - `interest` (Her Highness): its hits are `n` more every turn, from its arm's first out of Velvet at 1 (`line/park.ts`).
 *
 * `hard`: its number on Hard, where that is another.
 */
export type HabitKey = "worms" | "upLate" | "hush" | "unimpressed" | "keeps" | "bans" | "fat" | "seen" | "long" | "interest";
export const HABIT_KEYS: readonly HabitKey[] = ["worms", "upLate", "hush", "unimpressed", "keeps", "bans", "fat", "seen", "long", "interest"];
/** `n` is the habit's number; `hard`, Hard's where it is another; `hits`, what each trick too many costs her (`long`); `kind`, the kind of trick it is against (`bans`). */
export type FoeHabit = { readonly does: HabitKey; readonly n: number; readonly hard?: number; readonly hits?: number; readonly kind?: Kind };
/** A daemon's debt data, `mech.debt` on his definition: whose he is, and which of that god's three. */
export type FoeDebt = { readonly god: Kind; readonly size: Size };

/**
 * A fight's line data, `mech.line` on its case: the spot's shape (the story's page), the kinds it favours (`kinds[0]` is
 * its shape's, `SHAPE_KIND`; more spots than not wear two; the Last Park all four), whether it carries the Ultimate bonus
 * (the Last Park), and whether it is the Last Park (where `skate` is listed and Velvet stands).
 */
export type CaseLine = {
  readonly spot: SpotShape;
  readonly kinds: readonly Kind[];
  readonly ultimate?: "always";
  readonly park?: true;
  /** The spot's own trick, by its row's key in the table (`line/spots.ts`). It takes the place of the kinds' bonus. */
  readonly trick?: string;
  /** Bare floor: no trick here, and no bonus for a kind either. */
  readonly bare?: true;
  /** A hard fight's and a boss's: the men who hit harder with their later moves (`FoeLine.later`) hit for so much of that here, as hard as with their first; so in the two plain fights whose own rules hold her. */
  readonly even?: number;
};

// ---- a spot's trick (line/spots.ts) --------------------------------------------------------------------------------------

/**
 * One thing a spot's trick pays. The board, the map and the wiki draw it from here and the fight gives it from here
 * (`line/spots.ts` `PAYS`): coin at once; one more card of three after the fight, or a rare one; a card of hers Fixed, Thrown
 * or Doubled, any or one of `of`; one of the cards offered already Fixed; a part; health at her most; the tip about the
 * next hard fight; so many more points on the trick `of`, for the rest of the run. `here` is what it does in the fight itself, in two or three words. `each`: what so much is paid for each of ("a star").
 */
export type SpotPay =
  | { readonly pays: "coin" | "most"; readonly n: number; readonly each?: string }
  | { readonly pays: "card" | "rare" | "fixed" | "tip" }
  | { readonly pays: "fix" | "throw" | "double"; readonly of?: readonly number[] }
  | { readonly pays: "part"; readonly part?: PartKey }
  | { readonly pays: "better"; readonly n: number; readonly of: number; readonly kind?: Kind }
  | { readonly pays: "here"; readonly says: string; /** It comes at a later stop, so the page after the fight says it. */ readonly later?: true; /** Its picture on the page, where it has one. */ readonly mark?: "map" };

/**
 * What this end of the turn would do at the spot: how much of it, for a trick that has a number; what comes of it, in a
 * sentence; what this end's button calls it, where that isn't the row's name; the foe it is done to; and what it pays
 * where that isn't all the row says. A `step` brings the trick on and doesn't finish it: nothing is paid yet. `ends`: the
 * fight is over with it. `thing`: what moves on the stage as this is done, where it isn't the row's, or where a step moves
 * something whole (one bell of three, the tram); it goes to `foe` where it is a thing that comes to somebody. `later`: the
 * button says it, and the place does it as her turn ends (`SpotRow.turnEnds`), so a landing in the middle of a turn does not;
 * or as one of them `falls` to the landing (`SpotRow.gone`), so any landing that fells him does;
 * `takes`: what it takes off one of them then, after the landing has, before his Block; `costs`: the health it costs her. `goes`: whoever is gone with it, whatever health
 * the landing leaves them.
 */
export type SpotDid = { readonly n: number; readonly says: string; readonly name?: string; readonly thing?: string; readonly foe?: number; readonly goes?: readonly number[]; readonly later?: true | "falls"; readonly takes?: { readonly foe: number; readonly n: number }; readonly costs?: number; /** Where the health goes that it costs her, as the end of a sentence with its number ("in his pot"); without one that is "to this place". */ readonly where?: string; readonly step?: true; readonly ends?: true; readonly pays?: readonly SpotPay[]; /** Whose blow comes back after a landing and what it is, with no stop: a sentence of LAND's has it in it. */ readonly then?: string; /** What it does, beside the place's thing on the button that does it, where that has a number of its own. */ readonly mark?: SpotMark };

/**
 * Where a spot's trick stands in a fight: open until it is done or can't be any more; the row's own count and list
 * (steps left, which shelves are down); what it has paid the run so far, in coin's worth (the test player's).
 */
export type SpotNow = { readonly key: string; state: "open" | "done" | "gone"; n: number; on: number[]; won: number };

/** A net a place holds over one kind of trick (the Huntsman's): the kind it hangs over this turn, the one it goes to as the turn ends as she has played it so far, and the health each trick with a symbol of the first costs her as she plays it. */
export type SpotNet = { readonly over: Kind | null; readonly next: Kind | null; readonly costs: number };

/** What a trick would pay in a room with price tags (`line/priced.ts`): the kinds of it whose price isn't paid yet this turn, and the health all of them come to; `fatal`: all she has. */
export type Priced = { readonly kinds: readonly Kind[]; readonly costs: number; readonly fatal: boolean };

/** Those who step in together, by name with how many, and whose picture stands for them (`foe`, a foe's own id). */
export type Lot = readonly { readonly name: string; readonly n: number; readonly foe: string }[];

/** The trick as a screen reads it, its sentence and its exact rule at the run's difficulty: how far along each thing on the stage is as the page rests, 0 to 1, by its name there, and what stands now in a few words, or null. */
export type SpotTrickView = {
  readonly key: string;
  /** What is here: a `trick` to go for; a `place` that does what it does by itself, with nothing to be done to it; or only the `foes`, who say it themselves. */
  readonly here: "trick" | "place" | "foes";
  readonly state: SpotNow["state"];
  readonly n: number;
  readonly on: readonly number[];
  readonly things: Readonly<Record<string, number>>;
  readonly note: string | null;
  /** What the note says is bad news: past what the trick asks for, or what the next step costs her. */
  readonly noteBad: boolean;
  /** The place has turned the line to her good already, by its own count. */
  readonly good: boolean;
  /** The sentence said large as the fight starts, and what stands beside it under the pointer (spot-verbs.ts `more`). */
  readonly says: string;
  readonly rule: string;
  /** It can't be done any more, and what `says` says goes on all the same. */
  readonly still: boolean;
  /** What it would pay her now; nothing where it is `still`. */
  readonly pays: readonly SpotPay[];
  /** The net it holds over one kind of her tricks, where it has one. */
  readonly net?: SpotNet;
  /** The rule's numbers that stand chalked on the place, null for one that is off it. */
  readonly chalked: readonly (number | null)[];
  /** Those the thing on the stage is at now, by uid: one of it for each of them. */
  readonly who: readonly number[];
  /** Its small sign. */
  readonly sign: SpotFigure;
};

/**
 * What a place's rule does, one mark each (client/spot-sign.tsx `DOES`): he does not hit her; it hits them; it costs her
 * health; the fight is over; nobody else comes in; one more does; one is out of the fight; he takes a trick of hers, or has it till he falls; a trick
 * does not go here, and with a 0 scores nothing; he hits her harder; he gets up again; a plate comes off the Pay Wagon; it
 * costs her coin, or cards of her next hand; a trick stays in her hand; so much comes off whoever waits at the act's end; its own number is another next turn; and a net goes over that kind next.
 */
export type SpotDoes = "spares" | "strikes" | "points" | "costs" | "hits" | "over" | "nobody" | "comes" | "out" | "takes" | "keeps" | "forbids" | "harder" | "heavier" | "lighter" | "up" | "plate" | "coin" | "short" | "stays" | "gate" | "grows" | "nets";
/** One of them with its number as it is written, and the kind of trick it is about. `most`: the fight is about this number, so a button has it large. */
export type SpotMark = { readonly does: SpotDoes; readonly n?: string; readonly kind?: Kind; readonly most?: true; /** It is done by riding on, and not by a landing. */ readonly rides?: true; /** In a fight it stands on no sign and is said under the pointer alone: it shows on whoever it is done to, or it isn't so yet. */ readonly wordsOnly?: true };
/**
 * What the small sign of a place shows (docs/yard/only-skating/signs.md): beside its own thing the number that counts now
 * (`n`), or none where the thing alone says it; and what the rule does. `kind`: the kind of trick it turns on. `card`: the
 * trick of hers he has, by uid. `bad`: the number is one she does not want. `awake`: the place does it by itself this turn.
 * `rests`: it is over for this turn.
 */
export type SpotFigure = { readonly n?: string; readonly kind?: Kind; readonly card?: number; readonly bad?: boolean; readonly awake?: boolean; readonly rests?: boolean; readonly marks: readonly SpotMark[]; /** Its prices, where which of them she pays goes by the kind her bar has most of. */ readonly tags?: readonly SpotTag[]; /** What the room asks for every kind of trick but its own, all fight. */ readonly priced?: PriceTag };
/** One of a place's prices, hung beside its thing: the kinds of trick it goes by, what each one it is paid for costs, that as a sentence, and whether her line as it lies would pay this one. */
export type SpotTag = { readonly kinds: readonly Kind[]; readonly mark: SpotMark; readonly says: string; readonly lit?: true };
/** The price tag of a room of Act 3 on Hard (`line/priced.ts`): the kind of trick that costs nothing there, the health every other kind costs her a turn, whether any of them is still to be paid for in this one, the rule in a sentence, and what that leaves out. */
export type PriceTag = { readonly own: Kind; readonly costs: number; readonly due: boolean; readonly rule: string; readonly says: string };

/** What the place turns a foe's hit into, by its picture: `plate`, he takes `n` off somebody of his own in place of her health. */
export type SpotSign = { readonly foe: number; readonly does: "plate"; readonly n: number; readonly says: string };

/**
 * What one who steps into the cleared room does as he comes (`line/arrives.ts`), in the word his kind has for it: `n` of it, 0
 * for nothing as the line stands; the kind of trick or the card it is about; what it goes by, and what a landing now would bring,
 * a sentence each. `mark`: its picture and number beside a landing that brings it. `paid`: the
 * landing that let them in is paid for with it, once for all of them together (its button has the picture too), and one who comes in by no landing asks nothing.
 */
export type SpotArrival = { readonly does: "lift" | "rope" | "collect" | "frame" | "fee" | "heckle" | "grab"; readonly n: number; readonly kind?: Kind; readonly card?: number; readonly mark?: SpotMark; readonly paid?: true; readonly asks: string; readonly says: string };

/**
 * The cards of hers that one of those shuts out of her next turn (`line/shuts.ts`), by uid: those of her hand that stay in
 * it, those still to draw, and, where these are fewer than she draws, those that are shuffled in again: what she has
 * played, and what of her hand goes there as she lands.
 */
export type Shuts = { readonly hand: readonly number[]; readonly draw: readonly number[]; readonly played: readonly number[] };

/** What the line's `spotDone` carries: what the trick pays, and what moves on the stage as it is done. */
export type SpotDone = { readonly pays: readonly SpotPay[]; readonly thing: string; /** Where the thing is left, 0 to 1. */ readonly rests: number };
/** What its `decayed` carries: what came off the bar, by kind. */
export type Decayed = { readonly off: BarRead };
/** What its `spotMoved` carries: how far along the row's own thing is now, or the `thing` that moves whole. */
export type SpotMoved = { readonly at: number; readonly thing?: string };

// ---- the line's fight state (2.1 to 2.6; 9.1) ----------------------------------------------------------------------------

/**
 * One card in the line: its uid, key and tier, its points (as played, and what a clause has added to it since), whether it is plain, and what it put on the bar as
 * played (`put`: its print with a Wind Up, Bell-Metal Bearings, Again and the Ultimate bonus; bar.ts `printOf`), which
 * polish takes back off (T4 r4 verifier, finding 5).
 */
/** How much of itself a play counts for: `n`, of all it does; `lasts`, of what outlasts the fight (`line/stale.ts`), which never counts more than once. */
export type Share = { readonly n: number; readonly lasts: number };

/** A trick she played this turn: the card, and the kind it was a trick of. */
export type TurnTrick = { readonly uid: number; readonly kind: Kind };

/** The wheel under her board (`line/wheel.ts`): the kind that doesn't go stale this turn, null before her first trick; how often the next one of it counts; how many rounds she has closed this turn; and the cards of the last one, by uid, in the order played. */
export type WheelView = { readonly kind: Kind | null; readonly next: number; readonly rounds: number; readonly round: readonly number[] };

export type LineCard = {
  readonly uid: number;
  readonly key: string;
  readonly tier: number;
  points: number;
  readonly plain: boolean;
  /** A plain card: how many of its points the multiplier works on, for it counted them (`cardop.ts` `join`, `effects.ts` `addPoints`); only what it prints adds after. */
  into?: number;
  readonly put: Bar;
  /** What its own words put on the bar besides, for its sticker to say (`LineView.cards`); no rule reads it. */
  also?: Bar;
  /** The Grip its own words gave besides its hand tricks', for its sticker to say what it brought where Grip multiplies (`landing.ts` `lineWith`); no rule reads it. */
  grips?: number;
  /** Played like the trick before it on a heckled turn: it scores nothing, whatever a clause would add to it. */
  readonly stale?: true;
  /** How much of itself it counts for, where that is not once: less for the same card again in one line (`line/stale.ts`), more under No Brakes (`line/wheel.ts`). */
  readonly share?: number;
  /** The same of what outlasts the fight, where that is another share. */
  readonly lasts?: number;
  /** Its play closed a round (`line/wheel.ts`): which of its turn. */
  readonly round?: number;
  /** It was landed before and stayed: it is no trick of the landing's own (the golden hand, `hand.ts`). */
  kept?: true;
  /** Which trick of its turn it was, where the place counts them (`SpotRow.counts`). */
  readonly nth?: number;
  /** It lies there for a turn the card waited (`company.ts` `waited`): what lasts past the fight comes from the card's own place in the line, and not from this one. */
  readonly waited?: true;
  /** The foe it sticks to, by uid: it scores only in a landing on that foe, while he stands (`landing.ts` `counted`). */
  framed?: number;
};

/** What a foe, by uid, owes her in the Hit List. */
export type Owes = { readonly foe: number; readonly n: number };

/**
 * The line in a fight, `enc.mech.line`. Public: the debt reads `bar` (for the counter's words it never writes), `landedOn`
 * and `closing`; the screen reads it all through `observe`. `closing` is the count of turns since her last landing (0 as a
 * fight opens; promise 7): the next closing-in hit is `closing.first * closing.times ** closing`.
 */
export type LineState = {
  /** The cards in the line, in play order (polish takes the last). */
  cards: LineCard[];
  /** Points of cards that print a symbol, and what readers added (2.3: these spin multiplies). */
  trickPoints: number;
  /** Points of plain cards (added after spin). */
  plainPoints: number;
  bar: Bar;
  grip: number;
  closing: number;
  /** Dead Hang's held hit (promise 14). */
  held: number;
  /** Her Block does not fall at her next turn's start (Last Rail, Scab Over; `keepsBlock`). */
  keepBlock: boolean;
  /** Tricks played this turn, by kind (the Ultimate bonus: the second of a kind; Again; Bell-Metal Bearings). */
  printed: Bar;
  /** How often she has played each card in this line and in this turn, by `line/stale.ts` `keyOf`; absent, nothing yet. */
  done?: { readonly line: Readonly<Record<string, number>>; readonly turn: Readonly<Record<string, number>> };
  /** The card she played last, how much of itself that play counts for, and which round of the turn it closed; whatever makes it happen again reads it here. Absent, she has played none. */
  playing?: Share & { readonly uid: number; readonly round?: number };
  /** Under No Brakes, the tricks she has played this turn, in order, but for those that counted for nothing: the kind that doesn't go stale, how often the next one counts and the rounds are all reckoned from it (`line/wheel.ts`). Absent, none yet. */
  turnTricks?: readonly TurnTrick[];
  /** Flips put on the bar in this turn, for a price that goes on over a landing (Primo's); absent, none yet. */
  flipsThisTurn?: number;
  /** Tricks played this turn (the Sisters' penance, Shrine Nose; the screen shows it: ask T7-penance-sum). */
  tricksThisTurn: number;
  /** Her deck has been shuffled this turn: what waits for a shuffle comes once a turn. */
  shuffled: boolean;
  /** What cards add to this line's multiplier, until it is landed. */
  mult: number;
  /** Which card or part gave how much of `mult`, by uid or key; absent, nothing yet. */
  gave?: Readonly<Record<string, number>>;
  /** Wind Ups waiting for this turn's next spin trick. */
  windUps: number;
  /** Rides on this line so far, the one under way included: turns ended with a card in it and no landing (Let It Ride, Trench Wheels). */
  ridden: number;
  /** Laps of this line so far (Lap of Honour): whatever says "for each ride on this line" counts them with the rides, and nothing else does. Absent, none yet. */
  laps?: number;
  /** This turn ended on a ride: the Grip, the wipe-out and decay settle at her next turn's start. */
  rode: boolean;
  /** The ride's god trick, set as the ride is taken: `lastRail`, `deadHang` or `fourUnder`, or null. */
  riding: GodTrick | null;
  /** Their turn took health while the line rode (set in `afterHit`). */
  tookOnRide: boolean;
  /** She wiped out: energy less this turn (`afterDraw` reads it). */
  wipedOut: boolean;
  deathGrip: { armed: boolean; spent: boolean };
  /** The fight's spot: its shape and kinds, the Ultimate bonus, and whether its bonus still stands (the Teeming eat it). */
  spot: { readonly shape: SpotShape; readonly kinds: readonly Kind[]; readonly ultimate: boolean; bonus: boolean; /** Bare floor (`CaseLine.bare`): it never had a bonus. */ readonly bare?: true; trick: SpotNow | null };
  /** What a fight that is a debt's goes by (`line/watched.ts`); absent in any other. */
  watched?: Watched;
  /** The kinds of trick whose price she has paid here, and in which turn (`line/priced.ts`). */
  paidKinds?: { readonly turn: number; readonly kinds: readonly Kind[] };
  /** What the act's spots have left her with (`line/spot-verbs.ts` `mark`): the run keeps it to the act's end, a tip to the next hard fight. */
  marks: ActMarks;
  /** Her marks (11.4): Grabbed by that foe; Roped and Whistled for her next turn; sand and the Bought's mark on her next landing. */
  grabbedBy: number | null;
  roped: boolean;
  /** The kind that is roped off; a fight kept from before one could be another says none, and it is grinds. */
  ropedOff?: Kind;
  whistled: boolean;
  sand: number;
  marked: boolean;
  /** Those who have stepped in this turn, and what each does once the others have had theirs (`line/arrives.ts`). */
  arrivals?: { readonly who: number; readonly what: SpotArrival }[];
  /** For her next turn: a trick of the same kind as the one before it scores nothing (`cardop.ts` `staleKind`). */
  heckled: boolean;
  /** For her next turn: the foe who has each card her draw is short of, by uid (`cardop.ts` `lineDraw`). */
  lifted: number[];
  /** Tricks a Wright holds out of her discard pile, and cards the Picker took out of her hand, by the holder's uid. */
  seized: { readonly by: number; readonly uid: number }[];
  /** Each foe she landed on this turn. */
  landedOn: number[];
  /** By arrival (a foe's uid less 1), the most health taken off that foe: what `progress` keeps through a mend (promise 40). */
  mostTaken: number[];
  /** The foes that have got back up (`FoeLine.getsUp`): each does it once. */
  gotUp: number[];
  /** The foes that would have got back up, felled by a landing that keeps them down (`habits.ts` `keepsDown`). */
  keptDown: number[];
  /** The landing she made last this turn keeps down whom it fells. */
  keeps: boolean;
  /** The biggest landing that has reached each foe, whole, by its uid in order from 1 (`seen` is measured against it). */
  biggestOn: number[];
  /** The biggest landing of this fight, as LAND said it. */
  biggest?: number;
  /** The kind she told the Last Park's crowd she came for (`crowd.ts`), or null: before she has, and in every other fight. */
  called: Kind | null;
  /** Her Highness has stood up (promise 31). */
  receiver: boolean;
  /** Her turns begun with Her Highness at her, in Velvet at 1 or out of her: what its hits grow by (`park.ts`). */
  reached: number;
  /** Her Highness came out as her last turn ended: as this one starts it takes the Block she keeps. */
  cameOut: boolean;
  /** The turn Her Highness came out of her on (`FoeTakes.turn` counts from it). */
  outOn?: number;
  /** She has landed the 8x4 in this fight (`payload.ts` `skateFor` reads it: half of what earns the secret ending). */
  doubled: boolean;
  /** Landings this fight. */
  landings: number;
  /** Coin her cards have taken this fight, less what they paid her: what the test player counts against them. */
  paid: number;
  /** The cards that left her deck for good in this fight (the Wood Chipper's, the worms'), which the test player counts against it too. */
  lost: readonly { readonly card: CardId; readonly upgraded: boolean }[];
  /** The Wood Chipper has had its card for this fight, and the copies that came out of it, by uid (`chipper.ts`). */
  fed: boolean;
  chips: readonly number[];
  /** What a clause outside her turn owes her next one: cards to draw, energy, and cards that come back to her hand, by uid. */
  next: { draw: number; energy: number; back: number[] };
  /** Whether a hit took health since her last turn ended (Not a Scratch). */
  scratched: boolean;
  /** A hit has got through to her in this fight and Swellbow has answered it. */
  swollen?: boolean;
  /** The health a foe who takes aim (`aim`) had as her turn started, by uid. */
  aimers: { readonly uid: number; readonly hp: number }[];
  /** Rides and cards played, this fight: a part may answer the first. */
  rides: number;
  plays: number;
  /** Foes, by uid, who lose the move they show next (`flinch` in their own turn): it is taken as her turn starts. */
  flinch: number[];
  /** Every foe has lost this turn by a trick she rode with (Chicken): nobody closes in until her next one. */
  blinked?: true;
  /** What each foe has hit her for since she last landed on it, while she holds the Hit List. */
  owes?: Owes[];
  /** Bail Money has just paid: nothing but what she pays herself hurts her until her next turn, and it pays no second time. */
  bailed: boolean;
  /** The sponsor has been paid this fight: its energy comes every turn. */
  sponsored: boolean;
  /** The bar of the line she landed this turn; null while she has landed none in it. */
  landedWith: Bar | null;
  /** The bar of the first line that could have won the fight, noted as that turn ends, which Long Ride Home keeps; absent until then. */
  firstWin?: BarRead;
  /** The points the Notched Deck has given each card for good (`LineRun`). */
  notches: Notches;
  /** The points a card has more for this fight alone (From the Top); absent, none has. */
  honed?: Notches;
  /** The cards that have done what they do once a fight, by uid (`line/effects.ts` IFS `once`: One of These Days, Cover Shot, Whiplash Claim); absent, none has. */
  learned?: readonly number[];
  /**
   * The card of her line that keeps their hits off her for this ride (Crumple Zone), by uid: what gets past her Block comes
   * off the line instead, a `part`th of it. Set as she rides or goes round; the card leaves the line as her next turn starts
   * or the lap is over. Absent, none does.
   */
  crumples?: { readonly card: number; readonly part: 1 | 2 };
  /** Whoever hangs on the Tow Rope, the last foe she felled, until he has taken a hit for her; absent, nobody. */
  towed?: Towed;
  /** The foe each card picked that holds one to his weakest hit (You're Doing Great), kept for the fight by the card, and whether that hit goes stale; it holds while the card lies in the line. Absent, none has. */
  picked?: readonly { readonly card: number; readonly foe: number; readonly tires: boolean }[];
  /** How often each foe has made a hit that goes stale since she last landed, by uid; absent, nobody has. */
  tired?: Readonly<Record<string, number>>;
  /** Whoever came up out of the undercity with her (`LineRun`). */
  company: Company;
  /** The kind of trick that counts for nothing in this fight (`boards.ts`, No.); null on any other board. */
  refused: Kind | null;
  /** What her last fights left on record (`LineRun.record`), as this one opened. */
  record?: Remembered;
  /** The landings of the run that came nearest to what the gods ask for, those of this fight with them; absent before the first. */
  near?: Near;
  /** The tricks done this fight, by kind; the kind done most, the later of two that are level; and the most done in one turn. */
  did: Bar;
  didMost: Kind | null;
  mostTricks: number;
  /** The most tricks she has landed in one line, in this fight and all the run before it (`hand.ts`). */
  longest: number;
};

/** How a turn of hers ends, for whoever goes by it: she lands, or she rides on, if only to stay on. */
export type Ended = "land" | "ride";
/**
 * What she has done in this turn and the last one (`line/watched.ts`): the kinds of trick of this turn so far (`now`) and of the one
 * `before`; how the `last` turn ended, null on the first; the `end` of the turn just over while they have theirs, with what her line's last
 * trick was worth, the kinds in the line, and whether it was the one way open to her; whether anybody has fallen this turn; what she has
 * `landed` on each this turn, by uid; how many turns running each has been `left` alone; what one of them has in his `belly`; and the trick
 * the long `hand` has (`line/marks.ts`), with its place in the line, and whether it has `taken` this turn's.
 */
export type Watched = {
  readonly now: readonly Kind[];
  readonly before: readonly Kind[];
  readonly last: Ended | null;
  readonly end: { readonly how: Ended; readonly forced: boolean; readonly worth: number; readonly kinds: readonly Kind[] } | null;
  readonly fell: boolean;
  readonly landed: Readonly<Record<string, number>>;
  /** Those a landing was made on this turn, and not only ran on to. Absent in a fight saved before 2027-01-02. */
  readonly aimed?: readonly number[];
  readonly left: Readonly<Record<string, number>>;
  readonly belly: Readonly<Record<string, number>>;
  readonly hand: { readonly card: LineCard; readonly at: number } | null;
  readonly taken: boolean;
};

/** A foe on the Tow Rope, and the name he fell by. */
export type Towed = { readonly enemy: string; readonly name: string };

/** What the line keeps in the run between fights: what the run counts of its tricks, on any board (`tally`); the kind the next fight counts for nothing (`boards.ts`, No.); the bar Long Ride Home starts the next one with, the points the Notched Deck has given each card for good, by uid, and what whoever came up out of the undercity with her has done. */
export type LineRun = { readonly bar: Bar | null; readonly notches: Notches; readonly company?: Company; readonly tally?: RunTally; readonly refused?: Kind; readonly marks?: ActMarks; readonly record?: Remembered };
/** Her biggest landing at an ordinary fight of the run, as LAND said it, and which fight that was (a case's id); and the most tricks she has landed in one line. */
export type Remembered = { readonly best: number; readonly at?: string; readonly longest?: number; readonly near?: Near };
/** For each line the gods ask for from Act 2 on, the bar of the landing that came nearest to it (`feats.ts` `nearer`): a 4x4 by the kind that leads it, and the Groove. */
export type Near = Readonly<Partial<Record<Kind | "groove", BarRead>>>;
/** What the spots of an act have left her with, by name with how much of each: gone as the next act begins, but for the tips (`spot-verbs.ts` `marksIn`). */
export type ActMarks = { readonly act: number; readonly of: Readonly<Partial<Record<ActMark, number>>> };
/** `tip`: the next hard fight pays more, in whatever act. `licence`: a Privateer's, taken off him. `home`: men sent home, each so much off the act's boss. `unseen`: nobody can say it was her. */
export type ActMark = "tip" | "licence" | "home" | "unseen";
/** The tricks of a run by kind, the most of them in one turn, and the fights after Act 1 that were won on their first turn. */
export type RunTally = { readonly did: Bar; readonly turn: number; readonly first: number };
/**
 * What whoever came up out of the undercity with her has done (`line/company.ts`), its cards by uid: the worms' last meals,
 * oldest first (`LineTuning.parts` `wormMeals` of them at most); the last few cards the Limpet has turned into copies of a last trick, which are free (`stampFree`), and
 * those of them she has not played yet (`fresh`); the card the Picker holds for her, and the turns it has waited (`keepTurns` at most).
 */
export type Company = { readonly meals: readonly Meal[]; readonly stamped: readonly number[]; readonly fresh?: readonly number[]; readonly waits?: Waits | null };
/** A card the worms have eaten, and the symbols it puts on the bar; `card` is null for what an earlier build kept only the symbols of. */
export type Meal = { readonly card: string | null; /** It was a fixed one. */ readonly fixed?: true; readonly bar: BarRead };
/** `out`: she has played it in this fight, and has it every turn of it. */
export type Waits = { readonly uid: number; readonly turns: number; readonly out?: true };
/** Points a card has for good past the printed ones, by its uid. */
export type Notches = Readonly<Record<string, number>>;

/** One item of what a landing deals, as the Land button shows it, item by item (2.3, promise 3): "17 × 1.5 + 6". */
export type LandingItem = {
  readonly what: "tricks" | "spin" | "plain" | "seven20" | "blessing" | "part" | "board" | "place" | "sand" | "mark" | "thing";
  /** The item's number: points added, or a multiplier (`spin`, `blessing` at a share). */
  readonly n: number;
  /** `n` is what each of them takes, however large the landing was (a pot's heat). */
  readonly whole?: true;
  readonly words: string;
  /** The part of hers it comes from: it is seen to do it as she lands. */
  readonly by?: PartKey;
};

/**
 * One thing the line's multiplier is made of (`line/bar.ts` `timesParts`): how many of it there are and what they add to
 * the 1 it starts at. The screen writes the sum from these: "×3.5: 1, four tricks +1, two spins +0.5, three kinds +1".
 */
export type TimesPart = {
  readonly what: "tricks" | "spin" | "kinds" | "grip" | "flips" | "rides" | "styles" | "hand" | "cards" | "crowd" | "closing" | "plain" | "hour" | "most";
  readonly n: number;
  readonly adds: number;
  /** `tricks`: how many there are of each kind. (`hour`: the place's own, what the Gatehouse Clock's hand stands at.) */
  readonly of?: BarRead;
  /** What cards and parts bring of it by their own words, each by its name. What is left of `adds` is so for anybody. */
  readonly from?: readonly Gives[];
};
/** A card or part of hers (`key`, by which its picture is found) and what it adds to the multiplier. */
export type Gives = { readonly key: string; readonly name: string; /** A fixed card, whose picture bears its + as its name does. */ readonly fixed?: true; readonly adds: number };

/**
 * The line as it stood once a card was in it (`line/landing.ts` `tallyOf`), oldest first: the tricks' points and the
 * multiplier so far, the plain points so far. The last is the landing's own, so a landing is played back by these.
 */
export type TallyStep = { readonly uid: number; readonly key: string; readonly points: number; readonly times: number; readonly parts: readonly TimesPart[]; readonly plain: number; /** The round of its turn that this trick closed (`LineCard.round`). */ readonly round?: number };

/** The landing a payload would make (`line/landing.ts` `landingOf`): `observe` shows it and `turnEnd` deals it (promise 3). */
export type Landing = {
  /** What the line deals before any foe's Block. */
  readonly deals: number;
  readonly trickPoints: number;
  readonly plainPoints: number;
  /** Whether it wins the fight: every foe falls for good, and none is still to come. */
  readonly endsFight: boolean;
  /** The multiplier on trick points: spin's figure and the additions for each trick and for the kinds (LN665, LN666). */
  readonly times: number;
  /** What `times` is made of, beside the 1 it starts at. */
  readonly parts: readonly TimesPart[];
  readonly tally: readonly TallyStep[];
  /** What the multiplier stood at before the first of its cards, where that is more than 1: what lay on the bar already. */
  readonly from?: number;
  readonly seven20: boolean;
  readonly items: readonly LandingItem[];
  /** The foes it fells, by uid, in the order it carries (promise 5); Velvet stops at 1 and nothing carries past her. */
  readonly fells: readonly number[];
  /** Those of them that get back up. */
  readonly up: readonly number[];
  /** Those of them the Scab's flies get up again, whole (`line/marks.ts`). */
  readonly flies?: readonly number[];
  /** The health and Block it takes off the foes in all: what is past a foe's last health, or past Velvet's 1, takes nothing. */
  readonly takes: number;
  /** Where it clears the room with somebody still to come and a card of the line may keep them out (On the Nose): how many lots stay out. */
  readonly door?: { readonly shuts: number; /** That, a sentence. */ readonly says: string };
  /** What it takes, health and Block, off one who still stands after it, by uid: whoever it passes on to as well. */
  readonly hurts: Readonly<Record<number, number>>;
  /** What Dead Hang holds that this landing pays: 0 when it ends the fight (promise 14). */
  readonly heldLands: number;
  /** On a thing that holds so much of its own (a pot): what is in each one this tips, one after another. `deals` is all of it. */
  readonly pours?: readonly number[];
  /** What is over once the last of those has gone over, and the one of them it goes on into. */
  readonly rest?: { readonly foe: number; readonly n: number };
  /** On a thing: what the line came to, before the thing made of it what each of them gets (`deals`). */
  readonly comes?: number;
  /** The spot's trick, where this landing does it. */
  readonly trick?: SpotDid;
  /** The rounds that lie in its line (`LineCard.round`), where there are any. */
  readonly rounds?: number;
};

// ---- the end of the turn (2.1 step 3; 9.1 `endTurn`) ---------------------------------------------------------------------

/** The end-turn payload: land on a foe, land on the thing in the row that is no foe (a spot's, `line/spots.ts`), ride on (with an empty line: stay on), or skate with Velvet at the Last Park. */
export type LinePayload = { readonly t: "land"; readonly foe: number } | { readonly t: "thing" } | { readonly t: "ride" } | { readonly t: "skate"; readonly foe: number };

export function payloadText(p: LinePayload): string {
  return p.t === "ride" || p.t === "thing" ? p.t : `${p.t}:${p.foe}`;
}

/** The payload a string names, or null. */
export function parsePayload(text: string): LinePayload | null {
  if (text === "ride" || text === "thing") return { t: text };
  const m = /^(land|skate):(\d+)$/.exec(text);
  return m === null ? null : { t: m[1] as "land" | "skate", foe: Number(m[2]) };
}

/** A landing a card made in the middle of a turn, as its `landed` carries it: what it dealt, to one foe or to every one. `thing`: the turn's own landing on the thing in the row, which each of them gets his share of. */
export type CardLanding = { readonly all: boolean; readonly landing: Landing; readonly thing?: true };

/**
 * The line's public events (`emitMech(es, "line", ev, n, say, about)`). At a landing, in this order: `landed`, then one
 * `ultimate` for each kind at four or more. The debt hears them in its `turnEnd` and runs `feats.ts` `settle` on
 * `landed`'s bar: the line names no debt (L62).
 */
export const LINE_EV = {
  /** A trick joined the line; n: its points. */
  trick: "trick",
  /** Under No Brakes she plays a trick of the turn's kind for the second time in the turn, told before it lies in the line; n: which round of the turn that closes; about.card: the card. */
  round: "round",
  /** A landing; n: the bar, packed (`packBar`); about.foe: the foe landed on; about.shares: the cards by share; about.own: a
   * card's landing, in the middle of a turn, as the page plays it back (`CardLanding`). */
  landed: "landed",
  /** The golden hand comes down for the landing just dealt (line/hand.ts), and its coin after it; n: the tricks in the line. */
  hand: "hand",
  /** Four or more of a kind landed, as a landing counts them: an Ultimate (LN509); n: the kind's index in `KINDS`. */
  ultimate: "ultimate",
  /** They close in as she rides, or after her lap; n: the closing-in hit dealt (0 when held). */
  rode: "rode",
  /** Her Highness takes all her Block before it hits in her next turn, if she rides; n: 1. */
  takesAll: "takesAll",
  /** They have had enough: from this turn on they close in even when she lands. */
  enough: "enough",
  /** A landing's feats, before its blow: who goes home by them, or in the last fight which debts go; n: how many; about.own: who (`Sends`). The debt does it once the landing is over. */
  sends: "sends",
  /** They closed in after a landing; n: the hit. */
  closedIn: "closedIn",
  /** A landing has gone into Old Bellyful, all of it (`line/daemons.ts`); n: so much; about.foe: him. */
  swallowed: "swallowed",
  /** A god's mark has done what it does (`line/marks.ts`): the axe or the whip comes down, n: the health it takes past her Block; about.own: whose. */
  mark: "mark",
  /** The long hand takes the turn's first trick, gives it back twice as she rides on, or keeps it as she lands; n: its uid. */
  baited: "baited",
  givenBack: "givenBack",
  kept: "kept",
  /** Only one of them is left as her turn ends, and whoever is next steps in beside him; n: how many they are. */
  beside: "beside",
  /** She goes round once (Lap of Honour), and what her line says of a ride happens; n: which time round. They close in after the last (`rode`). */
  lapped: "lapped",
  /** A hit took points off her line and not health off her (Crumple Zone); n: how many. */
  crumpled: "crumpled",
  /** The card that kept their hits off her leaves the line (Crumple Zone); n: its uid. */
  dropsOut: "dropsOut",
  /** Her landing clears a room it wouldn't clear without the card, and whoever was next in stays out (On the Nose); n: how many lots. */
  shut: "shut",
  /** A landed card has made tricks of hers better for good (High Five); n: how many. */
  fixed: "fixed",
  /** Dead Hang held the closing-in hit; n: held now. */
  held: "held",
  /** What Dead Hang held landed on her; n: its size. */
  heldLanded: "heldLanded",
  /** A Grip spent covering their turn; n: Grip left. */
  grip: "grip",
  /** A wipe-out; n: the health it cost. */
  wipedOut: "wipedOut",
  /** Decay; n: the symbols it took; about.own: which (`Decayed`). */
  decayed: "decayed",
  /** Velvet stopped at 1; then Her Highness stood up (n: his uid). */
  velvet: "velvet",
  receiver: "receiver",
  /** She skated with Velvet: the secret ending. */
  skated: "skated",
  /** The spot's trick is done; n: its number; about.own: what it pays and what moves (`SpotDone`); about.foe: whom it is done to. What it pays at once follows it. */
  spotDone: "spotDone",
  /** The spot's trick can't be done any more, and wasn't; n: its number. */
  spotLost: "spotLost",
  /** The place did something by itself, or its thing moved on; n: the row's count now; about.own: what moves (`SpotMoved`); about.foe: whom it is done to. */
  spotMoved: "spotMoved",
  /** She told the crowd what she came for; n: the kind's place in `KINDS`. */
  called: "called",
  /** A trick of the called kind joined the line; n: how many of them it holds. */
  cheered: "cheered",
  /** A line with the called kind in it is landed; n: how many of them it holds. */
  roared: "roared",
  /** She fed the Wood Chipper; about.card: what it ate; n: how many copies come out. */
  fed: "fed",
  /** A card's clause happened, or a part of hers did something; n: how much; about.card or about.relic: whose. A Style in play and a part in the run bar light on it. */
  fired: "fired",
  /** What a Style did brought the moment it answers again, and it does not answer itself: its circle ends here; about.card: whose. Its plaque is struck through. */
  stopped: "stopped",
} as const;
export type LineEv = (typeof LINE_EV)[keyof typeof LINE_EV];

// ---- the gods: blessings and debts (2.7, 2.8, 3) ---------------------------------------------------------------------------

/** The twelve blessings, three a god, by id. The data is `debt/blessings.ts`'s. */
export const BLESSINGS = ["frenzy", "edge", "bloodIn", "callus", "overgrowth", "regrowth", "more", "again", "afterglow", "foresight", "loophole", "upTheSleeve"] as const;
export type BlessingId = (typeof BLESSINGS)[number];

/** A blessing she holds, which works from the taking: its god, the act it was taken in, and its debt (0: paid for as she took it). */
export type Blessing = { readonly id: BlessingId; readonly god: Kind; readonly act: number; readonly debt: number };

/** Where a debt was opened: a blessing at the stash, a Rest or the pump room; a card; a foe (the Oathless). */
export type DebtFrom = "stash" | "rest" | "pump" | "card" | "foe";

/** The stops of the act's map that are a debt's, by id, laid as the gift is taken (`debt/road.ts`): the one where its god's daemon stands himself, null where he has none, and those under his mark, in the order of the rows. */
export type Road = { readonly his: string | null; readonly marks: readonly string[] };

/** One debt, a crack in her board, oldest first. `id` counts from 1 in the run; its god is its blessing's; `act` the act it is owed in, for nobody leaves an act owing. `held`: how many blessings she held as she took its own, paid for or not: each makes who comes for it bigger (`DebtTuning.perHeld`). Absent: none, and in a run saved before 2027-01-02. */
export type Debt = { readonly id: number; readonly god: Kind; readonly blessing: BlessingId | null; readonly act: number; readonly from: DebtFrom; readonly road: Road; readonly held?: number };

/** The three ranks of a god's daemons: the small one who comes in numbers, the middle one, the great one. */
export type Size = "small" | "middle" | "great";

/** Where the gods' offer stands (2.7): an act's stash, after its first fight or in Act 1 its second, a Rest, the pump room; by the map's stop id. */
export type OfferPlace = { readonly at: "stash" | "rest" | "pump"; readonly stop: string };

/** The offer under way: the blessings shown, those taken, and whether it is ended (Walk on, moving on, or the act's cap). */
export type Offer = { readonly place: OfferPlace; readonly shown: readonly BlessingId[]; taken: BlessingId[]; ended: boolean };

/**
 * The debt's run state, `run.mech.debt`. `owed` oldest first. `letGo`: the debts she is rid of this run, by id, whether she beat his
 * daemon or sent him home (Pay Them Back; the ending's fact); `freed`: those of them a god let go, in order, for what each says to it. `offers`: each offer answered, at its stop (LN322, LN323: refusals by
 * act), one she walked on from or moved on from included: a fight's close answers every offer passed since the last.
 */
export type DebtRun = {
  blessings: Blessing[];
  owed: Debt[];
  letGo: number[];
  freed: number[];
  nextId: number;
  offer: Offer | null;
  offers: { readonly act: number; readonly at: OfferPlace["at"]; readonly stop: string; readonly shown: number; readonly taken: number }[];
};

/**
 * A daemon on the board: his uid, his god and his rank, and the debt he came for (0: somebody called him). `from`: the first turn he does anything. `bodies`: how
 * many of them he is (the Weepers hold one another up, and are one foe with one bar). `down`: he has gone, and the landing that felled him is still to be heard. `roll`: what Told You So's boards come out of, drawn as he comes: a copy of the fight has other dice.
 */
export type DaemonOn = { readonly uid: number; readonly debt: number; readonly god: Kind; readonly size: Size; readonly from: number; /** The first turn his trick counts: he has had a turn by then (`DebtTuning.looks`). Absent: from the start, in a fight saved before 2027-01-01's evening. */ readonly looks?: number; /** How many times his health and his blows are what his kind's are, by what she held (`Debt.held`). Absent: once. */ readonly times?: number; bodies: number; down?: true; readonly roll?: number };

/** What the stop a fight is fought at is to a debt (`debt/road.ts` `hereOf`): his own, one under his mark, or the act's boss with him beside. */
export type HereHis = { readonly is: "him" | "mark" | "gate"; readonly debt: number; readonly god: Kind };

/**
 * The debt in a fight, `enc.mech.debt`: the run's state as the fight opened, changed by the fight (a debt she is rid of); `run.close`
 * writes it back. `standing`: the daemons on the board. `waiting`: the debts whose daemon is still to step in beside this boss, oldest first.
 * `said`: debts let go this fight, for the gods' line once each (promise 23).
 */
export type DebtState = {
  blessings: Blessing[];
  owed: Debt[];
  letGo: number[];
  freed: number[];
  nextId: number;
  here: HereHis | null;
  standing: DaemonOn[];
  waiting: number[];
  said: number[];
  /** The fight's own dice, the same in every copy of it. Regression (dealt, 2027-01-01): a card looked at had Told You So step in with the boards of the copy's. Absent in a fight saved before. */
  dice?: number;
};

/** Who goes home by a landing's feats, by uid (in the last fight, by debt), and the name of the feat that does it: of one who is several bodies, once for each that goes. */
export type Sends = { readonly who: readonly { readonly id: number; readonly feat: string }[] };

/** The debt's public events (`emitMech(es, "debt", ev, n, say, about)`). */
export const DEBT_EV = {
  /** A debt opened in a fight; n: debts owed now. */
  owed: "owed",
  /** A blessing taken at an offer; n: debts owed now. */
  taken: "taken",
  /** A daemon came in beside the boss, or was called; n: his debt's id, 0 for none; about.foe: him. */
  daemon: "daemon",
  /** A trick sent one of them home, and it was not the last who came for his debt; n: the debt's id; about.foe: him. */
  sent: "sent",
  /** A trick, or a place, let a debt go; n: its id. Its god's line is said with it (LN264). */
  letGo: "letGo",
  /** The last who came for a debt is beaten, and it is gone; n: its id. No god says anything. */
  beaten: "beaten",
  /** Walk on at an offer; n: 1. */
  refused: "refused",
} as const;
export type DebtEv = (typeof DEBT_EV)[keyof typeof DEBT_EV];

// ---- what the screens read (`observe`; the client builds on these) -------------------------------------------------------

/** A move's hits: what each comes to, and how many there are. */
export type Blow = { readonly n: number; readonly times: number };

/** One end of the turn with its price in words (2.4, promise 4): "Ride on: you take 14 and spend 1 Grip. Your line stays, less a spin." */
export type EndPrice = {
  readonly payload: string;
  readonly words: string;
  /** What of `words` is no part of what the ride takes off her, which the page says from the step itself: a sentence for each thing, the first of them first. */
  readonly more?: readonly string[];
  /** It leaves one of them, and whoever is next steps in beside him (`LINE_EV.beside`): the sentence of `words` that says so. */
  readonly beside?: string;
  /** What Decay takes off the bar as her next turn starts, in a sentence of `words`: "Your line stays, less a spin."; absent where it takes nothing. */
  readonly decays?: string;
  /** The energy her next turn is short of for falling off, where that costs her any. */
  readonly less?: number;
  /** Health their turn would take, the closing-in hit and the wipe-out included. */
  readonly takes: number;
  readonly grip: number;
  readonly wipeOut: boolean;
  readonly decay: Bar;
  readonly closingHit: number;
  readonly held: number;
  readonly godTrick: GodTrick | null;
  /** The debts that a line landing as they hit her lets go, and which they are, a sentence of `words`, as a landing's own (`LandPrice`). */
  readonly letsGo: number;
  readonly gone?: string;
  /** The Block she would have left that Her Highness, or its arm, takes. */
  readonly collected: number;
  /** Who takes it and how much each: of two who would, the first leaves the second none. */
  readonly collectors?: readonly { readonly foe: number; readonly n: number }[];
  /** Its next move's hits after that, as it will show them. */
  readonly nextBlow?: Blow;
  /** Those who make the move they show now again in their next turn, by uid. */
  readonly again?: readonly number[];
  /** What the mark over this fight makes of it. */
  readonly mark?: MarkDoes;
  /** What each of the gods' daemons hits her for after it, by uid. */
  readonly blows?: Readonly<Record<string, number>>;
  /** The spot's trick, where this ride does it. */
  readonly trick?: SpotDid;
  /** What stands over some of them in place of the hit they show, as this ride would have it. */
  readonly signs?: readonly SpotSign[];
  /** What becomes of the line: the points their hits take off it and not off her, and that the card that has them do so leaves it (Crumple Zone), a sentence of `words`. */
  readonly onLine?: string;
  /** The cards the fall makes better for good, and by how many points (One of These Days). */
  readonly better?: readonly { readonly uid: number; readonly n: number }[];
};

/** A landing on one foe with its words (2.3, promise 3): "17 × 1.5 = 25. The Kick lets one go." `brings`: it reaches Velvet at 1, whoever it is on, and Her Highness comes out of her. `goesOn`: her turn goes on after it. */
export type LandPrice = { readonly payload: string; readonly foe: number; readonly words: string; /** What the gods' daemons make of it: who comes as one of them falls, and what goes into a belly (`own` is in `words` too). */ readonly own?: string; /** What the mark over this fight makes of it. */ readonly mark?: MarkDoes; /** What each of the gods' daemons who still stands hits her for after it, by uid. */ readonly blows?: Readonly<Record<string, number>>; /** It leaves one of them, and whoever is next steps in beside him: the sentence of `words` that says so. */ readonly beside?: string; /** What the place asks for it, a sentence of `words`; `hook`: it is the blow of somebody it fells, and her Block meets it. */ readonly costs?: string; readonly hook?: true; /** What whoever it lets in does, where that has a picture of its own. */ readonly lets?: Pick<SpotArrival, "says"> & { readonly mark: SpotMark }; /** What whoever it lets in does to her, whether or not that has a picture of its own. */ readonly arrives?: SpotArrival; /** The Block she would have left that Her Highness takes after it, its next move's hits then, and all the Block on it then (`by`: its uid). */ readonly collected?: number; readonly nextBlow?: Blow; readonly wears?: { readonly by: number; readonly n: number }; /** What stands over some of those it leaves, as this landing would have it (`EndPrice.signs`). */ readonly signs?: readonly SpotSign[]; readonly landing: Landing; readonly letsGo: number; /** Which debts those are, a sentence of `words`. */ readonly gone?: string; readonly brings: boolean; /** What comes with that, a sentence of `words`: who goes, and the Block it wears for her debts. */ readonly comesOut?: string; readonly goesOn: boolean; /** What else comes of it as one it fells gets back up, a sentence of `words`. */ readonly besides?: string; /** The tricks in it, where it is the longest line of the run and the golden hand comes for it. */ readonly longest?: number; /** The trick the Notched Deck gives points by it, for good, a sentence of `words`. */ readonly notches?: { readonly of: number; readonly says: string }; /** The tricks it makes better for good by a card of the line (High Five), by uid, and the sentence of it. */ readonly fixes?: { readonly of: readonly number[]; readonly says: string }; /** What becomes of the cards, a sentence of `words`: one of them puts the line back on her draw pile (From the Top). */ readonly pile?: string };
/** A landing on the thing in the row that is no foe: what it does, and what of it each of them gets. */
export type ThingPrice = Omit<LandPrice, "foe" | "brings" | "comesOut"> & { readonly name: string; readonly each: number };

/** What a mark makes of an end of the turn: the health it takes past her Block (0: none), and that in a sentence. */
export type MarkDoes = { readonly n: number; readonly says: string };
/**
 * The mark over this fight (`line/marks.ts`): whose, what it says, and its blow (0 for one that has none). `due`: as things stand it comes down
 * as she rides on. The axe: `fell`, whether somebody has fallen this turn. The whip: `last`, how her last turn ended. The long hand: `has`, the trick it took this turn.
 */
export type MarkView = { readonly god: Kind; readonly says: string; readonly n: number; readonly due: boolean; readonly fell?: boolean; readonly last?: Ended | null; readonly has?: { readonly uid: number; readonly name: string; readonly points: number; readonly bar: Bar } | null };
/**
 * One of the gods' daemons as his deed stands now (`line/daemons.ts`), by uid: what he hits her for if she rides on now (`hits` blows of `each`), whether that
 * goes `past` her Block, and what it hangs on. Hill Bomb: `left`, the turns running she has left him alone. Seen It: `seen`, the kinds of her last turn, and `fresh`, whether she has done another.
 * The Fine Print: `card`, her line's last trick, and `times`. Butcher's Bill: `axe`, this is its turn, and `off`, what is knocked off it already.
 * Old Bellyful: `under`, and `belly`. Too Much: `held`, the kinds that hold an arm back. Told You So: `boards`, this turn's and the next two. The Heels: `up`. The Skinners: `first`, he swings if she lands.
 */
export type DeedView = {
  readonly uid: number; readonly key: string; readonly hits: number; readonly each: number; readonly past: boolean;
  readonly left?: number; readonly seen?: readonly Kind[]; readonly fresh?: boolean; readonly card?: number | null; readonly times?: number; readonly axe?: boolean; readonly off?: number;
  readonly under?: number; readonly belly?: number; readonly held?: readonly Kind[]; readonly boards?: readonly Ended[]; readonly up?: boolean; readonly first?: boolean;
};

/**
 * The undercity's hold on her now: the spins its worms take off each landing; which trick of a turn scores nothing and
 * whether that is the next one; the kinds its signs forbid and what a trick of each costs her; and the card it eats if she
 * ends her turn now, by uid.
 */
export type ManagementView = {
  readonly worms: number;
  readonly hush: { readonly nth: number; readonly next: boolean } | null;
  readonly bans: readonly { readonly uid: number; readonly kind: Kind; readonly hits: number }[];
  /** How many more tricks she may play this turn before each one hits her, and for how much; null with nobody counting. */
  readonly long: { readonly left: number; readonly hits: number } | null;
  readonly eats: number | null;
  /** The foes a landing has to outdo, each by uid with the biggest she has put on it. */
  readonly seen: readonly { readonly uid: number; readonly best: number }[];
  /** The foes in hot fat, each by uid with the health of a landing that spits back 1. */
  readonly fat: readonly { readonly uid: number; readonly per: number }[];
  /** The foes that will get back up when they fall, each by uid with the health it gets up with. */
  readonly getsUp: readonly { readonly uid: number; readonly with: number; /** Where the place has him get up more than once: how many times more, and nothing keeps him down. */ readonly times?: number; /** What has him get up as often as he falls. */ readonly says?: string }[];
};

/**
 * The crowd at the Last Park (`line/crowd.ts`): the kinds she may call, her deck's strongest first, while it asks; then the
 * kind called, how many tricks of it are in the line, what they add to the multiplier and what one more would.
 */
export type CrowdView = {
  readonly asks: readonly { readonly kind: Kind; readonly tricks: number; readonly key: string }[] | null;
  readonly called: Kind | null;
  readonly n: number;
  readonly adds: number;
  readonly next: number;
  readonly step: number;
};

/** What the board she is on does now (`line/boards.ts`): whether the line has to be ridden on first; the kind that counts for nothing here, and the one that will in the next fight as this one stands; what the next landing counts. */
export type BoardView =
  | { readonly on: "hold-it"; readonly held: boolean; readonly times: number }
  | { readonly on: "no"; readonly refused: Kind | null; readonly next: Kind | null; readonly did: BarRead; readonly times: number }
  | { readonly on: "encore"; readonly times: number }
  | { readonly on: "all-the-skin"; readonly takes: number; readonly out: boolean }
  | { readonly on: "the-same-ten"; readonly better: number; /** It is turn 1, the one that counts. */ readonly now: boolean }
  | { readonly on: "one-trick-pony"; readonly done: boolean; readonly times: number };

/** The Wood Chipper beside her (`line/chipper.ts`): whether it has had this fight's card, how many copies come out, and the copies out in this fight, by uid. */
export type ChipperView = { readonly fed: boolean; readonly n: number; readonly chips: readonly number[] };

/**
 * What the fight as it stands makes of a card of her hand, past what is the card's own (`line/brings.ts`): the points that join its
 * own (`adds`), and how many times over they all count (`times`, 0 for not at all), with what that comes `from`, in a sentence; how
 * often all of it happens (`goes`), and why (`again`).
 */
export type Brings = { /** What playing it now comes to, told off a copy. */ readonly now?: Tried; /** What it adds to the multiplier (`line/multiplier.ts`), where that is not nothing and can be known. */ readonly piece?: { readonly adds: number; readonly why: string }; readonly adds: number; readonly times: number; /** How many times over what its words add for each of something counts, where that is not `times`. */ readonly words?: number; readonly from: string | null; readonly goes: number; /** Of those, the ones for the turns it waited: they bring no coin, health or Fix. */ readonly waits?: number; readonly again: string | null; /** Done so often already that none of its symbols is left: it is no trick any more, and has nothing of what her parts give a trick. */ readonly bare?: true; /** Under the net of the place: the health it costs her as it is played, all its times together, and the kind that net hangs over. */ readonly netted?: { readonly kind: Kind; readonly costs: number }; /** The prices of the room it would pay, laid now, all in one sum. */ readonly priced?: Priced };

/**
 * What playing a card of her hand now comes to, however often it goes off (`line/tried.ts`): the points in the line that are its own, all
 * its count comes to, the symbols it puts there (null for none), the Block that comes with it past what its own words give, all the Block,
 * cards and energy it gives, the health it takes past what its stamp says, what hits her for playing it, and how often each of its clauses does something, by its place in its words.
 */
export type Tried = { readonly own: number; readonly count: number | null; readonly put: BarRead | null; readonly block: number; readonly gives: { readonly block: number; readonly draw: number; readonly energy: number }; readonly lost: number; readonly hits: number; /** It takes all her health, and Bail Money pays for her: with so much coin, and she stands up at so much. */ readonly bail?: { readonly coin: number; readonly to: number }; readonly did: Readonly<Record<string, number>> };

/** A sentence of a card's words that would not happen, were it played now, what it would have done, and why; "" where nothing is to be said of that. */
export type Idle = { readonly says: string; readonly acts: readonly string[]; readonly why: string };

/** The line as a screen reads it (`observe`'s `mech.line`). */
export type LineView = {
  /** `framed`: the foe it sticks to, by uid; it scores only in a landing on that foe. */
  readonly cards: readonly { readonly uid: number; readonly name: string; readonly points: number; readonly plain: boolean; /** A plain card: how many of its points the multiplier works on, where it does on any. */ readonly into?: number; readonly framed?: number; /** How much of itself it counts for, where that is less than the whole (`line/stale.ts`). */ readonly stale?: number; /** How often it counts, where that is more than once (`line/wheel.ts`). */ readonly countsUp?: number; /** The share of what outlasts the fight, where that is another. */ readonly outlasts?: number; /** What it has put on the bar, by its print and by its words, a kind it put none of left out. */ readonly put: Symbols }[];
  /** What a landing counts, a framed trick's points left out. */
  /** `from`: on a line with no card in it yet, the parts of hers that left them there. */
  readonly points: { readonly tricks: number; readonly plain: number; readonly from?: readonly string[] };
  /** What her tricks are multiplied by as the bar stands, and what that is made of beside the 1 it starts at. It may wait over an empty line. `was`: what it was made of before each card of the line (`line/landing.ts` `timesWas`). */
  readonly times: { readonly n: number; readonly parts: readonly TimesPart[]; readonly was: readonly (readonly TimesPart[])[] };
  readonly bar: BarRead;
  /** The symbols on the cards of her hand, which a landing counts besides (Hand-Me-Downs); null where it counts none. */
  readonly inHand: BarRead | null;
  /** The kinds that have their four as the bar is counted: landed, each is an Ultimate, the spins' a 720 (`line/landing.ts` `foursOf`). */
  readonly stars: readonly Kind[];
  readonly lead: Kind | null;
  readonly grip: number;
  /** The next closing-in hit; `anyway`: a landing no longer keeps them off. */
  readonly closing: { readonly turns: number; readonly next: number; readonly anyway: boolean };
  readonly held: number;
  /** The tricks that stayed from a landing and are why this is not the longest line of the run (`line/hand.ts` `stayedShort`). */
  readonly stayed: number;
  readonly spot: { readonly shape: SpotShape; readonly kinds: readonly Kind[]; readonly ultimate: boolean; readonly bonus: boolean; /** Bare floor: neither a bonus nor a trick. */ readonly bare: boolean; /** Whether its kinds count for anything here: its bonus stands, or she holds something that reads them. */ readonly counts: boolean; /** What of hers reads them (spots.ts `READS_KINDS`). */ readonly readBy: { readonly part: boolean; /** The card by its name, with its + where hers is fixed. */ readonly card: string | null }; readonly trick: SpotTrickView | null };
  /** The energy every turn of hers has over the game's own. */
  readonly energyOver: number;
  readonly marks: { readonly grabbedBy: number | null; /** While one of them has her: whether a landing can be made on him, and the thing in the row it can be made on all the same. */ readonly heldTo?: { readonly him: boolean; readonly thing?: string }; readonly roped: boolean; /** The kind roped off (`LineState`). */ readonly ropedOff?: Kind; readonly whistled: boolean; readonly sand: number; readonly marked: boolean; readonly heckled: boolean; /** The foe who has each card her draw was short of. */ readonly lifted: readonly number[] };
  /** The Grip it takes to ride on out of a grab. */
  readonly tearGrip: number;
  /** The kind of trick that would score nothing now: the last one's, on a heckled turn. */
  readonly stale: Kind | null;
  /** How much of itself each card of her hand would count for now, by uid, where that is less than the whole (`line/stale.ts`). */
  readonly worn: Readonly<Record<string, number>>;
  /** How often each would count now, by uid, where that is more than once (`line/wheel.ts`). */
  readonly countsUp: Readonly<Record<string, number>>;
  /** What of each outlasts the fight (coin, health, a Fix) goes stale all the same: the share of that, by uid, where it is another than the card's. */
  readonly outlasts: Readonly<Record<string, number>>;
  /** Of the `worn`, the ones she did earlier in this line and has not done in this turn. */
  readonly wornBefore: readonly string[];
  /** The wheel under her board; null without No Brakes. */
  readonly wheel: WheelView | null;
  /** What the fight makes of each card of her hand now, by uid, where that is anything (`line/brings.ts`). */
  readonly brings: Readonly<Record<string, Brings>>;
  /** The cards of her hand that would be none of the tricks the place counts, laid now, by uid, and why, in a sentence (`line/cardop.ts` `handSkipped`). */
  readonly skipped: Readonly<Record<string, string>>;
  /** What of the words of each card of her hand would not happen, were it played now, by uid (`line/effects.ts` `idleIn`). */
  readonly idle: Readonly<Record<string, readonly Idle[]>>;
  /** The cards of hers, wherever they lie, that have done what they do once a fight, by uid. */
  readonly onceDone: readonly number[];
  /** The god's mark over this fight, or null; and each of the gods' daemons who stands here for a debt or a card, as what he does stands now. */
  readonly mark: MarkView | null;
  readonly daemons: readonly DeedView[];
  /** What the undercity's foes standing now do to her (`line/habits.ts`). */
  readonly management: ManagementView;
  /** Who steps in once the room is cleared, by name with how many: a landing carries nothing on to them. Empty with nobody left to come. */
  readonly next: Lot;
  /** Each lot that comes after those, in order, once the one before it is cleared. */
  readonly nextThen: readonly Lot[];
  /** What they hit for between them on the first turn they do anything, all told; null with nobody to come, or where it goes by who stands. */
  readonly nextHits: number | null;
  /** What they hit her for as they step in, all told, while they sit that turn out; 0 for none. */
  readonly nextSwing: number;
  /** What the place has them do as they come, in its own words; null where it leaves them to themselves. */
  readonly nextSays: string | null;
  /** That is health lost, and Block does not stop it. */
  readonly nextNoHit: boolean;
  /** What they do to her hand, her line, her Block or her coin as they come, `n` of it between them; null where they do nothing of the kind. */
  readonly nextDoes: SpotArrival | null;
  /** The cards that shuts out of her next turn, as the line stands; null for none. */
  readonly nextShuts: Shuts | null;
  /** Whoever is next steps in as soon as only one of them is left (`SpotRow.beside`). */
  readonly nextAtOne: boolean;
  /** Whoever is next steps in as this turn ends, whoever still stands: in the fight of one of the gods' (`spots.ts` `nextOnTurn`). */
  readonly nextOn: number | null;
  /** How he comes in, in a sentence, where it isn't as the room is cleared; `nextHits` says nothing where what he then does goes by his place among them. */
  readonly nextComes: string | null;
  /** The flips of this turn, a landing in the middle of it past or not: what Primo goes by. */
  readonly flipsThisTurn: number;
  readonly tricksThisTurn: number;
  /** The Last Park's crowd; null in any other fight. */
  readonly crowd: CrowdView | null;
  /** The last boss's own line (`line/park.ts` `herLine`): her moves on it, the oldest first, by their names; null till she or her arm is at Scuff, and in any other fight. */
  readonly herLine: readonly string[] | null;
  /** The board Wheels lent her; null on her own. */
  readonly board: BoardView | null;
  /** The Wood Chipper; null for a run without one. */
  readonly chipper: ChipperView | null;
  readonly lands: readonly LandPrice[];
  /** What the line comes to with everything that counts, whoever it is landed on and whether or not anybody can be landed on now; null for an empty one. */
  readonly comes: Pick<Landing, "deals" | "items"> | null;
  /** Those who stand and whom no landing can be made on this turn, with or without a line to land (`payload.ts` `unreached`): why, in a name and a sentence; the kind of trick that would reach him (`kind`), or how many more would (`n`). */
  readonly unreached: readonly { readonly foe: number; readonly name: string; readonly says: string; readonly kind?: Kind; readonly n?: number }[];
  /** Why a line with cards in it lands on nobody yet (`payload.ts` `landRefusal`), or null. */
  readonly notYet: string | null;
  /** What a landing on the thing in the row has to come to, where that takes one of so much and she can reach it now; null elsewhere. */
  readonly wants: number | null;
  /** The thing in the row that is no foe, while the line can land on it. */
  readonly thing: ThingPrice | null;
  readonly ride: EndPrice;
  readonly skate: string | null;
  /** The line under the bar (2.6, promise 22): "Land 2 more grinds to clear the debt", or null. */
  readonly counter: string | null;
  /** The symbols the debt it speaks of is still short of. */
  readonly missing: BarRead;
  /** The points each of her cards has past the printed ones, for good or for this fight. */
  readonly notches: Notches;
  /**
   * Whoever came up with her: the symbols eaten and whether the next card she plays is (`feeds`);
   * the cards the Limpet has turned into her tricks that are free, by uid, and those not played since; the card the Picker holds, for how many turns, and whether that is as many as it can wait (`full`), and the one it takes if her turn ends now.
   */
  readonly company: { readonly meals: readonly { readonly name: string | null; readonly bar: BarRead }[]; readonly feeds: boolean; readonly goes: boolean; readonly stamped: readonly number[]; readonly fresh: readonly number[]; readonly waits: (Waits & { readonly name: string; readonly full: boolean }) | null; readonly takes: number | null };
  /** What the Limpet makes of the line as turn 1 ends, landed or ridden on with: its last trick (null for none yet), and its first cards that turn into free copies of it, `most` of them; null after that turn, and with nobody to stamp them. */
  readonly stamps: { readonly most: number; readonly last: string | null; readonly firsts: readonly { readonly uid: number; readonly name: string }[] } | null;
  /** The foes whose shown hit is harder the next time with nothing done about it (`line/grows.ts`): what each hit of it will be then, how many there are where they aren't as many as now, whether that is every turn or each time the move comes round, and whether it comes in his next turn (`soon`). */
  readonly grows: readonly { readonly uid: number; readonly to: number; readonly times?: number; readonly every: boolean; readonly soon: boolean }[];
  /** Whoever gets himself ready this turn for the next (a Greedygut holds his plate up): what he does then, by his own order, and what it hits her for. */
  readonly readied: readonly { readonly uid: number; readonly move: string; readonly n: number; readonly times: number }[];
  /** What each foe owes her under the Hit List: what it has hit her for since she last landed on it. */
  readonly owes: readonly Owes[];
  /** Who takes the next hit for her (Tow Rope), or null. */
  readonly towed: Towed | null;
  /** What is off the first card she plays this turn and off no other: `first` energy off whichever it is (Up the Sleeve), and the whole of the first grind trick (`grind`, Wax). `full`: what each card in her hand costs once that is spent, where it is more than now. */
  readonly once: { readonly first: number; readonly grind: boolean; readonly full: Readonly<Record<string, number>> };
};

/** One of the daemons who stand there, as a screen reads him. `waits`: how many of their turns go by before he does anything. `looks`: how many of hers before his trick sends him home, 0 once it does: he gets one turn first. `asks`, `ways`: the trick that sends him home, in words and as pictures, each lit by what lies on the bar; of the Weepers it sends one body home. */
export type DaemonView = { readonly uid: number; readonly key: string; readonly god: Kind; readonly size: Size; readonly debt: number; readonly bodies: number; readonly waits: number; readonly looks: number; readonly asks: string; readonly ways: readonly AskWay[] };

/** The gods as a screen reads them (`observe`'s `mech.debt`, and the board's carried line). Eight places, two an act. */
export type DebtView = {
  readonly places: readonly { readonly act: number; readonly blessing: { readonly id: BlessingId; readonly name: string; readonly god: Kind } | null; readonly dark: boolean }[];
  /** The debts owed, oldest first. `stands`: the uid of whoever came for it, while one of them does; `waits`: he steps in beside this boss once the one before him is gone. `asks`, `ways`: what lets it go in the last fight, where the gods watch from the walls; "" and none anywhere else; `block`: what whoever collects there has more for it, 0 anywhere else. */
  readonly owed: readonly { readonly id: number; readonly god: Kind; readonly blessing: BlessingId | null; readonly stands: number | null; readonly waits: boolean; readonly asks: string; readonly ways: readonly AskWay[]; readonly block: number }[];
  readonly letGo: number;
  /** What this fight is to a debt; null for nobody's, and between fights. */
  readonly here: HereHis | null;
  readonly daemons: readonly DaemonView[];
  /** Between fights, her landings that came nearest to what they ask for; absent before the first. */
  readonly near?: Near;
  /** The gods' line said in this fight's last step, or null. */
  readonly line: string | null;
};

// ---- tunings ---------------------------------------------------------------------------------------------------------------

/** Spin's multiplier on trick points (2.3, 3): below four, 1 + `step` a spin; at four, `at720`; past it `past` more a spin. */
export type SpinCurve = { readonly step: number; readonly at720: number; readonly past: number };

/**
 * The line's numbers and switches (`line/tuning.ts`). Every fork's built arm is the default; a fork's other arm is a value
 * set by path (`tuning.mech.line.<key>`) from `bible/forks.json`.
 */
export type LineTuning = {
  /** The owner's 720: four spins (LN263, LN264, LN605). Built first exactly as given. */
  readonly seven20: number;
  /** Spin's figure, and at a spin spot (2.9). */
  readonly spin: { readonly plain: SpinCurve; readonly spot: SpinCurve };
  /**
   * The line's additions to the multiplier on trick points (LN665, LN666): `perTrick` for each symbol on the bar, and
   * `kinds[n]` for a bar that holds n kinds, both on top of spin's own figure.
   */
  readonly adds: { readonly perTrick: number; readonly kinds: readonly [number, number, number, number, number] };
  /** The closing-in hit: `first`, then times `times` for each turn since her last landing (LN619, built as given); from turn `enough` of a fight a landing no longer keeps them off. */
  readonly closing: { readonly first: number; readonly times: number; readonly enough: number };
  /** A wipe-out: health more, and energy less next turn (2.4). */
  readonly wipeOut: { readonly hp: number; readonly energy: number };
  /** Riding on out of a foe's grab: the Grip it takes; short of it she wipes out. */
  readonly tearLoose: { readonly grip: number };
  /** The spots' bonuses (2.9): Block a grind symbol, saves a flip, off the closing-in hit a Grip, symbols the Ultimate bonus adds. */
  readonly spot: { readonly grindBlock: number; readonly flipSaves: number; readonly handsOff: number; readonly ultimateExtra: number };
  /**
   * The same trick again (line/stale.ts): how much of itself it counts for at each play, the last for every one after;
   * whether by the very same card or by every card of its name; and what makes it fresh: a landing, her next turn, or only the
   * next fight.
   */
  readonly stale: { readonly steps: readonly number[]; readonly by: "card" | "name"; readonly fresh: "line" | "turn" | "fight" };
  /** The golden hand (line/hand.ts): the fewest tricks a best line has to have to bring it, and the coin it leaves. */
  readonly hand: { readonly tricks: number; readonly coin: number };
  /** The Last Park's crowd (line/crowd.ts): what a line's first trick of the called kind adds to the multiplier; each one after adds this much more than the one before. */
  readonly crowd: { readonly step: number };
  /** Velvet's floor (2.10, promise 30). */
  readonly velvetFloor: number;
  /** The board parts' numbers (6.3), by what each does. */
  readonly parts: {
    readonly bellMetal: number;
    /** Slate Tape: the Grip any deck starts a fight with, and the Hands cards of her deck each one more takes. */
    readonly slateGrip: number;
    readonly slatePer: number;
    readonly organTrucks: number;
    readonly wheelsShare: number;
    readonly crackedDeck: number;
    /** Spare Pads: the Block a turn ended with none is given. */
    readonly wirePads: number;
    /** Shrine Nose: what the first trick of a turn adds for each energy it costs. */
    readonly shrineNose: number;
    readonly brassKicktail: number;
    /** Toe Caps: the deck's size each card short of which is a Block a turn. */
    readonly toeCaps: number;
    /** Night Wheels: the cards more on a fight's first turn, and after every ride. */
    readonly nightWheels: number;
    readonly marbleBearings: number;
    /** Patchwork Deck: the Block for landing three kinds, and all four. */
    readonly patchworkDeck: number;
    readonly patchworkFour: number;
    /** Trench Wheels: what any landing deals more, and what each ride on its line adds to that. */
    readonly trenchFlat: number;
    readonly trenchWheels: number;
    /** Flat Bar: what every card costs. */
    readonly flatCost: number;
    /** The Strongbox: what each landing deals more, for each so many coin. */
    readonly strongbox: number;
    readonly strongboxPer: number;
    readonly strongboxOver: number;
    /** The coin it takes in with the landing that wins a fight. */
    readonly strongboxPays: number;
    /** Bail Money: the coin each health she stays at takes. */
    readonly bailPer: number;
    /** Cargo Shorts: the cards fewer she draws each turn. */
    readonly cargoFewer: number;
    /** The cards more she draws on a fight's first turn under them, in place of the fewer: the pocket starts full. */
    readonly cargoFirst: number;
    /** Unbending Plate: the Block a fight starts with. */
    readonly plateBlock: number;
    /** Blood Tape: the health each energy she is short of takes. */
    readonly bloodPer: number;
    /** Pay to Play: the coin a fight takes, and the energy it gives every turn of it. */
    readonly stickerCoin: number;
    readonly stickerEnergy: number;
    /** Bolts: what the trick that stays has its points multiplied by. */
    readonly boltsTimes: number;
    /** Training Wheels: the most a landing is multiplied by, and how much higher that goes for each ride on the line. */
    readonly timesMost: number;
    readonly timesRide: number;
    /** What each ride on the line adds to its multiplier under them. */
    readonly wheelsRide: number;
    /** Bald Grip Tape: the health a ride takes in place of a Grip where she has none. */
    readonly baldHealth: number;
    /** The Cleaver: what each landing of a fight deals more than the one before it. */
    readonly cleaver: number;
    /** Grip Tape Halo: how many more each kind on the bar counts as, to a landing. */
    readonly halo: number;
    /** Thin Soles: the cards more she draws each turn, and the most health it takes. */
    readonly thinDraw: number;
    readonly thinHealth: number;
    /** Mosh Pit Pass: how many times the closing-in hit every foe takes. */
    readonly pitTimes: number;
    /** Locals Only: the points a trick of the spot's kind has more. Razor Tail: how much less her cards cost on a fight's first turn. */
    readonly localsPoints: number;
    readonly razorOff: number;
    /** Heavy Wheels: the points any trick has more, and those one of a printed cost of `heavyCost` or more has in their place. */
    readonly heavyLight: number;
    readonly heavyPoints: number;
    readonly heavyCost: number;
    /** Kicker: what the rest of a landing is multiplied by each time it carries on. */
    readonly kicker: number;
    /** Loose Trucks: the energy more every turn. */
    readonly looseEnergy: number;
    /** Two-Tone Deck: what a bar of exactly two kinds adds to the multiplier past what two kinds add for anybody. */
    readonly twoTone: number;
    /** Notched Deck: the points a landing on turn 1 that fells a foe gives its last trick, for good. */
    readonly notch: number;
    /** Swellbow: the Block of a fall, and of the turn after she is first hurt in a fight. */
    readonly swellbow: number;
    /** Folded Deck: the symbols of what the bar had most of that stay as she lands. */
    readonly foldStays: number;
    /** Hat on the Ground: the coin for the landing that wins a fight. */
    readonly hatWin: number;
    /** Dumpster Key: the coin each card thrown away costs. */
    readonly keyCoin: number;
    /** Wood Chipper: the copies that come out for the card that goes in. */
    readonly chips: number;
    readonly wormMeals: number;
    /** Finders Keepers: the turns a card waits at most, each once more it goes off. */
    readonly keepTurns: number;
    /** Stamp of Approval: how many cards of turn 1's line it turns into its last trick, and how many of the copies it made last are free. */
    readonly stampCards: number;
    readonly stampFree: number;
    /** Double Shift: the cards a Rest fixes. */
    readonly allNighter: number;
  };
};

/**
 * The weighing (LN345): what a blessing is worth against its debt, in health a fight (`debt/weigh.ts`). `fightCost`: what each fight is expected to cost, by act and
 * tier (the table LN345 asks for). `him`, `mark`, `gate`: by act, what his own fight costs over the one he drove out, a fight under his mark over the same without, and
 * the act's boss with him beside over the boss alone. `reach`: how many times an average hand's symbols a line holds, picked and drawn for its feat. `margin`: what a
 * blessing's worth must clear.
 */
export type Weigh = {
  readonly fightCost: Readonly<Record<"1" | "2" | "3" | "4", { readonly plain: number; readonly hard: number; readonly boss: number }>>;
  readonly him: PerAct;
  readonly mark: PerAct;
  readonly gate: PerAct;
  /** What one debt costs in the last fight: Her Highness comes out in more Block for it. */
  readonly last: number;
  readonly reach: number;
  readonly margin: number;
};

/** A number of a daemon's in Acts 1, 2 and 3, on Hard; 0 in an act he is never met in. */
export type PerAct = readonly [number, number, number];

/** One daemon's numbers: his health on the road and beside an act's boss, what his blow is, and what he hits for as he steps in. What each of them means is his own (`line/daemons.ts`). */
export type DaemonNumbers = { readonly road: PerAct; readonly gate: PerAct; readonly hit: PerAct; readonly stepsIn: PerAct } & Readonly<Partial<Record<"n" | "most" | "per" | "less" | "whip" | "under" | "half" | "halfHit", PerAct>>>;

/**
 * The debt's numbers and switches (`debt/tuning.ts`). `offer`: how the measuring players meet the offer (T5's arms through
 * the harness's players): `weighed` (built: the menu lists first what the weighing answers), `always`, `never`.
 */
export type DebtTuning = {
  readonly offer: "weighed" | "always" | "never";
  /** Blessings shown at an offer; taken an act and a run at most (2.7, LN612). */
  readonly shown: number;
  readonly perAct: number;
  readonly perRun: number;
  /** The twelve and their halves, by key (`debt/daemons.ts`), Hard's numbers. */
  readonly daemons: Readonly<Record<string, DaemonNumbers>>;
  /** The blow of a mark, by its god: 0 where it has none. */
  readonly marks: Readonly<Record<Kind, PerAct>>;
  /** What each blessing she holds already adds to the next daemon's health and to those of his blows that Block stops, as a share of them: his own, not those of his people who come first. */
  readonly perHeld: number;
  /** His trick counts so many turns after the first he does anything in: 1, and he gets one turn. */
  readonly looks: number;
  /** How many times over a fight under a mark pays its coin. */
  readonly markPays: number;
  /** Regular's share of a daemon's health in every act, and of his blows and the marks' in Act 1; from Act 2 on they hit as on Hard. */
  readonly regular: { readonly hp: number; readonly hit: number };
  /** Each blessing's numbers, by id. */
  readonly blessings: Readonly<Partial<Record<BlessingId, Readonly<Record<string, number>>>>>;
  readonly weigh: Weigh;
};

/** The content's tuning with the modules' own under `mech`, as the pack states it and a fork's arm sets it by path. */
export type SkateGameTuning = Tuning & { readonly mech: { readonly line: LineTuning; readonly debt: DebtTuning } };

// ---- every state type is plain JSON (checked at compile time) ----------------------------------------------------------------

export type IsJson<T extends Json> = T;
export type _LineStateIsJson = IsJson<LineState>;
export type _DebtStateIsJson = IsJson<DebtState>;
export type _DebtRunIsJson = IsJson<DebtRun>;
export type _CardLineIsJson = IsJson<CardLine>;
export type _FoeLineIsJson = IsJson<FoeLine>;
export type _FoeDebtIsJson = IsJson<FoeDebt>;
export type _CaseLineIsJson = IsJson<CaseLine>;
export type _LineViewIsJson = IsJson<LineView>;
export type _DebtViewIsJson = IsJson<DebtView>;
