// Delve's mechanic: the shapes the T4 units share (the T4 architect, 2026-12-09; round 3, 2026-12-10; round 4,
// 2026-12-10, which builds T3's rounds 5 and 6 with LN92's five changes). `course` is the defining module and `noise`
// the risk module (docs/yard/delve/mechanic/synthesis.md, sections 2, 3 and 6; the contract is
// docs/yard/harness/X4-contract.md). Section numbers below are the synthesis's.
//
// Keys keep the last story's words (`fell`, `salt`, `hall`, `stowe`, a tuning's `fellDark`): no player reads a key, and
// LN12 keeps the title and the hook out of every identifier. What a player reads takes this world's words (synthesis,
// "What round 3 changed"): the meadow, the caves, the Old Country; wood, stone, bluesilver, lake-iron, roots-metal.
//
// Every state type here is plain JSON: it lives in the save as `enc.mech.course`, `enc.mech.noise`, `run.mech.course`
// and `run.mech.noise`. Hooks mutate the state they are given, so its fields are not readonly where a hook changes them.
//
// Where a rule needs content data, the data is a module's `mech` entry on a content definition (core's MechData):
// `mech.course` on a card, a case and an enemy, `mech.noise` on a case. The module parses it at the boundary
// (`course/data.ts`, `noise/index.ts`) and its `check` reports what does not parse. The authoring types below allow
// only what the rules allow (no word that points left, no spike with a top); the parser refuses the rest, so a planted
// break written as JSON is caught by the check.

import type { CardUid, EnemyUid, Json, Tuning } from "../../../packages/core/src/index.ts";

// ---- places and tiers (2.1, 2.7) ---------------------------------------------------------------------------------

/**
 * The three places, in act order, by key: `fell` is the meadow (Act 1, *The Long Meadow*), `salt` the caves (Act 2, *The
 * King's Stair*), `hall` the Old Country (Act 3). Index a tuning list by `placeIndex`. A player reads the place's name
 * (course/words.ts `PLACE_NAMES`), never its key.
 */
export type Place = "fell" | "salt" | "hall";
export const PLACES: readonly Place[] = ["fell", "salt", "hall"];
export const placeIndex = (p: Place): number => PLACES.indexOf(p);

/**
 * A card's material, its instance tier (core `CardInstance.tier`): 0 wood, 1 stone, 2 bluesilver, 3 lake-iron,
 * 4 roots-metal. Inside one Work a card may fire past 4 ("gains a tier" has no top). The forge raises it to 4 at most.
 * The names are the story's (its section 12; T3 round 3); the module's `tierWord` reads them.
 */
export type Tier = number;
export const TIER_NAMES = ["wood", "stone", "bluesilver", "lake-iron", "roots-metal"] as const;

// ---- a card's course data: `mech.course` on a card definition (section 3) ---------------------------------------

/**
 * What a card is on the course. `stands` and `spike` are built when the Work reaches them and keep their block (one with
 * `beside` keeps it only for the Work it is built in). An `edge` is what Temper raises (a tool that hits: Pick, Mattock,
 * Sledge, Chisel); Drive Home is a `move` from round 4, so Temper does not raise it.
 */
export type CourseKind = "edge" | "move" | "stands" | "spike";

/**
 * The plan's archetypes (section 8, 17.2). Core's `Archetype` names the first game's, so delve's is course data. Three
 * hold a road (`Road`): `cairn` (Drive Home and the Cairn, round 5), `mason` (Raise the Fold and the Drystone Wall),
 * `edge` (Temper and the worked edges). `lamplight` and `lode` hold cards and no road.
 */
export type DelveArchetype = "cairn" | "edge" | "mason" | "lamplight" | "lode";
export const DELVE_ARCHETYPES: readonly DelveArchetype[] = ["cairn", "edge", "mason", "lamplight", "lode"];

/** The three roads (round 5; LN44, LN71, LN73): each a scaler whose count is a kind the player lays. */
export type Road = Extract<DelveArchetype, "cairn" | "mason" | "edge">;
export const ROADS: readonly Road[] = ["cairn", "mason", "edge"];

