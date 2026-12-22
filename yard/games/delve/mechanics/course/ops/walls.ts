// Family `walls` (A3 r1; part P-mason; the cards round of 2026-12-22): the mason's ops (synthesis 12.2 S17 to S19), and
// what happens to a wall or a Cairn that leaves the course broken or thrown down (`falls`). The Fold's `foldMend`, Topple,
// a wall's own fire and S16's wall fields (`WallData` `fall`, `bites`, `guards`, `healthPer`) stay in work.ts, P-roads's.
// Gatepost's `unbatter` and Buttress's `hitBack` are read where a foe's hit meets the walls (course/index.ts), through
// `unbattered` and `hitBacks` here.
//
// Health a card gives a wall, by these ops or by being laid next to it under a Fold (work.ts `liftWalls`), is one gain
// (`gain`): while a Fold stands the wall strikes the Fold's foe for it, and a Rampart gives Wren that much Guard (S16
// `guards`). What a wall gains by its own fire strikes nothing.

import type { Built, CourseCardData, CourseState, CourseTuning, FoeHit, FoeRef, Where, Who, WorkPort } from "../../types.ts";
import type { ScaleWord } from "../scales.ts";
import { sizeAt, standingTier, stepsAt } from "../tiers.ts";
import type { Reading } from "../value.ts";
import { freeBeside, isWall, onCourse } from "./counts.ts";
import { is, reachesBlock } from "./family.ts";
import type { Family, WorkCtx } from "./family.ts";

// Written out and typed, as the other families write them: a value import of scales.ts or value.ts from a family closes
// a cycle through data.ts and ops/index.ts that leaves this family undefined when a graph is entered here.
// test/pool/mason.test.ts holds each equal to its source.
/** What the walls' ops grow with: scales.ts `SCALES.wall`, the word the Fold's count gives the measure. */
export const WALLS_SCALE: ScaleWord = "course:drystone walls standing on the course";
/** The leaf's price of one point of a foe's health (value.ts `FOE_HP`, the chassis's `EVAL_WEIGHTS.enemyHp`). */
export const FOE_HP_AT_LEAF = 0.6;

/** The share of Works that lay a card that hits next to a wall with room beside it: the rest guard, or dig, or build. */
const STRIKES_BESIDE = 0.6;

/** A wall that stands on the course now: on a block, not flat, with health (what a foe's hit meets, index.ts). */
const stands = (b: Built, data: (card: string) => CourseCardData): boolean => onCourse(b) && b.health > 0 && data(b.card).wall !== undefined;

/** Whom the Fold standing has every wall strike for the health cards give it; null while no Fold stands. */
function foldWho(c: CourseState, data: (card: string) => CourseCardData): Who | null {
  for (const b of c.built) {
    if (!onCourse(b)) continue;
    const op = data(b.card).ops.find((o) => o.op === "foldMend");
    if (op !== undefined && op.op === "foldMend") return op.who;
  }
  return null;
}

/** A card gives a standing wall `amount` health now: said, struck for while a Fold stands (at every foe where the wall is the card after a Cast the Light), and guarded for by a Rampart. */
export function gain(x: WorkCtx, w: Built, amount: number): void {
  if (amount <= 0) return;
  w.health += amount;
  x.port.emit("mended", amount, { card: w.uid, block: w.at });
  if (x.r.data(w.card).wall?.guards === true) x.port.guard(amount);
  const who = foldWho(x.c, x.r.data);
  if (who !== null) wallHits(x, w, x.foes(x.w.spread[w.at] === true ? "every" : who, w), amount);
}

/**
 * A wall hits each of `foes` from its block. Each hit is said before it lands, since a hit does not say what dealt it:
 * the replay had Wren swing once for every hit of a wall's (2026-12-22, seen on the page). What the hit costs the wall
 * (`lost`) is said once it is said to hit, so the page takes it off the wall then and not under the blow before.
 */
