// The pool's families (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): what each family's file
// gives the cage so the pool's parts write side by side and share no file. A family is the pool's new card words of one
// kind (types.ts `POOL_WORDS`) with their acts, words, worth, counts and what they grow with, the state they keep, the
// points of the cage's rules they act at, and the trophies whose rule acts on their state. This file and
// ops/index.ts join them.
//
// How a family reaches each reader (the contract wired each call; the part fills the family):
//   - a card's word: rules.ts `applyCardEv` hands every pool word to its family's `apply`, with the cage's own rules as
//     a `RuleKit` (Fright, the run-in, a door, Hype, bars), so no family copies them;
//   - its words: words.ts `clauseOf` asks `text`; the narration's line for a family's event ("dread:ticked") asks `line`;
//   - its worth: value.ts `opWorth` asks `worth` for one play, `cageValue` asks `value` for its state at a leaf, and the
//     cage's `relicWorth` and `relicText` ask `trophies` for each trophy it builds;
//   - what a card grows with: scales.ts asks `grows`; its counts on the screen: counts.ts asks `counts`;
//   - the cage's rules call each point of `at` where its comment says (rules.ts, index.ts), every family's in
//     `families()`' order, and a point that returns a number is folded through them in that order.
// A part that needs a point this file does not name, or a field of another family's state, says so in its report; the
// integrator joins it. A family reads another family's state only through that family's own exports. A family calls the
// cage's rules through its `RuleKit`; rules.ts loads the registry, so a family that imports from rules.ts calls what it
// imports only inside a function, never as its file loads.

import type { CountDef, EncSim, Game, Json, RunState } from "../../../../../packages/core/src/index.ts";
import type { CageEvent, CageState, CagePort, CalmPay, CardInfo, Cell, DoorPayload, FamilyId, IdleWhy, OutKind, PoolCardEv, RuleCtx, ScalesCount, ThingView, Trophies, TrophyKey, TurnMark } from "../../types.ts";
import type { CardFight } from "../value.ts";
import type { Said, Who } from "../words.ts";

/** The parts of A3 r1's author round (results/A3/r1/p1/contract.md, "The split"), as a word's or a trophy's builder names them. */
export type Part = "P-rules" | "P-marks" | "P-show" | "P-volume" | "P-dread" | "P-crowd" | "P-clean" | "P-build" | "P-giveaway" | "P-dares" | "P-trophies" | "P-turn" | "P-aims" | "P-picks" | "P-foes";
export const PARTS: readonly Part[] = ["P-rules", "P-marks", "P-show", "P-volume", "P-dread", "P-crowd", "P-clean", "P-build", "P-giveaway", "P-dares", "P-trophies", "P-turn", "P-aims", "P-picks", "P-foes"];

/** A family's id: a word family, or the trophies' (P-trophies), the dares' cage side (P-dares) and the things' own rules (cage/foes), which build no word. */
export type FamilyName = FamilyId | "trophies" | "plain" | "dares" | "foes";

/** The error a word or a point not yet built throws, naming the part that builds it. */
export function notBuilt(part: Part, what: string): never {
  throw new Error(`${what} is not built: ${part} builds it (A3 r1; results/A3/r1/p1/contract.md)`);
}

/** Fright that is no word of the card being played: `stray`, a trophy's, the Chalk's or another card's; `noise`, a noise's. */
export type FrightKind = { readonly stray?: boolean; readonly noise?: boolean };

// ---- the cage's own rules, as a family calls them --------------------------------------------------------------------

/**
 * The cage's rules a family's word or point calls (rules.ts makes one for each call, on the call's state and port). Each
 * does what the probe's words do, so a family's Fright panics and runs things in, its bars and Hype are told, and its
 * door is a door the dare judges.
 */