/**
 * A kind of thing a road's scaler counts while it stands on the course (round 5, 2.4, 6.1): a card says which it is by
 * `feeds` (the Cairn `cairn`, the Drystone Wall `wall`), and a scaler's op names the kind it reads by `count`. So A3 can
 * add a second card to a kind with no change to the Work. Temper's count is no fed kind: it is the worked edges laid in
 * a Work (`WORKED`).
 */
export type FeedKind = "cairn" | "wall";
export const FEED_KINDS: readonly FeedKind[] = ["cairn", "wall"];

/** Temper's count (round 5): edges laid in the Work whose instance tier is above the starter's (standing.ts `isWorked`). */
export const WORKED = "worked";

/** Where a card reaches on the course (2.4): the block after its last block, or every block to its right. Nothing points left. */
export type Where = "next" | "right";

/** Which foes: the front one, the farthest, every one, every lit one, every night thing (2.11). */
export type Who = "front" | "farthest" | "every" | "lit" | "night";

/** A number from the card's magnitude M at the tier it fires: `m` times M, plus `plus` (Mattock 2M+2 is { m: 2, plus: 2 }). */
export type Size = { readonly m: number; readonly plus: number };

/** What a count reads: the ore dug this fight (the seam's and the loose), or a spike's own number. */
export type Count = "oreDug" | "own";

/**
 * One thing a card does when it fires (6.1's vocabulary). A built thing's ops run at every Work it fires, the Work it
 * is built in included. A3 writes the pool in these.
 */
export type CourseOp =
  /** Hit foes for a size. */
  | { readonly op: "hit"; readonly who: Who; readonly size: Size }
  /**
   * Hit foes for a size, `base + rise(c)` times, where c is the things of kind `count` standing on the course as it
   * fires (course/standing.ts `driveTimes`): Drive Home is `{ count: "cairn", base: 1 }`, so 1, 2, 4, 7, 11 sizes for
   * 0 to 4 Cairns (round 5; synthesis 2.4, 6.1, promise 25; LN44, LN71). A thing built to its left in the same Work
   * counts; one laid to its right does not yet. Nothing else adds to it: not a card laid before it, not the row's length,
   * not any other thing standing.
   */
  | { readonly op: "hitStanding"; readonly who: Who; readonly size: Size; readonly count: FeedKind; readonly base: number }
  /** Hit foes for a count times `per` (Burst the Vein: the ore dug; a spike: its own number). */
  | { readonly op: "hitPer"; readonly who: Who; readonly count: Count; readonly per: number }
  /** Wren gains Guard. */
  | { readonly op: "guard"; readonly size: Size }
  /** Cards there gain `n` tiers this Work (Chisel and Hone: next; Read the Grain: right). */
  | { readonly op: "tier"; readonly at: Where; readonly n: number }
  /** The card there fires twice (Swing Through). */
  | { readonly op: "twice"; readonly at: Where }
  /** The course gains `n` blocks for this fight, up to the cap; the face moves to the new last block (Set a Prop). */
  | { readonly op: "widen"; readonly n: number }
  /** Digs there make no noise this Work, the loose ore of Struck Lode included (Muffle). */
  | { readonly op: "muffle"; readonly at: Where }
  /** Throw down every wall to this card's left: hit `who` for their health; they go to the discard pile and free their blocks (Topple: the one card that reads left). */
  | { readonly op: "topple"; readonly who: Who }
  /** Each foe it names loses its next move and takes a size (False Dawn: every night thing, 10). */
  | { readonly op: "stone"; readonly who: Who; readonly size: Size }
  /** While this stands, every foe is lit (Lampstone, Light the Room). */
  | { readonly op: "light" }
  /**
   * Temper (round 5, round 6, LN92 (4); synthesis 2.4, 6.1, promise 29): edges fire `temperTiers` higher, read from the
   * worked edges laid this Work (`count` is always `WORKED`). In the Work it is set it stands on its block and reads and
   * raises the edges to its right, by the tuning's `temperSet`; from the next Work it stands beside the course (its card's
   * `beside`) and, as each Work starts, reads every worked edge laid in the row and raises every edge laid. One Temper
   * counts, the largest; it grows by nothing (`SpikeData.grows` 0). Its reach is where it stands, so the op names none.
   */
  | { readonly op: "edgeTier"; readonly count: typeof WORKED }
  /**
   * Raise the Fold (round 5, round 6; synthesis 2.4, 6.1, promise 28): while it stands on the course, not flat, every
   * wall mends `foldSteps` times the Fold's own M more and strikes `who` for what it mends; `count` is the kind it
   * reads (`wall`) and `from` the wall its count pays from (2: steps 0, 1, 3, 6 for 1 to 4 walls). A drystone wall built
   * to its right while it stands strikes at once (the tuning's `foldFresh`). One Fold counts, the largest; it grows by
   * nothing (`SpikeData.grows` 0).
   */
  | { readonly op: "foldMend"; readonly who: Who; readonly count: FeedKind; readonly from: number }
  /** `n` ore is shaken loose into the pack: ore dug, not the seam's (Struck Lode). */
  | { readonly op: "loose"; readonly n: number }
  /** While this stands, each ore dug from the seam also hits `who` for `per` (Struck Lode). */
  | { readonly op: "oreHits"; readonly who: Who; readonly per: number };