function wallHits(x: WorkCtx, w: Built, foes: readonly FoeRef[], amount: number, lost = 0): void {
  for (const [i, foe] of foes.entries()) {
    if (!x.foes("every").includes(foe)) continue;
    x.port.emit("wallHits", amount, { card: w.uid, block: w.at, foe });
    if (i === 0 && lost > 0) x.port.emit("robbed", lost, { card: w.uid, block: w.at });
    x.strike(w.uid, [foe], () => amount, { block: w.at, ...(foes.length > 1 ? { sweeps: true } : {}) });
    if (x.port.over()) return;
  }
}

/** HP a mend of `amount` on each of `walls` yields at the leaf: health against the coming hit, and the Fold's strike. */
const mendWorth = (r: Reading, total: number): number => Math.min(total, r.b.threat) + (r.fold === null ? 0 : FOE_HP_AT_LEAF * total * Math.min(1, r.b.foes));

/** The walls standing where a thing's word reaches, at the leaf. */
const wallsAt = (where: Where, thing: Built, r: Reading): Built[] => r.c.built.filter((w) => stands(w, r.data) && onCourse(thing) && reachesBlock(where, thing, w.at));

/** What a Gatepost does for the walls it reaches besides their health (2026-12-22): words.ts joins it to the health before it. */
export const UNBATTERED: Readonly<Record<Where, string>> = { right: "meet every hit: none batters them or reaches past them", next: "meets every hit: none batters it or reaches past it" };

/**
 * A card laid in blocks `b` to `end` has hit a foe (work.ts, once a fire): each wall next to it with `strikeOff` hits the
 * front foe for its health and loses half of it, so where a strike is laid is what it is worth.
 */
export function strikesOff(x: WorkCtx, b: number, end: number): void {
  for (const w of x.c.built.filter((v) => stands(v, x.r.data) && (v.at + v.width === b || v.at === end + 1) && x.r.data(v.card).ops.some((o) => o.op === "strikeOff"))) {
    if (x.port.over()) return;
    const hits = w.health;
    const lost = Math.floor(hits / 2);
    const foes = x.foes("front", w);
    // With nobody to hit it keeps what it has.
    if (foes.length === 0) continue;
    w.health -= lost;
    wallHits(x, w, foes, hits, lost);
  }
}

