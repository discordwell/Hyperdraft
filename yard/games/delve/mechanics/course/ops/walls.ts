// Family `walls` (A3 r1; part P-mason): the mason's new ops (synthesis 12.2 S17 to S21) and the port's verb that takes a
// wall back from the discard pile. The Fold's `foldMend`, Topple, a wall's own fire and S16's wall fields (`WallData`
// `fall`, `bites`, `guards`, `healthPer`) stay in work.ts, P-roads's; Gatepost's `unbatter` is read where a foe's hit
// meets the walls (course/index.ts, P-rules), through this family's `unbattered`.
//
// Health a wall gains from these ops is a gain like its own fire's (the Fold's words: "every wall hits ... for the
// health it gains"): while a Fold stands the wall strikes the Fold's foe for it, and a Rampart gives Wren that much
// Guard (S16 `guards`, "equal to each of its mends"). The Fold's own step ("N more") is its fire's alone.

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import { toExhausted } from "../../../../../packages/core/src/index.ts";
import type { Built, CourseCardData, CourseState, Who } from "../../types.ts";
import type { ScaleWord } from "../scales.ts";
import { sizeAt, standingTier } from "../tiers.ts";
import type { Reading } from "../value.ts";
import { onCourse } from "./counts.ts";
import { is } from "./family.ts";
import type { Family, PortSlice, Slot, WorkCtx } from "./family.ts";

// Written out and typed, as the other families write them: a value import of scales.ts or value.ts from a family closes
// a cycle through data.ts and ops/index.ts that leaves this family undefined when a graph is entered here.
// test/pool/mason.test.ts holds each equal to its source.
/** What the walls' ops grow with: scales.ts `SCALES.wall`, the word the Fold's count gives the measure. */
export const WALLS_SCALE: ScaleWord = "course:drystone walls standing on the course";
/** The leaf's price of one point of a foe's health (value.ts `FOE_HP`, the chassis's `EVAL_WEIGHTS.enemyHp`). */
export const FOE_HP_AT_LEAF = 0.6;

/** A wall that stands on the course now: on a block, not flat, with health (what a foe's hit meets, index.ts). */
const stands = (b: Built, data: (card: string) => CourseCardData): boolean => onCourse(b) && b.health > 0 && data(b.card).wall !== undefined;

/** Whom the Fold standing has every wall strike for the health it gains; null while no Fold stands. */
function foldWho(c: CourseState, data: (card: string) => CourseCardData): Who | null {
  for (const b of c.built) {
    if (!onCourse(b)) continue;
    const op = data(b.card).ops.find((o) => o.op === "foldMend");
    if (op !== undefined && op.op === "foldMend") return op.who;
  }
  return null;
}

/** A standing wall gains `amount` health now: said, struck for while a Fold stands, and guarded for by a Rampart. */
function gain(x: WorkCtx, w: Built, amount: number): void {
  if (amount <= 0) return;
  w.health += amount;
  x.port.emit("mended", amount, { card: w.uid, block: w.at });
  if (x.r.data(w.card).wall?.guards === true) x.port.guard(amount);
  const who = foldWho(x.c, x.r.data);
  if (who !== null) x.strike(w.uid, x.foes(who), () => amount, { block: w.at });
}

/** Whether a card is a wall. A card the course never lays (junk) is not: `data` throws for it (data.ts `dataFn`). */
function isWall(x: WorkCtx, card: string): boolean {
  try {
    return x.r.data(card).wall !== undefined;
  } catch {
    return false;
  }
}

/**
 * Whether block `at` is free this Work for a wall to stand on: no slot holds it (a laid card or a thing built, its
 * width counted) and rime has not frozen it. During a Work the rime's `n` is the count of frozen blocks, the rightmost
 * blocks no slot holds (work.ts `freeBlocks`, `full`).
 */
function freeNow(x: WorkCtx, at: number): boolean {
  const held = (b: number): boolean => x.slots.some((s, j) => s !== null && s !== undefined && j <= b && b < j + Math.max(1, s.width));
  if (at < 0 || at >= x.c.len || held(at)) return false;
  let frozen = x.c.rime.n;
  for (let b = x.c.len - 1; b > at && frozen > 0; b--) if (!held(b)) frozen--;
  return frozen === 0;
}

/** HP a mend of `amount` on each of `walls` yields at the leaf: health against the coming hit, and the Fold's strike. */
const mendWorth = (r: Reading, total: number): number => Math.min(total, r.b.threat) + (r.fold === null ? 0 : FOE_HP_AT_LEAF * total * Math.min(1, r.b.foes));