/** A wall's numbers (2.5): it stands with `health` when it first fires and mends `mend` at each later fire. */
export type WallData = { readonly health: Size; readonly mend: Size };

/**
 * A spike (section 8): it stands (on its block, or beside the course), fires at every Work with no further act, has no
 * top, and rings. A spike either grows or counts, never both and never neither (round 5; `check` holds it): Light the
 * Room and Struck Lode add `grows` (1) to their own number at every fire; Raise the Fold and Temper have `grows` 0 and an
 * op that reads a count (`foldMend`, `edgeTier`). Its ring is one noise (`ring`), or the loose ore it shakes loose
 * (`ore`, Struck Lode). When each rings is the Work's (2.10, 6.1): the Fold and Light the Room at every fire, Temper when
 * set and in each later Work it raises an edge (the tuning's `temperRings`).
 */
export type SpikeData = { readonly grows: number; readonly ring: "ring" | "ore" };

/** `mech.course` on a card definition. The card's width is its face's `cost` (section 11), the same on both faces. */
export type CourseCardData = {
  readonly kind: CourseKind;
  readonly arch?: DelveArchetype;
  /** The kind a road counts this card as while it stands (round 5): the Cairn `cairn`, the Drystone Wall `wall`. */
  readonly feeds?: FeedKind;
  /**
   * After the Work it is built in, it stands beside the course: it holds no block, still lights if it is a light, and
   * fires as each later Work starts, before block 1 (standing.ts `goesBeside`). The Lampstone (T5 r1; every place's
   * from T3 round 3), Temper (round 5) and Light the Room (T5 r8: on LN109's starter its block was what it cost, LN88;
   * LN99 had kept it on its block). `false` says the same as absent.
   */
  readonly beside?: boolean;
  /** On the seam's face it digs this many times D in place of its ops (Pick 1, Mattock 2). */
  readonly digs?: number;
  /** It leaves the fight when it fires (2.6). */
  readonly usedUp?: true;
  readonly ops: readonly CourseOp[];
  /** It is a wall (Drystone Wall, Raise the Fold). */
  readonly wall?: WallData;
  /** It is a spike (kind `spike` only). */
  readonly spike?: SpikeData;
};

// ---- a case's and an enemy's data ----------------------------------------------------------------------------------

/**
 * `mech.course` on a case: its place, its seam when the layer's cell sets one longer than the place's plain seam (2.9),
 * and the flag that lights every foe for the fight (the kit's colour, 12). No block asks for a kind of card (LN3): the
 * parser refuses any other field, a `blocks` one by name.
 */
export type CourseCaseData = {
  readonly place: Place;
  readonly seam?: { readonly metal: Tier; readonly ore: number };
  readonly litWhen?: string;
};

/** `mech.noise` on a case: the kind the place sends when the noise wakes something (6.2). */
export type NoiseCaseData = { readonly sends: string };

