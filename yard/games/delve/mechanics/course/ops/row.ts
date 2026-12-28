// Family `row` (A3 r1; part P-neutral, 2026-12-12): the neutral cards' ops on the row and the run (synthesis 12.2 S32 to
// S34, S37, S39's pull, S40, S41, S45) and the port's verbs over the hand, the pack's ore, the forge and Wren's health.
// The plain hit, Guard, `tier`, `twice`, `widen` and `stone` stay in work.ts (P-roads); Crowbar's `overflow` on a hit is
// P-roads's too (work.ts `strike`).
//
// What this family keeps beyond the contract's fields, and who reads it:
//   - `RowMarks` on the course's fight state (marks.ts): Salt the Ice'
//     `salted`, Get Behind the Wall's `reach`, the cards that `stay` in the hand (Set Aside, Deep Pocket) and Wren's `hp`
//     as the foes' turn starts (Crust of Bread), each until the next turn starts. The course reads them where the foes act
//     (index.ts `rime`, `beforeBlock`), core as the hand is discarded (`keepsHand`), and Wren's turn clears them as it
//     starts (`rowTurnStart`).
//   - Which counting stones have given a block its fires more this Work (`COUNTED`).
//   - `free` on the course's run state (forge.ts `ForgeRun`, part P-rules's): Favour's free raises, written
//     here by the port's `forgeFree` through forge.ts `withFree`; the forge spends them and the run's close carries them.
//
// The op registry (ops/index.ts) loads this family; it reads the Work, the leaf, the measure's words and the forge only
// when a card fires, is said or is priced, so it never reads one of them while the registry is still loading.

import type { CardUid, EncSim, EffectSource, RelicId } from "../../../../../packages/core/src/index.ts";
import { emitMech, healPlayer, moveEnemy, toDrawTop, toExhausted, zoneOf } from "../../../../../packages/core/src/index.ts";
import type { CourseCardData, CourseOp, CourseRun, CourseState, InHand, OpOf, OreByMetal, Size, Who, WorkPort } from "../../types.ts";
import { COURSE } from "../../types.ts";
import { cardData, cardWidth, metalOf } from "../data.ts";
import { atPoint } from "../keepsakes.ts";
import { SCALES } from "../scales.ts";
import { sizeAt, stepsAt } from "../tiers.ts";
import { courseTuning } from "../tuning.ts";
import { FOE_HP, HITS } from "../value.ts";
import type { Reading } from "../value.ts";
import { hitWords, levels } from "../who.ts";
import type { Say } from "../words.ts";
import { allOps, cairnStands, countWords, leftInHand, onCourse, timesWord } from "./counts.ts";
import { packOre } from "./dig.ts";
import { is, reachedDo } from "./family.ts";
import type { Family, FireCtx, OpHandler, PortSlice, Slot, WorkCtx, WorkScratch } from "./family.ts";
import { gapsOf, mark, rowMarks, setMarks } from "./marks.ts";
import { rollHits, rollOn, rollsLeft, rollsTo } from "./roll.ts";

type RowOp = "again" | "acrossGap" | "climb" | "sand" | "fireHand" | "drawNext" | "blockTimes" | "keep" | "returnNext" | "hits" | "pull" | "thaw" | "halfGuard" | "hunker" | "balance" | "reachToWalls" | "oreOnFall" | "forgeFree" | "spendOre" | "mend" | "exhaustJunk" | "lastJob" | "pair" | "burnBlock" | "roll";

// ---- what this family keeps -----------------------------------------------------------------------------------------

/** The Work is done and the foes' turn comes: what it takes of her walls' health is what Crust of Bread reads, and it starts on her `guard`. A turn begun in a save from before `hp` was marked then counts from here. */
export const foesTurnStarts = (c: CourseState, hp: number, guard: number): void => mark(c, { hp: rowMarks(c).hp ?? hp, guard, walls: Object.fromEntries(c.built.filter((b) => b.health > 0).map((b) => [String(b.uid), b.health])) });

/** A foe's hit has landed and left Wren `guard`. */
export const guardLeft = (c: CourseState, guard: number): void => mark(c, { guard });

/** What Get Behind the Wall hits the front foe with as Wren's turn starts (2026-12-22): the Guard she has left, once for each time a card of it fired. */
export const behindHits = (c: CourseState): readonly { readonly card: number; readonly amount: number }[] => {
  const { behind = [], guard = 0 } = rowMarks(c);
  return guard <= 0 ? [] : behind.map((card) => ({ card, amount: guard }));
};

/**
 * Wren's turn starts at health `hp`: what she lost since her last one began is counted (`CourseState.lost`), and the row's
 * marks are spent (index.ts `hooks.turnStart` calls it). Regression (2026-12-24): it was counted from the end of her Work, so
 * a snap in that Work, which is one of last turn's losses, was healed by no Crust of Bread.
 */
