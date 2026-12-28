// The op families' contract (A3 r1, the contract seat, 2026-12-12; the run's results/A3/r1/p1/contract.md): what each
// family's file gives the Work, the words, the leaf, the parser and the measure for the pool's new ops (types.ts
// `PoolOp`), so the pool's parts write side by side and share no file. Each family's file (ops/<family>.ts) is one
// part's; this file and ops/index.ts are the contract's and no part writes them. The ops the course fired before the
// pool (types.ts `TodayOp`) stay in work.ts, words.ts and value.ts, the part P-roads's.
//
// How a family's op reaches each reader:
//   - the parser (data.ts `parseOp`) reads `fields`;
//   - the Work (work.ts `fire`) calls `fire` when the op's card fires, with the Work as `FireCtx` gives it; a rider that
//     acts while its card stands (`onHit`, `onFall`) is called by the Work's `strike` for every thing standing;
//   - the words (words.ts `opText`) call `words`; the leaf (value.ts `opYield`) calls `worth`; the measure
//     (scales.ts `courseScales`) calls `scales`; the client (client/ops/index.tsx) holds each op's line.
// A part that needs the Work to read its op somewhere this file does not name says so in its report; the integrator
// joins it.

import type { Json } from "../../../../../packages/core/src/index.ts";
import type { Built, Count, CourseCardData, CourseState, FoeRef, InHand, LaidCard, OpOf, PoolOp, PoolPort, Size, StatusUnit, StatusWord, Tier, Where, Who, WorkPort, WorkRules } from "../../types.ts";
import { COUNTS, FEED_KINDS, STATUS_WORDS } from "../../types.ts";
import type { ScaleWord } from "../scales.ts";
import type { Reading } from "../value.ts";
import type { Say } from "../words.ts";

/** The parts of A3 r1's author round (results/A3/r1/p1/contract.md, "The split"), as an op's builder names them. */
export type Part = "P-roads" | "P-rules" | "P-counts" | "P-cairn" | "P-mason" | "P-edge" | "P-lamplight" | "P-lode" | "P-quarry" | "P-neutral" | "P-noise" | "P-keepsakes" | "P-trader";

/** A pool op's name. */
export type PoolOpName = PoolOp["op"];

// ---- the parser's field tests ---------------------------------------------------------------------------------------

/** A test of one field of an op's JSON; an optional field's test passes `undefined`. */
export type FieldTest = (v: Json | undefined) => boolean;

type Obj = { readonly [key: string]: Json };
const isObj = (v: Json | undefined): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const oneOf =
  <T extends string>(xs: readonly T[]): FieldTest =>
  (v) =>
    typeof v === "string" && (xs as readonly string[]).includes(v);

/** The cards a word names, as every card says them (2.4). A deal may turn the two about (deals.ts `passedDown`), so an op's words and its rider read its `at`. */
export const REACHED: Readonly<Record<Where, string>> = { next: "the next card", right: "cards to its right" };
/** What those cards do: "the next card gains a level", "cards to its right gain a level". */
export const reachedDo = (at: Where, verb: string, rest: string): string => `${REACHED[at]} ${verb}${at === "next" ? "s" : ""} ${rest}`;

/** Whether a thing on the course reaches block `at` by the word `where`: a rider's read of what work.ts `reach` names for a fire. */
export const reachesBlock = (where: Where, thing: Pick<Built, "at" | "width">, at: number): boolean => thing.at >= 0 && (where === "next" ? at === thing.at + thing.width : at >= thing.at + thing.width);

/** Five whole numbers from 0 (types.ts `Steps`). */
export const isSteps: FieldTest = (v) => Array.isArray(v) && v.length === 5 && v.every((n) => typeof n === "number" && Number.isInteger(n) && n >= 0);