/**
 * `mech.course` on an enemy: whether it is a night thing, what the dark woke (2.11). The King's people are not. `snaps`:
 * each hit a card lands on it while no wall stands on the course, it snaps back at Wren for that much, at once, through
 * her Guard as a hit of its own (a wall laid to the left of the hits turns them all; T5 r2, the meadow's first foes).
 */
export type CourseFoeData = { readonly night: boolean; readonly snaps?: number };

/**
 * An enemy's hit words, carried on its `attack` operation's `flags` (X4 ask 1): `batter` strikes walls twice as hard,
 * `reach` passes walls, `rime` or `rime:N` freezes the N rightmost free blocks through Wren's next turn (1 when no N).
 * A rime with no hit is its own operation, `{ op: "mech", id: "course", ev: "rime", n }` (the course's `enemyOp`), and
 * both are read.
 */
export type HitFlag = "batter" | "reach" | "rime" | `rime:${number}`;

// ---- the course's state ----------------------------------------------------------------------------------------------

/** A thing that stands on the course for the fight (2.5). Its card left the hand for the exhausted pile while it stands. */
export type Built = {
  readonly uid: number;
  /** Its CardId, to read its course data. */
  readonly card: string;
  /** Its instance tier as it was built. */
  readonly tier: Tier;
  /** Its first block; -1 once it stands beside the course and holds no block (`goesBeside`: a Lampstone and Temper after the Work they are set). */
  at: number;
  /** Blocks it keeps: 1, the tuning's `spikeWidth` for a spike, 0 beside the course. */
  width: number;
  /** A wall's health; 0 for anything else. */
  health: number;
  /** A wall at no health lies flat (2.5); what its block does then is the tuning's `wallFlat`. */
  flat: boolean;
  /**
   * A spike's number: Light the Room's and Struck Lode's, grown by one a fire; Temper's, the tiers it gives the edges of
   * this Work (`temperTiers`, set as it fires). The Fold reads its count live (`foldSteps`), so its `n` stays 0. 0 for
   * anything else.
   */
  n: number;
};

/** `enc.mech.course`: the course in one fight. */
export type CourseState = {
  /** The place, from the case's data. */
  readonly place: Place;
  /** Blocks now: the place's length, widened by props this fight, at most the cap. */
  len: number;
  /** What stands, ordered by `at`. */
  built: Built[];
  /** The rightmost `n` free blocks are frozen through turn `until` (2.8). */
  rime: { n: number; until: number };
  /** The seam (2.9): its metal, the ore left in it, and its ore at the fight's start. */
  seam: { readonly metal: Tier; ore: number; readonly start: number };
  /** The seam's ore dug this fight: what `progress` reads. */
  dug: number;
  /** Ore shaken loose this fight (Struck Lode): ore dug, not the seam's; Burst the Vein counts it, `progress` does not. */
  loose: number;
  /** Every foe is lit for the fight whatever stands (the kit's colour). */
  readonly litAlways: boolean;
  /** Foes that have shied, by EnemyUid: each shies once (2.11). */
  shied: number[];
};

/**
 * The ore in the pack by its metal, keyed by the metal's tier ("2" bluesilver, "3" lake-iron, "4" roots-metal). Ore
 * keeps the metal of the seam it came from (4.2): the meadow's ore never buys roots-metal.
 */
export type OreByMetal = { readonly [metal: string]: number };

/**
 * `run.mech.course`: the ore in the pack, paid as each fight closes and spent at the forge (4.2), and whether Keld has
 * raised a card since the last fight closed: he works one whole piece a visit (4.2; ask T7-forge-one-piece). Each
 * fight's close leaves it out, so the next visit may raise again.
 */
export type CourseRun = { readonly ore: OreByMetal; readonly raised?: true };

// ---- the row: the end-turn payload (2.2, 6.1) ----------------------------------------------------------------------

/**
 * A card laid on the course: its uid and its first block, counted from 0. The payload is the row written as
 * `uid@block` pairs joined by commas, left to right with each card after the last block of the one before; "" lays
 * nothing. Example: "12@0,15@1" lays card 12 on the first block and card 15 on the second (an example's script writes
 * "{pick}@0,{hone}@1"). The text game and the screens name the blocks from 1.
 */
