// Delve's mechanic: the shapes the T4 units share (the T4 architect, 2026-12-09; round 3, 2026-12-10; round 4,
// 2026-12-10, which builds T3's rounds 5 and 6 with LN92's five changes). `course` is the defining module and `noise`
// the risk module (docs/yard/delve/mechanic/synthesis.md, sections 2, 3 and 6; the contract is
// docs/yard/harness/X4-contract.md). Section numbers below are the synthesis's.
//
// Keys keep the last story's words (`fell`, `salt`, `hall`, `stowe`, a tuning's `fellDark`): no player reads a key, and
// LN12 keeps the title and the hook out of every identifier. What a player reads takes this world's words (synthesis,
// "What round 3 changed"): the meadow, the caves, the King's Country; wood, stone, bluesilver, lake-iron, roots-metal.
//
// Every state type here is plain JSON: it lives in the save as `enc.mech.course`, `enc.mech.noise`, `run.mech.course`
// and `run.mech.noise`. Hooks mutate the state they are given, so its fields are not readonly where a hook changes them.
//
// Where a rule needs content data, the data is a module's `mech` entry on a content definition (core's MechData):
// `mech.course` on a card, a case and an enemy, `mech.noise` on a case. The module parses it at the boundary
// (`course/data.ts`, `noise/index.ts`) and its `check` reports what does not parse. The authoring types below allow
// only what the rules allow (no word that points left, no spike with a top); the parser refuses the rest, so a planted
// break written as JSON is caught by the check.

import type { CardUid, EnemyId, EnemyUid, Json, RelicId, Tuning } from "../../../packages/core/src/index.ts";

// ---- places and tiers (2.1, 2.7) ---------------------------------------------------------------------------------

/**
 * The three places, in act order, by key: `fell` is the meadow (Act 1, *Down After the Miners*), `salt` the caves (Act 2, *Where
 * the Houses Go*), `hall` the King's Country (Act 3). Index a tuning list by `placeIndex`. A player reads the place's name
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
 * Sledgehammer, Chisel); Drive Home is a `move` from round 4, so Temper does not raise it.
 */
export type CourseKind = "edge" | "move" | "stands" | "spike";

/**
 * The plan's archetypes (section 8, 17.2). Core's `Archetype` names the first game's, so delve's is course data. A3 r1
 * (the decided pool, results/A3/r1/p0/synthesis.md 0) makes six, each a road whose scaler reads a count the player
 * lays: `cairn` (Drive Home), `mason` (Ring Wall), `edge` (Temper), `lamplight` (Light the Room), `lode` (Burst
 * the Vein), `quarry` (Crack It Open).
 */
export type DelveArchetype = "cairn" | "edge" | "mason" | "lamplight" | "lode" | "quarry";
export const DELVE_ARCHETYPES: readonly DelveArchetype[] = ["cairn", "edge", "mason", "lamplight", "lode", "quarry"];

/**
 * The roads whose scaler the leaf's road terms price (value.ts `Leaf.roadBonus`): the three T3 built (round 5; LN44,
 * LN71, LN73). The pool's other three roads are archetypes the leaf reads through their ops' own worth.
 */
export type Road = Extract<DelveArchetype, "cairn" | "mason" | "edge">;
export const ROADS: readonly Road[] = ["cairn", "mason", "edge"];

/**
 * A kind of thing a road's scaler counts while it stands (round 5, 2.4, 6.1): a card says which it is by `feeds` (the
 * Cairn `cairn`, the Drystone Wall `wall`), and a scaler's op names the kind it reads by `count`. A3 r1 adds `light`
 * (S10: a thing whose ops hold `light`, counted on the course and beside it, this fight). Temper's count is no fed
 * kind: it is the edges laid (`EDGES`).
 */
export type FeedKind = "cairn" | "wall" | "light";
export const FEED_KINDS: readonly FeedKind[] = ["cairn", "wall", "light"];

/** Temper's count (round 5; A4 r2, LN456): the edges laid in the Work, as `temperBar` counts them (standing.ts `counted`). */
export const EDGES = "edges";

/** Where a card reaches on the course (2.4): the block after its last block, or every block to its right. Nothing points left. */
export type Where = "next" | "right";

/**
 * Which foes: the front one, the farthest, every one, every lit one, every night thing (2.11); A3 r1 (S44) every foe
 * that came in this fight, however it did (course/foes/arrive.ts `cameLate`; Ambush).
 */
export type Who = "front" | "farthest" | "every" | FoeKind;

/** The kinds of foe a card may name with none of them there. */
export type FoeKind = "lit" | "night" | "arrived";
export const FOE_KINDS: readonly FoeKind[] = ["lit", "night", "arrived"];

/**
 * A whole number given for each tier, wood to roots-metal (2026-12-22, the rule for the forge: a raise changes every
 * card), for what M is too large for: a count of tiers, lights, cards or stacks. It is read at the card's own metal, never
 * at the tier the row lifted it to, so the number on the face is the number it gives. A 0 does nothing and says nothing.
 * Past roots-metal it goes on by its last step, at least 1; a table that falls (a noise) stays at its last (tiers.ts `stepsAt`).
 */
export type Steps = readonly [number, number, number, number, number];

/** A whole number on a card: the same at every tier, or its `Steps`. */
export type Whole = number | Steps;

/**
 * A number from the tier a card fires at: `m` times the magnitude M (a part of it to the nearest whole: Burst the Vein's
 * 0.4 is 2 at stone and grows as M does), `d` times the dig D (2026-12-22: the ladder of small numbers, 2 at stone;
 * Drill the Line; absent: none), plus `plus` (Mattock 2M+2 is { m: 2, plus: 2 }).
 */
export type Size = { readonly m: number; readonly plus: number; readonly d?: number };

/**
 * What a count reads, as the Work counts it (ops/counts.ts `countOf`, the one reader; A3 r1 S10, S11, S15b):
 * - a `FeedKind`: the things of that kind standing (a light: set this fight, on the course or beside it);
 * - `edges`: the edges laid this Work that Temper counts;
 * - `oreDug`: the ore dug this fight, the seam's and the loose;
 * - `oreBeyond`: Burst the Vein's count: the ore dug this fight beyond the seam's own (LN167 R5), and in a Work each ore
 *   dug in it too, the seam's own included, once each (2026-12-22; ops/dig.ts, the books);
 * - `oreLeft`: the ore left in the seam (Behind the Ore);
 * - `marks`: the times the dark has heard you this fight (the noise's marks);
 * - `foes`: the foes standing;
 * - `dark`: the foes in the dark, the ones not lit (Night Eyes);
 * - `statuses`: the different statuses on the front foe;
 * - `cracksFront`: the Cracks on the front foe;
 * - `hand`: the cards left in the hand, junk among them: those not laid this Work (2026-12-22, Clear the Rubble);
 * - `own`: a spike's own number.
 */
export type Count = FeedKind | "edges" | "oreDug" | "oreBeyond" | "oreLeft" | "marks" | "foes" | "dark" | "statuses" | "cracksFront" | "hand" | "lost" | "own";
export const COUNTS: readonly Count[] = [...FEED_KINDS, "edges", "oreDug", "oreBeyond", "oreLeft", "marks", "foes", "dark", "statuses", "cracksFront", "hand", "lost", "own"];

/**
 * A status as a card names it (A3 r1 section 5). The game's table holds each under its id (content/statuses.ts):
 * Rise and Cracks under their own, Undermined and Blinded under core's classic `exposed` and `shaken`, which the leaf
 * already reads (synthesis decision 14).
 */
export type StatusWord = "rise" | "cracks" | "undermined" | "blinded";
export const STATUS_WORDS: readonly StatusWord[] = ["rise", "cracks", "undermined", "blinded"];

/**
 * One thing a card does when it fires (6.1's vocabulary). A built thing's ops run at every Work it fires, the Work it
 * is built in included. A3 writes the pool in these.
 */
export type CourseOp = TodayOp | PoolOp;

/** The ops the course fired before the pool (T3 rounds 1 to 6), each now in its family's file (ops/index.ts `OPS`). */
export type TodayOp =
  /**
   * Hit foes for a size. A3 r1 S38 `overflow`: what a hit deals past its foe's health and Guard hits the next foe that
   * many times as hard, and so on (Crowbar: twice). 2026-12-22 `refires`: when it fells a foe, the card fires again
   * (Hatchet); a foe falls once, so it fires at most once more for each. `perStatus`: the hit is for `per` more for each
   * stack its foe holds (Dazzle).
   */
  | { readonly op: "hit"; readonly who: Who; readonly size: Size; readonly overflow?: number; readonly refires?: true; readonly perStatus?: { readonly status: StatusWord; readonly per: Size } }
  /**
   * Hit foes for a size, `base + rise(c)` times, where c is the things of kind `count` standing on the course as it
   * fires (course/standing.ts `driveTimes`): Drive Home is `{ count: "cairn", base: 1 }`, so 1, 2, 4, 7, 11 sizes for
   * 0 to 4 Cairns (round 5; synthesis 2.4, 6.1, promise 25; LN44, LN71). A thing built to its left in the same Work
   * counts; one laid to its right does not yet. Nothing else adds to it: not a card laid before it, not the row's length,
   * not any other thing standing.
   */
  | { readonly op: "hitStanding"; readonly who: Who; readonly size: Size; readonly count: FeedKind; readonly base: number }
  /**
   * Hit foes once for a count times `per` (Burst the Vein: the ore dug; a spike: its own number). A3 r1 S15b: `per` is a
   * number or a Size read at the card's tier (Burst the Vein and Lamp in the Eyes M a count), and any `Count`. `after`: it
   * hits, and counts, after this Work (Burst the Vein: the digger on the face fires last). `climbs`: each of the count
   * adds `per` more than the one before it, still in one hit (Burst the Vein; standing.ts `perCount`). `burns`: half the ore
   * of its Work goes up in the hit and is paid no more (Burst the Vein; ops/dig.ts `burnOre`).
   */
  | { readonly op: "hitPer"; readonly who: Who; readonly count: Count; readonly per: number | Size; readonly after?: true; readonly climbs?: true; readonly burns?: true }
  /** Wren gains Guard. */
  | { readonly op: "guard"; readonly size: Size }
  /** Cards there gain `n` tiers this Work (Chisel: next; Staircase: right). */
  | { readonly op: "tier"; readonly at: Where; readonly n: Whole }
  /** The card there fires twice (Once More). */
  | { readonly op: "twice"; readonly at: Where }
  /** The course gains `n` blocks for this fight, up to the cap; the face moves to the new last block (Set a Prop). */
  | { readonly op: "widen"; readonly n: number }
  /** Digs there make no noise this Work (Muffle). Ore shaken loose is no dig, and is still heard (2026-12-22, LN563). */
  | { readonly op: "muffle"; readonly at: Where }
  /**
   * Throw down every wall to this card's left (Topple: the one card that reads left): each hits `who` for the health of
   * all of them, the last `again` times more (standing.ts `toppleHits`); they go to the discard pile and free their blocks.
   */
  | { readonly op: "topple"; readonly who: Who; readonly again: Whole }
  /** Each foe it names loses its next move and takes a size (False Dawn: every night thing, 10). */
  | { readonly op: "stone"; readonly who: Who; readonly size: Size }
  /**
   * While this stands it is `n` lights (absent: one), and every foe is lit; at none it is no light (Lampstone, Moonstone,
   * Lamp Cairn, Mirror Stone). `fallen`: one light more for each foe that has fallen this fight (Glowworm Jar).
   */
  | { readonly op: "light"; readonly n?: Whole; readonly fallen?: true }
  /**
   * Temper (round 5, round 6, LN92 (4); synthesis 2.4, 6.1, promise 29): edges fire `temperTiers` higher, read from the
   * edges laid this Work that it counts (`count` is always `EDGES`; A4 r2, LN456). It stands on its block for the fight
   * and, at every Work, reads and raises the edges to its right, by the tuning's `temperSet` in the Work it is set. It
   * grows by nothing (`SpikeData.grows` 0). Its reach is where it stands, so the op names none; `at` is the next card
   * alone, and only a deal gives it (course/deals.ts `passedDown`).
   */
  | { readonly op: "edgeTier"; readonly count: typeof EDGES; readonly at?: "next" }
  /**
   * Ring Wall (synthesis 2.4, 6.1, promise 28; 2026-12-23): while it stands on the course, not flat, each card laid
   * to the left of a wall mends it by `foldGives` times the Fold's own M, and one laid to its right has it hit `who` for as
   * much; `count` is the kind it reads (`wall`) and `from` the wall its count pays from (2: 1, 1, 3, 6, 10 for 0 to 4 other
   * walls). It grows by nothing (`SpikeData.grows` 0).
   */
  | { readonly op: "foldMend"; /** Null under a deal whose walls strike nobody (course/deals.ts `harmless`). */ readonly who: Who | null; readonly count: FeedKind; readonly from: number }
  /** `n` ore is shaken loose into the pack: ore dug, not the seam's (Struck Lode, Shake Loose, Strip the Seam). */
  | { readonly op: "loose"; readonly n: Whole }
  /** While this stands, each ore dug from the seam also hits `who` for `per` (Struck Lode). */
  | { readonly op: "oreHits"; readonly who: Who; readonly per: number };