/** The field tests every family's parser is written with. */
export const is = {
  int: ((v) => typeof v === "number" && Number.isInteger(v)) as FieldTest,
  /** A whole number from 1. */
  count: ((v) => typeof v === "number" && Number.isInteger(v) && v >= 1) as FieldTest,
  /** A whole number from 0. */
  nat: ((v) => typeof v === "number" && Number.isInteger(v) && v >= 0) as FieldTest,
  num: ((v) => typeof v === "number" && Number.isFinite(v)) as FieldTest,
  bool: ((v) => typeof v === "boolean") as FieldTest,
  /** A whole number for each tier, wood to roots-metal (types.ts `Steps`). */
  steps: isSteps,
  /** A whole number from 1, the same at every tier, or its steps. */
  whole: ((v) => is.count(v) || isSteps(v)) as FieldTest,
  /** A Size: `{ m, plus }` and maybe `d`, all numbers, nothing else. */
  size: ((v) => isObj(v) && typeof v["m"] === "number" && typeof v["plus"] === "number" && Object.keys(v).every((k) => k === "m" || k === "plus" || (k === "d" && typeof v[k] === "number"))) as FieldTest,
  who: oneOf<Who>(["front", "farthest", "every", "lit", "night", "arrived"]),
  where: oneOf<Where>(["next", "right"]),
  counted: oneOf<Count>(COUNTS),
  feed: oneOf(FEED_KINDS),
  status: oneOf<StatusWord>(STATUS_WORDS),
  /** Exactly this word. */
  word:
    (w: string): FieldTest =>
    (v) =>
      v === w,
  oneOf,
  /** The test, or absent. */
  opt:
    (test: FieldTest): FieldTest =>
    (v) =>
      v === undefined || test(v),
  /** Either test. */
  or:
    (a: FieldTest, b: FieldTest): FieldTest =>
    (v) =>
      a(v) || b(v),
  /** A list of ops; each is parsed again by data.ts (`parseOp` reads a field that is a list of ops as ops). */
  ops: ((v) => Array.isArray(v) && v.every((o) => isObj(o) && typeof o["op"] === "string")) as FieldTest,
};

// ---- the Work as a family's op sees it ------------------------------------------------------------------------------

/**
 * What one Work keeps as it fires, block by block (work.ts). The family that names a field writes it; the Work reads it
 * where its comment says.
 */
export type WorkScratch = {
  /** Tiers gained this Work from the left (`tier`, `tierPer`): the Work adds them to the card's tier. */
  readonly gain: number[];
  /** Extra fires this Work (`twice`, `timesPer`, `repeat`, `blockTimes`): the Work fires the block once more for each. */
  readonly extra: number[];
  /** Digs made quiet (`muffle`): family `dig` reads it. */
  readonly quiet: boolean[];
  /** A card there digs as if on the face (`faceAt`): family `dig` reads it. */
  readonly faceAt: boolean[];
  /** The Guard a card gives as a card there digs ore, and that card (`guardIfDigs`): family `dig` pays it, once for all the blocks that hold the same one. */
  readonly digGuard: { readonly by: number; readonly n: number; paid: boolean }[][];
  /** A card there strikes every foe with each hit (`spread`): the Work's `foes` reads it for that block's fires. */
  readonly spread: boolean[];
  /** The blocks a foe's pick lies in now (course/foes, the King's Miner; 2026-12-22): it is raised as an edge laid there is, and counted as none. */
  readonly picks: () => ReadonlySet<number>;
  /**
   * A4 r3 (LN468): a wall built there later this Work holds the light of this card (`lampWalls`, the Lamp Niche to its
   * left), by its uid, and gains `each` health for each light lit then; null for none. The Work reads it as it builds.
   */
  readonly lampAt: ({ readonly card: number; readonly each: number } | null)[];
  /**
   * What the count `oreBeyond` reads in this Work (2026-12-22, Burst the Vein): the ore beyond the seam's own from before
   * it, and each ore dug in it, once each. Family `dig` adds to it as ore is dug.
   */
  ore: number;
  /** 2026-12-22: the ore dug and shaken loose before this Work, what blasts had taken of it, and how often it counted more than once: a blast takes of its own Work's alone (dig.ts `burnOre`). */
  readonly before: { readonly ore: number; readonly burnt: number; readonly again: number; readonly againGone: number };
  /**
   * 2026-12-22: what the next card's hits give the foes they land on, by that card's block (`statusByNext`: Wedge, Starter
   * Crack). The Work's strike gives it; one that waits for the first hit ("dealt") is spent by it.
   */
  readonly onHits: HitGives[][];
  /** The tier each block last fired at this Work, null for one that has not: what a standing rider's own size reads, and which edges fired. */
  readonly firedAt: (Tier | null)[];
  /** Blocks the course gains after this Work (`widen`). */
  widen: number;
  /** 2026-12-22: the tiers next turn's card gains on each block left empty this Work (`sand`): the Work sands them once it is done. */
  sand: number;
  /** The blocks the cards that sand lay on as they fired: sanded too. */
  readonly sandOn: Set<number>;
  /** The rounds more of everything standing, once this Work and what its cards do after it are done (`again`, Long Shift): the tiers higher of each. */
  readonly again: number[];
  /** Blocks this fire sends once more, though the Work has passed them (`pair`, `blockTimes`): the Work fires each `n` times more as soon as the fire is done. */
  readonly backs: { readonly at: number; readonly n: number }[];
  /** What a card laid on it has had go its last times (`lastJob`), in the order they fired: the Work throws each down once what its cards do after it is done, before Long Shift's rounds. */
  readonly downs: Built[];
  /** The Cairns a card laid on them sends beside the course once this Work is done (`cap`, Capstone). */
  readonly caps: Built[];
  /** Things built this Work, in the order built. */
  readonly builtNow: Built[];
  /** The uids of the cards laid this Work. */
  readonly laidNow: ReadonlySet<number>;
  /** The foes that stopped the last hit this fire made on them (2026-12-22, course/foes): a status its card gives them rides on that hit and is lost with it. */
  readonly stopped: Set<FoeRef>;
  /** 2026-12-24: the Guard each block of a card laid there gives in place of the card's own fires (`hunker`); 0 where it fires. */
  readonly cover: number[];
  /** 2026-12-24: the last blocks of the cards right of which Guard is a hit on the front foe (`guardHits`), and how much more each makes it. */
  readonly drops: { readonly end: number; readonly more: number }[];
  /** 2026-12-24: the health each hit or tick took this Work, by the card that made it: what `hitLost` reads. */
  readonly lost: { readonly foe: FoeRef; readonly card: number; readonly n: number }[];
};

