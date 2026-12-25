// A thing's question (2026-12-22, the owner: "a rule for each thing, not more health"): what one kind of thing does
// besides its moves. Each has a file of its own beside this one, foes/<key>.ts, and one line in the table (index.ts).
//
// One path: what it does is done once, in its hook, and said once, with `x.sign`. The page draws those same signs from a
// copy, before his play or his turn's end, and the text game says them, so what is shown is what happens and no file
// words or draws a thing's rule a second time.

import type { FoeAttack, SizedAttack } from "../../../../../packages/core/src/index.ts";
import type { CageState, CardInfo, Cell, FoeSign, FoeState, OutKind, ThingView } from "../../types.ts";
import type { FoldCtx, PointCtx, Points } from "../ops/family.ts";

/** The act a kind is met in, by its id (index.ts `actOf`): one met again in a later act may hit harder there. */
export type ActNo = 1 | 2 | 3;

/** Whose rule is asked, what it holds, and whether it is in the cage. */
export type FoeSelf = Pick<PointCtx, "s"> & { readonly uid: number; readonly me: FoeState; readonly inside: boolean };

/** What a hook that only answers a number is given: it changes nothing. */
export type FoeFold = FoeSelf & FoldCtx & { readonly hard: boolean };

/** What a thing's hook is given: the cage, the fight's port, the cage's rules (`kit`), and the thing itself. */
export type FoeCtx = PointCtx &
  FoeFold & {
    /** The thing as the rules read it now. Throws once it is off the board (`falls` of one shut in). */
    readonly th: ThingView;
    /** The move it shows, by name; null while it is just in or has lost it: what belongs to a move is then not done. */
    readonly move: string | null;
    /** The act its kind is met in. */
    readonly act: ActNo;
    /** Its place among its own kind on the board, from 0. */
    readonly nth: number;
    /** Says what it does, once. */
    readonly sign: (kind: FoeSign["kind"], on: FoeSign["on"], n?: number, to?: FoeSign["to"]) => void;
    /** It takes cards of his hand, by uid: in no pile of his, on its line in the page (`me.holds`), and his again as it is shut in or gets out. Said as a count of cards, or as each card sinks out of his hand by name. */
    readonly take: (cards: readonly number[], as?: "takes" | "sinks") => void;
    /** It lets go of cards it holds, to his discard pile. */
    readonly drop: (cards: readonly number[]) => void;
    /** It gives back what it holds, or those named: to his hand, and past a full hand to his discard pile. */
    readonly giveBack: (cards?: readonly number[]) => void;
    /** It hits him now for just this, the number its sentence says: Block stops it, and neither Cornered nor Starstruck changes it. */
    readonly strikeFlat: (amount: number) => void;
    /** It shows this move of its own from now, by name, and makes it at its turn. For the turns to come, `shows`. */
    readonly show: (move: string) => void;
  };

/** A door on the whole cage as it is judged: the bars that count at it (`counts`), the push of everything in the cage, whether he holds it, and whether a card shuts it in the middle of the turn. */
export type DoorAt = { readonly bars: number; readonly push: number; readonly held: boolean; readonly mid: boolean };

/**
 * A card of his that is done, taken whole: the noise it made, whom he aimed it at, who was in the cage before it, and the Fright it gave each
 * thing itself, by uid: its act, its hits, what its aim set off and its noise together (types.ts `CageState.whole`).
 */
export type CardDone = NonNullable<CageState["whole"]> & { readonly card: CardInfo | null; readonly landed: number; /** The name of the card he played before it this turn; null for his first. */ readonly before: string | null };

/** What a thing asks of the bars at a door (`Foe.bars`). */
export type BarsAsked = { readonly spare: number } | { readonly wall: number };

/** Why a thing loses what it holds: it was shut in, it got out by a burst or by a thing's rule (`out`; it stays, and its rule goes on), the fight closed, or it went some other way. */
export type Fall = "shut" | "burst" | "out" | "close" | "gone";

/** The cage's own points (ops/family.ts `Points`) a thing may act at: those that change the fight, and those that fold a number. */
export const RUN_POINTS = ["turnStart", "turnEnd", "beforeLoud", "afterNoise", "played", "aim", "again", "frightened", "echoed", "ran", "out", "door", "held", "calmed", "dared", "prized", "hyped"] as const;
export const FOLD_POINTS = ["loud", "hush", "hears", "noisePanic", "room", "heads", "barsLeft", "holdPrice", "hypeRead", "barsPut", "hypeGiven"] as const;
type RunPoint = (typeof RUN_POINTS)[number];
type FoldPoint = (typeof FOLD_POINTS)[number];
type GivenAt<K extends keyof Points> = Parameters<NonNullable<Points[K]>>[0];

/**
 * A point as a thing's rule meets it: asked of every thing on the board, loose and in the cage, whatever it is about, so
 * `p.mine` says whether it is about this one (the Fright on it, the noise it hears, its run into the cage). A thing's
 * push has a hook of its own, `pushes`.
 */
