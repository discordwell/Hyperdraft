// The course's worth at a search's leaf (the contract's `value`), in the leaf's unit: one point of Wren's health. Sized
// as docs/yard/harness/X4-contract.md says, from the game's own rules and never fitted to a win rate: the ore dug
// at what the forge turns it into, and what stands at what it yields past the leaf, less the blocks it holds. Nothing
// the leaf already counts: a wall's health against the coming hit is in the leaf's HP after the foes' turn. Checked by
// behaviour (test/value.test.ts), never by a win rate. Owned by the T4 unit "value" (round 3).
//
// Two sizes of the player, not rules (synthesis 6.1, 16.1 item 5; LN64): round 3's mend, which caps what stands so a
// row that hits harder never lowers the leaf, and round 4's term for Drive Home's count, which pays for a thing built
// that a later Drive Home will count.

import type { EncSim, EnemyDef, Game, RunState } from "../../../../packages/core/src/index.ts";
import type { Built, CourseOp, CourseState, CourseTuning, Place, Who } from "../types.ts";
import { placeIndex } from "../types.ts";
import { cardData, frontOf, isNight } from "./data.ts";
import { risingTimes, standingCount } from "./standing.ts";
import { courseTuning } from "./tuning.ts";
import { magnitudeAt, sizeAt } from "./tiers.ts";

/** The leaf's price of one point of a foe's health, in Wren's (packages/sim/src/eval.ts `EVAL_WEIGHTS.enemyHp`). */
export const FOE_HP = 0.6;
/** An act as the mechanic's simulation plays it: seven fights (sim.ts `FIGHTS` by place), about four turns a fight (19.2). */
const FIGHTS_AN_ACT = 7;
const TURNS_A_FIGHT = 4;
/** The most turns ahead what stands is priced over (the simulation's leaf: six). */
const HORIZON = 6;
/** The share of a foe's hits Wren's Guard would have met, which the meadow's dark sends past it (the simulation's `RACE`). */
const GUARDED = 0.5;
/** What a light is worth where it shows intents and does no more (the Old Country): a share of the foes' hits (the simulation's leaf). */
const READ = 0.15;

/**
 * Round 3's mend (synthesis 6.1, 13.12; `synthesis/r3/probe.patch` `standCap`): what stands, with the term below, is
 * worth at most this share of the foes' health at the leaf's price. A hit then lowers the cap by less than the leaf
 * gains for it, so a row that hits harder never pays less (the balance read's finding 9: behind a strong wall the
 * searching player laid nothing, an empty row valued above a row that hit).
 */
export const STAND_CAP = 0.5;

/**
 * Round 4's term for Drive Home's count, at a quarter weight (synthesis 6.1, 13.13; `synthesis/r4/probe.patch`
 * `driveLeaf`): the things standing are worth what they add to a Drive Home's hits over Drive Home alone (standing.ts
 * `risingTimes`: the first adds nothing, the second 2M, the third 3M), over the turns the fight has left, at the share
 * of turns the deck draws one. At a half the shipped expert's Act 1 fell, and at the whole both shipped players' did;
 * with the mend the meadow's first minute held at every weight (13.13).
 */
export const DRIVE_TERM = 0.25;

/** The leaf's two sizes. The module's are `LEAF`; a planted copy (a break's test) sets them otherwise. */
export type Leaf = {
  /** `STAND_CAP`; `Infinity` is no cap (the leaf as round 2 built it). */
  readonly standCap: number;
  readonly driveTerm: number;
};
export const LEAF: Leaf = { standCap: STAND_CAP, driveTerm: DRIVE_TERM };

/** The tier a place's own cards fire at as the act opens: stone on the meadow, bluesilver in the caves, lake-iron in the Old Country. */
const placeTier = (place: Place): number => placeIndex(place) + 1;

/**
 * HP an ore is worth (4.2): the forge raises one card one tier for the place's `forgeOre`; a tier adds the ladder's
 * step at the place's metal to the card's hit each time it is drawn over the fights the act has left (half an act on
 * average), at the leaf's price of a foe's health.
 */