/**
 * The pool's new effect shapes (A3 r1; results/A3/r1/p0/synthesis.md 12.2, the S numbers below, with LN167's rulings).
 * Each is typed here by the contract and built in its family's file by one part (ops/index.ts `OPS`); until then
 * its handler throws "not built", no card of the pack holds it, and its part's failing test names it. Every op that
 * reaches "next" or "right" says so by `at`, and nothing points left (2.4). Sizes read the card's M at the tier it
 * fires; a status a card puts on that is a magnitude (Cracks, Rise) is sized by M (bold B9, the referee's finding 1),
 * while Undermined and Blinded count turns and may be flat.
 */
export type PoolOp =
  // ---- statuses (family `status`, part P-quarry: S1 to S8) ----
  /** S1: `who` (or Wren, `self`) gains `stacks` of a status. Wedge, Undercut, Collapse, Undermine, Spit on Your Hands, Moonstone. */
  | { readonly op: "status"; readonly who: Who | "self"; readonly status: StatusWord; readonly stacks: Size | Steps }
  /** S2: `who` gains `per` stacks for each of `count` (Bright as Day by lights, Pen Them In by walls). */
  | { readonly op: "statusPer"; readonly who: Who; readonly status: StatusWord; readonly count: Count; readonly per: Size }
  /** S3: the status does its damage now, as it would as its owner's turn starts, with the card as its source (Split the Stone). */
  | { readonly op: "tick"; readonly who: Who; readonly status: StatusWord }
  /** S4: `who`'s stacks of the status double (Crack It Open). */
  | { readonly op: "double"; readonly who: Who; readonly status: StatusWord }
  /** S5: every foe `to` names gains the front foe's stacks of the status (Cracks Spread). */
  | { readonly op: "copyStatus"; readonly from: "front"; readonly to: Who; readonly status: StatusWord }
  /** S6: one hit on `who` for `per` times its stacks of the status; with `clear` its stacks go (Shatter; Collapse, M for each). */
  | { readonly op: "hitStatus"; readonly who: Who; readonly status: StatusWord; readonly per: Whole | Size; readonly clear: boolean }
  /** 2026-12-24: one hit on `who` for `share` percent, rounded down, of the health it has lost this Work to anything but this card (Every Weak Spot). */
  | { readonly op: "hitLost"; readonly who: Who; readonly share: Whole }
  /** S8: `who` loses all its Rise, or all its Guard (Guard waits on ask A3-block-strip); `gain`: Wren gains what it lost. Take Down a Peg, Break Guard. */
  | { readonly op: "strip"; readonly who: Who; readonly what: "rise" | "guard"; readonly gain?: true }
  /** 2026-12-24: for the rest of this Work, Guard from a card or thing to its right is a hit on the front foe in its place, for `more` more (Drop Your Guard). */
  | { readonly op: "guardHits"; readonly more: Whole }
  /**
   * S8, a standing rider: while this stands, each hit landed this Work by a card to its right gives its foe `stacks` of
   * the status (Brittle Ground; bold B6).
   */
  | { readonly op: "statusOnHits"; readonly at: Where; readonly status: StatusWord; readonly stacks: Size; readonly from?: number }
  /** 2026-12-22, a standing rider: while this stands, each hit of an edge to its right is `per` more for each of the status on its foe (Rock Breaker). */
  | { readonly op: "statusLifts"; readonly at: Where; readonly status: StatusWord; readonly per: Whole }
  /**
   * 2026-12-22: the hits of the card there give the status to the foes they land on: every hit `stacks` (Wedge), or the
   * first hit alone as many as it deals past Guard ("dealt": Starter Crack).
   */
  | { readonly op: "statusByNext"; readonly at: Where; readonly status: StatusWord; readonly stacks: Size | "dealt" }
  /** S8, a standing rider: while this stands, when a foe holding the status falls, the front foe gains its stacks (Fault Line). */
  | { readonly op: "carryStatus"; readonly status: StatusWord; readonly to: "front" }
  // ---- counts (family `counts`, part P-counts: S11 to S13) ----
  /**
   * S11: the cards there fire `per` tiers higher for each of `count` (or rise(k) tiers with `per` "rise"), counting
   * from the `from`th (Capstone, Read the Stones, Light the Room from the third light, Night Eyes).
   */
  | { readonly op: "tierPer"; readonly at: Where; readonly count: Count; readonly per: Whole | "rise"; readonly from?: number }
  /** S12: while this stands, every thing of the kind counts twice (Mirror Stone: every light). */
  | { readonly op: "countDouble"; readonly count: FeedKind }
  /** S13: Wren gains Guard of `size` for each of `count` (Crumbling Blows by the front foe's Cracks, Brace the Door by foes, Behind the Ore by the seam's ore). */
  | { readonly op: "guardPer"; readonly count: Count; readonly size: Size }
  /** S13: Wren gains Guard of `size` times (`base` + rise(count)) (Behind the Cairns). */
  | { readonly op: "guardRise"; readonly count: Count; readonly size: Size; readonly base: number }
  // ---- stones (family `stones`, part P-cairn: S22, S23) ----
  /**
   * S23: throws down every Cairn standing; `who` takes rise(c) separate hits of `size`, c the Cairns thrown; they go to
   * the discard pile and free their blocks (Landslide). Topple stays the walls' (ops/walls.ts).
   */
  | { readonly op: "cairnfall"; readonly who: Who; readonly size: Size }
  // ---- edges (family `edges`, part P-edge: S15; A4 r2, LN456: no card marks an edge) ----
  /**
   * S15 (2026-12-22): the card there gains `n` tiers each time it fires, for the rest of the fight: the next card from
   * this Work on (Hone), or the card itself (`at` "self": Heirloom). Each comes after the fire.
   */
  | { readonly op: "tierKeep"; readonly at: Where | "self"; readonly n: Whole }
  /** 2026-12-22: after this Work the edges left in the hand fire from it, the widest first, one for each edge in the unbroken row just right of this card (Edge on Edge). */
  | { readonly op: "edgesFromHand" }
  /** 2026-12-24: the next `n` cards, block to block, fire no lower than the card just left of this one last did (Sharpen). */
  | { readonly op: "asHigh"; readonly at: "next"; readonly n: Whole }
  // ---- walls (family `walls`, part P-mason: S17 to S21; the cards round of 2026-12-22) ----
  /** S17: the walls standing there gain `size` health now (Raise a Course, Walling Hammer: all; Gatepost: to its right). */
  | { readonly op: "mendWalls"; readonly at: Where | "all"; readonly size: Size }
  /** S18: each wall standing loses half its health, and the front foe is hit once for `size` and all they lost (Rob the Walls). */
  | { readonly op: "robWalls"; readonly who: "front"; readonly size: Size }
  /** S19: while this stands, a wall to its right takes a batter hit as a plain one and meets a hit that reaches past walls (Gatepost). */
  | { readonly op: "unbatter"; readonly at: Where }
  /** While this stands, each foe's hit a wall to its right takes is hit back for `size` (Bounce Back). */
  | { readonly op: "hitBack"; readonly at: Where; readonly size: Size }
  /**
   * On a wall (2026-12-22, Turf Wall): each time a card laid next to it hits a foe, this wall hits the
   * front foe for its health and loses half of it.
   */
  | { readonly op: "strikeOff" }
  /** At each Work it throws the wall just left of it at the front foe, for that wall's health; while it stands, a wall or Cairn that breaks or is thrown down comes back to the hand next turn, `n` tiers higher for the fight (Rebuild; `CourseState.raised`). */
  | { readonly op: "rebuild"; readonly n: Whole }
  /** From left to right, each wall standing after the first gains the health of the wall before it as it stands then, and `size` (Wall on Wall). */
  | { readonly op: "stagger"; readonly size: Size }
  /** 2026-12-24: until her next turn a hit on a wall gives it `n` times the health it would have taken from it, and takes none (Is That All?). Two add up. */
  | { readonly op: "packWalls"; readonly n: Whole }
  // ---- lights (family `lights`, part P-lamplight: S35, S39's reveal) ----
  /** S35: the card there strikes every foe with each hit it makes (Cast the Light). */
  | { readonly op: "spread"; readonly at: Where }
  /** S39: every foe's next move shows this turn (Night Eyes; core `Mechanic.intentHidden`). */
  | { readonly op: "reveal" }
  /**
   * A4 r3 (2026-12-19, LN468): each wall on a block beside this card holds a light while it stands, for the rest of the
   * fight (`Built.lamp`), a wall laid to its right in the same Work as it is built (Lamp Niche). 2026-12-22: and each gains
   * `size` health for each light lit then, its own among them.
   */
  | { readonly op: "lampWalls"; readonly size: Size }
  // ---- the seam (family `dig`, part P-lode: S25 to S29) ----
  /** S25: the card there digs as if it were on the face (Follow the Vein). */
  | { readonly op: "faceAt"; readonly at: Where }
  /** S26: digs every ore left in the seam, each heard (Strip the Seam). */
  | { readonly op: "digAll" }
  /** Digs `d` times D ore from the seam wherever it stands, whatever covers the face (Digging Cairn). */
  | { readonly op: "digSeam"; readonly d: number }
  /** S27: the seam gains `d` times D ore, D the dig at the card's tier (no card of the pool since 2026-12-22). */
  | { readonly op: "seamAdd"; readonly d: number }
  /** S28: while this stands, each seam ore dug puts `n` more in the pack, unheard and not counted as dug (Ore Cart). */
  | { readonly op: "oreExtra"; readonly n: Whole }
  /** S29: while this stands, each seam ore dug counts `n` times more toward `oreBeyond` (Mother Lode). */
  | { readonly op: "oreAgain"; readonly n: Whole }
  /** 2026-12-22: Wren gains Guard of `size` as the card there digs ore from the seam, once however many there dig; a digger that hits this Work, or finds the seam dug out, gives none (Brace). */
  | { readonly op: "guardIfDigs"; readonly at: Where; readonly size: Size }
  /** 2026-12-22: while this stands, every card that digs digs `d` times D ore more, D at this thing's own tier (Prospector's Lamp). */
  | { readonly op: "digMore"; readonly d: number }
  /** 2026-12-24: read from the hand, where its card stays (`CourseCardData.unlaid`): a card that digs does its own ops too, `n` times, so its hit lands beside its ore (Elbow Grease). Copies add. */
  | { readonly op: "digHits"; readonly n: Whole }
  /** 2026-12-24: the ore dug and shaken loose this fight, less what went up in a blast, lies in the seam again and is won no more (`CourseState.putBack`), and Wren gains Guard of `size` for each, as often as a Mother Lode has it count (Put It Back). */
  | { readonly op: "putBack"; readonly size: Size }
  // ---- the row and the run (family `row`, part P-neutral: S32 to S34, S37, S39's pull, S40, S41, S45) ----
  /** S32: after this Work, everything standing fires once more, `up` tiers higher (absent: none; Long Shift). */
  | { readonly op: "again"; readonly up?: Whole }
  /** S33 (2026-12-22): the first card past the empty blocks just right of it fires once more for each of them, and gains `up` tiers (Leave a Gap). */
  | { readonly op: "acrossGap"; readonly up: Whole }
  /** 2026-12-22: each card to the right gains a tier more than the card before it, the first none; the last gains `last` more (Staircase). */
  | { readonly op: "climb"; readonly at: "right"; readonly last: Whole }
  /** S34: draw `n` cards more next turn (Second Wind; Glowworm Jar as it is built). */
  | { readonly op: "drawNext"; readonly n: Whole }
  /** 2026-12-24, while this stands: what lies on block `block`, counted from 1, fires `times` times in each Work, `up` tiers higher (Counting Stones). */
  | { readonly op: "blockTimes"; readonly block: number; readonly times: Whole; readonly up: Whole }
  /** S34 (2026-12-22): after this Work the first `n` cards left in the hand stay there for next turn, each a tier higher for the rest of the fight (Set Aside). */
  | { readonly op: "keep"; readonly n: Whole }
  /** 2026-12-22: after this Work the attacks left in the hand fire from it, the widest first, one for each light lit, `up` tiers higher (Bright as Day). */
  | { readonly op: "fireHand"; readonly up: Whole }
  /** S34: the card there goes back to the hand after this Work (Wheelbarrow). */
  | { readonly op: "returnNext"; readonly at: Where }
  /** S37: `times` separate hits of `size` on `who` (Hail of Stones: two hits, M times). */
  | { readonly op: "hits"; readonly who: Who; readonly size: Size; readonly times: number | Size }
  /** S39: the farthest foe moves to the front (Hook; ask A3-move-foe). */
  | { readonly op: "pull"; readonly who: "farthest" }
  /** S40: every frozen block thaws now, and none freezes before the next Work (Salt the Ice). */
  | { readonly op: "thaw" }
  /** 2026-12-22: its own block and each block left empty this Work are sanded: the card laid there next turn gains `n` tiers (Salt the Ice). */
  | { readonly op: "sand"; readonly n: Whole }
  /** While this stands, half of Wren's Guard, rounded down, stays to her next turn, however many of these stand (Standing Stone). */
  | { readonly op: "halfGuard" }
  /** 2026-12-24: the cards laid to its right do not fire this Work: each gives Guard of `size` for every block it takes (Hunker Down). */
  | { readonly op: "hunker"; readonly size: Size }
  /** 2026-12-24: with as many cards on the blocks left of it as right of it, laid or standing, one hit of `size` on `who` (Rocking Stone). */
  | { readonly op: "balance"; readonly who: Who; readonly size: Size }
  /** S41: this turn every foe's hits strike walls before Guard, reach too, and the Guard left then hits the front foe (Get Behind the Wall). */
  | { readonly op: "reachToWalls" }
  /** S45: a foe this card's hits fell pays `n` ore of the place's metal (Lucky Find). */
  | { readonly op: "oreOnFall"; readonly n: Whole }
  /** S45: the first raise at the forge after this fight costs no ore, however often it fires (Favour). */
  | { readonly op: "forgeFree" }
  /** S45: spend `n` ore from the pack, then do `then`; with too little ore, nothing (Throw Ore). */
  | { readonly op: "spendOre"; readonly n: number; readonly then: readonly CourseOp[] }
  /** S45 (2026-12-22): Wren mends the health she lost last turn, at most `size` a fire and never more than she lost (Crust of Bread). */
  | { readonly op: "mend"; readonly size: Size }
  /** S45: every junk card in the hand leaves the fight (Clear the Rubble). */
  | { readonly op: "exhaustJunk" }
  /** 2026-12-24: the thing it is laid on (`CourseCardData.on`) fires `n` times this Work in place of once, and is thrown down after it (One Last Job). */
  | { readonly op: "lastJob"; readonly n: Whole }
  /** 2026-12-24: the card laid on it is gone for the fight, and it counts as one Cairn more (Heaped Cairn). */
  | { readonly op: "heap" }
  /** 2026-12-24: the tool laid on it is back in the hand next turn, `n` levels higher for the fight (Anvil). */
  | { readonly op: "rework"; readonly n: Whole }
  /** 2026-12-24: the Cairn it is laid on goes beside the course after this Work, `up` levels higher, and is a Cairn there still (Capstone). */
  | { readonly op: "cap"; readonly up: Whole }
  /** 2026-12-24: where the cards just left and just right of it are one card, whatever their tiers, both fire `n` times more, once a Work (Both Hands). */
  | { readonly op: "pair"; readonly n: Whole }
  /** 2026-12-24: until her next turn no hit reaches her, and each foe is hit for `size` the first time it is stopped so; once the Work is done, the block it lies on is gone for the fight (Burn That Bridge). */
  | { readonly op: "burnBlock"; readonly size: Size }
  /** 2026-12-24: once the Work is done its thing goes on to the next block it can stand on, and off the end hits every foe for `per` a block it has gone, those it jumped too, and is gone (Runaway Cart). */
  | { readonly op: "roll"; readonly per: Size }
  // ---- the noise (family `noise`, part P-noise: S36, S42, S43) ----
  /**
   * S36: the card there fires once more for each of `count` (Deep Echo: the dark's marks this fight). With `climb`, each
   * fire more needs one more of the count than the last: one fire at one, two at three, three at six (A3 r2 fixer, F4).
   */
  | { readonly op: "repeat"; readonly at: Where; readonly count: Count; readonly climb?: true }
  /** S42: `n` rings, heard as a spike's are (Wall on Wall, Double Shift, Long Shift, Smith's Mark, Crack It Open, Cave-In). */
  | { readonly op: "noise"; readonly n: Whole }
  /** S43: the fight's noise falls by `n` (Hush). */
  | { readonly op: "hush"; readonly n: Whole }
  /** Guard `size` for each foe standing and each arrival the noise has told; each told comes a turn later, once ever (Brace the Door; `Told.held`). */
  | { readonly op: "braceDoor"; readonly size: Size }
  // ---- the blocks (family `blocks`, 2026-12-24) ----
  /** While this stands, each tool laid leaves `n` marks on its block once the Work is done, and a tool gains a level for each mark there (Smith's Mark). */
  | { readonly op: "marks"; readonly n: Whole }
  /** The block it lies on is drilled for the fight: each hit struck from there gives its foe `stacks` Cracks too (Drill the Line). */
  | { readonly op: "drill"; readonly stacks: Size }
  /** While this stands, a block shows a flaw as each of her turns starts, another than the turn before, until `n` hits from there have each given their foe as many Cracks as the health they took (Look for Flaws). */
  | { readonly op: "shine"; readonly n: Whole }
  /** While this stands, as a Work ends every frozen block thaws and gives every foe Cracks, and then the blocks left empty in it freeze for her next turn (Freeze and Thaw). */
  | { readonly op: "freeze"; readonly stacks: Size }
  /** 2026-12-24: who sleeps by the seam wakes with this Work, or who is up or waits here is turned: for the rest of the fight what the noise brings stands behind the others, hits the front one of them in Wren's place `times` as hard, and leaves once they are down (Throw It a Bone; noise/index.ts `throwsBone`). */
  | { readonly op: "bone"; readonly times: Whole }
  /** 2026-12-24: the front foe leaves this fight, felled by nobody, and stands in her next one from its first turn, as himself, with his full health divided by `parts` (See You Downstairs; noise/index.ts `dropsDown`). Never laid in a boss's room (`RowView.bottom`). */
  | { readonly op: "drop"; readonly parts: Whole };