export type RuleKit = {
  /** Frighten one thing n: the nerve it has left first, through the port (the card as its source), the rest panic. `stray`, `noise`: whose Fright it is, where it is not the card's own (`frightened`). */
  readonly frighten: (uid: number, n: number, how?: FrightKind) => void;
  /** How much of n Fright a thing takes now (the `room` point folded in): what a family that lands Fright itself asks first. `own`: the Fright is the card's own. */
  readonly takes: (th: ThingView, n: number, own?: boolean) => number;
  /** The card being played has itself given a thing n Fright, where a family lands it without `frighten` (`CageState.whole`). */
  readonly gave: (uid: number, n: number) => void;
  /** How much of n Fright the thing's own rule lets land on it (cage/foes `room`): what is over that is lost, and nothing sends it on. `own`: as `takes`. */
  readonly meets: (th: ThingView, n: number, own?: boolean) => number;
  /** Fright of the card's own past a thing's nerve goes on by the thing's own rule, before the card sends it anywhere (`passes`, landed). False where it has none. */
  readonly sendsOn: (uid: number, n: number, by: readonly number[]) => boolean;
  /**
   * Where `past`, Fright that would be panic on a thing, goes by its own rule (cage/foes `passes`): the thing it goes to, by
   * uid, null where it is gone, undefined where it stays and is panic. `by`: who has passed it on already. The one who asks
   * lands it, as the Fright it was.
   */
  readonly passes: (uid: number, past: number, by: readonly number[]) => number | null | undefined;
  /** Bring a loose thing to its nerve whatever stops Fright short of it: a card that says a thing runs in now. */
  readonly toNerve: (uid: number) => void;
  /** Frighten every loose thing n. */
  readonly frightenLoose: (n: number) => void;
  /** The things not in the cage, in board order; the things in the cage a door can shut in, in the order they ran in; and with them what is in there for good (cage/foes `stays`). */
  readonly loose: () => readonly ThingView[];
  readonly caged: () => readonly ThingView[];
  readonly inside: () => readonly ThingView[];
  /** The loose things the card being played reaches, in board order: all but those it misses whole (cage/foes `misses`), which are told so. What a card does to everything loose, it does to these. */
  readonly reached: () => readonly ThingView[];
  /** The card being played misses this thing whole; told so. Asked before a family lands the card's own Fright without `frighten`. */
  readonly misses: (uid: number) => boolean;
  /** A thing's Fright (its nerve less the nerve it has left, plus its panic) and its push in the cage (the `push` point folded in). */
  readonly frightOf: (th: ThingView) => number;
  readonly pushOf: (th: ThingView) => number;
  /** The push of everything in the cage, and the bars it is short of it. */
  readonly cagePush: () => number;
  readonly short: () => number;
  /** How many heads a thing counts as in the cage (the `heads` point folded in; 1 without it), and the heads in the cage as a card counts them (the `headsRead` point folded in: Platypus Accountant). */
  readonly headsOf: (th: ThingView) => number;
  readonly heads: () => number;
  /** Cards have come to his hand in the middle of his turn that he did not draw: whatever reads his hand hears of them as of a draw (cage/foes `drew`). */
  readonly gotCards: () => void;
  /** Put up n bars, told. */
  readonly addBars: (n: number) => void;
  /** Take n bars down as a thing's cut does, through the `cut` point and no lower than none: returns what it took, which the caller tells. */
  readonly cutBars: (n: number) => number;
  /** Gain n Hype, told as `ev` (a card's own gain, `hypeUp`, where none is named). */
  readonly addHype: (n: number, ev?: CageEvent, foe?: number) => void;
  /** His Hype as a card reads it (the `hypeRead` point folded in: Second Camera). */
  readonly hype: () => number;
  /** Spend all his Hype as Cool Down does (Confetti Cannon's half where he holds it): returns what was spent. */
  readonly spendHype: () => number;
  /** Draw n cards a card makes him draw, counted for Extra! Extra!. */
  readonly draw: (n: number) => void;
  /** Draw n cards after the turn's deal by a trophy: each costs what a card's draw does, uncounted for Extra! Extra!. */
  readonly dig: (n: number) => number;
  /** Draw n cards more with the turn's deal (Night Shift, Teleprompter): they cost nothing. */
  readonly deal: (n: number) => void;
  /** Calm the cage whole, as every found calm does: everything in it falls back to its nerve; returns the panic taken off. */
  readonly calm: () => number;
  /** Calm the thing in the cage that pushes hardest, the first in on a tie: which it was and the panic taken off it, or null with the cage empty. */
  readonly calmHardest: () => { readonly uid: number; readonly taken: number } | null;
  /** What this card pays for the panic its calms take off, paid as it is done. */
  readonly payByCalm: (ev: CalmPay, n: number) => void;
  /** Every loose thing at its nerve runs in, Everybody Back In's echo with it, until no one else runs; `first`: who runs in before them, whatever its Fright and whatever would keep it waiting. */
  readonly runIn: (...first: readonly number[]) => void;
  /** Everything a door can shut in runs out of the cage and straight back in, each a run-in like any other. */
  readonly runAgain: () => void;
  /** A door shuts now on `who` (the `mid` door of Slam the Door; `held` pays nothing here: the caller hurts him first). */
  readonly door: (who: readonly number[], how: { readonly held: boolean; readonly mid: boolean }) => TurnMark | null;
  /**
   * A loose thing runs into the cage now, whatever its Fright, which it keeps: it goes along with another, or walks in by
   * itself (cage/foes; 2026-12-22). A run-in like any other. False, and it stays, where something keeps it waiting.
   */
  readonly goIn: (uid: number) => boolean;
  /** A thing in the cage gets out with no burst, `by` a thing's rule, which the log says: loose at half its nerve, or the Fright it has where that is less, with no panic. False, and nothing done, for one that is worn out. */
  readonly getOut: (uid: number, by: { readonly foe: number; readonly kind: OutKind; readonly n?: number }) => boolean;
  /** The last cell shut is a cell no more, and what was in it is on the board at half its nerve; the place it had, or null with none (cage/foes). */
  readonly openCell: () => number | null;
  /** Everything shut in this fight but a boss is in the cage again, calm, and in no cell: who, by uid (Group Photo). */
  readonly stepBack: () => readonly number[];
  /** A loose thing leaves the fight, to wait for him in the next, `caged`: in the cage there (You Won a House!). */
  readonly moveOut: (uid: number, caged: boolean) => void;
  /** A noise that is no card's lands on everything not shut in, as loud as it is given: nothing raises it, and it counts in no turn's Loud. */
  readonly noise: (n: { readonly landed: number; readonly rough: number; /** Who does not hear it, by uid: the one that makes it. */ readonly but?: number }) => readonly number[];
  /** These things are out of the fight with no cell to be in, by uid: nothing is paid for them, and no cell counts them (cage/foes/king.ts). */
  readonly fall: (uids: readonly number[]) => void;
  /**
   * The card's next hit begins: its thing is aimed at once more, with all a card aimed at it does (a hider found, SCP-173
   * looked at, SCP-096's count, Star Power, every family's `aim`), after the families' `again`.
   */
  readonly aimAgain: (uid: number) => void;
  /** Give a thing a prize: it loses its next move. */
  readonly prize: (uid: number) => void;
  /** A thing loses its next move, for good and with no prize. */
  readonly stop: (uid: number) => void;
  /** The kinds of mark on a thing (One More Thing's count). */
  readonly marksOn: (th: ThingView) => number;
  /** A card word that did nothing says why, in the probe's reasons (a family's own reason is its own event). */
  readonly idle: (why: IdleWhy) => void;
};