export function rowTurnStart(c: CourseState, hp: number): void {
  const lost = Math.max(0, (rowMarks(c).hp ?? hp) + (rowMarks(c).healed ?? 0) - hp);
  if (lost > 0) c.lost = lost;
  else delete c.lost;
  // A wall that broke has left the course, and lost all it had.
  const walls = Object.entries(rowMarks(c).walls ?? {}).reduce((n, [uid, was]) => n + Math.max(0, was - (c.built.find((b) => String(b.uid) === uid)?.health ?? 0)), 0);
  if (walls > 0) c.wallsLost = walls;
  else delete c.wallsLost;
  setMarks(c, { hp });
}

/** The cards that stay in the hand as this turn ends, by uid: the course's `keepsHand` (index.ts). */
export const handStays = (c: CourseState): readonly number[] => rowMarks(c).stay ?? [];

/**
 * The first `n` cards left in the hand stay there for next turn, left to right, junk and the cards laid this Work passed
 * over: the one rule of Set Aside and Deep Pocket. Returns them.
 */
export function stayFirst(c: CourseState, port: Pick<WorkPort, "hand" | "emit">, laid: ReadonlySet<number>, n: number, by?: RelicId): readonly number[] {
  const first = port
    .hand()
    .filter((h) => !h.junk && !laid.has(h.uid))
    .slice(0, n)
    .map((h) => h.uid);
  stay(c, port, first, by);
  return first;
}

/** The ops that go along the hand from the left as a card fires: whom Set Aside keeps, what Bright as Day and Tool on Tool activate from it. */
const ALONG: ReadonlySet<CourseOp["op"]> = new Set<CourseOp["op"]>(["keep", "fireHand", "edgesFromHand"]);
export const alongHand = (d: CourseCardData): boolean => allOps(d).some((o) => ALONG.has(o.op));

/** These cards of the hand stay there as the turn ends, said once; `by`: the keepsake that keeps them. */
export function stay(c: CourseState, port: Pick<WorkPort, "emit">, uids: readonly number[], by?: RelicId): void {
  const more = uids.filter((uid) => !handStays(c).includes(uid));
  if (more.length === 0) return;
  mark(c, { stay: [...handStays(c), ...more] });
  port.emit("stayed", more.length, by === undefined ? undefined : { relic: by });
}

/** No block freezes now (Salt the Ice): foes/frost.ts `freeze` freezes nothing while it holds. */
export const saltedNow = (c: CourseState): boolean => rowMarks(c).salted === true;

/** Every foe's hit meets the walls before Wren's Guard now, one that reaches past walls too (Get Behind the Wall): index.ts `beforeBlock` reads it. */
export const behindWalls = (c: CourseState): boolean => rowMarks(c).behind !== undefined;

/**
 * What stays of `guard` as Wren's next turn starts: half of it, rounded down, while a Standing Stone stands, however many
 * do, so it grows by a sum and never by a product (2026-12-22); all of it by a keepsake `held` (Tortoise); else none. The
 * course's `keepsBlock` reads it as the turn starts, and the fight's page before the Work is pressed.
 */
export const guardKept = (c: CourseState, data: (card: string) => CourseCardData, guard: number, held: readonly string[]): number =>
  Math.max(atPoint("guardStays", { held, c, n: guard }), c.built.some((b) => cairnStands(b) && data(b.card).ops.some((o) => o.op === "halfGuard")) ? Math.floor(guard / 2) : 0);

/** By the Work's scratch, the foes each card's `hits` felled in it, by the card's uid, not yet paid for by `oreOnFall`. */
const FELLED = new WeakMap<WorkScratch, Map<number, number>>();

/** By the Work's scratch, the cards that have done what they do once a Work: a counting stone fired twice gives its block no more, and Both Hands pairs once. */
const COUNTED = new WeakMap<WorkScratch, Set<number>>();

// ---- words ----------------------------------------------------------------------------------------------------------

/** How many hits a `hits` op makes at a tier. */
const timesAt = (op: OpOf<"hits">, s: { readonly n: (s: Size) => number }): number => (typeof op.times === "number" ? op.times : s.n(op.times));

/** The foes a word names on the leaf's board: one for the front or the farthest, the night things, else every foe. */
const targets = (who: Who, r: Reading): number => (who === "front" || who === "farthest" ? Math.min(1, r.b.foes) : who === "night" ? r.b.night : r.b.foes);

/** The first block of the first card past the empty blocks just right of block `end`, or null with no empty block there or no card past them. */
export function pastGap(slots: readonly (Slot | null)[], end: number, len: number): number | null {
  for (let b = end + 1; b < len; b++) if ((slots[b] ?? null) !== null) return b === end + 1 ? null : b;
  return null;
}

/** Whether a card is an attack, as Bright as Day's face says it: it hits a foe, and it keeps no block. */
export const isAttack = (d: CourseCardData): boolean => (d.kind === "move" || d.kind === "edge") && allOps(d).some((o) => HITS.has(o.op));

/** Bright as Day: the attacks left in the hand that fire now, the widest first and then from the left, one for each light lit. */
const thrownNext = (x: FireCtx): readonly InHand[] =>
  leftInHand(x)
    .filter((h) => !h.junk && isAttack(x.r.data(h.card)))
    .sort((a, b) => b.width - a.width)
    .slice(0, x.count("light", { built: x.self }));