/** An op's name. */
export type OpName = CourseOp["op"];

/** The op whose name is `K`. */
export type OpOf<K extends OpName> = Extract<CourseOp, { readonly op: K }>;

/**
 * A wall's numbers (2.5): it stands with `health` when it first fires and mends `mend` at each later fire. A3 r1 S16:
 * `fall` what it does at no health ("flat": lies flat, keeps its block, stands again at its next fire, Turf Wall;
 * absent: the tuning's `wallFlat`); `bites` the status a foe whose hit it takes gains (Shale Wall); `turns` that foe goes
 * to the end of the line (Swinging Gate, 2026-12-24); `guards` Wren gains
 * Guard equal to each of its mends (Rampart); `byWall` they give it only with another wall next to it (Rampart,
 * 2026-12-23); `healthPer`: after the Work it is built in, its health is `per` more for each
 * of `count` (Dirt Heap: M an ore dug), and at none it leaves the course as a wall at no health does.
 */
export type WallData = {
  readonly health: Size;
  readonly mend: Size;
  readonly fall?: "leaves" | "flat";
  readonly bites?: { readonly status: StatusWord; readonly stacks: Size };
  readonly turns?: true;
  readonly guards?: true;
  readonly byWall?: true;
  readonly healthPer?: { readonly count: Count; readonly per: Size };
};

/**
 * A spike (section 8): it stands (on its block, or beside the course), fires at every Work with no further act, has no
 * top, and rings. A spike either grows or counts, never both and never neither (round 5; `check` holds it): Light the
 * Room and Struck Lode add `grows` (1) to their own number at every fire; Ring Wall and Temper have `grows` 0 and an
 * op that reads a count (`foldMend`, `edgeTier`). Its ring is one noise (`ring`), or the loose ore it shakes loose
 * (`ore`, Struck Lode). When each rings is the Work's (2.10, 6.1): the Fold and Light the Room at every fire, Temper
 * in each Work it raises an edge (the tuning's `temperRings`).
 */
export type SpikeData = { readonly grows: number; readonly ring: "ring" | "ore" };

/** `mech.course` on a card definition. The card's width is its face's `cost` (section 11), the same on both faces. */
export type CourseCardData = {
  readonly kind: CourseKind;
  readonly arch?: DelveArchetype;
  /** The kind a road counts this card as while it stands (round 5): the Cairn `cairn`, the Drystone Wall `wall`. A light says so by its op `light`. */
  readonly feeds?: Exclude<FeedKind, "light">;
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
  /** It is a wall (Drystone Wall, Ring Wall). */
  readonly wall?: WallData;
  /** It is a spike (kind `spike` only). */
  readonly spike?: SpikeData;
  // ---- A3 r1, the pool's card fields (synthesis 12.2; each parsed by data.ts, read by the family that names it) ----
  /** S10: while it stands it counts as this many of its `feeds` kind (Heaped Cairn: 2; Lamp Cairn by its tier). Absent: 1. Family `counts`. */
  readonly feedsAs?: Whole;
  /** A wall that counts as a Cairn too, under Cairn Mortar: set by keepsakes.ts `keptData`, never on a card of the pack. */
  readonly alsoCairn?: true;
  /** S34: ops that fire once, as the thing is built, and not at later Works (Glowworm Jar's draw). Family of each op. */
  readonly onBuild?: readonly CourseOp[];
  /** S30: on the face it digs from a seam of any metal (Deep Drill). Family `dig`. */
  readonly deep?: true;
  /** S31: on the face it digs and also does these (Rock Drill's Cracks). Family `dig`. */
  readonly onFace?: readonly CourseOp[];
  /** S45: the forge raises it this many tiers a raise (Heirloom: 2). Absent: 1. Family `edges`. */
  readonly forgeStep?: number;
  /** 2026-12-22: an edge that counts as this many edges (Sledgehammer: 2). Absent: 1. Family `edges`. */
  readonly edgesAs?: number;
  /** 2026-12-22: laid, it comes back to the hand next turn, dug on the face or not (Heirloom). Family `row`. */
  readonly comesBack?: true;
  /** 2026-12-24: it is laid on a thing that has stood since before this turn, and on no free block: on any (One Last Job), or on a Cairn, a wall that is one too (Capstone). Absent: on free blocks. Read by row.ts `under`. */
  readonly on?: LaysOn;
  /** 2026-12-24: standing, it takes a card laid on it, one a turn: any (Heaped Cairn), or a tool (Anvil). That card does nothing itself, and the thing's own op reads it (`Slot.over`). Absent: none. */
  readonly takes?: Takes;
  /** 2026-12-24: it is never laid, and does what it does from the hand (Elbow Grease). */
  readonly unlaid?: true;
  /** 2026-12-24: it is always in a fight's first hand (Favour). Read by course/index.ts as the fight opens. */
  readonly firstHand?: true;
  /** 2026-12-22: it is the body of this foe, by its enemy id: a wall the foes break gets up as it (deals.ts, You Broke It, You Keep It). */
  readonly body?: string;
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
  /** 2026-12-22: where the fight's Crawlers start, if not over block 4 and block 2: over the last block (course/foes/crawler.ts). */
  readonly over?: "last";
  /** 2026-12-23: no hole is behind Wren here, so nothing comes from behind her, though the act's other fights have one (course/behind.ts). */
  readonly noHole?: true;
  /** What a kind of foe asks in this fight in place of its kind's own question, by their keys (course/foes): `{ pebble: "veined" }`. */
  readonly asks?: Readonly<Record<string, string>>;
};