/** What a family's word is given when its card plays it: the state, the port made for the card, its `n`, its target. */
export type WordAct = {
  readonly s: CageState;
  readonly port: CagePort;
  readonly n: number;
  /** The card's target where the word is aimed; `aim` the target as a loose thing, or undefined (in the cage, or none). */
  readonly target: number | null;
  readonly aim: ThingView | undefined;
  readonly ctx: RuleCtx;
  readonly kit: RuleKit;
};

/** A word's amount said with its noun ("6 bars"), as words.ts says the probe's. */
export type Quantity = (noun: (n: number) => string) => string;

/** The word before a word on its card, and the sentence the card says so far for it. */
export type Joined = { readonly ev: string; readonly text: string };

// ---- the points of the cage's rules ----------------------------------------------------------------------------------

/** What every point is given: the state, a port (the card's where there is one), the rules' context and the kit. */
export type PointCtx = { readonly s: CageState; readonly port: CagePort; readonly ctx: RuleCtx; readonly kit: RuleKit };
/** What a point that folds a number is given: the state and the rules' context, with no port (it changes nothing). */
export type FoldCtx = { readonly s: CageState; readonly ctx: RuleCtx };

/** Hears one part of a push past the thing's own number and its panic: what gives it, by key, and how much (under 0: takes). */
export type PushTold = (by: TrophyKey | "cage_match" | "rule", n: number) => void;