/** Set Aside: the first `n` cards left in the hand stay for next turn, each a tier higher for the rest of the fight. */
function keepFirst(x: WorkCtx, n: number): void {
  const kept = (x.c.kept ??= {});
  for (const uid of stayFirst(x.c, x.port, x.w.laidNow, n)) {
    kept[String(uid)] = (kept[String(uid)] ?? 0) + 1;
    x.port.emit("kept", 1, { card: uid });
  }
}

// ---- the ops --------------------------------------------------------------------------------------------------------

/** What a fire is about, for its words: the card and its block; a thing beside the course has no block. */
const about = (x: FireCtx) => (x.b < 0 ? { card: x.s.uid } : { card: x.s.uid, block: x.b });

/** A handler that fires, says and prices one op and grows with nothing. */
function op<K extends RowOp>(fields: OpHandler<K>["fields"], fire: OpHandler<K>["fire"], words: OpHandler<K>["words"], worth: OpHandler<K>["worth"] = () => 0, scales: OpHandler<K>["scales"] = () => []): OpHandler<K> {
  return { part: "P-neutral", fields, fire, words, worth, scales };
}
/** One that holds (family.ts `OpHandler.holds`). */
const holding = <K extends RowOp>(h: OpHandler<K>): OpHandler<K> => ({ ...h, holds: true });

/** Whether a card or thing is on a block still: a wall that broke this Work is there no more. */
const there = (x: Pick<WorkCtx, "c">, s: Slot | null | undefined): s is Slot => s !== null && s !== undefined && (s.built === null || x.c.built.includes(s.built));

/**
 * What a Counting Stones has the thing or card on its block gain, before anything fires: it is higher each time it goes, the
 * stone left of it or right (2026-12-24). A stone laid on a foe's stone is spent on that, and gives nothing.
 */
export function liftNamed(x: WorkCtx): void {
  x.slots.forEach((s, b) => {
    if (!there(x, s) || s.under === true || (s.laid && x.c.stones?.[b] !== undefined)) return;
    for (const o of s.data.ops) {
      const up = o.op === "blockTimes" ? stepsAt(o.up, s.tier) : 0;
      if (o.op !== "blockTimes" || up === 0) continue;
      const at = x.slots.findIndex((y, i) => there(x, y) && i < o.block && o.block <= i + y.width), to = x.slots[at];
      if (at === -1 || at === b || (to!.laid && guardsOnly(x, at))) continue;
      x.w.gain[at]! += up;
      x.port.lifts?.(s.uid, to!.uid, up);
    }
  });
}

/** Whether a card laid on block `at` gives Guard in place of firing: a Hunker Down lies left of it, whether it has fired yet or not. */
const guardsOnly = (x: Pick<WorkCtx, "slots">, at: number): boolean => x.slots.some((s, i) => s?.laid === true && s.under !== true && i + s.width <= at && s.data.ops.some((o) => o.op === "hunker"));

/** The first blocks of the cards on both sides of the firing card, where they are the same card; null where they are not, or one side is empty. */
function twinsAt(x: Pick<FireCtx, "slots" | "b" | "end" | "c">): readonly [number, number] | null {
  const l = x.slots.findIndex((s, i) => there(x, s) && i + s.width === x.b), left = x.slots[l], right = x.slots[x.end + 1];
  return there(x, left) && there(x, right) && left.card === right.card ? [l, x.end + 1] : null;
}

/** One op of Throw Ore's `then`, fired as the card's own: a hit, Guard, a hit for a count, or one of this family's ops. */
function fireThen(o: CourseOp, x: FireCtx): void {
  switch (o.op) {
    case "hit":
      return x.hit(x.foes(o.who), x.sized(x.tier, o.size));
    case "guard":
      return x.port.guard(sizeAt(x.r.t, o.size, x.tier));
    case "hitPer": {
      const count = x.count(o.count, { built: x.self });
      const per = typeof o.per === "number" ? o.per : sizeAt(x.r.t, o.per, x.tier);
      return x.hit(x.foes(o.who), () => count * per);
    }
    default:
      if (o.op in ROW_OPS) return (ROW_OPS[o.op as RowOp] as unknown as OpHandler<RowOp>).fire(o as never, x);
      throw new Error(`course: Throw Ore's ops after the ore holds ${o.op}, which only a card's own fire makes (family row fires a hit, Guard, a hit for a count and its own ops)`);
  }
}

/** The words of one op of Throw Ore's `then`. */
function thenWords(o: CourseOp, s: Say): string {
  switch (o.op) {
    case "hit":
      return hitWords(o.who, s.n(o.size));
    case "guard":
      return `Guard ${s.n(o.size)}`;
    case "hitPer":
      return `${hitWords(o.who, typeof o.per === "number" ? o.per : s.n(o.per))} per ${countWords(o.count)}`;
    default:
      if (o.op in ROW_OPS) return (ROW_OPS[o.op as RowOp] as unknown as OpHandler<RowOp>).words(o as never, s);
      throw new Error(`course: Throw Ore's ops after the ore holds ${o.op}, which family row does not say`);
  }
}