/** `mech.noise` on a case: the kind the place sends when the noise wakes something (6.2), and the run's flag that keeps it back (the King's horn). */
export type NoiseCaseData = { readonly sends: string; readonly unless?: string };

/**
 * `mech.course` on an enemy: whether it is a night thing, what the dark woke (2.11). The King's people are not. `snaps`:
 * each hit a card lands on it while no wall stands on the course, it snaps back at Wren for that much, at once, through
 * her Guard as a hit of its own (a wall laid to the left of the hits turns them all; T5 r2, the meadow's first foes).
 */
export type CourseFoeData = { readonly night: boolean; readonly snaps?: number };

/**
 * An enemy's hit words, carried on its `attack` operation's `flags` (X4 ask 1): `batter` strikes walls twice as hard,
 * `reach` passes walls. `stretch` (2026-12-22) is the Lake Eel's: its number is for each block of her row's longest
 * unbroken stretch (course/foes/eel.ts). `behind` (2026-12-23) is on no move of the content: the course puts it on a
 * blow while a part of it comes from behind Wren (course/behind.ts).
 */
export type HitFlag = "batter" | "reach" | "stretch" | "behind";

/** One who joins a fight on Hard and is still to come (course/joins.ts): the turn he comes in on, and whether a wave of the fight's own waits before him for a cleared room. */
export type JoinView = { readonly enemy: EnemyId; readonly name: string; readonly turn: number; readonly afterOwn: boolean };

/**
 * The hole behind Wren (course/behind.ts), from a fight's first turn: the turn blows start to come from it, the part of
 * each, the boards still over it (2, 1, then 0 while they come), and all of that in a line.
 */
export type BehindView = { readonly from: number; readonly part: number; readonly boards: number; readonly says: string };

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
  /** Blocks it keeps: its card's width, 0 beside the course. */
  width: number;
  /** A wall's health; 0 for anything else. */
  health: number;
  /** A wall at no health lies flat (2.5); what its block does then is the tuning's `wallFlat`. */
  flat: boolean;
  /**
   * A spike's number: Light the Room's and Struck Lode's, grown by one a fire; Temper's, the tiers it gives the edges of
   * this Work (`temperTiers`, set as it fires). The Fold reads its count live (`foldGives`), so its `n` stays 0. Look for
   * Flaws' hits given for. A Runaway Cart's blocks gone so far, and the cards on a Heaped Cairn, each one Cairn more (2026-12-24).
   * Nothing reads it for anything else.
   */
  n: number;
  /**
   * 2026-12-22: the tiers above its metal it last fired at (a Cairn's, Night's Bargain's), at which it works until it
   * fires again (tiers.ts `standingTier`). Absent: none.
   */
  lift?: number;
  /** 2026-12-23: the Works a Temper has stood through, the one it was laid in among them (`temperTiers`). Absent: none. */
  stood?: number;
  /**
   * A4 r3 (2026-12-19, LN468): a wall that holds a light a Lamp Niche gave it. While it stands (on its block, not flat)
   * it is one of the lights lit (ops/counts.ts `lightsLit`), and the course's view shows the light on it (LN450: a mark
   * a card counts is one the screen shows). Absent: none.
   */
  lamp?: true;
  /** 2026-12-22: its light is with a foe (course/foes): a thing that is more than a light, as a Lamp Cairn is, stands on and is no light until then. Absent: it burns. */
  dark?: true;
  /** 2026-12-24: a Cairn under a Capstone: it went beside the course and is a Cairn there still, and no wall if it was one (ops/counts.ts `besideBlocks`). Absent: it is none beside it. */
  capped?: true;
  /** 2026-12-22: it lies under a foe's shield (course/foes `shade`), where nothing does anything but dig: it neither fires nor counts until the shield is gone from it. Absent: it does. */
  under?: true;
};

/** 2026-12-22: a light a foe holds: the thing itself, or null for the light of a thing that stays where it stands. */
export type HeldLight = { readonly uid: number; readonly thing: Built | null };

/** `enc.mech.course`: the course in one fight. */
export type CourseState = {
  /** The place, from the case's data. */
  readonly place: Place;
  /** Blocks now: the place's length, widened by props this fight, at most the cap. */
  len: number;
  /** What stands, ordered by `at`. */
  built: Built[];
  /**
   * `n` blocks are frozen through turn `until`, each of them in `at` (course/foes/frost.ts). A fight saved before
   * 2026-12-22 can hold `n` with no `at`: the rightmost free blocks, as the Thaw's breath froze them then (`freeBlocks`).
   */
  rime: { n: number; until: number; at?: readonly number[] };
  /** The seam (2.9): its metal, the ore left in it, and its ore at the fight's start. */
  /** `all`: every block is its face, whatever stands on the last one, for the ore is in a foe that lies over them all (2026-12-24, course/foes/geode.ts). */
  seam: { readonly metal: Tier; ore: number; readonly start: number; all?: true };
  /** The seam's ore dug this fight: what `progress` reads. */
  dug: number;
  /** Ore shaken loose this fight (Struck Lode): ore dug, not the seam's; Burst the Vein counts it, `progress` does not. */
  loose: number;
  /** Every foe is lit for the fight whatever stands (the kit's colour). */
  readonly litAlways: boolean;
  /** Foes that have shied, by EnemyUid: each shies once (2.11). */
  shied: number[];
  /** 2026-12-22 (Fault Line, passon.ts): Cracks a fallen foe left with no other standing, for the first to come in, and the card that passes them on. */
  adrift?: { readonly n: number; readonly by: number };
  /** The course is firing: a foe that falls now is the Work's to see to, not `passesOn`'s. */
  atWork?: true;
  /** While the course fires, the first block it has yet to come to (work.ts): a man of the King's steps onto one of those (course/foes/stowe.ts, 2026-12-22). */
  yet?: number;
  /**
   * A3 r1 (LN167 R5): ore dug this fight beyond the seam's own (loose ore, Digging Cairn's, Ore Cart's, Mother Lode's second
   * count), what the count `oreBeyond` reads. Absent in a fight saved before the pool: 0. Written by family `dig`.
   */
  beyond?: number;
  /** 2026-12-24: how often her cards count the ore dug this fight beyond its own once (Mother Lode). Absent: never. */
  again?: number;
  /** 2026-12-26: of `again`, what was counted for ore that is hers no more: gone up in a blast, or put back (ops/dig.ts `putBack`). Absent: none. */
  againGone?: number;
  /**
   * A3 r1 S28, S45: ore put in the pack beside what was dug (Ore Cart's, Lucky Find's): paid as the fight closes (P-rules)
   * and priced at the leaf (P-roads), heard by none and read by no count. Absent: 0. Written by families `dig` and `row`.
   */
  extra?: number;
  /** 2026-12-22 (Burst the Vein): the ore dug this fight that went up in its blast (ops/dig.ts `burnOre`): paid no more. Absent: none. */
  burnt?: number;
  /** 2026-12-24 (Put It Back): the ore dug this fight that she put back in the seam (ops/dig.ts `putBack`): paid no more, unless it is dug again. Absent: none. */
  putBack?: number;
  /**
   * 2026-12-22: the foes that have fallen this fight, what a light with `fallen` counts (Glowworm Jar). The Work adds each
   * as it falls, and the course sets it to the fight's own list where a foe falls outside one. Absent: none.
   */
  fallen?: number;
  /** S45 (2026-12-22): the first raise at the forge after this fight costs no ore (Favour): the close owes it (forge.ts `withFree`). Absent: no. */
  freeRaise?: true;
  /** 2026-12-24: the cards that have brought the blocks they bring as they are laid (Rocking Stone), by uid: laid again in this fight, they bring none. Absent: none. */
  brought?: readonly number[];
  /** 2026-12-22 (the Lamp-eater): the lights in the order they were set, the newest last, by uid. Absent: none set since it was kept. */
  lightsSet?: readonly number[];
  /** 2026-12-22: the things standing, by uid, in the order they were set (age.ts). */
  setOrder?: readonly number[];
  /** 2026-12-22: what each foe that asks a question of its own holds, by its uid (course/foes). Absent: no such foe. */
  foes?: { [uid: string]: FoeState };
  /** 2026-12-22: the blocks a fallen Hall Miner gave back, which join the course as Wren's next turn starts (course/foes/holds.ts). Absent: none. */
  back?: number;
  /** 2026-12-24 (Burn That Bridge): how many blocks have burnt this fight; her draw counts them still (course/foes/holds.ts `drawLength`). Absent: none. */
  burntBlocks?: number;
  /** 2026-12-22: the blocks a foe left a stone on, each with that foe's uid; it outlasts the foe (course/foes/stones.ts). Absent: none. */
  stones?: { [block: string]: number };
  /** The walls that are pieces of the King's house (course/foes/kinghouse.ts), by their uids: which piece each is, from 0. One that breaks or is thrown down is gone. Absent: none. */
  pieces?: { readonly [uid: string]: number };
  /** A3 r1 S15: tiers a card keeps for the rest of the fight, by its uid (Hone, Set Aside). Absent: none. Written by families `edges` and `row`. */
  kept?: { [uid: string]: number };
  /** 2026-12-22: tiers a card gains each time it fires for the rest of the fight, by its uid (Hone). Absent: none. Written by family `edges`. */
  honed?: { [uid: string]: number };
  /** 2026-12-22: tiers every edge fires higher for the rest of the fight. Absent: 0. Only a fight saved before 2026-12-24 has any (Smith's Mark gave them then). */
  edgeUp?: number;
  /**
   * 2026-12-22 (Salt the Ice): the tiers the card laid on each block gains in the next Work, by the block (from 0). The
   * Work it is read in spends all of it, laid on or not. Absent: no block is sanded.
   */
  sand?: { [block: string]: number };
  /** 2026-12-24 (Smith's Mark): the marks her tools have left on each block this fight, by the block (from 0). Absent: none. */
  marks?: { [block: string]: number };
  /** 2026-12-24 (Drill the Line): the Cracks each hit from a block gives beside its own, by the block. Absent: no block is drilled. */
  holes?: { [block: string]: number };
  /** 2026-12-24 (Look for Flaws): the blocks that show a flaw this turn. Absent: none. */
  shines?: readonly number[];
  /** 2026-12-22 (Crust of Bread): the health Wren lost from the start of her last turn to the start of this one, and what the foes' turn took from her walls. Absent: none. */
  lost?: number;
  wallsLost?: number;
  /**
   * The tiers a card came back higher for the rest of the fight, by its uid (Rebuild, 2026-12-22). Its own metal is that
   * much higher (data.ts `metalOf`), so a Cairn that came back hands on more, where a tier it `kept` would change nothing.
   */
  raised?: { [uid: string]: number };
  /**
   * ADDENDUM-13 item 2 (2026-12-20, LN523): what the foe's hit under way did to the course, told once the hit has landed
   * (course/index.ts `afterHit`), so the log says the hit before the wall it struck. Absent between hits.
   */
  due?: CourseDue;
  /** The one wall the foe's hit under way comes down on (course/foes `strikeWall`, 2026-12-22). Absent: it goes through them as any hit does. */
  onto?: number;
  /** The walls the foe's hit under way does not meet, by their uids: he has dug under one, or it bites past those behind it (course/foes/household.ts, hound.ts, 2026-12-22). Absent: it meets them all. */
  unmet?: readonly number[];
  /** The foe's hit under way comes at her through the ground: neither a wall nor her Guard meets it (course/foes `strikeUp`, 2026-12-23). */
  below?: true;
  /**
   * ADDENDUM-16 item 1 (2026-12-20): the laid cards a Work did not fire because Wren went down in it, told as the fight
   * closes (course/index.ts `run.close`), after core's "You go down". Absent: none, or the fight was won (its last foe's
   * fall is told as it falls, so the Work says it then).
   */
  unfired?: number;
  /** Under You Broke It, You Keep It: the foes that join the deck once felled, as they stood when the course last looked (deals.ts `layFelled`). Absent: another deal, or none. */
  stood?: readonly StoodFoe[];
  /** The King's cards laid this fight (deals.ts `layLent`), by uid: they leave the deck once it is won. Absent: none. */
  lent?: readonly number[];
  /** The foes that have left the board felled, by uid, and the most health one Work took from foes this fight (dug.ts, 2026-12-23). Absent: none. */
  felled?: { [uid: string]: string };
  best?: number;
};

