// The course's worth at a search's leaf (the contract's `value`), in the leaf's unit: one point of Wren's health. Sized
// as docs/yard/harness/X4-contract.md says, from the game's own rules and never fitted to a win rate: the ore dug
// at what the forge turns it into, and what stands at what it yields past the leaf, less the blocks it holds. Nothing
// the leaf already counts: a wall's health against the coming hit is in the leaf's HP after the foes' turn. Checked by
// behaviour (test/players.test.ts), never by a win rate. Owned by the T4 unit "player" (round 4).
//
// Sizes of the player, not rules (synthesis 6.1, 16.0 item 8, 16.1 item 5; LN64, LN89, LN90, LN92 (5)). Each is a
// field of `Leaf`, so a break's test can plant a leaf with one of them off:
//   - round 3's mend (`STAND_CAP`), which caps what stands so a row that hits harder never lowers the leaf;
//   - round 4's term for Drive Home's count (`DRIVE_TERM`), which pays for a Cairn standing that a later Drive Home counts;
//   - round 5's terms for the other two roads (`FOLD_TERM`, `TEMPER_TERM`; `synthesis/r5/probe.patch`), which pay for a
//     wall standing that a Fold still in the deck will read, and for a Temper standing while the deck holds edges it counts;
//   - round 6's two (`WAVE_TERM`, `ROAD_BONUS`; `synthesis/r6/README.md`): a written wave still to come is priced as
//     foes in the room, and each road's kind and scaler standing is worth a little more, outside the mend's cap, but
//     only while the road's other half is in the deck (the T3 r6 referee's finding 7; LN90);
//   - where a Cairn stands (`CAIRN_PLACE`; LN89, LN90): its tier for the cards to its right is priced again outside
//     the mend's cap, so a Cairn laid first is worth more than one laid last even where the cap holds what stands flat;
//   - what the foes' own questions hold against her (`FOES_TERM`; 2026-12-22): a card carried off, a block gone or shut,
//     a stone, the lights in a sack, the foes a Mender can still get up.

import type { CardUid, Difficulty, EncSim, EnemyDef, Game, RunState } from "../../../../packages/core/src/index.ts";
import { caseHere, enemyMaxHp, starterTier } from "../../../../packages/core/src/index.ts";
import type { Built, CourseCardData, CourseOp, CourseState, CourseTuning, FeedKind, Place, Road, Tier, Who } from "../types.ts";
import { PLACES, placeIndex } from "../types.ts";
import type { OneMore } from "../noise/index.ts";
import { arrivalCost, turnedTimes } from "../noise/index.ts";
import { cardData, frontOf, isNight, metalOf, widthOf } from "./data.ts";
import { counted, driveTimes, foldGives, perCount, temperTiers } from "./standing.ts";
import { moveHit } from "./foes/hits.ts";
import { closedUp } from "./foes/gaps.ts";
import { drawLength } from "./foes/holds.ts";
import { oreCarried } from "./foes/noonman.ts";
import { foesOwn, shutBlocks, worksLeft } from "./foes/index.ts";
import { cairnStands, countAtLeaf, fedCount, feedWeight, freeBeside, freeLeft, freeRight, guardsNow, heapOn, isLight, isOtherWall, lightStands, onCourse, rise, works as isWorking } from "./ops/counts.ts";
import { keptData } from "./keepsakes.ts";
import { lodeTerm } from "./ops/dig.ts";
import { isPoolOp, poolWorth } from "./ops/index.ts";
import { revealed } from "./ops/lights.ts";
import { rollOf, rollsLeft } from "./ops/roll.ts";
import { behindHits, guardKept, handStays } from "./ops/row.ts";
import { thawGives } from "./ops/blocks.ts";
import { statusAtLeaf } from "./ops/status.ts";
import { STATUS_ID } from "../../content/statuses.ts";
import { courseTuning } from "./tuning.ts";
import { magnitudeAt, sizeAt, stepsAt } from "./tiers.ts";

/** The leaf's price of one point of a foe's health, in Wren's (packages/sim/src/eval.ts `EVAL_WEIGHTS.enemyHp`). */
export const FOE_HP = 0.6;
/** The leaf's price of a foe in the room past its health (packages/sim/src/eval.ts `EVAL_WEIGHTS.enemyAlive`). */
const FOE_ALIVE = 4;
/** An act as the mechanic's simulation plays it: seven fights (sim.ts `FIGHTS` by place), about four turns a fight (19.2). */
const FIGHTS_AN_ACT = 7;
const TURNS_A_FIGHT = 4;
/** The most turns ahead what stands is priced over (the simulation's leaf: six). */
const HORIZON = 6;
/** What a light is worth where it shows intents and does no more (the meadow and the King's Country): a share of the foes' hits (the simulation's leaf). */
const READ = 0.15;
// A3 r1 cap 8 (2026-12-12; synthesis section 2 and bold B7: "The leaf's EDGES_A_WORK 2 and WORKED_A_ROW 3: the course's
// length"): Temper's term no longer counts at most two edges a Work and prices its lift at three edges. It reads the
// edges and the counted edges a hand holds, each at most the blocks to the Temper's right (`temperRoom`).

/**
 * Round 3's mend (synthesis 6.1, 13.12; `synthesis/r3/probe.patch` `standCap`): what stands, with the terms below, is
 * worth at most this share of the foes' health at the leaf's price. A hit then lowers the cap by less than the leaf
 * gains for it, so a row that hits harder never pays less (the balance read's finding 9: behind a strong wall the
 * searching player laid nothing, an empty row valued above a row that hit).
 */
export const STAND_CAP = 0.5;

/**
 * Round 4's term for Drive Home's count, at a quarter weight (synthesis 6.1, 13.13; `synthesis/r4/probe.patch`
 * `driveLeaf`): the Cairns standing are worth what they add to a Drive Home's hits over Drive Home alone (standing.ts
 * `rise`: 1, 3, 6 sizes for one, two, three Cairns), over the turns the fight has left, at the share of turns the deck
 * draws one. At a half the shipped expert's Act 1 fell, and at the whole both shipped players' did; with the mend the
 * meadow's first minute held at every weight (13.13).
 */
export const DRIVE_TERM = 0.25;

/**
 * Round 5's term for the Fold's count (synthesis 6.1's round 5 table; `synthesis/r5/probe.patch`, `routeTerm` under
 * "walls"): the drystone walls standing while a Fold is still in the deck are worth what they will add to it once it
 * stands (what the cards laid next to them give them, struck at the front foe), over the turns the fight has left, at the
 * share of turns the deck draws a Fold, at a quarter weight.
 */
export const FOLD_TERM = 0.25;

/** The share of the free blocks next to walls a Work lays a card on (2026-12-22): the rest go to a wide card, or to none. */
const FOLD_LAID = 0.75;