export type Laid = { readonly uid: number; readonly at: number };

/** A card in the hand as the row sees it. A card with no course data (junk) is not in it. */
export type HandCard = {
  readonly uid: number;
  readonly card: string;
  readonly width: number;
  readonly tier: Tier;
  readonly kind: CourseKind;
  readonly digs: number;
};

/** What the row's rules read (row.ts): the course's blocks and the hand. Built from the state by the course module. */
export type RowView = {
  readonly len: number;
  /** Per block: a card may be laid there now (nothing built there, unless a flat wall and `wallFlat` is "open"; no rime). */
  readonly free: readonly boolean[];
  /** The face's block while the seam holds ore and nothing is built on the last block; null otherwise. */
  readonly face: number | null;
  readonly hand: readonly HandCard[];
};

/** A laid card as the Work fires it: the row's entry with its card, width, tier and course data resolved. */
export type LaidCard = Laid & { readonly card: string; readonly width: number; readonly tier: Tier; readonly data: CourseCardData };

// ---- the Work (2.3): one pure function of the course and a row, through a port onto the fight -------------------

/** A foe by its EnemyUid. */
export type FoeRef = number;

/**
 * What the Work may read of the fight and do to it. The course module gives the real one over the encounter
 * (`course/port.ts`, with core's verbs); the work unit's tests give a fake. The Work never reads or writes the
 * encounter by any other way, so it is one pure function of the course's state, the row and this port.
 */
export type WorkPort = {
  /** The foes standing now, front to back. */
  readonly foes: () => readonly FoeRef[];
  /** Whether a foe is a night thing (its `mech.course.night`). */
  readonly night: (foe: FoeRef) => boolean;
  /** What a foe snaps back for when a card's hit lands on it in the open (its `mech.course.snaps`); 0 for none. */
  readonly snaps: (foe: FoeRef) => number;
  /** The foe snaps back at Wren for `amount`: a hit of its own, through her Guard (core `dealHit` from the enemy). */
  readonly snap: (foe: FoeRef, amount: number) => void;
  /** A card's hit on a foe (core `dealHit`, an attack). */
  readonly hit: (card: number, foe: FoeRef, amount: number) => void;
  /** Wren gains Guard (core `addBlock`). */
  readonly guard: (amount: number) => void;
  /**
   * The foe loses its next move (core's `hesitate`, rule 56). Returns whether it did (a foe with no move left to lose,
   * or one that hesitates already, does not): the Work says a foe turned to stone only when one did.
   */
  readonly stone: (foe: FoeRef) => boolean;
  /** A card that stands leaves the hand for the fight (core `removeFromHand`, `toExhausted`). */
  readonly built: (card: number) => void;
  /** A used-up card leaves the fight (core `removeFromHand`, `toExhausted`). */
  readonly usedUp: (card: number) => void;
  /** A toppled wall goes to the discard pile. */
  readonly toppled: (card: number) => void;
  /**
   * A public event of the course (core `emitMech(es, "course", ev, n)`), with what it is about: the card and its block,
   * or the foe, which the narration names (T5 r3 looker-screen S17).
   */
  readonly emit: (ev: CourseEvent, n: number, about?: About) => void;
  /**
   * The Work fired the card `card` (a uid) standing or laid at block `at`, at tier `tier`, for its `times`th time this
   * Work (from 1). Called once a fire, in block order; a thing beside the course fires first, as the Work starts, with
   * `at` -1 (round 4 of T4: Temper and Light the Room fire from there). The forecast (each block's "what fires here, at
   * which tier", promises 3 and 30) and the text game read it from a dry run; the real port ignores it.
   */
  readonly fired: (at: number, card: number, tier: number, times: number) => void;
  /** The fight has ended (every foe down): the Work stops. */
  readonly over: () => boolean;
};

/** What a course event is about, for its words: a card (a uid) and the block it is in (from 0), or a foe. */
export type About = { readonly card?: number; readonly block?: number; readonly foe?: FoeRef };

/**
 * What the Work reads besides the state, the row and the port: the place, the tuning, each card's course data, and the
 * starter's tier (core `Tuning.starterTier`), above which an edge is worked (Temper's count, round 5).
 */