/**
 * The points of the cage's rules a family acts at. Each is called where its comment says, for every family in
 * `families()`' order; one that returns a number is folded (each family given what the one before returned). None is
 * called for a family that leaves it out, so a family that builds nothing changes nothing.
 */
export type Points = {
  /** A fight starts (the cage's `init`, after its empty cage): Josie the Half-Cat, Complete Multitool, Eric's Toy, The Tally Wall, Studio Audience. `block`: the run's cells before this fight. */
  readonly init?: (p: PointCtx & { readonly block: readonly Cell[] }) => void;
  /**
   * A turn begins, before any family's `turnStart`, one of which may have things run in (Echo Chamber): what is given once a
   * turn can be given again. A family that is asked for it by a run-in clears it here.
   */
  readonly newTurn?: (p: PointCtx) => void;
  /** A turn starts (rules.ts `turnStartRules`, after the cage's own): the turn's counters back to none, Teleprompter, Echo Chamber, Live Stream, Night Shift. */
  readonly turnStart?: (p: PointCtx & { readonly turn: number }) => void;
  /**
   * The turn's draw is dealt (the cage's core `afterDraw` hook, after the five): Night Shift's and Teleprompter's cards
   * more, drawn after the deal as their words say (P-marks' and P-trophies' reports: at `turnStart` they draw before it).
   */
  readonly afterDraw?: (p: PointCtx & { readonly turn: number }) => void;
  /** A card's `loud` step, before The Stick of Chalk's Fright and its noise: Creeped Out's tick with his first card each turn (synthesis 9.1). */
  readonly beforeLoud?: (p: PointCtx & { readonly card: CardInfo | null }) => void;
  /** A card's Loud before it lands (before Indoor Voice, The Bullhorn and the switches read it): Turn It Up, Superfan, Second Camera's price; Quiet on Set!'s hush is `hush`, after them. Returns the Loud. */
  readonly loud?: (p: FoldCtx & { readonly card: CardInfo | null; readonly n: number }) => number;
  /** A card makes a noise, which is about to land: a family that lifted its Loud says so here, so nothing is said of one that lands quiet. */
  readonly lifted?: (p: PointCtx) => void;
  /**
   * A card's Loud once every family's `loud` has folded it (the registry's `at.loud` folds this after): Quiet on Set!'s
   * hush, so a card hushed to none stays at none under Turn It Up, Superfan and Second Camera (A3 r1, P-volume's report:
   * folded among the lifts, in the families' order, the hush came first and every lift after it), and Hold It In's. Returns the Loud.
   */
  readonly hush?: (p: FoldCtx & { readonly card: CardInfo | null; readonly n: number }) => number;
  /** What a noise frightens one thing by, `n` as every thing hears it (once more for each Jumpy on it): a thing's own ears (cage/foes). Returns the Fright. */
  readonly hears?: (p: FoldCtx & { readonly th: ThingView; readonly n: number }) => number;
  /** A card's noise has landed (before the run-in): Whistle, The Padded Cage, Speaker Stack, Mic Drop's calm. `landed` is the Loud as it landed, `heard` who heard it, by uid, `big` whether it is the big noise's size. */
  readonly afterNoise?: (p: PointCtx & { readonly card: CardInfo | null; readonly loud: number; readonly landed: number; readonly heard: readonly number[]; readonly big: boolean }) => void;
  /** A card's run-in is done, before the things on the board read the card (`RuleKit`, cage/foes `done`): Got Your Nose!. */
  readonly ranIn?: (p: PointCtx) => void;
  /** A card's `loud` step is done (its run-in run): what counts a card played (a used-up card for the Giveaway's trophies; On Camera's once a card). `landed`: its Loud as it landed, 0 for a card that made no noise. `hushed`: the Loud a hush took off it, every lift in it. */
  readonly played?: (p: PointCtx & { readonly card: CardInfo | null; readonly landed: number; readonly hushed: number }) => void;
  /** A card is where it goes once played, and nothing more comes of it (core `hooks.cardDone`), or the turn's hand is dealt: Top Hat. */
  readonly done?: (p: PointCtx) => void;
  /** A thing has done what its own rule says before its move, and again after it, and may have burned a card of his there (cage/foes `remake`): the Giveaway. */
  readonly acted?: (p: PointCtx) => void;
  /**
   * A card is aimed at a loose thing (after Star Power's Fright): Jittery, The Seeker's Lamp, Prop Box. Called for each hit
   * of a card that hits more than once; `th` is the thing as it stood before the look took its move.
   */
  readonly aim?: (p: PointCtx & { readonly th: ThingView }) => void;
  /** A card's next hit on a thing begins, before it is aimed again: what a card does once a card, it does again (On Camera). */
  readonly again?: (p: PointCtx & { readonly th: ThingView }) => void;
  /**
   * The most Fright a thing can take now, a loose one, or one in the cage by a thing's own rule alone (cage/foes), `room` as the families before left it (Infinity: no top), for the card being
   * played: Cliffhanger, a card that stops at a nerve or sends the rest on. Returns the most.
   */
  readonly room?: (p: FoldCtx & { readonly card: CardInfo | null; readonly th: ThingView; readonly room: number; /** What the card being played has given it already, where the Fright is the card's own. */ readonly given?: number; /** The Fright is a noise's. */ readonly noise?: boolean }) => number;
  /**
   * The part of a noise that may panic a thing, of the `landed` that lands: Scream in the Dark's better face, Make Some Noise!'s
   * extra. The rest frightens a thing as far as its nerve and no further. Returns the part.
   */
  readonly noisePanic?: (p: FoldCtx & { readonly card: CardInfo | null; readonly landed: number; readonly rough: number }) => number;
  /**
   * Fright reached a thing (its nerve and panic written; `th` as it stood before): On Camera. `n` what reached it, `over` what
   * of it was past its nerve and the card let go no further (`room`). `by`: who has sent it on already (`RuleKit.passes`). `creeped`: Creeped Out landed it with his first card, which is no card's own Fright.
   */
  readonly frightened?: (p: PointCtx & FrightKind & { readonly th: ThingView; readonly n: number; readonly over: number; readonly by?: readonly number[]; readonly creeped?: true }) => void;
  /**
   * Everybody Back In's echo of a thing that ran in has landed `n` on every loose thing (rules.ts `runIn`, after that
   * Fright, before the next pass): Funhouse Mirror (a thing that runs in on another's echo; P-crowd's report).
   */
  readonly echoed?: (p: PointCtx & { readonly from: ThingView; readonly n: number }) => void;
  /** A thing ran into the cage (it is in; before Everybody Back In's echo): Contagious, Help Me Out, Foam Finger, Funhouse Mirror, Icicles. */
  readonly ran?: (p: PointCtx & { readonly th: ThingView }) => void;
  /** A thing's push in the cage, its panic in it: Velvet Rope, The Architect, The Seeker's Lamp's and Found Footage's prices. `halved`: a thing in there with it makes it push half as hard. `told`: hears what each adds or takes, for the page's sum. Returns the push. */
  readonly push?: (p: FoldCtx & { readonly th: ThingView; readonly halved: boolean; readonly push: number; readonly told?: PushTold }) => number;
  /** How many heads a thing counts as in the cage (a door's heads, a cell's, a dare's, every heads reader): Special Guest, Lord Blackwood. Returns the heads. */
  readonly heads?: (p: FoldCtx & { readonly th: ThingView; readonly heads: number }) => number;
  /** The heads in the cage as a card counts them, `n` as they are (Lean In Hard, Head Count): Platypus Accountant. Returns the count. */
  readonly headsRead?: (p: FoldCtx & { readonly n: number }) => number;
  /** A door shut (its mark, its cell made, its things caged): Nightmare Fuel, Folding Fence, Turnstile, Baby Monitor. As it shut, the whole cage pushed `push`, and `loose` stood outside, by uid. */
  readonly door?: (p: PointCtx & { readonly mark: TurnMark; readonly cell: Cell; readonly mid: boolean; readonly held: boolean; readonly push: number; readonly loose: readonly number[] }) => void;
  /** The bars a door leaves standing, `left` as the cage's rules leave them of `before` for a push of `push`: No Bar Wasted, Folding Fence. Returns the bars left. */
  readonly barsLeft?: (p: FoldCtx & { readonly held: boolean; readonly mid: boolean; readonly push: number; readonly before: number; readonly left: number }) => number;
  /** A thing got out of the cage, by a burst or by its own rule or another's (cage/foes): Creeped Out halved. */
  readonly out?: (p: PointCtx & { readonly th: ThingView }) => void;
  /** A burst let a thing out (at its half nerve, Cornered once more), after `out`: Matchbox of Winter, Catch and Release. */
  readonly burst?: (p: PointCtx & { readonly th: ThingView }) => void;
  /** The cage has burst and everybody it let out (`out`) is out: Stampede. `push`: what the cage pushed as it burst. */
  readonly burstOver?: (p: PointCtx & { readonly push: number; readonly out: readonly number[] }) => void;
  /** The health holding the door costs, `price` as the cage prices it for `short` bars: The Architect's and Shoulder Pads' prices. Returns the price. */
  readonly holdPrice?: (p: FoldCtx & { readonly short: number; readonly price: number }) => number;
  /** A held door cost `paid` health: Shoulder Pads' Block. */
  readonly held?: (p: PointCtx & { readonly paid: number }) => void;
  /** The turn ends, before the door (`payload` the end he chose): a hold this turn, Hard Hat. */
  readonly turnEnd?: (p: PointCtx & { readonly payload: DoorPayload }) => void;
  /** And what he keeps for his next turn is put by, once every thing has done to his hand what it does as the turn ends: Wait For It's. */
  readonly overnight?: (p: PointCtx) => void;
  /** The cage was calmed, `taken` panic off it: Library Card. */
  readonly calmed?: (p: PointCtx & { readonly taken: number }) => void;
  /** His Hype as a card reads it: Second Camera. Returns it. */
  readonly hypeRead?: (p: FoldCtx & { readonly hype: number }) => number;
  /**
   * The bars a card puts up, before they stand (rules.ts `addBars`, where the port is made for a card): Deluxe Cage.
   * Returns the bars. (A3 r1, P-build's report: the call in addBars is the integrator's.)
   */
  readonly barsPut?: (p: FoldCtx & { readonly card: CardInfo | null; readonly n: number; /** They go up as a later turn starts. */ readonly later?: true }) => number;
  /** The Hype he is given, before it is his (rules.ts `addHype`; `card` null at a turn's start or end): Superfan's better face, Double or Nothing. Returns the Hype. */
  readonly hypeGiven?: (p: FoldCtx & { readonly card: CardInfo | null; readonly n: number }) => number;
  /** He gained `n` Hype, whatever gave it: Bodyguards, Double or Nothing's line. */
  readonly hyped?: (p: PointCtx & { readonly n: number }) => void;
  /** A dare was taken (its card's `dared`): Poker Chip. */
  readonly dared?: (p: PointCtx) => void;
  /** A thing lost its next move to a prize: Prize Budget. */
  readonly prized?: (p: PointCtx & { readonly uid: number }) => void;
  /** The fight closes (the cage's `run.close`), won or lost: prize money more to pay on a win (The Money Cat). Returns it. */
  readonly close?: (p: { readonly es: EncSim; readonly s: CageState; readonly ctx: RuleCtx; readonly won: boolean }) => number;
};