/**
 * Round 5's term for Temper (`synthesis/r5/probe.patch`, `4 * routeTerm` under "chisels"): a Temper standing beside the
 * course is worth one row's lift on the edges a Work lays, at the share of turns the deck draws an edge Temper counts,
 * over the turns the fight has left. With no such edge in the deck it is worth nothing (16.0 item 8).
 */
export const TEMPER_TERM = 1;

/**
 * Round 6's wave term (synthesis 13.15; `synthesis/r6/README.md`, `T3R6_WAVETERM=1`): a written wave still to come is
 * priced as its foes already in the room, at their health and their place in it. Without it the player, safe behind a
 * wall, left the last eel of "Out of the Lake" standing for sixty Works, since the eel its fall brings in costs more at
 * the leaf than one that never comes (the chassis's leaf prices a wave only by its turn, and this one has none). A4 r1
 * (the integrator, 2026-12-18): the pack states the chassis's `roomWaves` too, which prices the same wave at the
 * chassis's leaf; with this term alone the strongest player still held the last crawler of Crawlers' first wave for 100
 * turns on Hard run seed 1000773.
 */
export const WAVE_TERM = 1;

/**
 * Round 6's road term (synthesis 13.15; `synthesis/r6/README.md`, `T3R6_ROADBONUS=15`): each thing of a road's kind
 * standing on the course (a Cairn, a drystone wall) is worth this much more, and a road's scaler standing (a Fold, a
 * Temper) twice it, outside the mend's cap. Without it the player left the Fold and two walls in hand at the
 * Lamp-eaters, whose hits pass walls, and died on the third Work. A thing is paid only while its road's other half is
 * in the deck: a wall while the deck holds a Fold, a Cairn while it holds a Drive Home, a Fold while it holds a wall, a
 * Temper while it holds an edge Temper counts (the T3 r6 referee's finding 7: the probe paid for walls no Fold read; LN90).
 */
export const ROAD_BONUS = 15;

/**
 * Where a Cairn stands (LN89, LN90; the T3 r6 referee's finding 4): what a thing standing that raises the cards after
 * it (a Cairn, a Hone) gives the blocks it reaches at one Work is paid again, at this weight, outside the mend's cap.
 * Inside the cap the leaf is blind to it whenever the cap holds: with two Cairns standing and a Drive Home that fells
 * the front foe either way, Drive Home then a Cairn on the last block was worth what a Cairn then Drive Home was, and
 * the search took the first it found. It reads no foe's health, so a hit never lowers it.
 */
export const CAIRN_PLACE = 1;

/**
 * The health a wall standing holds past what its own tier builds it with (T5 r9 looker-rules R1; LN90), outside the
 * mend's cap, at this weight a point. Staircase laid before a wall builds it a tier up, with more health; the wall
 * mends at its own tier after, so that health is the whole difference, and the leaf, which counts a wall's health only
 * against the coming hit, priced "Cairn, Grain, wall, Pick" and "Cairn, wall, Grain, Pick" alike (53.8 and 53.8). Like
 * `CAIRN_PLACE` it reads no foe, so a hit never lowers it, and it only orders rows the leaf otherwise prices alike: a
 * wall built at its own tier holds nothing past it, so no wall is laid for the term (a term on all of a wall's health,
 * at a tenth or a hundredth, built walls no Fold reads and laid a Fold as filler).
 */
export const WALL_HOLD = 0.01;

/**
 * A3 r1's pool terms (the integrator, 2026-12-12, from the parts' probes; LN90: a measure is untrusted while its player
 * misses the play), each outside the mend's cap and read while nothing stands too: the foes' Cracks and Wren's Rise
 * (P-quarry `statusAtLeaf`); the lode's count to come at a quarter weight (P-lode `lodeTerm`, its probe's weight); a
 * light set while the deck holds Light the Room, and the reverse, as each road's kind and scaler are (P-lamplight); a
 * fight whose moves Night Eyes shows, priced as a light's reading is (P-lamplight's theory); and what the row's run
 * cards buy (P-neutral's probe): a block more on the course is a card's hit for three turns, a frozen block a card's hit
 * lost, a raise Keld owes and the pack's ore their price in ore; the ore put in the pack beside the dig (P-lode); and a
 * tier a card keeps for the fight (Hone; P-edge).
 */
const LODE_TERM = 0.25;

/** A block the course gained in the fight (Set a Prop) is worth a card's hit for this many turns (P-neutral's probe). */
const WIDER_TURNS = 3;

/**
 * The cards round (2026-12-22; LN90): what this turn leaves for the next, which the leaf priced at nothing. A card that
 * stays in the hand (Set Aside, Deep Pocket) is one more to choose three or four from, at this share of a card's hit, and a
 * tier it keeps is certain in that hand, not the deck's share of it. A sanded block (Salt the Ice) is its tiers on
 * whichever card is laid there, at the share of the cards laid whose number a tier moves.
 */
export const STAY_TERM = 0.2;
export const SAND_TERM = 0.6;

/**
 * The Guard that stays for her next turn (28 December 2026: Tortoise's all, a Standing Stone's half), at this weight a
 * point, for she gains some every turn as it is. No more of it counts than this many of a card's hits come to, about a turn
 * of the foes' there. It reads no foe, so no hit on one is ever worth less for it.
 */
export const GUARD_STAYS_TERM = 0.5;
const GUARD_STAYS_HITS = 4;

/** What lies on the blocks for the turns to come (2026-12-24, ops/blocks.ts) is worth at most this share of the foes' health, so no row that leaves something there is ever worth more than the hits. */
export const LIES_CAP = 0.25;

/**
 * The foes' round (2026-12-22; LN90): what a foe's own question holds against her past the leaf, at this weight. Each is
 * a price the leaf has already, read the other way (`foesHold`).
 */
export const FOES_TERM = 1;

/** The leaf's sizes. The module's are `LEAF`; a planted copy (a break's test) sets them otherwise. */
export type Leaf = {
  /** `STAND_CAP`; `Infinity` is no cap (the leaf as round 2 built it). */
  readonly standCap: number;
  readonly driveTerm: number;
  readonly foldTerm: number;
  readonly temperTerm: number;
  readonly waveTerm: number;
  /** `ROAD_BONUS` for each road; 0 is a leaf blind to that road's kind and scaler standing. */
  readonly roadBonus: Readonly<Record<Road, number>>;
  readonly cairnPlace: number;
  /** `WALL_HOLD`; 0 is a leaf that prices a wall's health against the coming hit alone. */
  readonly wallHold: number;
  /** `LODE_TERM`; 0 is a leaf blind to the lode's count to come. */
  readonly lodeTerm: number;
  /** `FOES_TERM`; 0 is a leaf blind to what the foes hold against her. */
  readonly foesTerm: number;
};
export const LEAF: Leaf = {
  standCap: STAND_CAP,
  driveTerm: DRIVE_TERM,
  foldTerm: FOLD_TERM,
  temperTerm: TEMPER_TERM,
  waveTerm: WAVE_TERM,
  roadBonus: { cairn: ROAD_BONUS, mason: ROAD_BONUS, edge: ROAD_BONUS },
  cairnPlace: CAIRN_PLACE,
  wallHold: WALL_HOLD,
  lodeTerm: LODE_TERM,
  foesTerm: FOES_TERM,
};