export function orePrice(game: Game, run: RunState, place: Place, t: CourseTuning = courseTuning(game)): number {
  const pi = placeIndex(place);
  const metal = t.seamMetal[pi]!;
  const step = magnitudeAt(t, metal) - magnitudeAt(t, metal - 1);
  const hand = t.draw === "over" ? t.lengths[pi]! + t.drawOver : t.drawFixed;
  const deck = Math.max(1, Object.keys(run.deck).length);
  const draws = (FIGHTS_AN_ACT / 2) * TURNS_A_FIGHT * Math.min(1, hand / deck);
  return (step * draws * FOE_HP) / Math.max(1, t.forgeOre[pi]!);
}

/** The ore the pack will be paid for this fight as it stands: all of it by the ore; under "whole" the seam's share dug. */
export function orePaid(c: CourseState, t: CourseTuning): number {
  if (t.seamPays === "by-ore" || c.seam.ore === 0) return c.dug + c.loose;
  return c.loose + (c.seam.start === 0 ? 0 : (c.dug * c.dug) / c.seam.start);
}

/** A foe's hits a turn on average over its pattern's moves (each attack's amount times its hits). */
function meanHit(def: EnemyDef | undefined): number {
  if (def === undefined) return 0;
  const moves = def.pattern.actions;
  let sum = 0;
  for (const a of moves) for (const op of a.effect) if (op.op === "attack" && typeof op.amount === "number") sum += op.amount * (typeof op.times === "number" ? op.times : 1);
  return sum / moves.length;
}

type Board = {
  readonly foes: number;
  readonly night: number;
  /** The foes' hits a turn, and those of the foes behind the front. */
  readonly threat: number;
  readonly behind: number;
  /** M and a tier's step at the place's own tier. */
  readonly m: number;
  readonly step: number;
  readonly ore: number;
};

const targets = (who: Who, b: Board): number => (who === "front" || who === "farthest" ? Math.min(1, b.foes) : who === "night" ? b.night : b.foes);

/** HP one op of a standing thing yields at one Work, with the thing's own number `n` and its tier. */
function opYield(op: CourseOp, n: number, tier: number, c: CourseState, t: CourseTuning, b: Board, at: number, width: number): number {
  // The blocks a word reaches from where the thing stands (2.4): next is the block after its last, if the course has one.
  const reached = (where: "next" | "right"): number => {
    if (at < 0) return 0;
    const after = Math.max(0, c.len - (at + width));
    return where === "next" ? Math.min(1, after) : after;
  };
  switch (op.op) {
    case "hit":
      return FOE_HP * sizeAt(t, op.size, tier) * targets(op.who, b);
    // No card that stands holds it; valued as one plain hit if one did.
    case "hitStanding":
      return FOE_HP * sizeAt(t, op.size, tier) * targets(op.who, b);
    case "hitPer":
      return FOE_HP * op.per * (op.count === "own" ? n : c.dug + c.loose) * targets(op.who, b);
    case "guard":
      return Math.min(sizeAt(t, op.size, tier), b.threat);
    case "tier":
      return FOE_HP * op.n * b.step * reached(op.at);
    case "twice":
      return FOE_HP * b.m * reached(op.at);
    case "edgeTier":
      return FOE_HP * op.per * n * b.step;
    case "foldMend":
      return FOE_HP * op.per * n * targets(op.who, b) + Math.min(op.per * n, b.threat);
    case "loose":
      return op.n * b.ore;
    case "light":
      if (c.place === "fell") return t.fellDark === "strike" ? GUARDED * b.behind : READ * b.behind;
      if (c.place === "salt") return t.ravenous * b.night;
      return READ * b.threat;
    case "oreHits":
    case "widen":
    case "muffle":
    case "topple":
    case "stone":
      return 0;
  }
}