export const ROW_OPS: Family<RowOp> = {
  // S32 Long Shift: after this Work everything standing fires once more, in the Work's own order (beside the course
  // first, then block by block), as one more Work of no row: a Cairn lifts what stands to its right, a wall mends, a spike
  // grows and rings. Each fire of it is one more such Work, so a Once More before it gives two (work.ts fires them).
  again: op<"again">(
    { up: is.opt(is.whole) },
    (o, x) => {
      x.w.again.push(stepsAt(o.up ?? 0, x.s.tier));
    },
    (o, s) => {
      const up = s.n(o.up ?? 0);
      return `everything that stands activates again${up === 0 ? "" : `, ${levels(up)} higher`}`;
    },
  ),

  // S33 Leave a Gap (2026-12-22: an empty block is one more copy of the best card, and no longer a tier too): the first
  // card past the empty blocks just right of it fires once more for each of them. A frozen block holds no card, so it is a
  // gap too. With the next block taken, or nothing past a gap, it does nothing and the Work says so.
  acrossGap: op<"acrossGap">(
    { up: is.whole },
    (o, x) => {
      const b = pastGap(x.slots, x.end, x.c.len);
      if (b === null) {
        if (x.b >= 0) x.port.emit("alone", 0, about(x));
        return;
      }
      const empty = b - x.end - 1;
      x.w.extra[b]! += empty;
      x.w.gain[b]! += stepsAt(o.up, x.s.tier);
      x.port.emit("gapped", empty, about(x));
    },
    (o, s) => {
      const up = s.n(o.up);
      return `the card past the empty blocks activates once more per block${up === 0 ? "" : `, and gains ${levels(up)}`}`;
    },
  ),

  // Staircase (2026-12-22): a row that builds to its last card. What stands to the right is a card of the row too. With
  // one card there and nothing more for the last, it changes nothing and the Work says so.
  climb: op<"climb">(
    { at: is.word("right"), last: is.whole },
    (o, x) => {
      const right = x.reach("right", x.end).filter((b) => (x.slots[b] ?? null) !== null);
      const last = right.at(-1);
      if (last === undefined) return;
      const more = stepsAt(o.last, x.s.tier);
      right.forEach((b, k) => (x.w.gain[b]! += k));
      x.w.gain[last]! += more;
      if (right.length === 1 && more === 0 && x.b >= 0) x.port.emit("alone", 1, about(x));
    },
    (o, s) => {
      const more = s.n(o.last);
      return `the second card after it gains a level, the third 2, and so on${more === 0 ? "" : `. The last gains ${more} more`}`;
    },
  ),

  // S34 Second Wind, and Glowworm Jar as it is built.
  drawNext: op<"drawNext">(
    { n: is.whole },
    (o, x) => {
      const n = stepsAt(o.n, x.s.tier);
      x.port.drawNext(n);
      x.port.emit("drew", n, about(x));
    },
    (o, s) => `draw ${s.n(o.n)} more next turn`,
  ),

  // Counting Stones (2026-12-24; it counted the cards laid and fired every fourth twice, which asked for no block): what lies
  // on one block goes more often in each Work, laid or standing, left or right of the stone. Each stone gives it once a Work,
  // or two of them each on the other's block went on for ever. On that block itself it gives nothing.
  blockTimes: holding(op<"blockTimes">(
    { block: is.count, times: is.whole, up: is.whole },
    (o, x) => {
      const done = COUNTED.get(x.w) ?? new Set<number>();
      const at = x.slots.findIndex((s, i) => there(x, s) && i < o.block && o.block <= i + s.width);
      if (at === -1 || at === x.b || done.has(x.s.uid) || (x.slots[at]!.laid && guardsOnly(x, at))) return;
      COUNTED.set(x.w, done.add(x.s.uid));
      const times = stepsAt(o.times, x.s.tier);
      if (at > x.b) x.w.extra[at]! += times - 1;
      else x.w.backs.push({ at, n: times - 1 });
      x.port.emit("counted", times, about(x));
    },
    (o, s) => `what lies on block ${o.block} activates ${timesWord(s.n(o.times))}${s.each}${s.n(o.up) === 0 ? "" : `, +${s.n(o.up)} ${s.n(o.up) === 1 ? "level" : "levels"}`}`,
    // A place's hit for each time more, and its tiers each time.
    (o, _n, thing, r) => (o.block > r.c.len ? 0 : FOE_HP * (r.b.m * (stepsAt(o.times, thing.tier) - 1) + r.b.step * stepsAt(o.up, thing.tier) * stepsAt(o.times, thing.tier))),
  )),

  // Rocking Stone (2026-12-24; it hit for each block the course had, wherever it lay): it weighs the row as it goes, a wide card
  // as one, so laying a card on either side is a choice, and a row built to its end stops it.
  balance: op<"balance">(
    { who: is.who, size: is.size },
    (o, x) => {
      const on = x.slots.flatMap((s, i) => (there(x, s) && i !== x.b ? [i] : []));
      const left = on.filter((i) => i < x.b).length, right = on.length - left;
      x.port.weighs?.(x.s.uid, left, right);
      if (left === right) x.hit(x.foes(o.who), x.sized(x.tier, o.size));
      // Regression (a reader of the text, 2026-12-25): it activated turn after turn, hit nobody, and no line said why.
      else x.port.emit("tilts", left, { ...about(x), right });
    },
    // 2026-12-24: "with as many cards left as right" stood in four lines, and left no room for its picture in the hand.
    (o, s) => `${hitWords(o.who, s.n(o.size))}${s.each} as the middle card`,
    // It balances about every other turn.
    (o, _n, thing, r) => (FOE_HP * sizeAt(r.t, o.size, thing.tier) * targets(o.who, r)) / 2,
  ),

  // S34 Set Aside (2026-12-22: "a tier higher for the rest of the fight"): each fire of it takes the same first cards, so a
  // second fire is a second tier for them.
  keep: op<"keep">(
    { n: is.whole },
    (o, x) => {
      x.later(() => keepFirst(x, stepsAt(o.n, x.s.tier)));
    },
    (o, s) => `keep ${s.n(o.n)} ${s.n(o.n) === 1 ? "card" : "cards"} left in hand for next turn, a level higher`,
  ),

  // Bright as Day (2026-12-22; the critic's 14: the widest first, so a tool too wide for the row is what the light throws).
  // The cards stay in the hand and go to the discard pile with the rest, so each fire of it throws the same ones again.
  fireHand: op<"fireHand">(
    { up: is.whole },
    (o, x) =>
      x.later(() => {
        for (const h of thrownNext(x)) {
          if (x.port.over()) return;
          x.fireFromHand(h, stepsAt(o.up, x.s.tier));
        }
      }),
    (o, s) => {
      const up = s.n(o.up);
      return `cards that hit, left in hand, activate too, one per light${up === 0 ? "" : `, ${levels(up)} higher`}`;
    },
    () => 0,
    () => [SCALES.light],
  ),

  // S34 Wheelbarrow: the next card comes back for next turn where it would go to the discard pile: a move or an edge
  // laid this Work. A thing that stands keeps its block and a used-up card is gone, so neither comes back (a used-up card
  // coming back every turn would make Favour and Crust of Bread a loop a stalled fight farms).
  returnNext: op<"returnNext">(
    { at: is.word("next") },
    (op, x) => {
      for (const b of x.reach(op.at, x.end)) {
        const s = x.slots[b] ?? null;
        if (s === null || !s.laid || s.data.kind === "stands" || s.data.kind === "spike" || s.data.usedUp === true) continue;
        x.later(() => x.port.returnNext(s.uid));
      }
    },
    (op) => reachedDo(op.at, "return", "to your hand next turn"),
  ),

  // S37 Hail of Stones: separate hits, each on the foes `who` names as it lands, so a hit that fells the front foe passes
  // the next to the foe behind; each is a hit of its own, so Rise adds to each. The foes each fire fells are noted for
  // `oreOnFall`.
  hits: op<"hits">(
    { who: is.who, size: is.size, times: is.or(is.count, is.size) },
    (o, x) => {
      const each = x.sized(x.tier, o.size);
      let fell = 0;
      for (let k = timesAt(o, { n: (s) => sizeAt(x.r.t, s, x.tier) }); k > 0; k--) {
        if (x.port.over()) break;
        const before = x.port.foes();
        x.hit(x.foes(o.who), each);
        const now = new Set(x.port.foes());
        fell += before.filter((f) => !now.has(f)).length;
      }
      if (fell === 0) return;
      const felled = FELLED.get(x.w) ?? new Map<number, number>();
      felled.set(x.s.uid, (felled.get(x.s.uid) ?? 0) + fell);
      FELLED.set(x.w, felled);
    },
    (o, s) => {
      const k = timesAt(o, s);
      if (k === 1) return hitWords(o.who, s.n(o.size));
      return `${hitWords(o.who, s.n(o.size))}${o.who === "front" ? "" : ","} ${timesWord(k)}`;
    },
    (o, _n, thing, r) => FOE_HP * sizeAt(r.t, o.size, thing.tier) * (typeof o.times === "number" ? o.times : sizeAt(r.t, o.times, thing.tier)) * targets(o.who, r),
  ),

  // S39 Hook: the farthest foe comes to the front, by core's `moveEnemy` (ask A3-move-foe, answered).
  pull: op<"pull">(
    { who: is.word("farthest") },
    (o, x) => {
      const [far] = x.foes(o.who);
      // 2026-12-22: only a foe that stands in the line is moved in it (course/foes `line`).
      const line = x.port.foesAsk?.line("farthest", -1, -1) ?? x.port.foes();
      if (far !== undefined && line.length > 1 && line.includes(far)) x.port.pull(far);
    },
    () => "the last foe moves to the front",
  ),

  // S40 Salt the Ice: every frozen block thaws, and no block freezes before the next Work. A thaw alone was a card that
  // did nothing: rime frozen for this turn is spent once this Work fires, and the Work is where a card fires, so the frost
  // it cleared would have cleared itself before it mattered again. The salt is what it buys: the foes' rime in the turn
  // after it freezes nothing (foes/frost.ts `freeze` reads `saltedNow`).
  thaw: op<"thaw">(
    {},
    (_op, x) => {
      const n = x.c.rime.n;
      if (n > 0) {
        x.c.rime = { n: 0, until: 0 };
        x.port.emit("thawed", n, about(x));
      }
      mark(x.c, { salted: true });
    },
    () => "next turn nothing freezes",
  ),

  // Salt the Ice (2026-12-22): the Work sands its block and the blocks left empty once it is done, since the card laid on
  // one next turn is what gains, and what a second fire adds comes on top. Its own block is sanded so that it pays beside a
  // full row of attacks too, and never does nothing; not every block a card fired from, or each deck would want it.
  sand: op<"sand">(
    { n: is.whole },
    (o, x) => {
      x.w.sand += stepsAt(o.n, x.s.tier);
      for (let b = x.b; b >= 0 && b <= x.end; b++) x.w.sandOn.add(b);
    },
    (o, s) => `next turn this block and empty ones give ${levels(s.n(o.n))}`,
  ),

  // Standing Stone (2026-12-22): its fire does nothing; `guardKept` reads it as Wren's next turn starts. The Guard kept is
  // Wren's own by then, which the leaf reads as it stands.
  halfGuard: holding(op<"halfGuard">(
    {},
    () => undefined,
    () => "keep half your Guard",
  )),

  // Hunker Down (2026-12-24; it doubled the Guard Wren held, and lay last in every row): what is laid to its right gives Guard in
  // place of its own fires (work.ts `covers`), so where it lies parts the row. What already stands there goes on.
  hunker: op<"hunker">(
    { size: is.size },
    (o, x) => {
      const right = x.reach("right", x.end), per = sizeAt(x.r.t, o.size, x.tier);
      for (const b of right) x.w.cover[b]! += per;
      const on = right.flatMap((b) => x.slots[b] ?? []);
      if (x.b >= 0 && !on.some((s) => s.laid || s.over !== undefined)) x.port.emit("alone", on.length, about(x));
    },
    // 2026-12-24: "of the cards you lay", a line more, left no room for its picture in a hand on ten blocks.
    (o, s) => `Guard ${s.n(o.size)} per block of cards laid to its right. They do not activate`,
  ),

  // S41 Get Behind the Wall: until Wren's next turn, every hit meets the walls first, one that reaches past walls too, and
  // the part of a blow that comes from behind her (rule course.behind; its words since 2026-12-23, as asked). And
  // the Guard they save her hits (2026-12-22), never stays.
  reachToWalls: op<"reachToWalls">(
    {},
    (_op, x) => x.port.reachToWalls(x.s.uid),
    () => "your walls take every hit first. Spare Guard hits back",
  ),

  // S45 Lucky Find: for each foe this card's `hits` felled in this fire, ore of the seam's metal goes to the pack beside
  // what was dug (`CourseState.extra`, paid as the fight closes): unheard, and no count's. A fell is read off the hits this
  // family makes; a plain `hit` notes none (the report asks for work.ts `strike` to note every hit's fell).
  oreOnFall: op<"oreOnFall">(
    { n: is.whole },
    (o, x) => {
      const felled = FELLED.get(x.w);
      const fell = felled?.get(x.s.uid) ?? 0;
      if (fell === 0) return;
      felled!.delete(x.s.uid);
      packOre(x, stepsAt(o.n, x.s.tier) * fell, about(x));
    },
    (o, s) => `if the foe falls, gain ${s.n(o.n)} ore`,
  ),

  // S45 Favour.
  forgeFree: op<"forgeFree">(
    {},
    (_o, x) => void (x.c.freeRaise = true),
    () => "the forge's next raise is free",
  ),

  // S45 Throw Ore: the ore is spent from the pack, softest metal first, and only then do its ops fire; with too little ore
  // nothing is spent and nothing fires, and the Work says so (2026-12-22, played: it fired, did nothing, and no line,
  // mark or word said that the four ore dug in the fight were not in the pack yet).
  spendOre: op<"spendOre">(
    { n: is.count, then: is.ops },
    (o, x) => {
      if (!x.port.spendOre(o.n)) return x.port.emit("short", x.port.ore(), about(x));
      x.port.emit("spent", o.n, about(x));
      for (const then of o.then) {
        if (x.port.over()) return;
        fireThen(then, x);
      }
    },
    // What it does before what it costs (as asked, 2026-12-23): "Costs" says that without the ore it does nothing.
    (o, s) => `${o.then.map((t) => thenWords(t, s)).join(" and ")}. Costs ${o.n} ore from your pack`,
  ),

  // S45 Crust of Bread (2026-12-22): Wren mends what she lost last turn and nothing older, so no turn is worth
  // waiting for; what a fire mends is no longer there for the next.
  mend: op<"mend">(
    { size: is.size },
    (o, x) => {
      const mended = rowMarks(x.c).mended ?? 0;
      const n = Math.min(sizeAt(x.r.t, o.size, x.tier), (x.c.lost ?? 0) - mended);
      if (n <= 0) return;
      mark(x.c, { mended: mended + n });
      x.port.mend(n);
    },
    (o, s) => `heal last turn's losses, up to ${s.n(o.size)}`,
  ),

  // S45 Clear the Rubble (2026-12-22: it hits for the cards left first, words.ts `addedTo`).
  exhaustJunk: op<"exhaustJunk">(
    {},
    (_op, x) => x.port.exhaustJunk(leftInHand(x).flatMap((h) => (h.junk ? [h.uid] : []))),
    () => "throw out the Rubble",
  ),

  // One Last Job (2026-12-24): what it is laid on goes n times this Work, so n - 1 more than it would, and is thrown down
  // once the Work is done (work.ts, before Long Shift's rounds). It fires in the thing's own slot, before the thing.
  lastJob: op<"lastJob">(
    { n: is.whole },
    (o, x) => {
      const thing = x.slots[x.b]?.built ?? null;
      if (thing === null) return;
      x.w.extra[x.b]! += stepsAt(o.n, x.s.tier) - 1;
      x.w.downs.push(thing);
    },
    (o, s) => `lay it on something that stands. That activates ${timesWord(s.n(o.n))} and is thrown down`,
  ),

  // Both Hands (2026-12-24): the one card on both sides of it, whatever the levels, laid or standing, goes n times more: the
  // right one when the Work comes to it, the left one, which it has passed, at once (work.ts `goesAgain`). Once a Work, or a
  // Once More on each side of it went on for ever.
  pair: op<"pair">(
    { n: is.whole },
    (o, x) => {
      const done = COUNTED.get(x.w) ?? new Set<number>();
      const twins = x.b < 0 || done.has(x.s.uid) ? null : twinsAt(x);
      if (twins === null) return;
      COUNTED.set(x.w, done.add(x.s.uid));
      const n = stepsAt(o.n, x.s.tier);
      x.w.backs.push({ at: twins[0], n });
      x.w.extra[twins[1]]! += n;
      x.port.pairs?.(x.s.uid, [x.slots[twins[0]]!.uid, x.slots[twins[1]]!.uid]);
    },
    (o, s) => `if the two cards beside it are the same, both activate ${s.n(o.n) === 1 ? "again" : `${timesWord(s.n(o.n))} more`}`,
  ),
  // Burn That Bridge (2026-12-24): the block burns as the card activates and stands as a gap till her next turn, when the
  // course closes up over it (foes/holds.ts `closeGaps`). Each go of it hits each foe once more; one block goes.
  burnBlock: op<"burnBlock">(
    { size: is.size },
    (o, x) => mark(x.c, { gaps: [...gapsOf(x.c), { card: x.s.uid, block: x.b, size: sizeAt(x.r.t, o.size, x.tier), hit: [] }] }),
    // 2026-12-24, the words as asked.
    (o, s) => `this block is gone for the fight. No hit reaches you this turn, and foes that try take ${s.n(o.size)}`,
  ),
  // Runaway Cart (2026-12-24): it rolls once the row has fired, when the cards laid are off their blocks, once for each go
  // of it. Off the end is off the end: a One Last Job that would throw it down after that finds it gone.
  roll: op<"roll">(
    { per: is.size },
    (o, x) =>
      x.later(() => {
        const thing = x.self;
        if (thing === null || !x.c.built.includes(thing)) return;
        const from = thing.at, to = rollsTo(x.c, from, x.w.picks());
        rollOn(x.c, thing, to);
        if (to !== null) return x.port.emit("rolled", thing.n, { card: thing.uid, block: to });
        const hits = rollHits(thing, o, x.r.t);
        x.port.emit("rolledOff", hits, { card: thing.uid, block: from });
        x.port.toppled(thing.uid);
        x.hit(x.foes("every"), () => hits);
      }),
    // 2026-12-24, the words as asked.
    (o, s) => `each turn it rolls to the next free block. Off the end, it hits every foe for ${s.n(o.per)} per block it rolled`,
    // What it hits for as it leaves, shared out over the Works until then (value.ts counts no more of them).
    (o, n, thing, r) => (FOE_HP * rollHits({ ...thing, n: n + r.c.len - thing.at }, o, r.t) * targets("every", r)) / rollsLeft(r.c, thing.at),
  ),
};