/** The tier a place's own cards fire at as the act opens: stone on the meadow, bluesilver in the caves, lake-iron in the King's Country. */
const placeTier = (place: Place): number => placeIndex(place) + 1;

/**
 * HP an ore is worth (4.2): the forge raises one card one tier for the place's `forgeOre`; a tier adds the ladder's
 * step at the place's metal to the card's hit each time it is drawn over the fights the act has left (half an act on
 * average), at the leaf's price of a foe's health.
 */
function orePrice(game: Game, run: RunState, place: Place, t: CourseTuning = courseTuning(game)): number {
  const pi = placeIndex(place);
  const metal = t.seamMetal[pi]!;
  const step = magnitudeAt(t, metal) - magnitudeAt(t, metal - 1);
  const hand = t.draw === "over" ? t.lengths[pi]! + t.drawOver : t.drawFixed;
  const deck = Math.max(1, Object.keys(run.deck).length);
  const draws = (FIGHTS_AN_ACT / 2) * TURNS_A_FIGHT * Math.min(1, hand / deck);
  return (step * draws * FOE_HP) / Math.max(1, t.forgeOre[pi]!);
}

/**
 * What each health of him who waits with the act's boss is worth between fights. 2026-12-22: eleven decks at the Great Tor's
 * door on Hard lost 9 health more to one of 116 than to nobody, and 19 to one of 256, about 0.08 for each; and twice that is
 * the price, since it is the run that ends there and not the health alone: at 0.08 the test player dug on six times before the
 * Tor, who then ended 95 of 283 runs in place of 35 of 277.
 */
const WAIT_HP = 0.16;
/** What each harder hit of his is worth beside it: he strikes about three times before a deck fells him (2026-12-23, reckoned and not counted). */
const WAIT_HIT = 3;

/** What digging on is worth between fights (course/digon.ts), in health: its ore's, less what the one who waits has more for it. */
export function digOnWorth(game: Game, run: RunState, d: { readonly ore: number; readonly more: OneMore }): number {
  const place = PLACES[Math.min(Math.max(run.act, 1), PLACES.length) - 1]!;
  const { who, was } = d.more;
  return d.ore * orePrice(game, run, place) - WAIT_HP * (who.hp - (was?.hp ?? 0)) - WAIT_HIT * (who.rise - (was?.rise ?? 0));
}

/** The ore the pack will be paid for this fight as it stands: all of it by the ore; under "whole" the seam's share dug. */
function orePaid(c: CourseState, t: CourseTuning): number {
  // The integrator (2026-12-12; P-lode's open 2): the ore put in the pack beside what was dug (Ore Cart's, Lucky Find's
  // `extra`) is paid at the close as the rest is (index.ts `paid`).
  // 2026-12-22: what a Digger carries is hers when it falls, and a fight won has felled it.
  const extra = (c.extra ?? 0) + oreCarried(c.foes) - (c.burnt ?? 0) - (c.putBack ?? 0);
  if (t.seamPays === "by-ore" || c.seam.ore === 0) return c.dug + c.loose + extra;
  return c.loose + extra + (c.seam.start === 0 ? 0 : (c.dug * c.dug) / c.seam.start);
}

/** A foe's hits a turn on average over its pattern's moves (`moveHit`), on Hard at Hard's sizes. */
function meanHit(def: EnemyDef | undefined, difficulty: Difficulty): number {
  if (def === undefined) return 0;
  const moves = def.pattern.actions;
  return moves.reduce((sum, a) => sum + moveHit(a, difficulty), 0) / moves.length;
}

/**
 * The written waves still to come, priced as their foes in the room (round 6's wave term): each foe at its health and
 * its place in the room, at the leaf's prices. A foe a flag keeps out of its wave is not counted. Its health is the
 * run's own (2026-12-22): at Regular's on Hard, where foes hold more, ending a wave cost the leaf what the next holds
 * besides, and the player stood twelve turns with Picks in hand before a Crawler at 4 health.
 */
function wavesToCome(es: EncSim): number {
  const def = caseHere(es);
  let v = 0;
  es.enc.waves.forEach((w, i) => {
    if (w.came > 0) return;
    for (const slot of def.waves[i]?.enemies ?? []) {
      if (slot.ifFlag !== undefined && !es.run.flags.includes(slot.ifFlag)) continue;
      const foe = es.game.content.enemies[slot.enemy];
      v += FOE_HP * (foe === undefined ? 0 : enemyMaxHp(es.game, es.run, foe)) + FOE_ALIVE;
    }
  });
  return v;
}

export type Board = {
  readonly foes: number;
  readonly night: number;
  /** The foes' hits a turn. */
  readonly threat: number;
  /** M and a tier's step at the place's own tier. */
  readonly m: number;
  readonly step: number;
  readonly ore: number;
  /** The Cracks on the front foe now (2026-12-22: Rock Breaker's hits read them). Absent: none. */
  readonly cracks?: number;
};

type FoldOp = Extract<CourseOp, { readonly op: "foldMend" }>;

/** Ring Wall's op on a card, if it has one. */
const foldOf = (d: CourseCardData): FoldOp | undefined => d.ops.find((o): o is FoldOp => o.op === "foldMend");

const targets = (who: Who, b: Board): number => (who === "front" || who === "farthest" ? Math.min(1, b.foes) : who === "night" ? b.night : b.foes);

/** What the leaf reads besides the board: each card's data, and the one Fold that counts (the largest; 2.4). */
export type Reading = {
  readonly c: CourseState;
  readonly t: CourseTuning;
  readonly b: Board;
  readonly data: (card: string) => CourseCardData;
  readonly fold: Built | null;
};

/** The blocks a word reaches from where a thing stands (2.4; work.ts `reach`): next is the block after its last, block 1 from beside the course, if the course has one. */
function reached(where: "next" | "right", thing: Built, len: number): number {
  const after = Math.max(0, len - Math.max(0, thing.at + thing.width));
  return where === "next" ? Math.min(1, after) : after;
}

/**
 * The blocks a Temper lifts edges in (A3 r1 B1): those to its right on its block, every block from beside the course,
 * less the blocks a thing standing holds, where no edge can be laid. `nextAlone`: a deal's Temper, which lifts the next card.
 */