export type WorkRules = {
  readonly place: Place;
  readonly t: CourseTuning;
  readonly data: (card: string) => CourseCardData;
  readonly starterTier: Tier;
};

/** The Work: fires the course once, left to right, laid cards and built things alike (2.3). Mutates `c`. */
export type WorkFn = (c: CourseState, row: readonly LaidCard[], port: WorkPort, r: WorkRules) => void;

// ---- public events ------------------------------------------------------------------------------------------------

/**
 * The course's public events, `{ e: "mech", by: "course", ev, n }`. The noise hears `dug` and `rang` and nothing
 * else; the rest are for the screen, the text game and the forks' measures.
 */
export const COURSE_EVENTS = {
  built: "a card stood on the course (n: 1)",
  dug: "seam ore dug, and heard (n: ore)",
  quiet: "ore dug or shaken loose with a Muffle to its left, or loose ore while `lodeHeard` is false: no noise (n: ore)",
  rang: "a spike rang (n: 1). Struck Lode's ring is the ore it shook loose falling: heard as ore is, so a Muffle to its left quiets it",
  loosed: "Struck Lode shook ore loose where it is heard, said before its ring (n: ore); the noise hears the ring, not this (T5 r8 F4)",
  walled: "a wall took a hit (n: what it took)",
  flat: "a spike that is a wall lay flat (n: 1)",
  broke: "a drystone wall at no health went to the discard pile, freeing its block (n: 1)",
  stood: "a flat wall stood again (n: its health)",
  mended: "a standing wall mended (n: what it mended)",
  toppled: "walls were thrown down (n: how many)",
  cleared: "a thing that stood was laid over on a full course and went to the discard pile (n: 1)",
  widened: "the course gained blocks (n: how many)",
  rimed: "blocks froze (n: how many)",
  shied: "a night thing shied from a light (n: 1)",
  beside: "a thing built this Work moved beside the course after it and holds no block now (n: 1); the screen shows it go (LN87)",
  stoned: "a foe turned to stone: it lost its next move (n: 1)",
  fired: "a card fired in its block (n: the tier it fired at); the narration's line for each fire, heard by no one",
  nothing: "a card's word for the next block found nothing there, so it did nothing (n: 1)",
  alone: "a card's word for every block to its right found no card it changes there, so it did nothing (n: the cards to its right, 0 when none)",
  unfired: "the fight ended in the Work with laid cards to the right still to fire, which do not (n: how many)",
  snapped: "a foe snapped back at Wren (n: what it snaps for); the narration's line before the snap's hit",
  harder: "a harder fight was won and paid ore beyond what was dug, as the fight closed (n: the ore; LN117)",
} as const;
export type CourseEvent = keyof typeof COURSE_EVENTS;

/** The noise's public events, `{ e: "mech", by: "noise", ev, n }`. */
export const NOISE_EVENTS = {
  marked: "the fight's noise passed a mark (n: the noise level now)",
  told: "a tell showed: something stirs past the light (n: its level)",
  arrived: "a told arrival came in (n: its level)",
  neverCame: "the fight was won with this many arrivals told and not come (n: how many)",
} as const;
export type NoiseEvent = keyof typeof NOISE_EVENTS;

// ---- the noise's state ------------------------------------------------------------------------------------------------

/**
 * An arrival the noise has told: the kind, its level, and `due`, the first turn at whose start it may come in. The turn
 * it comes is a keyed roll drawn then (noise `comesAt`), so the state holds nothing the screen does not show.
 */
export type Told = { readonly kind: string; readonly level: number; readonly due: number };

/** `enc.mech.noise`: the noise in one fight (2.10). Noise is counted in units, `NoiseTuning.unit` to one noise. */
export type NoiseState = {
  /** The kind the place sends, from the case's `mech.noise`. */
  readonly sends: string;
  /** The level the fight opened at, from the act's count. */
  readonly level0: number;
  /** Noise heard this fight, in units. */
  heard: number;
  /** Marks passed this fight: the level is `level0 + marks`. */
  marks: number;
  /** A tell owed at the next turn's start, at this level; null for none. */
  owed: number | null;
  /** Arrivals told and not yet come. */
  told: Told[];
  /** Arrivals that came this fight. */
  arrived: number;
};