/**
 * What a foe will do, or does, to something of Wren's (2026-12-22, the foes' round). It is said once, as the foe does
 * it: the event `sign` carries it whole, the log words it, and the page draws it before Work from the same event on the
 * copy of the turn (forecast.ts `Preview.signs`, `FoesTurn.signs`).
 */
export type FoeSign = {
  /** Who does it. */
  readonly foe: number;
  readonly kind:
    | "frost" | "stone" | "breaks" | "lamp" | "spear" | "bite" | "snaps" | "pick" | "stops" | "cap" | "sticks" | "splits"
    | "rolls" | "digs" | "loosens" | "throws" | "gnaws" | "cracks" | "bursts" | "erupts" | "pushes" | "takes" | "eats" | "stretch" | "calls" | "raises" | "comes" | "shakes" | "turns" | "lowers" | "rounds"
    /** What he took goes to the foe who will carry it; what a foe held is hers again (a card, a light, or the block of the foe it is said of). */
    | "hands" | "gives"
    /** It stops this card, which breaks a ring of its shell: `n` less on its blow. */
    | "ring"
    /** The Mason comes up a step he laid: the stone there goes, and he strikes past her walls. A card that `breaks` one first has what he would have struck for (`n`). */
    | "treads"
    /** A Hound runs a block nearer. */
    | "nears"
    /** It strikes past this one wall of hers, from under it. */
    | "past"
    /** A Hall Miner steps onto a block of hers as The King comes past a notch, and nothing there does anything until he is felled. */
    | "steps"
    /** The first hit of The King's move comes up through the block his staff is set on, at her (`n`: what it takes); or something of hers there holds it off her (`n`: what it would have taken). */
    | "heaves" | "holds"
    /** He sets his staff on a block, for his next move. */
    | "sets"
    /** A hit on the piece of it over this block leaves the piece `n` health; 0, the piece falls. */
    | "piece"
    /** The Badger digs in and falls asleep; is up by himself; or this card of hers, or her noise, wakes him, and his Claw gains `n` for good. */
    | "beds" | "up" | "wakes"
    /** Asleep, it hears what this Work makes: `n` is the noise since it dug in, up to what wakes it. */
    | "stirs"
    /** Woken, he comes up from below through this block of hers and strikes past her walls (`n`: what it lands for). The block is as it was. */
    | "tunnels"
    /** As he falls he goes over onto the foe behind him. */
    | "topples"
    /** What it rode has fallen to this card of hers (or to what is no card's, on itself), and it jumps at her, past her walls (`n`: what it lands for). */
    | "jumps"
    /** The King strikes back at once, past her walls, as this card of hers brings him to a notch of his health (`n`: what it lands for). */
    | "answers"
    /**
     * The King's walking house: a foot comes down on a block (`n`: what it strikes for), what stands there holds it (`by`:
     * the wall; none for the shield she carries), the house falls over, and a piece falls off it onto a block and stands
     * there as a wall (`n`: its health). While it lies one foot kicks a block, and is struck for and held as in a step;
     * and then it gets up.
     */
    | "stomps" | "trips" | "falls" | "sheds" | "kicks" | "stands"
    /** What is in it is hers as it falls, for this card of hers; or it is lost. */
    | "opens" | "crumbles"
    /**
     * The Geode (2026-12-24): a hit of this card's finds the stone shut and knocks `n` ore out of it, which takes `off` of its
     * health; this card has the last ore out, and it falls open; it has shut again, and holds `n`.
     */
    | "knocks" | "empties" | "fills"
    /**
     * The King in gold. This card of hers, or on him what is no hit (his Cracks), takes `off` from his number; his menders
     * hang all of it back on him at a notch of his health; or he hangs more on after his move. `n`: the number he has
     * then, `whole`: what it is with nothing off it. Or `n` of this card's hit is lost, since it brought him to a notch.
     */
    | "chips" | "patched" | "gilds" | "closes"
    /**
     * The Gas Toad's gas (2026-12-24). It spreads over a block; a light burns its block clean (`by`: the light); a card or
     * thing of hers sets all of it off; it has every block and will go off by itself in the toad's next turn; or it does.
     * `n`: what the blast strikes her for from then on, and the toad for three times that.
     */
    | "spreads" | "burns" | "sparks" | "looms" | "blows";

  /** What it does it to: a block or a run of them (from 0), a card or thing by its uid, a light, another foe. */
  readonly on: { readonly block: number; readonly to?: number } | { readonly card: number } | { readonly light: number } | { readonly foe: number };
  /** The number that will happen. */
  readonly n?: number;
  /** Of a blow at Wren, what it takes from her past her Guard and her walls, where that is less than `n`. Only a forecast knows it (forecast.ts), so the log's own sign has none. */
  readonly takes?: number;
  /** She has thrown him a bone (Throw It a Bone): the blow is the front foe's in her place, and `n` is what he hits him for. */
  readonly turned?: true;
  /** The card or thing of hers that brought it about (`steps`, `holds`, and `sheds` where a card knocked the piece off, which has fallen by then). */
  readonly by?: number;
  /** What came off the King's number (`chips`) or The Geode's health (`knocks`), and what his is with nothing off it (`chips`, `patched`, `gilds`). */
  readonly off?: number;
  readonly whole?: number;
};

/**
 * What a foe that asks a question of its own holds in the fight (course/foes), one shape for all, and what the page sees
 * of it before Work (`CourseView.foes`, all but `own`). Blocks are from 0.
 */
export type FoeState = {
  /** Its key: whose question it is. */
  readonly ask: string;
  /** The question it asks in this fight in place of its kind's own, by its key (`CourseCaseData.asks`). Gone once it asks its kind's again. */
  as?: string;
  /** The block it is over, lights or has marked now, and the one it moves to. */
  at?: number;
  next?: number;
  /** A run of blocks. */
  from?: number;
  to?: number;
  /** The cards, lights or blocks it has taken. */
  holds?: readonly number[];
  /** It is under the ground, its block `at` cracked: no hit finds it. */
  under?: true;
  /** It hangs over its block `at` and stands in no line: only what is under it, or a hit on every foe, finds it. */
  hangs?: true;
  /** The number on it. */
  n?: number;
  /** It lies along the course: the health of the piece of it over each block, 0 where that has fallen (course/foes/adder.ts). */
  pieces?: readonly number[];
  /** What that number is with nothing taken off it. */
  whole?: number;
  /** What one card must take from it in a Work, now, for it to give something up. */
  asks?: number;
  /** The foes that lie fallen for it, by uid, the next to get up first. */
  lying?: readonly number[];
  /** The wall of hers it is under, by its uid: a Miner digs there, and a Hound goes in after him. Or `next`, that he digs under one next turn. */
  mines?: number | "next";
  /** It carries a lamp, one of the lights lit while it stands (ops/counts.ts `lightsLit`). */
  lamp?: true;
  /** It is shut before her Work begins: nothing she lays or has standing gets in this turn (course/foes/coiled.ts). */
  closed?: true;
  /** Its weapon is still up this turn: nothing laid on its block `at` draws a blow. */
  up?: true;
  /** The blocks its gas lies over, from hers to its own; `n` is what the blast would strike her for, and `next` the block it spreads over next. */
  gas?: readonly number[];
  /** Its gas goes off by itself in its next turn (1), or in the one after (2). */
  due?: 1 | 2;
  /** It is dug in and asleep: what it heals each turn, the turns until it is up by itself, what it strikes for if this Work wakes it, and the noise it has heard since it dug in (absent in a fight saved before 2026-12-24's count: none). */
  asleep?: { readonly heals: number; readonly turns: number; readonly woken: number; readonly heard?: number };
  /** It has fallen over, and gets up at the end of its next turn. */
  down?: true;
  /** Down: the two blocks its feet come down on in the turn after it has got up, for `feetFor` each (absent in a fight saved before it kicked: `n`). */
  feet?: readonly [number, number];
  feetFor?: number;
  /** What it alone reads, never shown. */
  own?: { readonly [key: string]: Json };
};

/** A block of the course as the Work comes to it or leaves it. */
export type AtBlock = {
  readonly block: number;
  /** The card or thing whose first block this is, by its uid, and its blocks; null and 1 on an empty block or under a wide card. */
  readonly card: number | null;
  readonly width: number;
  readonly laid: boolean;
  /** The tiers what lies to the left gives this block, and those an edge in it gains beside (Temper's, Smith's Mark's). */
  readonly gain: number;
  readonly edge: number;
  /** How many times what is laid here fires, as the Work has it so far. */
  readonly times: number;
};

/** A card or thing of hers, by its uid, on its blocks: the first of them, and how many. */
export type OnBlocks = { readonly card: number; readonly block: number; readonly width: number };

/** A card laid this Work, by its uid: its first block and how many it lies on. */
export type LaidAt = { readonly uid: number; readonly at: number; readonly width: number };

/** One hit of Wren's on a foe: the card or thing that makes it, its first block (-1 beside the course, `FROM_HAND` from the hand) and how many it lies on. */
export type FoeHit = { readonly card: number; readonly block: number; readonly width: number; readonly laid: boolean; readonly edge: boolean; readonly amount: number; /** It is one hit on several foes at once. */ readonly sweeps?: true; /** The block of the piece it strikes, of a foe that lies along the course. */ readonly piece?: number };

/** What a hit took from a foe, for the tally: the health it had to lose, and the Guard struck off (by Break Guard too, which is no hit). */
export type Tallied = { readonly foe: FoeRef; readonly card: number; readonly block: number; readonly width: number; readonly health: number; readonly guard: number };

/** The foes' part of a Work, which asks the foes (course/foes). A port without it is a Work with no foe that asks anything. */
export type FoesInWork = {
  /** The foes a hit from blocks `from` to `to` can find, front to back; `who` is the end it looks from. */
  readonly line: (who: "front" | "farthest", from: number, to: number) => readonly FoeRef[];
  /** The Work starts, with the cards laid. */
  readonly starts: (laid: readonly LaidAt[]) => void;
  readonly before: (at: AtBlock) => void;
  readonly fired: (at: AtBlock) => void;
  /** The Work is done with a block, an empty one too. */
  readonly passed: (block: number) => void;
  /** A card or thing on these blocks is about to hit a foe, or to dig. */
  readonly swings: (at: OnBlocks) => void;
  /** A light has been lit on these blocks. */
  readonly lights: (at: OnBlocks) => void;
  /** A card or thing on these blocks has dug `n` ore out of the seam. */
  readonly dug: (at: OnBlocks, n: number) => void;
  /** A card laid on a stone, or on several, has broken them; `spent`, it digs none and does not fire. */
  readonly broke: (stones: readonly { readonly block: number; readonly foe: FoeRef }[], card: number, spent: boolean) => void;
  /** The Work has come to a card or thing under a foe's shield that does not dig there, or under a foe's feet, so it does nothing. */
  readonly stilled: (foe: FoeRef, card: number) => void;
  readonly lets: (foe: FoeRef, hit: FoeHit) => number;
  /** The most the hit may land for, the foe's statuses and its Guard in it. */
  readonly most: (foe: FoeRef, hit: FoeHit) => number;
  readonly landed: (foe: FoeRef, hit: FoeHit, dealt: Dealt) => void;
  /** The pieces of a foe that lies along the course that a hit from blocks `from` to `to` strikes, each with the whole hit; with `every`, all it has left. Null for a foe that is one body. */
  readonly pieces: (foe: FoeRef, from: number, to: number, every: boolean) => readonly number[] | null;
  /** Whether the foe's snap goes past any wall. */
  readonly snapsPast: (foe: FoeRef) => boolean;
  /** A card took Guard off a foe with no hit (Break Guard). */
  readonly stripped: (foe: FoeRef, by: { readonly card: number; readonly block: number; readonly width: number }, guard: number) => void;
  /** What the Work's hits have taken so far. */
  readonly tally: readonly Tallied[];
};