function temperRoom(thing: Built, c: CourseState, nextAlone: boolean): number {
  const from = thing.at < 0 ? 0 : thing.at + thing.width;
  const to = nextAlone ? Math.min(c.len, from + 1) : c.len;
  let n = 0;
  for (let x = from; x < to; x++) if (!c.built.some((b) => b !== thing && b.at >= 0 && b.at <= x && x < b.at + b.width)) n++;
  return n;
}

/** M at a tier that may be a part of one (the leaf's expected tiers): between the two tiers on either side, by the part. */
function magnitudeBetween(t: CourseTuning, tier: number): number {
  const low = Math.floor(tier);
  return magnitudeAt(t, low) + (tier - low) * (magnitudeAt(t, low + 1) - magnitudeAt(t, low));
}

/**
 * How many times a Work's laid cards mend a wall under a Fold, and have one hit (work.ts `liftWalls`): the walls with a
 * free block to their left, and to their right, at `FOLD_LAID`.
 */
function givenAt(r: Reading): { readonly mends: number; readonly hits: number } {
  const walls = r.c.built.filter((x) => onCourse(x) && r.data(x.card).wall !== undefined);
  return { mends: FOLD_LAID * walls.filter((w) => freeLeft(r.c, w)).length, hits: FOLD_LAID * walls.filter((w) => freeRight(r.c, w)).length };
}

/**
 * HP a standing Fold yields at one Work (2.4): `foldGives` times its M for each card laid next to a wall, struck at `who`
 * from its right and held against the coming hits from its left. A3 r1 cap 5: under `foldCopies` "add" every Fold standing
 * yields its own.
 */
function foldYield(r: Reading, fold: Built, op: FoldOp): number {
  const { mends, hits } = givenAt(r);
  const each = foldGives(op, r.c, r.data, r.t, fold) * magnitudeAt(r.t, fold.tier);
  return (op.who === null ? 0 : FOE_HP * hits * each * targets(op.who, r.b)) + Math.min(mends * each, r.b.threat);
}

/** Whether a Fold yields at the leaf: the one the reading names, or under `foldCopies` "add" every Fold standing (A3 r1 cap 5). */
const foldYields = (r: Reading, thing: Built): boolean => r.fold === thing || (r.t.foldCopies === "add" && cairnStands(thing));

/** HP one op of a standing thing yields at one Work, with the thing's own number `n` and its tier. */
function opYield(op: CourseOp, n: number, thing: Built, r: Reading): number {
  const { c, t, b } = r;
  // A3 r1: a pool op's worth is its family's (ops/index.ts).
  if (isPoolOp(op)) return poolWorth(op, n, thing, r);
  switch (op.op) {
    case "hit":
      return FOE_HP * sizeAt(t, op.size, thing.tier) * targets(op.who, b);
    // No card that stands holds it: read for one a foe carries (`fireOver`), at its hits by what stands.
    case "hitStanding":
      return FOE_HP * sizeAt(t, op.size, thing.tier) * driveTimes(op, c, r.data) * targets(op.who, b);
    // A3 r1 S15b: `per` may be a Size at the thing's tier, and every count is read by ops/counts.ts.
    case "hitPer":
      return FOE_HP * perCount(op, countAtLeaf(c, r.data, op.count, n), typeof op.per === "number" ? op.per : sizeAt(t, op.per, thing.tier)) * targets(op.who, b);
    case "guard":
      return Math.min(sizeAt(t, op.size, thing.tier), b.threat);
    case "tier":
      return FOE_HP * stepsAt(op.n, thing.tier) * b.step * reached(op.at, thing, c.len);
    case "twice":
      return FOE_HP * b.m * reached(op.at, thing, c.len);
    // Temper's worth is its term (below): what it lifts depends on the edges a Work lays, not on its number.
    case "edgeTier":
      return 0;
    case "foldMend":
      return foldYields(r, thing) ? foldYield(r, thing, op) : 0;
    case "loose":
      return stepsAt(op.n, thing.tier) * b.ore;
    // Priced once for whatever lights, foe by foe (`lightWorth`).
    case "light":
    case "oreHits":
    case "widen":
    case "muffle":
    case "topple":
    case "stone":
      return 0;
  }
}

/**
 * What a light standing is worth over the Works the fight has left (2.11): at each Work, a share of the hits of each foe
 * it reaches (on the meadow the foes behind the front and in the King's Country every foe, whose move it shows; in the caves
 * each night thing, which it settles), and for each foe never more than that foe's fall
 * is worth at the leaf (its health and its place in the room, the chassis's prices). 2026-12-12, A2 (LN86, LN90): priced
 * by the hits of the foes alive with no such bound, a light made a foe's fall cost the leaf more than it gave, so every
 * pilot held a Chisel that would fell the last wolf behind the Great Tor (a Lampstone beside the course, the wolf at 5
 * health: the leaf 45.6 laying no Chisel, 38.6 felling it).
 */
function lightWorth(es: EncSim, c: CourseState, t: CourseTuning, works: number): number {
  const front = frontOf(es);
  let v = 0;
  for (const e of es.enc.enemies) {
    const hit = meanHit(es.game.content.enemies[e.enemy], es.run.difficulty);
    const perWork =
      c.place === "salt" ? (isNight(es.game, e.enemy) ? t.ravenous : 0) : c.place === "fell" && e.uid === front ? 0 : READ * hit;
    v += Math.min(perWork * works, FOE_HP * (e.hp + e.block / 2) + FOE_ALIVE);
  }
  return v;
}

/** HP a built thing yields at one Work with its number at `n`, less the blocks it holds (each a card's hit it could have held). */
function workYield(r: Reading, thing: Built, n: number): number {
  const data = r.data(thing.card);
  let y = 0;
  for (const op of data.ops) y += opYield(op, n, thing, r);
  // A wall's mend meets the coming hits; A3 r1 S16: one that `guards` gives that much Guard too (Rampart), both met
  // only up to the hits that come. Beside the blocks it is no wall (ops/counts.ts `besideBlocks`).
  if (data.wall !== undefined && thing.at >= 0) y += Math.min(sizeAt(r.t, data.wall.mend, thing.tier) * (guardsNow(r.c, r.data, thing) ? 2 : 1), r.b.threat);
  return y - thing.width * FOE_HP * r.b.m;
}

/** The cards of the run's deck that stand on the course now, by uid. */
const builtUids = (c: CourseState): ReadonlySet<number> => new Set(c.built.map((x) => x.uid));

/** The hand a Work draws at this course's length. */
const handSize = (c: CourseState, t: CourseTuning): number => (t.draw === "over" ? drawLength(c) + t.drawOver : t.drawFixed);