/** `run.mech.noise`: the act's count (2.10), in units, and the act it counts. It starts again at each seam between acts. */
export type NoiseRun = { act: number; count: number };

// ---- tuning: each module's numbers and switches, under `content.tuning.mech.<id>` ---------------------------------
//
// Every value is a number, a word, a yes-or-no or a list of numbers or words, so an override and a variant file reach
// it by path (core variant.ts). The defaults are in `course/tuning.ts` and `noise/tuning.ts`; the pack states every key,
// so a path exists to override. A switch names the fork that reads it (bible/forks.json).

export type CourseTuning = {
  /** M by tier, wood to roots-metal (2.7). */
  readonly magnitude: readonly number[];
  /** M gained a tier past roots-metal. */
  readonly magnitudePast: number;
  /** D by tier, wood to roots-metal. */
  readonly dig: readonly number[];
  /** D gained a tier past roots-metal. */
  readonly digPast: number;
  /** Blocks by place (fork F5; LN23 (1) reads the meadow's). */
  readonly lengths: readonly number[];
  /** The most blocks a course holds (8.1). */
  readonly cap: number;
  /** "over": the draw is the blocks plus `drawOver`; "fixed": `drawFixed` (fork F6). */
  readonly draw: "over" | "fixed";
  readonly drawOver: number;
  readonly drawFixed: number;
  /** Built things drawn first into a fight's first hand: a spike before any other, then the shuffle's order (2.12, round 6; LN23 (1), F7). */
  readonly firstHand: number;
  /** A flat wall "keeps" its block, "leaves" the course (round 1), or keeps it "open" to be laid over (LN23 (1), F9). */
  readonly wallFlat: "keeps" | "leaves" | "open";
  /** Hits on Wren strike walls before Guard; false: Guard first (F2). */
  readonly wallsFirst: boolean;
  /** How many times as hard a `batter` hit strikes walls. */
  readonly batter: number;
  /** Blocks a spike keeps (LN23 (3): 2 is a cost of another kind than noise). */
  readonly spikeWidth: number;
  /** The seam's metal by place, as a tier (2.9). */
  readonly seamMetal: readonly number[];
  /** Ore in a plain cell's seam by place. */
  readonly seamOre: readonly number[];
  /** A card digs a seam when its tier is no more than this below the seam's metal. */
  readonly digReach: number;
  /** "by-ore": the seam pays each ore as dug; "whole": only when dug whole (F4). */
  readonly seamPays: "by-ore" | "whole";
  /** Struck Lode's loose ore is heard (its ring); false: truly silent (LN23 (3)'s control). */
  readonly lodeHeard: boolean;
  /** On the meadow an unlit foe behind the front "strike"s past Guard (round 2), is "unread" only (round 1), or "none" (LN23 (2), F8). */
  readonly fellDark: "strike" | "unread" | "none";
  /** On the meadow a night thing in the dark shies when a set-down light first falls on it (LN23 (2)). */
  readonly fellShy: boolean;
  /**
   * A built Lampstone frees its block from the next turn and stands beside the course, still lighting: the light costs no
   * course block after its Work (LN23 (2)'s bolder arm, which T5 r1 closed fork fell-light on; every place's rule from
   * T3 round 3, LN53, so it asks no place). False: it keeps its block, fork fell-light's arm lamp-keeps-its-block. It
   * reads a thing that stands with `beside` (the Lampstone); a spike's `beside` (Temper) is its card's
   * alone (standing.ts `goesBeside`).
   */
  readonly lampFree: boolean;
  /** A hit on a lit foe fires this many tiers higher (LN23 (2), a bolder arm; 0 as decided). */
  readonly litTier: number;
  /** Stacks of Ravenous on an unlit night thing in the caves (2.11). */
  readonly ravenous: number;
  /** Ore for one tier at the forge, by place: what a tier paid in the place's metal costs (4.2; fork F10). */
  readonly forgeOre: readonly number[];
  /**
   * Ore a harder fight (the elite tier) pays as it is won beyond what was dug, by place, in the place's metal: about one
   * raise at the forge (LN117, LN45 (3)). 0 pays none.
   */
  readonly harderOre: readonly number[];
  /** Cards the course never lays: the forks' "never laid" control. Empty in play. */
  readonly dead: readonly string[];
  // ---- the roads (round 5, round 6, LN92; forks mason-blow and temper-step, 16.4) ----
  /**
   * A drystone wall built to a standing Fold's right strikes as it stands: for a whole mend with the Fold's step
   * ("whole", as decided since T5 r9), for its own base mend ("base", arm strike-base, decided in T5 r8), or not at all
   * ("none", round 6's reading).
   */
  readonly foldFresh: "whole" | "base" | "none";
  /** The Fold's steps for its counted walls k: "rising" k(k+1)/2 (as decided), "square" k*k (arm fold-squares). */
  readonly foldShape: "rising" | "square";
  /** While a Fold stands, Topple hits for the walls' health times (1 + this times the walls thrown): 0 as decided (arm topple-fold: 1). */
  readonly toppleFold: number;
  /** Temper's tiers a step: an edge fires `temperPer` times rise(k) higher (3 as decided; arm two-a-step: 2). */
  readonly temperPer: number;
  /** Temper rings in each Work it raises an edge, beside the ring as it is set (as decided); false: only as set (arm quiet). */
  readonly temperRings: boolean;
  /** An edge is worked above the starter's tier ("worked", as decided) or at the place's own metal or better ("place", arm bar-by-place). */
  readonly temperBar: "worked" | "place";
  /**
   * What Temper lifts in the Work it is set, k the worked edges to its right (LN92 (4); LN74: a first-Work kill is
   * allowed, stays rare, and no rule forbids it): "fewer" one step fewer, rise(k - 1) (as decided, between the two
   * read); "waits" nothing (round 6; never); "whole" rise(k) (round 5; often).
   */
  readonly temperSet: "fewer" | "waits" | "whole";
};