/** A status the hits of one card give, from the card `by`: `stacks` a hit, or as many as its first hit deals past Guard. */
export type HitGives = { readonly by: number; readonly status: StatusWord; readonly stacks: number | "dealt" };

/** What fires in one block this Work: a laid card, or a thing already built there. A laid card that stands is `built` once the Work reaches it. */
export type Slot = {
  readonly uid: number;
  readonly card: string;
  readonly tier: Tier;
  readonly width: number;
  readonly data: CourseCardData;
  readonly laid: boolean;
  built: Built | null;
  /** 2026-12-24: the card laid on the thing that stands here. One whose own words lay it there (`CourseCardData.on`) fires once, before the thing does, and what is given the block is the thing's; one given to a thing that takes it (`CourseCardData.takes`) does not fire, and the thing's op reads it. */
  over?: Slot;
  /** 2026-12-22: it lies under a foe's shield, where it does nothing but dig (course/foes `shieldOver`). */
  under?: boolean;
};

/** How a strike is made: `stoned` a foe turned to stone by the hit's own card does not snap; `spends` the status its foe loses as the hit lands, which lifts no hit of its own; `block` and `edge` the hitting card's, which riders read. */
export type StrikeOpts = { readonly stoned?: boolean; readonly spends?: StatusWord; readonly block?: number; readonly edge?: boolean; /** One of a hit on several foes, made one foe at a time; a hit given several foes is one already. */ readonly sweeps?: boolean; /** One of a hit on every foe there is of a kind (`WorkCtx.sweep`). */ readonly every?: boolean; /** It found its foe from the end of the line, and so goes on towards the front (`WorkCtx.sweep`). */ readonly last?: boolean; /** The first and last block it sets out from, where they are not its card's own (`FireCtx.aim`). */ readonly aim?: readonly [number, number]; /** What is left of it as its foe falls hits the next one this many times as hard (a Crowbar's). */ readonly overflow?: number };

/** One hit a card landed, as a standing rider reads it (`onHit`). */
export type Hit = { readonly card: number; readonly block: number; readonly edge: boolean; readonly foe: FoeRef; readonly amount: number };

/** A thing's blocks: its first (-1 beside the course) and how many. */
export type Placed = Pick<Built, "at" | "width">;