/**
 * How many of the cards `pick` names that are not standing a turn's hand holds: their copies times the hand over the
 * cards that cycle (the deck less what is built, which waits in the exhausted pile while it stands).
 */
function drawn(es: EncSim, c: CourseState, t: CourseTuning, pick: (d: CourseCardData, tier: number) => boolean): number {
  const deck = Object.values(es.run.deck);
  const up = builtUids(c);
  const n = deck.filter((d) => {
    if (up.has(d.uid)) return false;
    const cd = cardData(es.game, d.card);
    return cd !== null && pick(cd, d.tier);
  }).length;
  return (n * handSize(c, t)) / Math.max(1, deck.length - c.built.length);
}

/** The share of turns the deck draws one of the cards `pick` names that are not standing. */
const drawShare = (es: EncSim, c: CourseState, t: CourseTuning, pick: (d: CourseCardData, tier: number) => boolean): number => Math.min(1, drawn(es, c, t, pick));

/** Whether the deck holds a card `pick` names, standing or not. */
function deckHolds(es: EncSim, pick: (d: CourseCardData, tier: number) => boolean): boolean {
  return Object.values(es.run.deck).some((d) => {
    const cd = cardData(es.game, d.card);
    return cd !== null && pick(cd, d.tier);
  });
}

/** A road's scaler op that counts `kind` (Drive Home's `hitStanding`, the Fold's `foldMend`). */
const countsKind = (d: CourseCardData, kind: FeedKind): boolean => d.ops.some((o) => (o.op === "hitStanding" || o.op === "foldMend") && o.count === kind);

/** The road whose scaler counts a fed kind: the Cairn's is Drive Home's (`cairn`), a drystone wall's the Fold's (`mason`). */
const roadOfKind = (kind: FeedKind): Road => (kind === "cairn" ? "cairn" : "mason");

/**
 * The course's `value`: its state in this fight in HP at a search's leaf. Reads, and writes nothing. `oreShare` prices
 * the ore paid at that share of what the forge makes of it: 1 in the module; fork dig-price's policies are players
 * that price it otherwise (players/forks.ts), the rules unchanged. `leaf` is the module's `LEAF` but in a break's test.
 */
/** A card that lifts the cards by the lights lit (Light the Room's `tierPer`). */
const readsLights = (cd: CourseCardData): boolean => cd.ops.some((o) => o.op === "tierPer" && o.count === "light");

/** The hit a card makes for the ore beyond the seam's own (Burst the Vein), if it makes one. */
const burstOp = (cd: CourseCardData | null) => cd?.ops.find((o): o is Extract<CourseOp, { readonly op: "hitPer" }> => o.op === "hitPer" && o.count === "oreBeyond");
/** The ore a card shakes loose itself each time it fires, at `tier`: a Burst's own counts in its hit. */
const looseOf = (cd: CourseCardData | null, tier: Tier): number => (cd?.ops ?? []).reduce((n, o) => (o.op === "loose" ? n + stepsAt(o.n, tier) : n), 0);

/** The ops that take a foe's health. */
export const HITS: ReadonlySet<CourseOp["op"]> = new Set(["hit", "hits", "hitPer", "hitStanding", "hitStatus", "hitLost", "balance", "topple", "robWalls", "stone", "oreHits", "cairnfall", "roll"]);

/** Whether the card of deck uid `uid` takes a foe's health when it fires (a Pick, Drive Home), so a tier it keeps lifts a hit. */
function hitsAFoe(es: EncSim, uid: string, data: (card: string) => CourseCardData): boolean {
  const card = es.run.deck[Number(uid) as CardUid]?.card;
  return card !== undefined && data(card).ops.some((o) => HITS.has(o.op));
}

/** The pack's ore and the raises Keld owes for nothing (the run's `mech.course`). */
function runOre(es: EncSim): { readonly ore: number; readonly free: number } {
  const r = (es.run.mech?.["course"] ?? null) as { readonly ore?: Readonly<Record<string, number>>; readonly free?: number } | null;
  return { ore: Object.values(r?.ore ?? {}).reduce((a, n) => a + n, 0), free: r?.free ?? 0 };
}

/** What the pack's ore and the raises Keld owes are worth at the leaf, `orePrice` an ore: the run carries them out of any fight. */
function packWorth(es: EncSim, c: CourseState, t: CourseTuning, orePrice: number): number {
  const run = runOre(es);
  const metal = t.seamMetal[placeIndex(c.place)]!;
  const forge = t.forgeOre[Math.max(0, t.seamMetal.findIndex((x) => x >= metal))] ?? t.forgeOre.at(-1)!;
  return orePrice * (run.ore + (run.free + (c.freeRaise === true ? 1 : 0)) * forge);
}

/** The course's length as her next turn starts: the blocks owed her come back with it (`CourseState.back`). */
const lengthOwed = (c: CourseState): number => c.len + (c.back ?? 0);

/**
 * The turns the fight has left: the foes' health over a turn's rough work (the simulation's leaf: 0.7 of a course of the
 * place's cards). A block a foe carries off adds none, or what stands would be worth more for its loss.
 */
const turnsLeft = (c: CourseState, t: CourseTuning, foeHp: number, m: number): number => Math.min(HORIZON, foeHp / Math.max(1, 0.7 * Math.max(c.len, t.lengths[placeIndex(c.place)]!) * m));