/** A foe as it stood, by what its body is made from: its uid, its enemy id and its full health. */
export type StoodFoe = { readonly uid: number; readonly enemy: string; readonly hp: number };

/** A foe's hit on the course, told after the hit: each wall it struck, nearest the foes first. */
export type CourseDue = { readonly walls: readonly WallStruck[]; /** It fell into the gap of a burnt block, and struck nothing (Burn That Bridge). */ readonly fell?: true };

/**
 * A wall a foe's hit struck: what it took, how many times as hard (a battering hit's), the status it gives the foe
 * (`bites`, Shale Wall's), whether it sends the foe to the end of the line (`turns`, Swinging Gate's), what it did at no
 * health ("broke": to the discard pile), and what it gained in the place of losing what it took (Is That All?).
 */
export type WallStruck = {
  readonly uid: number;
  readonly at: number;
  readonly took: number;
  readonly times: number;
  readonly by: FoeRef;
  readonly bites: { readonly status: StatusWord; readonly n: number } | null;
  readonly turns?: true;
  readonly fell: "flat" | "broke" | null;
  readonly gains: number;
};

/**
 * The ore in the pack by its metal, keyed by the metal's tier ("2" bluesilver, "3" lake-iron, "4" roots-metal). Ore
 * keeps the metal of the seam it came from (4.2): the meadow's ore never buys roots-metal.
 */
export type OreByMetal = { readonly [metal: string]: number };

/**
 * An event the run has come to (A4 r3, 2026-12-19; LN469, LN480; course/events.ts): the act and the map's stop it stood
 * at, which event of the pool (content/events.ts), the choice taken (its place in the event's list, from 0; absent for a
 * bench an older save had already been given), the outcome a gamble fell on (from 0), and `on` once the run has gone on.
 */
export type EventMet = {
  readonly act: number;
  readonly stop: string;
  readonly event: string;
  readonly choice?: number;
  readonly fell?: number;
  /** At one that is dug (2026-12-22; course/digsite.ts), the blocks broken so far, in order. */
  readonly dug?: readonly number[];
  /** The keepsake its chest held, once it is open. */
  readonly got?: string;
  /** Who drew its arrow, once she knows. */
  readonly drew?: Drew;
  readonly on?: true;
};

/** What she knows of an arrow (course/arrow.ts): it is true, or leads into a den; and the block she learned it at. */
export type Drew = { readonly is: "true" | "den"; readonly at: number };

/**
 * `run.mech.course`: the ore in the pack, paid as each fight closes and spent at the forge (4.2); `met`, the events the
 * run has come to, in order (absent: none); `on`, how many times she dug on (course/digon.ts) at the last fight's stop
 * she did (absent: never; a run saved before 2026-12-23 may hold the act's count beside it, which nothing reads).
 */
export type CourseRun = { readonly ore: OreByMetal; readonly met?: readonly EventMet[]; readonly on?: { readonly act: number; readonly stop: string; readonly n: number }; /** Her way so far, for the run's last page (course/dug.ts, 2026-12-23). Absent: a run begun before it was kept. */ readonly dug?: DugRun };

/** A stop of the run as she left it, for the last page (course/dug.ts): what is absent was not known, or was none. */
export type DugStop = {
  readonly act: number;
  /** Its row on its act's map, from 0, and its kind there (content/map.ts). */
  readonly row: number;
  readonly kind: string;
  /** Her health as she came, and as the fight ended or she went on. */
  readonly came?: number;
  readonly left?: number;
  /** The fight there, the turns it took, the foes felled in it, and those who stood as she fell. */
  readonly case?: string;
  readonly turns?: number;
  readonly felled?: readonly string[];
  readonly stood?: readonly string[];
  /** The keepsakes she came away with. */
  readonly got?: readonly string[];
  /** What a night was spent on where it was not sleep, and which event it was. */
  readonly did?: "sit" | "burn";
  readonly event?: string;
};

/**
 * `CourseRun.dug`: the stops in order, each a `DugStop` as one JSON text, since a searching player copies the run's state
 * at every node and a text is not copied; `here`, how she stood as the day began; `best`, the most health one Work took.
 */
export type DugRun = { readonly stops: readonly string[]; readonly here?: { readonly hp: number; readonly had: string; readonly did?: "sit" | "burn" }; readonly best?: number };

// ---- the row: the end-turn payload (2.2, 6.1) ----------------------------------------------------------------------

/**
 * A card laid on the course: its uid and its first block, counted from 0. The payload is the row written as
 * `uid@block` pairs joined by commas, left to right with each card after the last block of the one before; "" lays
 * nothing. Example: "12@0,15@1" lays card 12 on the first block and card 15 on the second (an example's script writes
 * "{pick}@0,{hone}@1"). The text game and the screens name the blocks from 1.
 */
export type Laid = { readonly uid: number; readonly at: number };

/** What a card that goes on no free block is laid on. */
export type LaysOn = "standing" | "cairn";
/** The cards a thing takes that are laid on it. */
export type Takes = "card" | "tool";
/** What has stood since before this turn, as a card laid on it finds it: the blocks it takes, whether it is a Cairn, and the cards it takes. */
export type Stand = { readonly width: number; readonly cairn?: true; readonly takes?: Takes };

/** A card in the hand as the row sees it. A card with no course data (junk) is not in it. */
export type HandCard = {
  readonly uid: number;
  readonly card: string;
  readonly width: number;
  readonly tier: Tier;
  readonly kind: CourseKind;
  readonly digs: number;
  /** It goes on a thing that stands and on no free block (`CourseCardData.on`). Absent: on free blocks, and on a thing that takes it. */
  readonly on?: LaysOn;
  /** The block it lies on is gone for the fight after this turn (the op `burnBlock`). Absent: it is not. */
  readonly burns?: true;
  /** It drops a foe into the next fight (the op `drop`). Absent: it does not. */
  readonly drops?: true;
};

/** What the row's rules read (row.ts): the course's blocks and the hand. Built from the state by the course module. */
export type RowView = {
  readonly len: number;
  /** Per block: a card may be laid there now (nothing built there, unless a flat wall and `wallFlat` is "open"; no rime). */
  readonly free: readonly boolean[];
  /** Per block, by its first block: the thing that has stood there since before this turn, null where none begins. Absent: nothing stands. */
  readonly stands?: readonly (Stand | null)[];
  /** The face's block while the seam holds ore and nothing is built on the last block; null otherwise. */
  readonly face: number | null;
  readonly hand: readonly HandCard[];
  /** No edge can touch another edge: an empty block or another card parts them (the deal double-or-nothing). Absent: they may. */
  readonly edgesApart?: true;
  /** A row is one card and no more (the deal just-the-one). Absent: as many as fit. */
  readonly one?: true;
  /** A boss's room: there is nothing below it to drop a foe into (See You Downstairs, 2026-12-24). Absent: there is. */
  readonly bottom?: true;
};

/** A laid card as the Work fires it: the row's entry with its card, width, tier and course data resolved. */
export type LaidCard = Laid & { readonly card: string; readonly width: number; readonly tier: Tier; readonly data: CourseCardData };

// ---- the Work (2.3): one pure function of the course and a row, through a port onto the fight -------------------

/** A foe by its EnemyUid. */
export type FoeRef = number;

/**
 * What the Work may read of the fight and do to it. The course module gives the real one over the encounter
 * (`course/port.ts`, with core's verbs); the work unit's tests give a fake. The Work never reads or writes the
 * encounter by any other way, so it is one pure function of the course's state, the row and this port. A3 r1 adds the
 * pool's verbs (`PoolPort`), each built over core by the family that names it.
 */
export type WorkPort = BasePort & PoolPort;

/** A card in the hand as the Work reads it (`WorkPort.hand`): its uid, its card, its tier, its width, and whether it is junk. */
export type InHand = { readonly uid: number; readonly card: string; readonly tier: Tier; readonly width: number; readonly junk: boolean };

/** The `at` of a card that fires from the hand (Bright as Day, 2026-12-22): no block, and nothing beside it. */
export const FROM_HAND = -2;

/** A unit a status names: a foe, or Wren. */
export type StatusUnit = FoeRef | "wren";

/**
 * The pool's verbs (A3 r1), by the family whose file gives the real one (`port` in ops/<family>.ts) and whose part
 * builds it; port.ts joins them. Until built a verb throws "not built", and no card of the pack calls it.
 */
export type PoolPort = {
  // family `status` (P-quarry)
  /** The unit gains `stacks` of a status from the card (core `applyStatus`). */
  readonly status: (unit: StatusUnit, status: StatusWord, stacks: number, card: number) => void;
  /** The unit's stacks of a status now. */
  readonly stacks: (unit: StatusUnit, status: StatusWord) => number;
  /** How many different statuses the foe holds now (Tinker's Box). */
  readonly statuses: (foe: FoeRef) => number;
  /** The foe loses `amount` health past its Guard, with the card as the source (core `loseHp`): a status's tick. */
  readonly lose: (foe: FoeRef, amount: number, card: number) => void;
  /** The unit loses all its stacks of a status, or all its Guard; returns what it lost (Guard: ask A3-block-strip). */
  readonly strip: (unit: StatusUnit, what: StatusWord | "guard") => number;
  /** Wren's Guard now. */
  readonly wrenGuard: () => number;
  // family `walls` (P-mason)
  /** A thing that has left the course comes back to the hand next turn (Rebuild). */
  readonly backNext: (card: number) => void;
  // family `lights` (P-lamplight)
  /** Every foe's next move shows this turn (Night Eyes; core `Mechanic.intentHidden`). */
  readonly reveal: () => void;
  // family `row` (P-neutral)
  /** Wren draws `n` cards more at her next turn's start. */
  readonly drawNext: (n: number) => void;
  /** The cards in the hand now, left to right, junk and the cards laid this Work among them. */
  readonly hand: () => readonly InHand[];
  /** The card goes back to the hand after this Work. */
  readonly returnNext: (card: number) => void;
  /** The foe moves to the front of the line (ask A3-move-foe). */
  readonly pull: (foe: FoeRef) => void;
  /** The foe moves to the end of the line. */
  readonly sendBack: (foe: FoeRef) => void;
  /** Wren mends `n` health (core `healPlayer`). */
  readonly mend: (n: number) => void;
  /** These junk cards of the hand leave the fight. */
  readonly exhaustJunk: (left: readonly number[]) => void;
  /** The ore in the pack, all metals. */
  readonly ore: () => number;
  /** Spends `n` ore from the pack, the softest metal first; false and nothing spent with too little. */
  readonly spendOre: (n: number) => boolean;
  /** This turn every foe's hits strike walls before Guard, reach too. */
  readonly reachToWalls: (card: number) => void;
  // family `noise` (P-noise)
  /** The times the dark has heard you this fight (the noise's marks). */
  readonly marks: () => number;
  /** The fight's noise falls by `n`. */
  readonly hush: (n: number) => void;
  /** Who this Work wakes, or who waited here, comes in a turn later (Brace the Door). */
  readonly holdBack: () => void;
  /** Who the noise woke, or wakes for this, hits the front foe in Wren's place from now on, `times` as hard (Throw It a Bone). */
  readonly throwBone: (times: number) => void;
  /** See You Downstairs (2026-12-24; ops/noise.ts `drop`): these foes leave for her next fight, with their full health over `parts`. */
  readonly dropDown: (foes: readonly FoeRef[], parts: number, about: About) => void;
};