export type FoePoints = { readonly [K in RunPoint]?: (x: FoeCtx, p: Omit<GivenAt<K>, keyof PointCtx> & { readonly mine: boolean }) => void } & {
  readonly [K in FoldPoint]?: (x: FoeFold, p: Omit<GivenAt<K>, keyof FoldCtx> & { readonly mine: boolean }) => number;
};

/** One kind of thing's question. Every hook is asked front to back, and may be left out. */
export type Foe = {
  /** What it is, in a sentence or two: on its hover where there is room for it, and first on its wiki page (2026-12-24). */
  readonly about?: string;
  /** Its question as a player reads it, one sentence or two of 20 words at most in all: first on its hover, in the text game, on its wiki page. */
  readonly says: (hard: boolean, act: ActNo) => string;
  /** What its hover says in place of `says` in a room where it slips a door (`CaseData.slips`). */
  readonly slipsSays?: string;
  /** It asks this only in such a room, and nothing anywhere else. */
  readonly onlySlips?: true;
  /** What it does today, by the move it shows, a sentence its hover adds to `says`; null for a move that says no more. */
  readonly today?: (move: string, me?: FoeSelf["me"]) => string | null;
  /** What its hover says in place of `says` as it stands now, by the move it shows (null: it has lost it); null for `says`. */
  readonly stands?: (me: FoeSelf["me"], move: string | null) => string | null;
  /** What its hover says in place of `says` once its rule is done for the fight (`me.spent`). */
  readonly spent?: string;
  /** The rest of its rule, for its wiki page alone, a sentence a line. */
  readonly more?: readonly string[];
  /** What is another with it on Hard beside `says`, for its own page and the run's. */
  readonly onHard?: string;
  /** What raises its Counted, where its rule does (`x.port.count`): said on the chip and on the hit. */
  readonly raises?: string;

  // ---- as it stands on the board ----
  /** It is on the board: as the fight opens, as it comes in, or as the turn starts in a fight saved before it had a rule. */
  readonly enters?: (x: FoeCtx) => void;
  /** Its rule ends, or it got out of the cage. The cards it held come back, and what it had gathered goes, by themselves after this. */
  readonly falls?: (x: FoeCtx, how: Fall) => void;
  /** What its company adds to its own push now, loose or in the cage (rules.ts `pushOf`). What it gathers is `me.gathered`. */
  readonly pushes?: (x: FoeFold) => number;
  /** Whom it makes push half as hard while it is in the cage, by uid, given each push in there as it stands without that half, in the order they ran in. A push is halved once at most, whatever halves it. */
  readonly halves?: (x: FoeSelf & { readonly caged: readonly { readonly uid: number; readonly push: number }[] }) => number | null;
  /** It is in the cage for good, from the moment it comes in (`enters` puts it there): its push is asked of the bars at every door, and no door shuts it in, no burst lets it out and no Fright, noise or calm reaches it (2026-12-24). */
  readonly stays?: true;
  /** The bars were short, and it is one that `stays`: what it does to him as they give, `push` what it pushes with. */
  readonly breaksIn?: (x: FoeCtx, push: number) => void;
  /** Whether it leans on the bars from outside while something is in the cage: its push is then in the cage's. Asked while it is loose. */
  readonly outside?: (x: FoeSelf) => boolean;

  // ---- his turn ----
  /** His turn's cards have been dealt: the fight's `turn`, from 1. */
  readonly starts?: (x: FoeCtx, turn: number) => void;
  /** Cards have come to his hand after the deal: he drew, or a thing gave some back. */
  readonly drew?: (x: FoeCtx) => void;
  /** Why this card of his hand cannot be played now, in words after "cannot play:"; null where it can. */
  readonly shuts?: (x: FoeSelf, card: Pick<CardInfo, "aimed">) => string | null;
  /** Where a card aimed at a thing lands, by uid: on others, on more, or on none; null where it is meant to. Read once a card, as it is aimed. */
  readonly reaches?: (x: FoeCtx, card: CardInfo, at: ThingView) => readonly number[] | null;
  /**
   * Whether the card he plays misses it whole, and between two cards whether the next one will: the card's act on it, its
   * hits, what its aim sets off, its noise and what it gives everything loose. In the cage as well as loose. What the card
   * does to the cage, and Fright that is no card's own, is not missed.
   */
  readonly misses?: (x: FoeSelf) => boolean;
  /** Whether it has seen a card before, by the card's kind: what such a card itself gives it counts half, rounded up, and the hand says both (index.ts `takenBy`, now.ts, words.ts `CageView.seen`). */
  readonly knows?: (x: FoeSelf, kind: string) => boolean;
  /** Whom its next move is for in place of him, by uid, and the Fright it gives that one: its sign says so. Null where it is for him. `row`: the board, front to back. */
  readonly shoots?: (x: FoeSelf & { readonly row: readonly ThingView[] }) => { readonly on: number; readonly n: number } | null;
  /** How many more of this turn's cards reach it, where its rule counts them: with none left it is `misses`. */
  readonly finds?: (x: FoeSelf) => number;
  /** How much more Fright on it this turn makes its rule change its move; null where none does now. */
  readonly brink?: (x: FoeSelf, th: ThingView) => number | null;
  /** Whether it keeps `th`, itself or another, out of the cage now, whatever brings it: more Fright on one at its nerve is panic. `row`: the board, front to back. */
  readonly waits?: (x: FoeSelf & { readonly row: readonly ThingView[] }, th: ThingView) => boolean;
  /**
   * Fright past its nerve, `past`, would be panic on it, loose or in the cage: the thing it goes to instead, by uid, null
   * where it is gone, and undefined where it stays. `to`: the other loose things, front to back, without those that have
   * passed it on already. It is the same Fright where it lands, and aims at nobody.
   */
  readonly passes?: (x: FoeCtx, past: number, to: readonly ThingView[]) => number | null | undefined;
  /** The cage's own points. */
  readonly at?: FoePoints;
  /** Whether it runs in right behind `th`, which has just run in, whatever its own Fright. Asked while it is loose and nothing keeps it waiting, once every thing's rule has met that run-in (`at.ran`). */
  readonly follows?: (x: FoeCtx, th: ThingView) => boolean;
  /** A card of his is done, its run-in with it: once for the whole card. */
  readonly done?: (x: FoeCtx, card: CardDone) => void;
  /** Whether a card of his, by uid, comes back to his hand and not to where its face sends it. Asked as its play finishes, after `done`; past a full hand it is discarded. */
  readonly handsBack?: (x: FoeSelf, card: number) => boolean;

  // ---- as his turn ends ----
  // Four steps before the bars are counted, each asked of every thing that is loose as the step starts and still is as its
  // turn comes, front first, and none of a thing that is just in.
  /** A noise is made again (`x.kit.noise`, then `x.kit.runIn`). */
  readonly types?: (x: FoeCtx) => void;
  /** Who walks in by itself (`x.kit.goIn`). */
  readonly walks?: (x: FoeCtx) => void;
  /** What it lets go of by tomorrow, once what is typed has landed and who walks in is in. */
  readonly overnight?: (x: FoeCtx) => void;
  /** Who is taken back out (`x.kit.getOut`): `inCage`, who is in the cage as the step starts, in the order they ran in, and `nth`, its place among those of its kind that pull, from 0. */
  readonly pulls?: (x: FoeCtx, at: { readonly inCage: readonly number[]; readonly nth: number }) => void;
  /**
   * What it does to him with the row and the cage as the door will find them, once those four are done. Asked of what is
   * loose alone: nothing in the cage as the door is judged hits him, so a door that wins the fight costs him nothing.
   */
  readonly last?: (x: FoeCtx) => void;
  /** The bars it asks for, which the plate by the bars shows while it is in the cage: at most `spare` past the push, or at least `wall` up. */
  readonly bars?: (hard: boolean) => BarsAsked;
  /** How many of the bars up now count at a door while it is in the cage (rules.ts `barsCounting`). The least any thing in there asks for is what counts. */
  readonly counts?: (x: FoeSelf) => number;
  /** How it gets out as a door shuts on the cage it is in, in the turn or at its end; null, and it is shut in. All are judged on the same bars, before any gets out. */
  readonly slips?: (x: FoeCtx, door: DoorAt) => OutKind | null;
  /** A door has shut without it, and it is still on the board. */
  readonly shut?: (x: FoeCtx, door: { readonly cell: Cell; readonly held: boolean; readonly mid: boolean }) => void;

  // ---- its own move (core `FoeRules`) ----
  /**
   * The move it makes in the place of its order's, by name, while `when` holds: asked as each turn's moves are shown,
   * and in the middle of his turn as a door shuts without it or a prize takes a thing's move. When that is, is what `says` tells: its wiki page gives that sentence with its order, and
   * the wiki's check holds the sentence in play against a reading of its own (wiki/readings.ts). `puts.says` tells it
   * where `says` is of more than this.
   */
  readonly puts?: { readonly move: string; readonly says?: string; readonly when: (x: FoeCtx) => boolean };
  /** The move it shows each turn, by name, where its own rule and no order picks it. */
  readonly picks?: (x: FoeCtx) => string;
  /** Its attack as it lands now, on its sign and as it lands. */
  readonly blow?: (x: FoeCtx, as: FoeAttack) => SizedAttack;
  /** Before its move; true when this is in its move's place. */
  readonly acts?: (x: FoeCtx) => boolean | void;
  /** After its move. */
  readonly after?: (x: FoeCtx) => void;
};