/** The pool's terms (`LODE_TERM`'s note): read whether or not anything stands. `orePrice` is the leaf's price of an ore. */
function poolTerms(es: EncSim, c: CourseState, t: CourseTuning, orePrice: number, data: (card: string) => CourseCardData, leaf: Leaf): number {
  const pi = placeIndex(c.place);
  let v = statusAtLeaf(es) + packWorth(es, c, t, orePrice);
  if (es.enc.outcome !== null || es.enc.enemies.length === 0) return v;
  const m = magnitudeAt(t, placeTier(c.place));
  let foeHp = 0;
  for (const e of es.enc.enemies) foeHp += e.hp + e.block / 2;
  const horizon = turnsLeft(c, t, foeHp, m);
  v += Math.max(0, lengthOwed(c) - t.lengths[pi]!) * WIDER_TURNS * FOE_HP * m - c.rime.n * FOE_HP * m;
  const burst = drawShare(es, c, t, (cd) => burstOp(cd) !== undefined);
  if (leaf.lodeTerm > 0 && burst > 0) {
    const cd = Object.values(es.run.deck).map((d) => cardData(es.game, d.card)).find((d) => burstOp(d) !== undefined)!;
    const op = burstOp(cd)!;
    const tier = placeTier(c.place);
    const per = typeof op.per === "number" ? op.per : sizeAt(t, op.per, tier);
    const own = looseOf(cd, tier);
    v += leaf.lodeTerm * lodeTerm(c, t, data, { foes: es.enc.enemies.length, deals: (n) => perCount(op, n + own, per) }, burst, horizon);
  }
  if (revealed(c) && !c.litAlways && !c.built.some((x) => isLight(data(x.card)) || lightStands(x, data))) v += lightWorth(es, c, t, horizon);
  // A tier a card keeps for the fight (Hone, S15 `tierKeep`; P-edge's join 5.4, LN90): the place's step on its hit each
  // turn the fight has left that the deck draws it. The A3 r1 fixer (2026-12-12; fights.every-fight-ends): only a card
  // that hits is paid a hit's step. Paid on any card, the searching player honed a wall at every Work and never struck:
  // the wall's mend outgrew the foes and 38 of 500 Regular runs stalled 100 turns in a fight (the census's T2, dev seeds).
  const step = magnitudeAt(t, placeTier(c.place) + 1) - m;
  const share = Math.min(1, handSize(c, t) / Math.max(1, Object.keys(es.run.deck).length - c.built.length));
  const kept = Object.entries(c.kept ?? {}).reduce((a, [uid, k]) => (hitsAFoe(es, uid, data) ? a + k : a), 0);
  const honed = Object.entries(c.honed ?? {}).reduce((a, [uid, k]) => (hitsAFoe(es, uid, data) ? a + k : a), 0);
  const up = c.edgeUp ?? 0;
  const marks = Object.values(c.marks ?? {}).sort((a, b) => b - a);
  if (kept > 0 || honed > 0 || up > 0 || marks.length > 0) {
    const cycling = Math.max(1, Object.keys(es.run.deck).length - c.built.length);
    // 2026-12-22: a honed card's fires each a tier over the one before, so half the square of the fires left; and what every
    // edge keeps, and the marks on the blocks, on the edges a turn's hand holds, laid where the most marks are.
    const fires = horizon * share;
    const edges = Math.min(c.len, (handSize(c, t) * Object.values(es.run.deck).filter((x) => data(x.card).kind === "edge").length) / cycling);
    v += step * FOE_HP * (kept * fires + (honed * fires * fires) / 2 + (up * edges + marks.reduce((a, n, i) => a + n * Math.min(1, Math.max(0, edges - i)), 0)) * horizon);
  }
  // Get Behind the Wall (2026-12-22): the Guard left hits the front foe before Wren's next Work.
  let front = es.enc.enemies[0]!.hp + es.enc.enemies[0]!.block;
  for (const h of behindHits(c)) {
    v += FOE_HP * Math.min(front, h.amount);
    front -= Math.min(front, h.amount);
  }
  // What this turn leaves for the next (`GUARD_STAYS_TERM`, `STAY_TERM`, `SAND_TERM`).
  v += GUARD_STAYS_TERM * Math.min(GUARD_STAYS_HITS * m, guardKept(c, data, es.enc.player.block, es.run.relics));
  for (const uid of handStays(c)) v += FOE_HP * (STAY_TERM * m + (hitsAFoe(es, String(uid), data) ? (c.kept?.[String(uid)] ?? 0) * step * (1 - share) : 0));
  for (const n of Object.values(c.sand ?? {})) v += SAND_TERM * FOE_HP * (magnitudeAt(t, placeTier(c.place) + n) - m);
  // A drilled hole gives its Cracks to one hit a turn, and those take health in every turn after it.
  const drilled = Object.values(c.holes ?? {}).reduce((a, n) => a + n, 0);
  const holes = drilled === 0 ? 0 : ((drilled * horizon * (horizon + 1)) / 2) * drawShare(es, c, t, (d) => d.ops.some((o) => HITS.has(o.op)));
  // The ice of next turn gives its Cracks as it thaws, where something that stands has it do so.
  const ice = c.rime.n === 0 ? 0 : c.rime.n * thawGives(c, data, t) * es.enc.enemies.length * horizon;
  v += FOE_HP * Math.min(LIES_CAP * foeHp, holes + ice);
  return v;
}

/**
 * The course's `wonValue` (core mechanic.ts; the A3 r2 fixer, the referee's F3, LN291): what a won leaf now would hold of
 * the course's worth, the ore the run carries out of the fight (the ore dug and the pack's ore, at the run's price). The
 * leaf bends an open state under the win with it. With the open state's own worth instead, the fight yet to come (Wren's
 * Rise on hits to come, what stands) ranked an open state above the win itself: on the fire census (Regular dev seed
 * 1002124) the census's T2, and the measuring player at the same turn, laid Step Up and Braces behind a drystone wall for a
 * hundred turns at the Lake Serpent's 201 health, the course's worth 255 open and 31 won, the open leaf 351.9 against
 * the win three Picks gave at 300.8.
 */
export function courseWonValue(es: EncSim, c: CourseState, oreShare = 1): number {
  const t = courseTuning(es.game);
  const ore = oreShare * orePrice(es.game, es.run, c.place, t);
  return ore * orePaid(c, t) + packWorth(es, c, t, ore);
}

/** What a card in a foe's arms would do in the turn to come over the plain cards its blocks could hold, at the share of turns the deck draws it. */
function fireOver(es: EncSim, uid: CardUid, r: Reading): number {
  const card = es.run.deck[uid]?.card;
  // A light a foe holds comes back lit beside the course, not to the hand: its price is that it does not stand. A wall
  // whose light alone was eaten is still hers.
  if (card === undefined || isLight(r.data(card)) || builtUids(r.c).has(uid)) return 0;
  const laid: Built = { uid, card, tier: metalOf(es, uid), at: 0, width: widthOf(es, uid, r.data(card), r.t), health: 0, flat: false, n: 0 };
  return Math.min(1, handSize(r.c, r.t) / Math.max(1, Object.keys(es.run.deck).length - r.c.built.length)) * Math.max(0, workYield(r, laid, 0));
}

/**
 * What the foes' own questions hold against her (`FOES_TERM`; 2026-12-22), in health, `turns` the fight's left:
 *   - a card a foe carries: one turn's fire of it. No more: the King takes what hurt him most, so a price over the fight
 *     would have her best card wait in the hand for good, and what he takes has struck once first;
 *   - a block he carried off: what a block gained is worth, the other way (`WIDER_TURNS`);
 *   - a block a foe shuts (a pick on it): a card's hit, as a frozen one is;
 *   - a stone: the card spent on it, but for the stones the digging cards of a hand break as they fire;
 *   - what a foe strikes for by what it has in its sack, each turn left;
 *   - the other way, the health of a Risen Stone that the cards stuck in it have done with;
 *   - the foes a Mender can still get up, standing or lying, as their health in the room, and never more than the Mender's
 *     own, whose fall ends it. Only the lying priced, a Miner at 1 health was worth more than the same Miner felled.
 */