export const WALL_OPS: Family<"mendWalls" | "robWalls" | "unbatter" | "hitBack" | "strikeOff" | "rebuild" | "stagger"> = {
  // S17: Raise a Course and Walling Hammer (all, now), Gatepost (right, at every Work).
  mendWalls: {
    part: "P-mason",
    fields: { at: is.oneOf(["right", "all"]), size: is.size },
    fire: (op, x) => {
      const n = sizeAt(x.r.t, op.size, x.tier);
      const blocks = op.at === "all" ? null : new Set(x.reach(op.at, x.end));
      for (const w of [...x.c.built]) {
        if (!stands(w, x.r.data) || (blocks !== null && !blocks.has(w.at))) continue;
        gain(x, w, n);
        if (x.port.over()) return;
      }
    },
    words: (op, s) => (op.at === "all" ? `every wall standing gains ${s.n(op.size)} health` : `${op.at === "next" ? "if the next card is a wall, it gains" : "walls to its right gain"} ${s.n(op.size)} health at each Work`),
    worth: (op, _n, thing, r) => {
      const walls = op.at === "all" ? r.c.built.filter((w) => stands(w, r.data)) : wallsAt(op.at, thing, r);
      return mendWorth(r, walls.length * sizeAt(r.t, op.size, thing.tier));
    },
    scales: () => [WALLS_SCALE],
  },
  // S18: Rob the Walls (2026-12-22; it gave Guard for the front wall's health, and a deck of walls lived and felled
  // nothing). The stones come off the walls before they land, so what a foe answers the hit with meets the walls it left.
  robWalls: {
    part: "P-mason",
    fields: { who: is.word("front"), size: is.size },
    fire: (op, x) => {
      let hits = sizeAt(x.r.t, op.size, x.tier);
      for (const wall of x.c.built) {
        const lost = stands(wall, x.r.data) ? Math.floor(wall.health / 2) : 0;
        if (lost === 0) continue;
        wall.health -= lost;
        hits += lost;
        x.port.emit("robbed", lost, { card: wall.uid, block: wall.at });
      }
      x.hit(x.foes(op.who), () => hits);
    },
    words: (op, s) => `every wall loses half its health. Hit the front foe for ${s.n(op.size)} and for all they lose`,
    // A move: its hit and what the walls have left are in the state the leaf reads.
    worth: () => 0,
    scales: () => [],
  },
  // S19: Gatepost. Its fire does nothing; the course reads it where a foe's hit meets the walls (`unbattered`).
  unbatter: {
    part: "P-mason",
    fields: { at: is.word("right") },
    fire: () => undefined,
    words: (op) => `${op.at === "next" ? "if the next card is a wall, it" : "walls to its right"} ${UNBATTERED[op.at]}`,
    // What it spares is in the leaf's HP after the foes' turn, through the course's own hit (index.ts).
    worth: () => 0,
    scales: () => [],
  },
  // Buttress (2026-12-22): its fire does nothing; the course hits back once it has told the walls a foe's hit struck
  // (`hitBacks`, index.ts `afterHit`).
  hitBack: {
    part: "P-mason",
    fields: { at: is.word("right"), size: is.size },
    fire: () => undefined,
    words: (op, s) => `${op.at === "next" ? "if the next card is a wall, each hit it takes" : "each hit a wall to its right takes"} hits that foe back for ${s.n(op.size)}`,
    // At the leaf each foe lands one hit a turn and one wall takes it.
    worth: (op, _n, thing, r) => (wallsAt(op.at, thing, r).length === 0 ? 0 : FOE_HP_AT_LEAF * sizeAt(r.t, op.size, thing.tier) * r.b.foes),
    scales: () => [],
  },
  // Turf Wall and Gate Hurdle (2026-12-22): its fire does nothing; the Work reads it once a card laid has hit (`strikesOff`).
  strikeOff: {
    part: "P-mason",
    fields: {},
    fire: () => undefined,
    words: () => "when a card beside it hits, it hits the front foe for its health and loses half of it",
    // A strike a Work beside it, where there is room for one, at the health it has once it has fired.
    worth: (_op, _n, thing, r) => (freeBeside(r.c, thing) === 0 ? 0 : FOE_HP_AT_LEAF * STRIKES_BESIDE * (thing.health + sizeAt(r.t, r.data(thing.card).wall!.mend, thing.tier))),
    scales: () => [],
  },
  // Rebuild (2026-12-22): it throws the wall that ends in the block before it, so it is worth its block in a turn no foe
  // breaks a wall; `falls` reads it as a wall or a Cairn leaves the course, that one too.
  rebuild: {
    part: "P-mason",
    fields: { n: is.whole },
    fire: (_op, x) => {
      const w = x.c.built.find((b) => stands(b, x.r.data) && b.at + b.width === x.b);
      if (w === undefined) return;
      x.c.built.splice(x.c.built.indexOf(w), 1);
      falls(x.c, x.r.data, x.port, w);
      x.port.emit("toppled", 1, { card: x.s.uid, block: x.b });
      x.hit(x.foes("front"), () => w.health);
    },
    // "Broken" is the walls' own word for it: a Turf Wall at 0 health lies flat, and stays (2026-12-22).
    words: (op, s) => `each Work it throws the wall just left of it at the front foe, for its health. Walls and Cairns thrown or broken are back in hand next turn, ${s.n(op.n) === 1 ? "a tier" : `${s.n(op.n)} tiers`} higher this fight`,
    // At each Work the wall before it, or about a wall's first two gains once one has come back to be laid there; and a
    // wall that a turn's hits bring down is a card more in the next hand: about a card's work.
    worth: (_op, _n, thing, r) => {
      const next = r.c.built.find((w) => stands(w, r.data) && w.at + w.width === thing.at);
      const thrown = next !== undefined ? next.health + sizeAt(r.t, r.data(next.card).wall!.mend, next.tier) : r.c.raised !== undefined ? 2 * r.b.m : 0;
      return FOE_HP_AT_LEAF * (thrown + r.b.m * Math.min(1, r.c.built.filter((w) => w !== next && stands(w, r.data) && w.health <= r.b.threat).length));
    },
    scales: () => [],
  },
  // Staggered Stones (2026-12-22): each wall reads the one before it as it stands then, so what the first passes on is
  // passed on again.
  stagger: {
    part: "P-mason",
    fields: { size: is.size },
    fire: (op, x) => {
      const more = sizeAt(x.r.t, op.size, x.tier);
      let before: Built | null = null;
      for (const w of x.c.built.filter((b) => stands(b, x.r.data)).sort((a, b) => a.at - b.at)) {
        if (before !== null) gain(x, w, before.health + more);
        if (x.port.over()) return;
        before = w;
      }
    },
    words: (op, s) => `from left to right, each wall after the first gains the health of the wall before it, and ${s.n(op.size)} more`,
    // A move: the health it gives is the walls', which the leaf reads as they stand.
    worth: () => 0,
    scales: () => [WALLS_SCALE],
  },
};