/** The port's verbs from before the pool. */
export type BasePort = {
  /** The foes standing now, front to back. */
  readonly foes: () => readonly FoeRef[];
  /** Whether a foe is a night thing (its `mech.course.night`). */
  readonly night: (foe: FoeRef) => boolean;
  /** The foes standing that came in this fight, however they did: not there when it began. */
  readonly arrived: () => readonly FoeRef[];
  /** What a foe snaps back for when a card's hit lands on it in the open (its `mech.course.snaps`); 0 for none. */
  readonly snaps: (foe: FoeRef) => number;
  /** The foe snaps back at Wren for `amount` at a hit of `card`'s: a hit of its own, through her Guard (core `dealHit` from the enemy). */
  readonly snap: (foe: FoeRef, amount: number, card: number) => void;
  /** A card's hit on a foe (core `dealHit`, an attack), landing for no more than `most`, and what it dealt; null for a hit not made. */
  readonly hit: (card: number, foe: FoeRef, amount: number, most?: number, piece?: number) => Dealt | null;
  /** Wren gains Guard (core `addBlock`), by the card firing now, or by the card `by` that fired before it (a Brace, as the card after it digs). */
  readonly guard: (amount: number, by?: number) => void;
  /** What is left of a hit of `card`'s, `n`, goes on to the foe `foe`, whom it hits next (Long Handle): said before that hit. */
  readonly carries: (card: number, block: number, foe: FoeRef, n: number) => void;
  /** The Work passes block `at`, on which nothing lies, and that gives `n` Guard (Straw Bale). */
  readonly strews: (at: number, n: number) => void;
  /** The fight is over in the Work before these laid cards had their turn. */
  readonly unfired: (cards: readonly number[]) => void;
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
   * `at` -1 (round 4 of T4: Temper and Light the Room fire from there), and a card of the hand after the row, with `at`
   * `FROM_HAND`. The forecast (each block's "what fires here, at
   * which tier", promises 3 and 30) and the text game read it from a dry run; the real port ignores it.
   */
  readonly fired: (at: number, card: number, tier: number, times: number) => void;
  /**
   * What a card does after this Work begins (2026-12-22): the card `card` of block `at`, for its `times`th fire, at the
   * tier of that fire. It is no fire more. What it deals until the next `acts` or `fired` is that fire's. With `by`, the
   * card in the hand that has a card which dug do so within its own fire (2026-12-24, Elbow Grease).
   */
  readonly acts: (at: number, card: number, tier: number, times: number, by?: number) => void;
  /** The card `card`, laid at block `at`, gives `n` Guard in place of firing (2026-12-24, Hunker Down): what the port hears until the next of these or the next fire is this card's. */
  readonly covers: (at: number, card: number, tier: number, n: number) => void;
  /** What the card firing now, or acting after this Work, read of a count, or how many foes it found of a kind it names (2026-12-22): the page's laid face shows it. A port that shows nothing has none. */
  readonly counts?: (card: number, count: Count | FoeKind, n: number) => void;
  /** A hit of a card that a foe let do nothing, and its size (2026-12-23): the page's laid face keeps its number. A port that shows nothing has none. */
  readonly stopped?: (card: number, foe: FoeRef, amount: number) => void;
  /** `card` strikes, once: at the foe it finds, or at each there is of a kind (`all`), made one foe at a time where `one` is given (2026-12-25). Only a watched port has it. */
  readonly strikes?: (card: number, all: boolean, one?: FoeRef) => void;
  /** `n` tiers that `by` gives the card or thing `to` in this Work (2026-12-23): the page shows each lifter lifting. Only a watched port has it. */
  readonly lifts?: (by: number, to: number, n: number) => void;
  /** The two cards that `by` has go again, one on each side of it (2026-12-24, Both Hands). Only a watched port has it. */
  readonly pairs?: (by: number, twins: readonly [number, number]) => void;
  /** The Cracks that what lies on a card's block gives a foe for a hit of it (2026-12-24, ops/blocks.ts). Only a watched port has it. */
  readonly blockGives?: (card: number, foe: FoeRef, n: number) => void;
  /** Those of these blocks that can freeze for her next turn do, for the card `card` (Freeze and Thaw, 2026-12-24). A fake fight without it freezes none. */
  readonly freeze?: (blocks: readonly number[], card: number) => void;
  /** The cards on the blocks left of `by` and right of it, as it weighs them (2026-12-24, Rocking Stone). Only a watched port has it. */
  readonly weighs?: (by: number, left: number, right: number) => void;
  /** The hit `deal` makes is Guard of the card `by` (2026-12-24, Drop Your Guard). Only a watched port has it. */
  readonly guardHits?: (by: number, deal: () => void) => void;
  /** The fight has ended (every foe down): the Work stops. */
  readonly over: () => boolean;
  /**
   * What a hit must deal to fell the foe now: its health and its Guard (S38, a hit's overflow; A3 r1 the integrator). A
   * port without it carries no hit on.
   */
  readonly toFell?: (foe: FoeRef) => number;
  /** The foes that ask a question of their own (course/foes). Absent: none does. */
  readonly foesAsk?: FoesInWork;
};

/** What a card's hit dealt: `amount` with Rise and the foe's statuses in it, before Guard; `lost`, the health it took; `guard`, the Guard it struck off. */
export type Dealt = { readonly amount: number; readonly lost: number; readonly guard?: number };

/** What a course event is about, for its words: a card (a uid) and the block it is in (from 0), or a foe. */
export type About = { readonly card?: number; readonly block?: number; readonly foe?: FoeRef; /** The keepsake that did it. */ readonly relic?: RelicId; /** The cards on its right, of one that weighs the row (`tilts`). */ readonly right?: number };

/**
 * What the Work reads besides the state, the row and the port: the place, the tuning, each card's course data, and the
 * starter's tier (core `Tuning.starterTier`), above which an edge is raised (Temper's count under the bar "raised").
 */
export type WorkRules = {
  readonly place: Place;
  readonly t: CourseTuning;
  readonly data: (card: string) => CourseCardData;
  readonly starterTier: Tier;
  /** How often a card laid or a thing standing fires this Work under a deal (course/deals.ts `firesRule`), where it would fire `times`; `left` is the cards left in the hand as Work is pressed. Absent: `times`. */
  readonly fires?: (s: { readonly data: CourseCardData; readonly tier: Tier; readonly laid: boolean }, times: number, left: number) => number;
  /** No hit of hers lands in the Work (the deal stop-hitting-yourself). Absent: each does. */
  readonly noHits?: true;
};

/** The Work: fires the course once, left to right, laid cards and built things alike (2.3), `up` tiers higher (Long Shift's; absent: none). Mutates `c`. */
export type WorkFn = (c: CourseState, row: readonly LaidCard[], port: WorkPort, r: WorkRules, up?: number) => void;

// ---- public events ------------------------------------------------------------------------------------------------

/**
 * The course's public events, `{ e: "mech", by: "course", ev, n }`. The noise hears `dug`, `rang`, `hushed` (A3 r1,
 * P-noise) and `barred`, and `fired` only for Rings of Felt; the rest are for the screen, the text game and the forks' measures.
 */
const COURSE_EVENTS = {
  built: "a card stood on the course (n: 1)",
  dug: "seam ore dug, and heard (n: ore)",
  quiet: "ore dug from the seam with a Muffle to its left: no noise (n: ore)",
  rang: "a spike rang (n: 1). Struck Lode's ring is the ore it shook loose falling, which no Muffle quiets",
  packed: "a card put ore in the pack beside what was dug, paid as the fight is won (n: the ore; about: the card and its block)",
  burnt: "ore dug this fight went up in a blast, and is paid no more (n: the ore; about: the card and its block)",
  loosed: "ore shaken loose, said before its ring (n: ore); the noise hears the ring, not this (T5 r8 F4), and there is none while `lodeHeard` is false",
  walled: "a wall took a hit (n: what it took)",
  flat: "a spike that is a wall lay flat (n: 1)",
  broke: "a drystone wall at no health went to the discard pile, freeing its block (n: 1)",
  stood: "a flat wall stood again (n: its health)",
  mended: "a standing wall mended (n: what it mended)",
  robbed: "a card of Wren's took health off a wall standing, and it stands (n: what it took; about: the wall and its block)",
  wallHits: "a wall is about to hit a foe: the next hit on that foe is the wall's and not Wren's (n: what it hits for; about: the wall, its block and the foe)",
  toppled: "walls were thrown down (n: how many)",
  cleared: "a thing that stood was laid over on a full course and went to the discard pile (n: 1)",
  downed: "a thing that stood had gone as often as a One Last Job laid on it had it, and was thrown down (n: 1; about: the thing and the block it left)",
  widened: "the course gained blocks (n: how many)",
  shied: "a night thing shied from a light (n: 1)",
  heaped: "the card laid on a Heaped Cairn is gone for the fight, and the Cairn counts as one more (n: 1; about: the card, and the Cairn's block)",
  reworked: "the tool laid on an Anvil goes back to the hand next turn (n: the levels it keeps for the fight; about: the tool, and the Anvil's block)",
  beside: "a thing built this Work, or a Cairn with a Capstone on it, moved beside the course after it and holds no block now (n: 1); the screen shows it go (LN87)",
  stoned: "a foe turned to stone: it lost its next move (n: 1)",
  fired: "a card fired in its block (n: the tier it fired at); the narration's line for each fire, heard by no one",
  acted: "a card did what it does after this Work, once the whole row had fired, or, having dug, what it does on any other block (n: the tier of the fire it is for; about: the card and its block, `own.by` the card in the hand that has it do so)",
  nothing: "a card's word for the next block found nothing there, so it did nothing (n: 1)",
  alone: "a card's word for every block to its right found no card it changes there, so it did nothing (n: the cards to its right, 0 when none)",
  unfired: "the fight ended in the Work with laid cards to the right still to fire, which do not (n: how many)",
  snapped: "a foe snapped back at Wren (n: what it snaps for); the narration's line before the snap's hit",
  paid: "a plain fight chosen on the map was won and paid ore beyond what was dug, as the fight closed (n: the ore)",
  dugOn: "she dug on in the face of a fight won, between fights (n: the ore; course/digon.ts)",
  // A3 r1, the pool's events (each said by words.ts `tell` and `tellAbout`; emitted by the family that names it).
  statused: "a foe or Wren gained a status from a card (n: the stacks; about: the card, and the foe when it is one)",
  ticked: "a status did its damage now, by a card (n: the damage; about: the card and the foe)",
  stripped: "a foe or Wren lost a status or its Guard to a card (n: what it lost)",
  kept: "a card keeps tiers for the rest of the fight (n: the tiers; about: the card that keeps them)",
  honed: "a card gains tiers each time it fires, for the rest of the fight (n: the tiers a fire; about: that card)",
  toolsMarked: "the tools laid left their marks on their blocks (n: the marks, a tool's counted once; about: the Smith's Mark they are for)",
  rebuilt: "a wall or Cairn that broke or was thrown down comes back to the hand next turn (n: the tiers higher it comes back; about: the card)",
  counted: "what lies on the block a counting stone names fires more this Work (n: the times it fires; about: the stone and its block)",
  hunkered: "a card laid right of a Hunker Down gave Guard in place of firing (n: the Guard; about: that card and its block)",
  sentBack: "a foe that hit a wall went to the end of the line (n: 1; about: the wall and the foe)",
  barred: "a door is braced: who the noise woke comes in a turn later (n: 1)",
  thrown: "Cairns were thrown down and went to the discard pile (n: how many)",
  seamed: "the seam gained ore (n: the ore)",
  putBack: "ore dug this fight lies in the seam again, and is paid no more (n: the ore; about: the card and its block)",
  thawed: "frozen blocks thawed (n: how many)",
  wentOut: "the flaw of a Look for Flaws was gone with the last hit it was there for, and the card went to the discard pile (n: 1; about: the card and the block)",
  froze: "blocks left empty froze for her next turn (n: how many; about: the Freeze and Thaw)",
  sanded: "blocks were sanded for next turn (n: how many)",
  drilled: "a block was drilled for the fight (n: the Cracks each hit from it gives too; about: the card and the block)",
  gapped: "a card counted the empty blocks to its right, up to the next card (n: how many; about: the card and its block)",
  tilts: "a card that hits as the middle card is not the middle one, so it hit nobody (n: the cards on its left; about: the card and its block, `own.right` the cards on its right)",
  stayed: "cards stay in the hand for next turn (n: how many)",
  drew: "Wren draws more next turn (n: how many)",
  spent: "ore was spent from the pack (n: the ore)",
  short: "the pack held too little ore for what a card spends, so it did nothing (n: the ore the pack held; about: the card and its block)",
  healed: "Wren mended (n: the health)",
  behind: "a part of the foe's hit that follows comes from behind Wren, past her walls (n: how much, before her Guard; about: the foe)",
  revealed: "every foe's next move shows this turn (n: the foes)",
  lamped: "walls beside a Lamp Niche hold a light while they stand (n: the walls; about: the card that lit them)",
  again: "after the Work everything standing fires once more (n: the things that fire)",
  hushed: "the fight's noise fell (n: the noise)",
  turnsOn: "a foe she threw a bone hits the front foe in Wren's place (n: how hard; about: the foe who hits)",
  bridged: "a foe's hit fell into the gap of a burnt block, and struck neither Wren nor a wall (n: what it was for; about: the foe, the card that burnt the block, and the block)",
  gone: "a burnt block is gone, and the course has closed up over it (n: 1; about: the card that burnt it, and the block it was)",
  dropped: "the front foe drops down a hole, to stand in her next fight (n: the health it stands there with; about: the foe, the card and its block)",
  rolled: "a thing that rolls went on to its next block (n: the blocks it has gone so far; about: the thing, and the block it stands on now)",
  rolledOff: "a thing that rolls left the course by its end, and is about to hit every foe (n: what it hits each for; about: the thing, and the block it left)",
  // 2026-12-22, the foes' round.
  // 28 December 2026, keepsakes that act on the row (about: the keepsake).
  carried: "what is left of a hit that felled its foe hits the next one (n: what is left; about: the keepsake, that foe, and the card and its block)",
  strewn: "the Work passed a block with nothing on it, which gives Guard (n: the Guard; about: the keepsake and the block)",
  fed: "a fight was won before some of the laid cards had their turn, and they heal her (n: the cards; about: the keepsake)",
  guardKept: "Guard she had left stayed as her turn started (n: the Guard; about: the keepsake)",
  sign: "a foe did what its own rule does to something of Wren's (n: the number of it, or 1; about: the foe and the card or block, `own` the whole of it, `FoeSign`)",
  raised: "a card gained a tier for the rest of the run (n: the tiers; about: that card)",
  passedOn: "the Cracks of a foe that fell went on to another (n: how many; about: the card that passes them on, and the foe that has them now)",
  returned: "the King's cards laid this fight went back to him as it was won (n: how many)",
  landed: "a foe that fell joined the deck as a wall (n: its health; about: its card, and the block it lies on where one was free)",
  rose: "a felled foe's wall broke and it got up (n: the health it has; about: its card and the block it left)",
  // 2026-12-22, the events that are dug (course/digsite.ts), between fights.
  swung: "a block of an event's face broke, and the act heard it (n: the noise)",
  stirred: "sleepers beside the block opened an eye (n: how many)",
  woke: "a sleeper woke (n: 1)",
  fell: "loose stones came down on her (n: how many)",
  climbed: "she climbed back out of what she dug (n: the noise)",
} as const;
export type CourseEvent = keyof typeof COURSE_EVENTS;

/** The noise's public events, `{ e: "mech", by: "noise", ev, n }`. */
const NOISE_EVENTS = {
  marked: "the fight's noise passed a mark (n: the noise level now)",
  arrived: "who the noise woke came in (n: his level)",
  bone: "what sleeps here, or came for the noise, hits the front foe in Wren's place for the rest of the fight (n: how many times as hard)",
  forward: "who waited with the act's boss stepped in front of him in the middle of her Work (n: his level)",
  below: "a foe she dropped down a hole in the last fight stands in this one (n: the health it has)",
  neverCame: "the fight was won with this many woken and not in (n: how many)",
  waits: "a fight was won, and who was woken and not in went on to wait with the act's boss (n: how many)",
} as const;
export type NoiseEvent = keyof typeof NOISE_EVENTS;

// ---- the noise's state ------------------------------------------------------------------------------------------------

/** One on his way in: his kind, his level, and `due`, the turn at whose start he comes in at the latest (noise `comesNow`). */
export type Told = {
  readonly kind: string;
  readonly level: number;
  readonly due: number;
  /** The turn Brace the Door held him back in, once ever: he comes a turn after he would have. Absent: never held. */
  readonly held?: number;
  /** Health past its level's: what she dug on for (`Wait.more`). */
  readonly more?: number;
  /** The room he waited in (`WaitRoom`). Absent only in a fight saved while a mark still told its arrival. */
  readonly waited?: WaitRoom;
};

/** Where one waits for her (noise/waits.ts): with the act's boss, or in the next fight she walks into. */
export type WaitRoom = "boss" | "next";

/** One that waits for her in a room ahead: its kind, the level it was told at or has grown to, and its health past that level's (each dig on's). */
export type Wait = { readonly kind: string; readonly level: number; readonly more?: number };

/**
 * A foe she dropped down a hole (See You Downstairs, 2026-12-24), as he stands in her next fight: himself, never made part of
 * another who waits (`Wait`). `max`: his full health, `left` what he has of it. `level` and `rise`: those he came with, of one
 * the noise woke; 1 and 0 of any other.
 */
export type Down = { readonly kind: string; readonly level: number; readonly rise: number; readonly max: number; readonly left: number };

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
  /** Woken and not in, at this level: held at the door until the next turn starts, or the Work that woke him won. Null for none. */
  owed: number | null;
  /** Those on their way in: who waited in this room. */
  told: Told[];
  /** Arrivals that came this fight. */
  arrived: number;
};