/** The Work as every fire of it sees it (work.ts builds one a Work). */
export type WorkCtx = {
  readonly c: CourseState;
  readonly row: readonly LaidCard[];
  readonly port: WorkPort;
  readonly r: WorkRules;
  readonly w: WorkScratch;
  /** What fires in each block this Work, by its first block. */
  readonly slots: readonly (Slot | null)[];
  /** How many edges the card in each block is this Work, 0 for none (ops/edges.ts `edgesOn`): the one answer every reader of edges reads. */
  readonly edges: readonly number[];
  /** The foes `who` names now, front to back (2.11's lit and the meadow's lamp included), as a hit of the thing `by` finds them from its blocks; without one, a hit of this fire's, or from beside the course (2026-12-22, course/foes `line`). */
  readonly foes: (who: Who, by?: Placed) => FoeRef[];
  /** The front foe, found as `foes` finds it; none where the line is empty. */
  readonly front: (by?: Placed) => FoeRef | undefined;
  /** Hits each foe still standing for what `amount` gives it, with the snap and the riders (work.ts `strike`). */
  readonly strike: (card: number, foes: readonly FoeRef[], amount: (foe: FoeRef) => number, opts?: StrikeOpts) => void;
  /** What each hit of an op that strikes `foes`, as the Work found them, one at a time is told of them all. */
  readonly sweep: (foes: readonly FoeRef[]) => Pick<StrikeOpts, "sweeps" | "every" | "last">;
  /** A sized hit at `tier`, a tier higher per `litTier` against a lit foe. */
  readonly sized: (tier: Tier, size: Size) => (foe: FoeRef) => number;
  /** The blocks `at` names from a card whose last block is `end` (work.ts `reach`). Nothing points left. */
  readonly reach: (at: Where, end: number) => number[];
  /** A count as the Work reads it now (ops/counts.ts `countOf`); `self` the thing that reads it, for `own`. */
  readonly count: (count: Count, self?: { readonly built: Built | null }) => number;
  /** The face's block, or null (work.ts `faceOf`). */
  readonly face: () => number | null;
  /** The tier what lies from block `b` would fire at now (2026-12-24, Sharpen). */
  readonly tierOf: (b: number, s: Slot) => Tier;
};

/** One fire of one block (work.ts `fire`): its slot, its first and last block (-1 beside the course), the tier it fires at (what a Size reads), and what it built. Its own metal, what `Steps` read, is `s.tier`. */
export type FireCtx = WorkCtx & {
  readonly s: Slot;
  readonly b: number;
  readonly end: number;
  /** The first and last block its hits set out from: its own, or the block a card of the hand is fired over (Edge on Edge). */
  readonly aim: readonly [number, number];
  readonly tier: Tier;
  /** The thing it stands as, once built; null for a card that does not stand. */
  readonly self: Built | null;
  /** It was built in this fire. */
  readonly fresh: boolean;
  /** `strike` with this card as the striker, its block and whether it is an edge filled in. */
  readonly hit: (foes: readonly FoeRef[], amount: (foe: FoeRef) => number, how?: Pick<StrikeOpts, "stoned" | "spends" | "sweeps" | "every" | "last">) => void;
  /**
   * "After this Work" (2026-12-22): `act` is done once the whole row has fired, the card on the face last of all. Every
   * card's go left to right as they fired, one for each fire, and `x` keeps the tier this fire had; Long Shift's rounds come
   * after them. A fight that ends in the Work does none of them.
   */
  readonly later: (act: () => void) => void;
  /**
   * A card of the hand fires from it, `up` tiers higher (Bright as Day): on no block, so its words find no block beside it
   * and no seam is under it. It fires at its own metal, with the tiers it keeps and those the keepsakes give every card.
   * `over` is the block it finds its foe from (2026-12-22, Edge on Edge: the last of its row); without one, the line alone.
   */
  readonly fireFromHand: (card: InHand, up: Tier, over?: number) => void;
};

/** The card given to the thing that fires (`CourseCardData.takes`, 2026-12-24), or null: it did nothing itself, and each time the thing activates it does it again. */
export const givenTo = (x: Pick<FireCtx, "s">): Slot | null => (x.s.over !== undefined && x.s.over.data.on === undefined ? x.s.over : null);

/** A thing standing, as its rider sees the Work (`onHit`, `onFall`). */
export type StandCtx = WorkCtx & { readonly thing: Built; readonly data: CourseCardData };

/** A thing standing, as its rider reads a hit, one made outside the Work too (port.ts `hitOutside`). */
export type HitCtx = { readonly thing: Built; readonly port: WorkPort; readonly r: Pick<WorkRules, "t"> };

// ---- an op's handler --------------------------------------------------------------------------------------------------