// ---- the real port ----------------------------------------------------------------------------------------------------

/** Where the row's verbs come from in the chassis's terms: the fight itself, not a card or a relic. */
const BY: EffectSource = { src: "scene" };

/** Wren draws `n` more as her next turn starts, after the turn's own draw (core's delayed effect, rule 13's end). */
function drawLater(es: EncSim, n: number): void {
  if (n > 0) es.enc.delayed.push({ effect: [{ op: "draw", n }], source: BY, turn: es.enc.turn + 1 });
}

/** A foe takes a card that was held for next turn: one that would stay in the hand stays no more, and of one called back to it (Heirloom, `returnNext`) the one more draw that would bring it goes too. */
export function letGo(es: EncSim, card: number): void {
  const c = courseState(es);
  if (c !== null && handStays(c).includes(card)) mark(c, { stay: handStays(c).filter((uid) => uid !== card) });
  const zone = zoneOf(es.enc, card as CardUid);
  if (zone !== "window" && zone !== "unseen") return;
  const at = es.enc.delayed.findIndex(({ turn, effect: [op, ...rest] }) => turn === es.enc.turn + 1 && rest.length === 0 && op?.op === "draw" && op.n === 1);
  if (at !== -1) es.enc.delayed.splice(at, 1);
}

/** A card of the hand, or of the zone `from`, goes on top of the draw pile with one more draw next turn: it is in next turn's hand beside the turn's own draw. */
function holdForNextTurn(es: EncSim, card: CardUid, from: ReturnType<typeof zoneOf> = "hand"): boolean {
  if (zoneOf(es.enc, card) !== from) return false;
  toDrawTop(es, card);
  return true;
}