/** The thickest wall: of the walls standing, the one with the most health, of two as thick the one further right. */
export function thickestWall(c: CourseState, data: (card: string) => CourseCardData): Built | null {
  return c.built.reduce<Built | null>((best, w) => (!stands(w, data) || (best !== null && (w.health < best.health || (w.health === best.health && w.at < best.at))) ? best : w), null);
}

/**
 * Whether the wall standing at block `at` takes a batter hit as a plain one and meets a hit that reaches past walls: a
 * Gatepost stands on the course to its left. Read where a foe's hit meets the walls (index.ts `strikeWalls`).
 */
export function unbattered(c: CourseState, data: (card: string) => CourseCardData, at: number): boolean {
  return c.built.some((b) => onCourse(b) && data(b.card).ops.some((o) => o.op === "unbatter" && reachesBlock(o.at, b, at)));
}

/**
 * What hits back at a foe whose one hit the walls at blocks `took` took: each Buttress standing to the left of one of
 * them, once, left to right, at the tier it last fired at (tiers.ts `standingTier`).
 */
export function hitBacks(c: CourseState, data: (card: string) => CourseCardData, t: CourseTuning, took: readonly number[]): FoeHit[] {
  return c.built
    .filter(onCourse)
    .flatMap((b) => data(b.card).ops.flatMap((o) => (o.op === "hitBack" && took.some((at) => reachesBlock(o.at, b, at)) ? [{ card: b.uid, block: b.at, width: b.width, laid: false, edge: false, amount: sizeAt(t, o.size, standingTier(b)) }] : [])));
}

/**
 * A thing that has left the course, broken or thrown down, goes to the discard pile. While a Rebuild stands, a wall or a
 * Cairn comes back from there to the next hand, once for each time it fell, as many tiers higher for the fight as every
 * Rebuild standing gives (`CourseState.raised`). Laid over on a full course is no fall: work.ts `layOut`.
 */
export function falls(c: CourseState, data: (card: string) => CourseCardData, port: Pick<WorkPort, "toppled" | "backNext" | "emit">, thing: { readonly uid: number; readonly card: string }): void {
  port.toppled(thing.uid);
  const d = data(thing.card);
  if (!isWall(d) && d.feeds !== "cairn") return;
  const up = c.built.filter(onCourse).flatMap((b) => data(b.card).ops.flatMap((o) => (o.op === "rebuild" ? [stepsAt(o.n, b.tier)] : [])));
  if (up.length === 0) return;
  const n = up.reduce((a, k) => a + k, 0);
  c.raised = { ...c.raised, [String(thing.uid)]: (c.raised?.[String(thing.uid)] ?? 0) + n };
  port.backNext(thing.uid);
  port.emit("rebuilt", n, { card: thing.uid });
}