function foesHold(es: EncSim, r: Reading, turns: number, foeHp: number): number {
  const { c, t, b } = r;
  const hit = FOE_HP * b.m;
  const cards = Object.values(c.foes ?? {}).flatMap((me) => me.holds ?? []);
  let v = Math.min(cards.reduce((a, uid) => a + fireOver(es, uid as CardUid, r), 0), STAND_CAP * FOE_HP * foeHp);
  v += Math.max(0, t.lengths[placeIndex(c.place)]! - lengthOwed(c)) * WIDER_TURNS * hit;
  v += shutBlocks(c).size * hit;
  v += Math.max(0, Object.keys(c.stones ?? {}).length - drawn(es, c, t, (d) => (d.digs ?? 0) > 0)) * hit;
  const own = foesOwn(es, c);
  v += own.blows * turns + own.owes - FOE_HP * own.spent;
  for (const { by, health } of own.raises) v += FOE_HP * Math.min(health, by.hp + by.block / 2);
  return v;
}

export function courseValue(es: EncSim, was: CourseState, oreShare = 1, leaf: Leaf = LEAF): number {
  // A block that has burnt is there until her next turn starts, and is worth nothing now (Burn That Bridge).
  const now = closedUp(was);
  // What lies under a foe's shield works again once he turns it or falls, so it is priced as it stands without him, less
  // the next Work, in which it does nothing.
  const under = new Set(now.built.filter((x) => !isWorking(x)).map((x) => x.uid));
  const c: CourseState = under.size === 0 ? now : { ...now, built: now.built.map(({ under: _under, ...x }) => x) };
  const t = courseTuning(es.game);
  const ore = orePrice(es.game, es.run, c.place, t);
  const going = es.enc.outcome === null;
  // A written wave still to come, as foes already in the room, while the fight goes on.
  const data = (card: string): CourseCardData => keptData(es.run.relics, cardData(es.game, card) ?? { kind: "move", ops: [] }, card);
  const carried = oreShare * ore * orePaid(c, t) - (going ? leaf.waveTerm * wavesToCome(es) : 0) + poolTerms(es, c, t, oreShare * ore, data, leaf);
  if (!going || es.enc.enemies.length === 0) return carried;
  let threat = 0;
  let foeHp = 0;
  for (const e of es.enc.enemies) {
    // One she has thrown a bone (2026-12-24) neither hits her nor has to fall.
    if (turnedTimes(es, e.uid) > 0) continue;
    const h = meanHit(es.game.content.enemies[e.enemy], es.run.difficulty);
    threat += h;
    foeHp += e.hp + e.block / 2;
  }
  const m = magnitudeAt(t, placeTier(c.place));
  const b: Board = {
    foes: es.enc.enemies.length,
    night: es.enc.enemies.filter((e) => isNight(es.game, e.enemy)).length,
    threat,
    m,
    step: magnitudeAt(t, placeTier(c.place) + 1) - m,
    ore: oreShare * ore,
    cracks: (es.enc.enemies[0]!.statuses as Readonly<Record<string, number>>)[STATUS_ID.cracks] ?? 0,
  };
  // The one Fold that counts: the largest standing on the course, not flat (2.4; work.ts `foldNow`).
  const folds = c.built.filter((x) => cairnStands(x) && foldOf(data(x.card)) !== undefined);
  const fold = folds.reduce<Built | null>((best, x) => (best === null || x.tier > best.tier ? x : best), null);
  const r: Reading = { c, t, b, data, fold };
  const horizon = turnsLeft(c, t, foeHp, m);
  const paid = carried - leaf.foesTerm * foesHold(es, r, horizon, foeHp);
  // What stands is worth what it yields past the leaf, only while the fight goes on.
  if (c.built.length === 0) return paid;
  // A thing a foe will have down has the Works until then (2026-12-22).
  const down = worksLeft(es, c);
  // And one that rolls has those until it is off the end (Runaway Cart).
  const rolls = (x: Built): number => (rollOf(data(x.card)) === undefined ? HORIZON : Math.min(HORIZON, rollsLeft(c, x.at)));
  const left = (x: Built): number => (down !== null && onCourse(x) ? Math.min(rolls(x), down(x)) : rolls(x));
  const works = (...of: readonly Built[]): number => Math.min(horizon, Math.max(...of.map(left)));
  let stands = 0;
  for (const thing of c.built) {
    const d = data(thing.card);
    const grows = d.spike?.grows ?? 0;
    const whole = Math.floor(works(thing));
    const part = works(thing) - whole;
    // 2026-12-22: at the tier it will fire at, with what it keeps and what a Hone adds at each Work (Freeze and Thaw, honed).
    // A wall's mend is left at its own: priced as it climbs, the search honed walls and never struck (`poolTerms`, kept).
    const kept = d.wall === undefined ? (c.kept?.[String(thing.uid)] ?? 0) : 0;
    const honed = d.wall === undefined ? (c.honed?.[String(thing.uid)] ?? 0) : 0;
    // Each later Work k: a spike's number is n + k x grows by then. The light is priced once below (`lightWorth`).
    for (let k = under.has(thing.uid) ? 2 : 1; k <= whole + 1; k++) {
      const share = k <= whole ? 1 : part;
      const then = kept + honed * (k - 1);
      if (share > 0) stands += share * workYield(r, then === 0 ? thing : { ...thing, tier: thing.tier + then }, thing.n + k * grows);
    }
  }
  const lit = (): number => works(...c.built.filter((x) => x.dark !== true && (isLight(data(x.card)) || x.lamp === true)));
  if (!c.litAlways && c.built.some((x) => isLight(data(x.card)) && x.dark !== true)) stands += lightWorth(es, c, t, lit());
  // A4 r3 (LN468): a wall that holds a Lamp Niche's light is a light while it stands, priced once as any light is.
  else if (!c.litAlways && c.built.some((x) => x.lamp === true && lightStands(x, data))) stands += lightWorth(es, c, t, lit());

  // Round 4's term: what the Cairns standing add to a Drive Home's hits over Drive Home alone (`rise` of them), each
  // turn the fight has left that the deck draws one.
  const drive = drawShare(es, c, t, (cd) => cd.ops.some((o) => o.op === "hitStanding"));
  const cairns = rise(fedCount(c, data, "cairn"));
  // Those a foe has down add nothing after: the share of `cairns` over the Works.
  const then = (work: number): number => rise(fedCount({ ...c, built: c.built.filter((x) => left(x) >= work) }, data, "cairn"));
  const stay = down !== null ? Array.from({ length: Math.ceil(horizon) }, (_, i) => Math.min(1, horizon - i) * then(i + 1)).reduce((a, n) => a + n, 0) / (horizon * cairns) : 1;
  if (leaf.driveTerm > 0 && cairns > 0) stands += horizon * leaf.driveTerm * drive * FOE_HP * cairns * m * stay;

  // Round 5's Fold term: the walls standing while a Fold is still in the deck, at what they add to it once it stands.
  if (leaf.foldTerm > 0 && fold === null) {
    const up = builtUids(c);
    const inDeck = Object.values(es.run.deck).filter((x) => !up.has(x.uid) && foldOf(data(x.card)) !== undefined);
    const best = inDeck.reduce<(typeof inDeck)[number] | null>((a, x) => (a === null || x.tier > a.tier ? x : a), null);
    const op = best === null ? undefined : foldOf(data(best.card));
    if (best !== null && op !== undefined) {
      const walls = c.built.filter((w) => onCourse(w) && isOtherWall(data(w.card)));
      if (walls.length > 0) {
        const { mends, hits } = givenAt(r);
        const add = (mends + hits) * foldGives(op, c, data, t, null) * magnitudeAt(t, best.tier);
        const share = drawShare(es, c, t, (cd) => foldOf(cd) !== undefined);
        stands += works(...walls) * leaf.foldTerm * share * FOE_HP * add;
      }
    }
  }

  // Round 5's Temper term: a Temper standing, while the deck holds edges it counts, at its lift on the edges a Work lays,
  // at the share of turns the deck draws one. A3 r1 cap 8: the edges a Work lays and the counted among them
  // are what a hand holds of each, at most the blocks to the Temper's right (`temperRoom`); under `temperCopies` "add"
  // every Temper's lift adds (cap 4), under "largest" the largest counts.
  const starter = starterTier(es.game);
  // A4 r2 (LN456): the edges Temper counts, as `temperBar` decides (standing.ts `counted`); no card marks one.
  const temperCounts = (cd: CourseCardData, tier: number): boolean => counted({ kind: cd.kind, tier }, t, starter, c.seam.metal);
  const tempers = c.built.filter((x) => data(x.card).ops.some((o) => o.op === "edgeTier"));
  const nextAlone = (x: Built): boolean => data(x.card).ops.some((o) => o.op === "edgeTier" && o.at === "next");
  if (leaf.temperTerm > 0 && tempers.length > 0) {
    const draws = drawShare(es, c, t, temperCounts);
    if (draws > 0) {
      const deck = Object.values(es.run.deck);
      const cycling = Math.max(1, deck.length - c.built.length);
      const hand = handSize(c, t);
      const edges = (hand * deck.filter((x) => data(x.card).kind === "edge").length) / cycling;
      const inHand = (hand * deck.filter((x) => temperCounts(data(x.card), x.tier)).length) / cycling;
      let tiers = 0;
      let room = 0;
      for (const tp of tempers) {
        const right = temperRoom(tp, c, nextAlone(tp));
        const lift = temperTiers(t, Math.min(right, inHand), false, tp.stood ?? 0, tp.tier);
        tiers = t.temperCopies === "add" ? tiers + lift : Math.max(tiers, lift);
        room = Math.max(room, right);
      }
      const lift = magnitudeBetween(t, placeTier(c.place) + tiers) - m;
      stands += works(...tempers) * leaf.temperTerm * draws * FOE_HP * lift * Math.min(room, edges);
    }
  }

  // Round 6's road term, outside the cap: each road's kind and scaler standing, while the road's other half is in the deck.
  // A road's scaler is paid as often as the Work counts one: once under "largest" (T5 r9 looker-rules R2: two Folds
  // standing were paid twice, so the search laid a second Fold that did nothing in 28% of a two-Fold mason's Works), and
  // each one under `foldCopies` and `temperCopies` "add" (A3 r1 caps 4 and 5), where every one counts.
  let road = 0;
  let foldPaid = false;
  let temperPaid = false;
  for (const thing of c.built) {
    if (thing.flat) continue;
    const d = data(thing.card);
    for (const kind of ["cairn", "wall"] as const) {
      // 2026-12-22: a wall with no free block beside it takes nothing from the hand, so a course filled with them is no road.
      const counts = kind === "wall" ? isOtherWall(d) && freeBeside(c, thing) > 0 : feedWeight(c, d, kind, thing.tier) > 0;
      if (counts && (kind === "wall" ? onCourse(thing) : cairnStands(thing)) && deckHolds(es, (cd) => countsKind(cd, kind))) road += leaf.roadBonus[roadOfKind(kind)] * (kind === "wall" ? 1 : 1 + heapOn(d, thing));
    }
    const fed = foldOf(d);
    if (fed !== undefined && !foldPaid && cairnStands(thing) && deckHolds(es, isOtherWall) && c.built.some((w) => onCourse(w) && data(w.card).wall !== undefined && freeBeside(c, w) > 0)) {
      road += 2 * leaf.roadBonus.mason;
      foldPaid = t.foldCopies !== "add";
    }
    // A3 r1 (bold B1): a Temper on its block is paid only while blocks to its right are free for the edges it lifts.
    if (!temperPaid && d.ops.some((o) => o.op === "edgeTier") && deckHolds(es, temperCounts) && temperRoom(thing, c, nextAlone(thing)) > 0) {
      road += 2 * leaf.roadBonus.edge;
      temperPaid = t.temperCopies !== "add";
    }
    // A3 r1 P-lamplight (LN167 R2; its probe lifted the lamplight best deck from 36 to 59 of 100 Hard runs): a light
    // standing, on the course or beside it, while the deck holds a Light the Room, and a Light the Room standing while
    // the deck holds a light, as the other roads' kind and scaler are paid.
    if (isLight(d) && !readsLights(d) && deckHolds(es, readsLights)) road += ROAD_BONUS;
    if (readsLights(d) && deckHolds(es, (cd) => isLight(cd) && !readsLights(cd))) road += 2 * ROAD_BONUS;
  }

  // Where a thing that raises the cards after it stands (a Cairn, a Hone), outside the cap: its tier for the blocks it
  // reaches, at one Work. It reads no foe's health, so a hit never lowers it.
  let place = 0;
  for (const thing of c.built)
    if (onCourse(thing)) for (const op of data(thing.card).ops) if (op.op === "tier") place += FOE_HP * stepsAt(op.n, thing.tier) * b.step * reached(op.at, thing, c.len);

  // The health the walls hold past what their own tier builds them with, outside the cap.
  const held = c.built.reduce((a, w) => {
    const wall = data(w.card).wall;
    return a + (onCourse(w) && wall !== undefined ? Math.max(0, w.health - sizeAt(t, wall.health, w.tier)) : 0);
  }, 0);

  // The mend: what stands is worth at most a share of the foes' health.
  return paid + road + leaf.cairnPlace * place + leaf.wallHold * held + Math.min(stands, leaf.standCap * FOE_HP * foeHp);
}