/**
 * `run.mech.noise`: the act's count (2.10), in units, the act it counts, and who waits with that act's boss (`waits`) and
 * in the next fight's room (`next`; 2026-12-22, noise/waits.ts). All start again at each seam between acts. Absent: nobody.
 * `grew`, until the next fight is won: whom the last one's winning Work sent to the boss, by kind, and who waited there
 * before (null: nobody), so the page after it shows what became of him. `fight`: how loud the last fight won was, in
 * units, as it went on to the count, which dig on is priced by (2026-12-23; absent in a run saved before). `down`: whom she
 * dropped into the next fight's room, the front one first (2026-12-24).
 */
export type NoiseRun = { act: number; count: number; fight?: number; waits?: Wait; next?: Wait; down?: readonly Down[]; grew?: { readonly by: string; readonly was: Wait | null } };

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
  /** The most blocks a course holds (8.1). A3 r1 cap 1 (bold B8) removes the top: 0 is no top. */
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
  /**
   * Blows from behind (2026-12-23; course/behind.ts), by act, on Hard and at no boss: the turn of a fight they start on (0:
   * never), and the part of each blow that comes from there, from 0 to 1.
   */
  readonly behindFrom: readonly number[];
  readonly behindPart: readonly number[];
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
  /** On the meadow an unlit foe behind the front is "unread", its next move hidden, or the dark does nothing there ("none"; LN23 (2), F8). */
  readonly fellDark: "unread" | "none";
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
   * Ore a plain fight chosen on the map pays as it is won beyond what was dug, by place, in the place's metal: about one
   * raise at the forge (forge.ts `plainPay`). 0 pays none.
   */
  readonly plainOre: readonly number[];
  /** Dig on (2026-12-22; course/digon.ts): the ore each one gives, by place, and the most at one fight. */
  readonly digOnOre: readonly number[];
  readonly digOnMost: number;
  /** The health a dig on gives him who waits with the boss, by place, for each noise of that fight, the ore of her digs there counted. */
  readonly digOnHealth: readonly number[];
  /** Cards the course never lays: the forks' "never laid" control. Empty in play. */
  readonly dead: readonly string[];
  /**
   * How many times likelier a card reward brings a wall than another card of its rarity (2026-12-22): five of the fourteen
   * Walls cards a reward holds are walls, so a deck that wanted walls was offered what helps them two times in three.
   */
  readonly wallOffers: number;
  // ---- the roads (round 5, round 6, LN92; forks mason-blow and temper-step, 16.4) ----
  /** What the Fold gives for k, one and its counted walls: "rising" k(k+1)/2 (as decided), "square" k*k (arm fold-squares). */
  readonly foldShape: "rising" | "square";
  /** While a Fold stands, Topple hits for the walls' health times (1 + this times the walls thrown): 0 as decided (arm topple-fold: 1). */
  readonly toppleFold: number;
  /** The most walls a Topple throws down, the nearest to its left first. Absent: every one. Set under You Broke It, You Keep It (tuning.ts `courseTuning`). */
  readonly toppleWalls?: number;
  /** Temper's tiers a step, at its own metal (tiers.ts `stepsAt`): an edge fires that many higher, times what `temperShape` makes of the edges there. */
  readonly temperPer: Whole;
  /** Temper's steps for k edges counted (A4 r2, LN456): "rising" k(k+1)/2, "flat" k, "same" 1 however many (2026-12-23; standing.ts `temperStep`). */
  readonly temperShape: "rising" | "flat" | "same";
  /** 2026-12-23: the tiers Temper gives more for each Work it has stood, at its own metal. 0: the same at every Work. */
  readonly temperGrows: Whole;
  /** Temper rings in each Work it raises an edge, and in no other (as asked, 2026-12-23); false: only as it is set (arm quiet). */
  readonly temperRings: boolean;
  /**
   * The edges Temper counts (A4 r2, LN449, LN456: no card marks an edge any more, so Temper counts what stands on the
   * row): "every" edge; "raised", an edge of a metal above the starter's, raised at the forge or found raised (the bar
   * before A3 r2); "place", one at the place's own metal or better (arm bar-by-place). Read on measurement in the run's
   * results/A4/r2/p0/author-act-two.md.
   */
  readonly temperBar: "every" | "raised" | "place";
  /**
   * What Temper lifts in the Work it is set, k the edges it counts to its right (LN92 (4); LN74: a first-Work kill is
   * allowed, stays rare, and no rule forbids it): "fewer" one step fewer, rise(k - 1) (as decided, between the two
   * read); "waits" nothing (round 6; never); "whole" rise(k) (round 5; often).
   */
  readonly temperSet: "fewer" | "waits" | "whole";
  // ---- A3 r1, the pool's switches (synthesis section 2; LN167 R1). Defaults are each family's (ops/<family>.ts) ----
  /**
   * Cap 4 (LN167 R1: "every Temper counts" is a switch of its own beside `temperPer`): every Temper standing lifts the
   * edges, the lifts adding ("add"), or only the largest ("largest", the rule before the pool). Family `edges`.
   */
  readonly temperCopies: "add" | "largest";
  /** Cap 5: every Fold standing counts, mends and rings ("add"), or only the largest ("largest", before the pool). Family `walls`. */
  readonly foldCopies: "add" | "largest";
  /**
   * B12, the distinct-reward draw: one card more each turn for every this many different found cards in the deck as the
   * fight opens (a found card: not a starter kind), the first morning's included; 0 is off. The course's own draw.
   */
  readonly drawPerFound: number;
  /**
   * A3 r2 (bold R12; LN298, LN303): one block more on the course as a fight opens for every this many different found
   * cards in the deck, counted as `drawPerFound` counts them; 0 is off, as built until LN303's measure sets it.
   */
  readonly widthPerFound: number;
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
  /** The mark of a fight that wakes who sleeps by the seam, by act, the first act's first; each before it stirs him (2026-12-22). */
  readonly wakesAt: readonly number[];
  /** Noise of the act's count to a level (fork F10). */
  readonly actStep: number;
  /** The health a kind comes in at on Hard, at its first level, where that is not its own there (content/foes.ts): by the kind's id. */
  readonly hardHp?: Readonly<Record<string, number>>;
  /** Health an arrival gains for each level above the first, in basis points of its own. */
  readonly hpPerLevel: number;
  /** Rise an arrival gains for each level above the first: what each hit adds. */
  readonly hitPerLevel: number;
  /** The health she dug on for (`Wait.more`) that makes each of its hits 1 harder. */
  readonly moreAHit: number;
  /**
   * What a fight won adds to the act's count beside what it heard, in units (LN28; synthesis 2.10 and 12.1: each cell
   * opened is heard): `cell` for a plain fight, `cellHarder` for a harder one (its case's tier `elite`).
   */
  readonly cell: number;
  readonly cellHarder: number;
  /**
   * Fork won-fight (synthesis F3; LN36 (3)): "cancels", what the noise told never comes once the room is cleared (as
   * first decided); "comes", it all comes in at once as the room would be cleared, through the contract's `cleared`;
   * "waits" (2026-12-22, dig on), it goes on to the act's boss and comes in there.
   */
  readonly wonFight: "cancels" | "comes" | "waits";
  /** The turn of the boss's fight at whose start he who waits there comes in at the latest. */
  readonly waitTurn: number;
  /** He comes in sooner, in her Work too, once the boss is down to one part in so many of his health (2026-12-23): 2 is half. */
  readonly waitPart: number;
  /** Works in a row that bring no foe nearer to falling before the dark draws in (rule noise.draws-in). */
  readonly drawsInAfter: number;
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