const courseState = (es: EncSim): CourseState | null => (es.enc.mech?.[COURSE] as unknown as CourseState | undefined) ?? null;
const courseRun = (es: EncSim): CourseRun => (es.run.mech?.[COURSE] as unknown as CourseRun | undefined) ?? { ore: {} };
const setCourseRun = (es: EncSim, r: CourseRun): void => {
  es.run.mech = { ...(es.run.mech ?? {}), [COURSE]: r as never };
};
const isJunk = (es: EncSim, card: CardUid): boolean => es.game.content.cards[es.run.deck[card]?.card ?? ("" as never)]?.type === "junk";

/** Ore of the pack, softest metal first. */
const byMetal = (ore: OreByMetal): [string, number][] => Object.entries(ore).sort(([a], [b]) => Number(a) - Number(b));

/** The real port's row and run verbs (port.ts joins them), over core's verbs on `es`. */
export const rowPort = (es: EncSim): PortSlice<"drawNext" | "hand" | "returnNext" | "backNext" | "pull" | "sendBack" | "mend" | "exhaustJunk" | "ore" | "spendOre" | "reachToWalls"> => ({
  drawNext: (n) => drawLater(es, n),
  hand: () =>
    es.enc.piles.hand.flatMap(({ uid }) => {
      const inst = es.run.deck[uid];
      if (inst === undefined) return [];
      const data = cardData(es.game, inst.card);
      return [{ uid, card: inst.card, tier: metalOf(es, uid), width: data === null ? 0 : cardWidth(es.game.content.cards[inst.card]!, data, courseTuning(es.game)), junk: isJunk(es, uid) }];
    }),
  returnNext: (card) => {
    if (holdForNextTurn(es, card as CardUid)) drawLater(es, 1);
  },
  // Rebuild (2026-12-22): a thing that broke or was thrown down is in the discard pile (ops/walls.ts `falls`).
  backNext: (card) => {
    if (holdForNextTurn(es, card as CardUid, "discard")) drawLater(es, 1);
  },
  // A3 r2 (the critics B1 and R8; ask A3-move-foe answered, LN359): core's `moveEnemy` puts the foe at the front.
  pull: (foe) => moveEnemy(es, foe as EncSim["enc"]["enemies"][number]["uid"], 0),
  sendBack: (foe) => moveEnemy(es, foe as EncSim["enc"]["enemies"][number]["uid"], es.enc.enemies.length - 1),
  mend: (n) => {
    const healed = healPlayer(es.run, n);
    if (healed <= 0) return;
    const c = courseState(es);
    if (c !== null) mark(c, { healed: (rowMarks(c).healed ?? 0) + healed });
    es.log.emit({ e: "hp", unit: { unit: "player" }, delta: healed, after: es.run.hp, cause: "heal" });
    emitMech(es, COURSE, "healed", healed);
  },
  exhaustJunk: (left) => {
    for (const uid of left) toExhausted(es, uid as CardUid);
  },
  ore: () => Object.values(courseRun(es).ore).reduce((a, n) => a + n, 0),
  spendOre: (n) => {
    const r = courseRun(es);
    if (Object.values(r.ore).reduce((a, k) => a + k, 0) < n) return false;
    const ore: Record<string, number> = { ...r.ore };
    let left = n;
    for (const [metal, have] of byMetal(r.ore)) {
      const take = Math.min(have, left);
      ore[metal] = have - take;
      left -= take;
      if (left === 0) break;
    }
    setCourseRun(es, { ...r, ore });
    return true;
  },
  reachToWalls: (card) => {
    const c = courseState(es);
    if (c !== null) mark(c, { behind: [...(rowMarks(c).behind ?? []), card] });
  },
});