/** HP a built thing yields at one Work with its number at `n`, less the blocks it holds (each a card's hit it could have held). */
function workYield(es: EncSim, c: CourseState, t: CourseTuning, b: Board, thing: Built, n: number, lightCounted: boolean): number {
  const data = cardData(es.game, thing.card);
  if (data === null) return 0;
  let y = 0;
  for (const op of data.ops) if (!(op.op === "light" && lightCounted)) y += opYield(op, n, thing.tier, c, t, b, thing.at, thing.width);
  if (data.wall !== undefined) y += Math.min(sizeAt(t, data.wall.mend, thing.tier), b.threat);
  return y - thing.width * FOE_HP * b.m;
}

/**
 * The share of turns the deck draws a Drive Home: its copies times the hand over the cards that cycle (the deck less
 * what is built, which waits in the exhausted pile while it stands), at most 1.
 */
function driveShare(es: EncSim, c: CourseState, t: CourseTuning): number {
  const deck = Object.values(es.run.deck);
  const drives = deck.filter((d) => cardData(es.game, d.card)?.ops.some((o) => o.op === "hitStanding") === true).length;
  if (drives === 0) return 0;
  const cycle = Math.max(1, deck.length - c.built.length);
  const hand = t.draw === "over" ? c.len + t.drawOver : t.drawFixed;
  return Math.min(1, (drives * hand) / cycle);
}

/**
 * The course's `value`: its state in this fight in HP at a search's leaf. Reads, and writes nothing. `oreShare` prices
 * the ore paid at that share of what the forge makes of it: 1 in the module; fork dig-price's policies are players
 * that price it otherwise (players/forks.ts), the rules unchanged. `leaf` is the module's `LEAF` but in a break's test.
 */
export function courseValue(es: EncSim, c: CourseState, oreShare = 1, leaf: Leaf = LEAF): number {
  const t = courseTuning(es.game);
  const ore = orePrice(es.game, es.run, c.place, t);
  const paid = oreShare * ore * orePaid(c, t);
  // What stands is worth what it yields past the leaf, only while the fight goes on.
  if (es.enc.outcome !== null || es.enc.enemies.length === 0 || c.built.length === 0) return paid;
  const front = frontOf(es);
  let threat = 0;
  let behind = 0;
  let foeHp = 0;
  for (const e of es.enc.enemies) {
    const h = meanHit(es.game.content.enemies[e.enemy]);
    threat += h;
    if (e.uid !== front) behind += h;
    foeHp += e.hp + e.block / 2;
  }
  const m = magnitudeAt(t, placeTier(c.place));
  const b: Board = {
    foes: es.enc.enemies.length,
    night: es.enc.enemies.filter((e) => isNight(es.game, e.enemy)).length,
    threat,
    behind,
    m,
    step: magnitudeAt(t, placeTier(c.place) + 1) - m,
    ore: oreShare * ore,
  };
  // The turns the fight has left: the foes' health over a turn's rough work (the simulation's leaf: 0.7 of a course of the place's cards).
  const horizon = Math.min(HORIZON, foeHp / Math.max(1, 0.7 * c.len * m));
  const whole = Math.floor(horizon);
  const part = horizon - whole;
  let stands = 0;
  let lightCounted = c.litAlways;
  for (const thing of c.built) {
    const data = cardData(es.game, thing.card);
    const grows = data?.spike?.grows ?? 0;
    // Each later Work k: a spike's number is n + k x grows by then.
    for (let k = 1; k <= whole + 1; k++) {
      const share = k <= whole ? 1 : part;
      if (share > 0) stands += share * workYield(es, c, t, b, thing, thing.n + k * grows, lightCounted);
    }
    if (data?.ops.some((o) => o.op === "light") === true) lightCounted = true;
  }
  // The term: what the things standing add to a Drive Home's hits over Drive Home alone, each turn the fight has left
  // that the deck draws one.
  const adds = risingTimes(standingCount(c)) - risingTimes(0);
  if (leaf.driveTerm > 0 && adds > 0) stands += horizon * leaf.driveTerm * driveShare(es, c, t) * FOE_HP * adds * m;
  // The mend: what stands is worth at most a share of the foes' health.
  return paid + Math.min(stands, leaf.standCap * FOE_HP * foeHp);
}