export type NoiseTuning = {
  /** Units to one noise, so a ring can be a part of one (LN23 (3)). */
  readonly unit: number;
  /** An ore dug, in units. */
  readonly ore: number;
  /** A spike's ring, in units (LN23 (3): one noise a Work as decided; one and a half is the arm between). */
  readonly ring: number;
  /** Noise to a mark (2.10). */
  readonly mark: number;
  /** Noise of the act's count to a level (fork F10). */
  readonly actStep: number;
  /** Turns from a tell to its arrival, the least and the most (2.10: the turn after the tell, or the one after that). */
  readonly delay: readonly number[];
  /** Health an arrival gains for each level above the first, in basis points of its own. */
  readonly hpPerLevel: number;
  /** Rise an arrival gains for each level above the first: what each hit adds. */
  readonly hitPerLevel: number;
  /**
   * What a fight won adds to the act's count beside what it heard, in units (LN28; synthesis 2.10 and 12.1: each cell
   * opened is heard): `cell` for a plain fight, `cellHarder` for a harder one (its case's tier `elite`).
   */
  readonly cell: number;
  readonly cellHarder: number;
  /**
   * Fork won-fight (synthesis F3; LN36 (3)): "cancels", what the noise told never comes once the room is cleared (as
   * decided); "comes", it all comes in at once as the room would be cleared, through the contract's `cleared`.
   */
  readonly wonFight: "cancels" | "comes";
};

/**
 * The content's tuning as delve writes it: the chassis's fields (the starter's tier is core's `starterTier`) and each
 * module's numbers and switches under `mech.<module id>`, where an override (`--tuning mech.course.firstHand=1`) and a
 * variant file (`"tuning.mech.course.firstHand": 1`) reach them by path. Core's `Tuning` has no module field, so the
 * modules read theirs through `courseTuning` and `noiseTuning`.
 */
export type DelveTuning = Tuning & { readonly mech: { readonly [module: string]: { readonly [key: string]: Json } } };

// ---- the module's ids and the plain-JSON casts ----------------------------------------------------------------------

export const COURSE = "course";
export const NOISE = "noise";

/** The uid types the state stores as plain numbers. */
export type { CardUid, EnemyUid };