// ---- the number now on a card's face ------------------------------------------------------------------------------------

/**
 * What a word reads its count from, for the number its card says now (`Family.now`; the cards round, 2026-12-22). `fight`
 * is the fight as the word starts, were its card played now: its state, a port for the card, the rules' context and kit,
 * so the word reads what its `apply` reads. Null where the card is not in the hand: a count of the fight's says no number
 * there. `aim` is the thing it is played on there (lands.ts `aimedIn`), null for a card that is aimed at nobody. `run`, `cells` (every cell of the run, the fight's under way among them) and `shut` (how
 * many of them are this fight's) stand on every page of the run. A card its play may use up first is still his in `fight`.
 */
export type WordNow = { readonly run: RunState; readonly cells: readonly Cell[]; readonly shut: number; readonly fight: PointCtx | null; readonly aim: ThingView | null };

// ---- a family -------------------------------------------------------------------------------------------------------

/** A trophy a family builds: its words from data (core `Mechanic.relicText`; TT-0.3), with what it comes to in `run` where it says that, and its worth to a run a fight, in health. */
export type TrophyRule = { readonly text: (game: Game, run?: RunState) => string; readonly worth: (game: Game) => number };

export type Family = {
  readonly id: FamilyName;
  readonly part: Part;
  /** The pool words it builds: `POOL_WORDS[id]`, none for the trophies' and the dares' cage side. */
  readonly words: readonly PoolCardEv[];
  /** Its fight state in a new fight (`FamStates[id]`, plain JSON). */
  readonly fresh: () => Json;
  /** A word's act when its card plays it. */
  readonly apply: (ev: PoolCardEv, w: WordAct) => void;
  /** A word's clause on a card, lower case, as words.ts `clauseOf` says the probe's: an aimed word of `who`. */
  readonly text: (ev: PoolCardEv, k: number, q: Quantity, who: Who, said: Said) => string;
  /** A word said in one sentence with the word before it on the card (words.ts `cageCardText`), or null where it is said alone. */
  readonly joins?: (ev: PoolCardEv, k: number, q: Quantity, last: Joined, said: Said) => string | null;
  /** A word's worth in one play, in health, on the fight a card meets (value.ts `opWorth`, `CardFight`). */
  readonly worth: (ev: PoolCardEv, n: number, k: CardFight) => number;
  /**
   * What a word that counts something would give now, all of it, in what it gives (its Fright, bars, Hype, Block or
   * cards), or null where its count is not known: a Fright that is counted on the target, which the engine lands
   * (lands.ts), and a count of the fight's with `fight` null. The card's face says it (words.ts `countsNow`: the floor before the word is added
   * there), so it reads what `apply` reads, through the kit.
   */
  readonly now?: (ev: PoolCardEv, n: number, p: WordNow) => number | null;
  /** What each of its words that grows grows with (scales.ts). */
  readonly grows: Partial<Readonly<Record<PoolCardEv, ScalesCount | readonly ScalesCount[]>>>;
  /** Its event's line ("dread:ticked"), or null: `names` the thing it is about, where there is one. */
  readonly line: (ev: string, n: number, names: readonly string[]) => string | null;
  /** The counts it keeps on a fight's screen (core `CountDef`; LN172, LN174, LN229). */
  readonly counts: () => readonly CountDef[];
  /** Its state's worth at a search's leaf, in health (value.ts `cageValue`): its powers down, its stacks still to land. */
  readonly value: (es: EncSim, s: CageState, ctx: RuleCtx) => number;
  readonly at: Points;
  /** The trophies whose rule it builds. */
  readonly trophies: Partial<Readonly<Record<TrophyKey, TrophyRule>>>;
  // A3 r1's parts asked for these four (their reports); each is read through the registry (`poolRefusal`, `poolShown`,
  // `poolMarkNames`, `poolMarksOn`, `poolMarkTip`, `poolHypeWorth`), and the readers' calls in index.ts, words.ts, rules.ts and value.ts
  // are the integrator's.
  /**
   * Why a card carrying its word cannot be played now, or null where it can (index.ts `canPlay`, as A Hundred Days is
   * refused on an empty cage): Force It Shut where its bars hold nobody.
   * `more`: somebody is still to come into this fight.
   */
  readonly refuse?: (ev: PoolCardEv, p: { readonly s: CageState; readonly port: CagePort; readonly ctx: RuleCtx; readonly n: number; readonly more: boolean }) => string | null;
  /**
   * What it has down on the fight's screen, each in a card's words (words.ts `cageView` `fight` and `turn`): its powers
   * for the rest of the fight, and this turn's effects. `say` words one of its words at a number as the card does, with
   * no "for the rest of the fight" or "this turn" before it (the screen's heading says which).
   */
  readonly shown?: (s: CageState, ctx: RuleCtx, say: (ev: PoolCardEv, n: number) => string) => { readonly fight: readonly string[]; readonly turn: readonly string[] };
  /**
   * The statuses and marks it puts on a thing, by name (TT-0.4: One More Thing's words and its count, "statuses
   * on it", read one list): `names` every one it can put on, `on` those a thing has now. The probe's four (Cornered,
   * Jumpy, Starstruck, a prize) are the cage's own (rules.ts `STATUS_LIST`). `tips`: the hover's words for n stacks of
   * a mark it keeps as a count on a foe (its `counts`, `on: "foe"`), by that count's id, under the run's trophies
   * (words.ts `familyMarks`: Creeped Out, Jittery, Special Guest; P-rules' report, item 2).
   */
  readonly marks?: {
    readonly names: readonly string[];
    readonly on: (s: CageState, th: ThingView) => readonly string[];
    readonly tips?: Readonly<Record<string, (n: number, r: Trophies) => string>>;
  };
  /**
   * What a point of Hype is worth to one of its words on a card of the fight's deck, in health (value.ts `hypeRate`,
   * 3.2): a Hype reader's rate (Premiere Night, Thumbnail Face), 0 for a word that reads no Hype. `loose` the things not
   * in the cage. (P-show's report, item 6: the leaf valued Hype by the probe's readers alone.)
   */
  readonly hypeWorth?: (ev: PoolCardEv, n: number, loose: number) => number;
};

/** A family as the contract leaves it: its words, none built, no state, no point, no trophy. The part replaces it whole. */
export function stubFamily(id: FamilyName, part: Part, words: readonly PoolCardEv[]): Family {
  return {
    id,
    part,
    words,
    fresh: () => ({}),
    apply: (ev) => notBuilt(part, `the cage word ${ev}`),
    text: (ev) => ev,
    worth: () => 0,
    grows: {},
    line: () => null,
    counts: () => [],
    value: () => 0,
    at: {},
    trophies: {},
  };
}