export const WALL_OPS: Family<"mendWalls" | "guardFrom" | "unbatter" | "rebuild" | "refire"> = {
  // S17: Buttress (right, at every Work), Raise a Course (all, now).
  mendWalls: {
    part: "P-mason",
    fields: { at: is.oneOf(["next", "right", "all"]), size: is.or(is.size, is.word("own")) },
    fire: (op, x) => {
      const blocks = op.at === "all" ? null : new Set(x.reach(op.at, x.end));
      for (const w of [...x.c.built]) {
        if (!stands(w, x.r.data) || (blocks !== null && !blocks.has(w.at))) continue;
        const own = x.r.data(w.card).wall!.mend;
        gain(x, w, op.size === "own" ? sizeAt(x.r.t, own, standingTier(w)) : sizeAt(x.r.t, op.size, x.tier));
        if (x.port.over()) return;
      }
    },
    words: (op, s) => {
      const what = op.size === "own" ? "what it gains each time it fires" : `${s.n(op.size)} health`;
      return op.at === "all" ? `every wall standing gains ${what}` : op.at === "next" ? `the wall in the next block gains ${what}` : `each wall standing to its right gains ${what}`;
    },
    worth: (op, _n, thing, r) => {
      const walls = r.c.built.filter((w) => stands(w, r.data) && (op.at === "all" || (thing.at >= 0 && w.at > thing.at + thing.width - 1 && (op.at === "right" || w.at === thing.at + thing.width))));
      const total = walls.reduce((a, w) => a + (op.size === "own" ? sizeAt(r.t, r.data(w.card).wall!.mend, w.tier) : sizeAt(r.t, op.size, thing.tier)), 0);
      return mendWorth(r, total);
    },
    scales: () => [WALLS_SCALE],
  },
  // S18: Behind the Wall.
  guardFrom: {
    part: "P-mason",
    fields: { what: is.word("frontWall") },
    fire: (_op, x) => {
      const front = frontWall(x.c, x.r.data);
      if (front !== null) x.port.guard(front.health);
    },
    words: () => "Guard equal to the health of the wall nearest the foes",
    // A move: what it guards is in the leaf's HP after the foes' turn.
    worth: () => 0,
    scales: () => [],
  },
  // S19: Gatepost. Its fire does nothing; the course reads it where a foe's hit meets the walls (`unbattered`).
  unbatter: {
    part: "P-mason",
    fields: { at: is.word("right") },
    fire: () => undefined,
    words: () => "A wall to its right takes a battering hit as a plain one",
    // What it spares is in the leaf's HP after the foes' turn, through the course's own hit (index.ts).
    worth: () => 0,
    scales: () => [],
  },
  // S20: Rebuild. The wall stands on the next block as a card laid there would: the Work builds it when it reaches the
  // block, so it stands with its health, and strikes at once while a Fold stands (the tuning's `foldFresh`).
  rebuild: {
    part: "P-mason",
    fields: { kind: is.word("wall"), at: is.word("next") },
    fire: (_op, x) => {
      const at = x.reach("next", x.end)[0];
      if (at === undefined || !freeNow(x, at)) return;
      const got = x.port.fromDiscard((card) => isWall(x, card));
      if (got === null) return;
      const slot: Slot = { uid: got.uid, card: got.card, tier: got.tier, width: 1, data: x.r.data(got.card), laid: false, built: null };
      (x.slots as (Slot | null)[])[at] = slot;
      x.port.emit("rebuilt", 1, { card: got.uid, block: at });
    },
    words: () => "A wall from your discard pile stands on the next block, if it is empty and not frozen",
    worth: () => 0,
    scales: () => [],
  },
  // S21: Staggered Stones. Each wall to its right, laid this Work or standing, fires once more (the Work's `extra`).
  refire: {
    part: "P-mason",
    fields: { at: is.word("right"), kind: is.word("wall") },
    fire: (_op, x) => {
      for (const b of x.reach("right", x.end)) {
        const s = x.slots[b];
        if (s !== null && s !== undefined && s.data.wall !== undefined) x.w.extra[b]! += 1;
      }
    },
    words: () => "every wall to its right fires once more",
    worth: () => 0,
    scales: () => [WALLS_SCALE],
  },
};

/** The wall nearest the foes: of the walls standing, the one on the last block (index.ts `strikeWalls` meets it first). */
export function frontWall(c: CourseState, data: (card: string) => CourseCardData): Built | null {
  let front: Built | null = null;
  for (const w of c.built) if (stands(w, data) && (front === null || w.at > front.at)) front = w;
  return front;
}

/** The real port's wall verb (port.ts joins it): the first wall in the discard pile, oldest first, leaves it to stand. */
export const wallPort = (es: EncSim): PortSlice<"fromDiscard"> => ({
  fromDiscard: (pick) => {
    for (const uid of es.enc.piles.discard) {
      const inst = es.run.deck[uid];
      if (inst === undefined || !pick(inst.card)) continue;
      toExhausted(es, uid);
      return { uid, card: inst.card, tier: inst.tier };
    }
    return null;
  },
});

/**
 * Whether a batter hit on the wall standing at block `at` strikes it as a plain hit: a Gatepost stands on the course to
 * its left. Read by the course where a foe's hit meets the walls (index.ts `strikeWalls`, which P-rules wires).
 */
export function unbattered(c: CourseState, data: (card: string) => CourseCardData, at: number): boolean {
  return c.built.some((b) => onCourse(b) && b.at + b.width - 1 < at && data(b.card).ops.some((o) => o.op === "unbatter"));
}