/** Each field of an op besides `op`, with its test; optional fields too, whose tests pass `undefined`. */
export type Fields<K extends PoolOpName> = { readonly [F in Exclude<keyof OpOf<K>, "op">]-?: FieldTest };

/**
 * One pool op, as its family builds it. `fields` is written by the contract and kept; every other member is its part's,
 * and until the part builds it, a stub that throws "not built" (`stub`).
 */
export type OpHandler<K extends PoolOpName> = {
  readonly part: Part;
  readonly fields: Fields<K>;
  /** The op fires (work.ts `fire`). */
  readonly fire: (op: OpOf<K>, x: FireCtx) => void;
  /** Going again in the same Work changes nothing: it holds while its thing stands, or is done once a Work (2026-12-24). */
  readonly holds?: true;
  /** Its words at a tier, one sentence or several joined by ". ", without the last full stop (words.ts `opText`). */
  readonly words: (op: OpOf<K>, s: Say) => string;
  /** HP it yields at one Work while its thing stands, `n` the thing's number then (value.ts `opYield`). */
  readonly worth: (op: OpOf<K>, n: number, thing: Built, r: Reading) => number;
  /** The counts it grows with (scales.ts `courseScales`); empty for none. */
  readonly scales: (op: OpOf<K>) => readonly ScaleWord[];
  /** While its thing stands: a hit a card landed, in the Work or as a Bounce Back gives one back (Brittle Ground). */
  readonly onHit?: (op: OpOf<K>, x: HitCtx, hit: Hit) => void;
  /** While its thing stands: a foe fell to a card's hit this Work, holding `held` of each status as it fell (Fault Line). */
  readonly onFall?: (op: OpOf<K>, x: StandCtx, foe: FoeRef, held: Readonly<Partial<Record<StatusWord, number>>>) => void;
  /** While its thing stands: how much more a hit a card is about to land is for (Rock Breaker). */
  readonly liftsHit?: (op: OpOf<K>, x: StandCtx, hit: Omit<Hit, "amount">) => number;
};

/** A family's ops, each with its handler. */
export type Family<K extends PoolOpName> = { readonly [P in K]: OpHandler<P> };

/** The error a stub throws: the op and the part that builds it. */
export function notBuilt(part: Part, what: string): never {
  throw new Error(`course: ${what} is not built yet; ${part} builds it (A3 r1, results/A3/r1/p1/contract.md)`);
}

/** A handler with the contract's fields and every other member a stub that throws, for `part` to replace. */
export function stub<K extends PoolOpName>(part: Part, op: K, fields: Fields<K>): OpHandler<K> {
  return {
    part,
    fields,
    fire: () => notBuilt(part, `op ${op}'s Work`),
    words: () => notBuilt(part, `op ${op}'s words`),
    worth: () => notBuilt(part, `op ${op}'s worth at the leaf`),
    scales: () => notBuilt(part, `op ${op}'s scales`),
  };
}

/** A family's slice of the real port (port.ts joins them): the verbs `PoolPort` names for that family. */
export type PortSlice<K extends keyof PoolPort> = { readonly [P in K]: PoolPort[P] };

/** A port slice whose verbs throw "not built", for `part` to replace. */
export function stubPort<K extends keyof PoolPort>(part: Part, verbs: readonly K[]): PortSlice<K> {
  return Object.fromEntries(verbs.map((v) => [v, () => notBuilt(part, `the port's ${String(v)}`)])) as unknown as PortSlice<K>;
}

/**
 * The pool's verbs on a port that touches nothing: the dry run's (work.ts `tierAt`), which reads only the tiers the Work
 * fires at. Reads answer nothing; acts do nothing.
 */
export const QUIET_POOL_PORT: PoolPort = {
  status: () => undefined,
  stacks: () => 0,
  statuses: () => 0,
  lose: () => undefined,
  strip: () => 0,
  wrenGuard: () => 0,
  backNext: () => undefined,
  reveal: () => undefined,
  drawNext: () => undefined,
  hand: () => [],
  returnNext: () => undefined,
  pull: () => undefined,
  sendBack: () => undefined,
  mend: () => undefined,
  exhaustJunk: () => undefined,
  ore: () => 0,
  spendOre: () => false,
  reachToWalls: () => undefined,
  marks: () => 0,
  hush: () => undefined,
  holdBack: () => undefined,
  throwBone: () => undefined,
  dropDown: () => undefined,
};
