// Family `row` (A3 r1; part P-neutral, 2026-12-12): the neutral cards' ops on the row and the run (synthesis 12.2 S32 to
// S34, S37, S39's pull, S40, S41, S45) and the port's verbs over the hand, the pack's ore, the forge and Wren's health.
// The plain hit, Guard, `tier`, `twice`, `widen` and `stone` stay in work.ts (P-roads); Crowbar's `overflow` on a hit is
// P-roads's too (work.ts `strike`).
//
// What this family keeps beyond the contract's fields, and who reads it:
//   - `RowMarks` on the course's fight state (types.ts `CourseState` has no field for them yet): Sand the Blocks'
//     `salted`, Get Behind the Wall's `reach`, the cards that `stay` in the hand (Set Aside, Salt Pouch) and Wren's `hp`
//     as the foes' turn starts (Crust of Bread), each until the next turn starts. The course reads them where the foes act
//     (index.ts `rime`, `beforeBlock`), core as the hand is discarded (`keepsHand`), and Wren's turn clears them as it
//     starts (`rowTurnStart`).
//   - The cards a counting stone has counted, in its own number (`Built.n`), and which stones have counted this Work.
//   - `free` on the course's run state (forge.ts `ForgeRun`, part P-rules's): Keld's Commission's free raises, written
//     here by the port's `forgeFree` through forge.ts `withFree`; the forge spends them and the run's close carries them.
//
// The op registry (ops/index.ts) loads this family; it reads the Work, the leaf, the measure's words and the forge only
// when a card fires, is said or is priced, so it never reads one of them while the registry is still loading.

import type { CardUid, EncSim, EffectSource } from "../../../../../packages/core/src/index.ts";
import { emitMech, healPlayer, moveEnemy, toDrawTop, toExhausted, zoneOf } from "../../../../../packages/core/src/index.ts";
import type { CourseCardData, CourseOp, CourseRun, CourseState, InHand, OpOf, OreByMetal, Size, Who, WorkPort } from "../../types.ts";
import { COURSE } from "../../types.ts";
import { cardData, cardWidth, metalOf } from "../data.ts";
import { SCALES } from "../scales.ts";
import { sizeAt, stepsAt } from "../tiers.ts";
import { courseTuning } from "../tuning.ts";
import { FOE_HP, HITS } from "../value.ts";
import type { Reading } from "../value.ts";
import type { Say } from "../words.ts";
import { allOps, countWords, leftInHand, onCourse } from "./counts.ts";
import { packOre } from "./dig.ts";
import { REACHED, is } from "./family.ts";
import type { Family, FireCtx, OpHandler, PortSlice, Slot, WorkCtx, WorkScratch } from "./family.ts";

type RowOp = "again" | "acrossGap" | "climb" | "sand" | "fireHand" | "drawNext" | "countLaid" | "keep" | "returnNext" | "hits" | "pull" | "thaw" | "halfGuard" | "doubleGuard" | "reachToWalls" | "oreOnFall" | "forgeFree" | "spendOre" | "mend" | "exhaustJunk";

// ---- what this family keeps -----------------------------------------------------------------------------------------

/**
 * The marks the row's ops leave on the course's fight state, each until Wren's next turn starts (`rowTurnStart`):
 * `salted`, no block freezes (Sand the Blocks); `behind`, the cards by whose fires every foe's hit meets the walls before
 * Wren's Guard, one that reaches past walls too, by uid, one for each fire (Get Behind the Wall); `guard`, the Guard the
 * foes' turn has left her so far, which those cards hit with as her turn starts; `stay`, the cards that stay in the hand
 * as this turn ends (Set Aside, Salt Pouch), by uid; `hp` and `walls`, Wren's health and each wall's by its uid as the
 * foes' turn starts, and `mended`, what is mended of what it took (Crust of Bread). Plain JSON in the save.
 */
export type RowMarks = { readonly salted?: true; readonly behind?: readonly number[]; readonly guard?: number; readonly stay?: readonly number[]; readonly hp?: number; readonly walls?: Readonly<Record<string, number>>; readonly mended?: number };

type Marked = CourseState & { row?: RowMarks };

/** The course's fight state's row marks: none when none was set. */
export const rowMarks = (c: CourseState): RowMarks => (c as Marked).row ?? {};

const mark = (c: CourseState, m: RowMarks): void => {
  (c as Marked).row = { ...rowMarks(c), ...m };
};

/** The Work is done and the foes' turn comes: what it takes of Wren's health `hp` and of her walls' is what Crust of Bread reads, and it starts on her `guard`. */
export const foesTurnStarts = (c: CourseState, hp: number, guard: number): void => mark(c, { hp, guard, walls: Object.fromEntries(c.built.filter((b) => b.health > 0).map((b) => [String(b.uid), b.health])) });

/** A foe's hit has landed and left Wren `guard`. */
export const guardLeft = (c: CourseState, guard: number): void => mark(c, { guard });

/** What Get Behind the Wall hits the front foe with as Wren's turn starts (2026-12-22): the Guard she has left, once for each time a card of it fired. */
export const behindHits = (c: CourseState): readonly { readonly card: number; readonly amount: number }[] => {
  const { behind = [], guard = 0 } = rowMarks(c);
  return guard <= 0 ? [] : behind.map((card) => ({ card, amount: guard }));
};

/** Wren's turn starts at health `hp`: what the foes' turn took is counted (`CourseState.lost`), and the row's marks are spent (index.ts `hooks.turnStart` calls it). */
export function rowTurnStart(c: CourseState, hp: number): void {
  const lost = Math.max(0, (rowMarks(c).hp ?? hp) - hp);
  if (lost > 0) c.lost = lost;
  else delete c.lost;
  // A wall that broke has left the course, and lost all it had.
  const walls = Object.entries(rowMarks(c).walls ?? {}).reduce((n, [uid, was]) => n + Math.max(0, was - (c.built.find((b) => String(b.uid) === uid)?.health ?? 0)), 0);
  if (walls > 0) c.wallsLost = walls;
  else delete c.wallsLost;
  delete (c as Marked).row;
}

/** The cards that stay in the hand as this turn ends, by uid: the course's `keepsHand` (index.ts). */
export const handStays = (c: CourseState): readonly number[] => rowMarks(c).stay ?? [];

/**
 * The first `n` cards left in the hand stay there for next turn, left to right, junk and the cards laid this Work passed
 * over: the one rule of Set Aside and Salt Pouch. Returns them.
 */
export function stayFirst(c: CourseState, port: Pick<WorkPort, "hand" | "emit">, laid: ReadonlySet<number>, n: number): readonly number[] {
  const first = port
    .hand()
    .filter((h) => !h.junk && !laid.has(h.uid))
    .slice(0, n)
    .map((h) => h.uid);
  stay(c, port, first);
  return first;
}

/** These cards of the hand stay there as the turn ends, said once. */
export function stay(c: CourseState, port: Pick<WorkPort, "emit">, uids: readonly number[]): void {
  const more = uids.filter((uid) => !handStays(c).includes(uid));
  if (more.length === 0) return;
  mark(c, { stay: [...handStays(c), ...more] });
  port.emit("stayed", more.length);
}

/** No block freezes now (Sand the Blocks): foes/frost.ts `freeze` freezes nothing while it holds. */
export const saltedNow = (c: CourseState): boolean => rowMarks(c).salted === true;

/** Every foe's hit meets the walls before Wren's Guard now, one that reaches past walls too (Get Behind the Wall): index.ts `beforeBlock` reads it. */
export const behindWalls = (c: CourseState): boolean => rowMarks(c).behind !== undefined;

/**
 * What stays of `guard` as Wren's next turn starts: half of it, rounded down, while a Standing Stone stands, however many
 * do, so it grows by a sum and never by a product (2026-12-22); else none. The course's `keepsBlock` reads it as the
 * turn starts, and the fight's page before the Work is pressed.
 */
export const guardKept = (c: CourseState, data: (card: string) => CourseCardData, guard: number): number =>
  c.built.some((b) => onCourse(b) && data(b.card).ops.some((o) => o.op === "halfGuard")) ? Math.floor(guard / 2) : 0;

/** By the Work's scratch, the foes each card's `hits` felled in it, by the card's uid, not yet paid for by `oreOnFall`. */
const FELLED = new WeakMap<WorkScratch, Map<number, number>>();

/** By the Work's scratch, the counting stones that have counted its cards: a stone fired twice counts each card once. */
const COUNTED = new WeakMap<WorkScratch, Set<number>>();

// ---- words ----------------------------------------------------------------------------------------------------------

/** The foes a card names, as the object of a sentence, as words.ts says them. */
const WHO: Readonly<Record<Who, string>> = { front: "the front foe", farthest: "the farthest foe", every: "every foe", lit: "every lit foe", night: "every night thing", arrived: "every foe that came in this fight" };
const timesWord = (k: number): string => (k === 1 ? "once" : k === 2 ? "twice" : `${k} times`);
const cards = (n: number): string => (n === 1 ? "a card" : `${n} cards`);
const nth = (k: number): string => ["", "one", "second", "third", "fourth", "fifth", "sixth"][k] ?? `${k}th`;

const tiersWord = (n: number): string => (n === 1 ? "a tier" : `${n} tiers`);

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
    .slice(0, x.count("light", { built: x.self, end: x.end }));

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

/** One op of Pay Dirt's `then`, fired as the card's own: a hit, Guard, a hit for a count, or one of this family's ops. */
function fireThen(o: CourseOp, x: FireCtx): void {
  switch (o.op) {
    case "hit":
      return x.hit(x.foes(o.who), x.sized(x.tier, o.size));
    case "guard":
      return x.port.guard(sizeAt(x.r.t, o.size, x.tier));
    case "hitPer": {
      const count = x.count(o.count, { built: x.self, end: x.end });
      const per = typeof o.per === "number" ? o.per : sizeAt(x.r.t, o.per, x.tier);
      return x.hit(x.foes(o.who), () => count * per);
    }
    default:
      if (o.op in ROW_OPS) return (ROW_OPS[o.op as RowOp] as unknown as OpHandler<RowOp>).fire(o as never, x);
      throw new Error(`course: Pay Dirt's ops after the ore holds ${o.op}, which only a card's own fire makes (family row fires a hit, Guard, a hit for a count and its own ops)`);
  }
}

/** The words of one op of Pay Dirt's `then`. */
function thenWords(o: CourseOp, s: Say): string {
  switch (o.op) {
    case "hit":
      return `hit ${WHO[o.who]} for ${s.n(o.size)}`;
    case "guard":
      return `gain Guard ${s.n(o.size)}`;
    case "hitPer":
      return `hit ${WHO[o.who]} for ${typeof o.per === "number" ? o.per : s.n(o.per)} for each ${countWords(o.count)}`;
    default:
      if (o.op in ROW_OPS) return (ROW_OPS[o.op as RowOp] as unknown as OpHandler<RowOp>).words(o as never, s);
      throw new Error(`course: Pay Dirt's ops after the ore holds ${o.op}, which family row does not say`);
  }
}

export const ROW_OPS: Family<RowOp> = {
  // S32 Long Shift: after this Work everything standing fires once more, in the Work's own order (beside the course
  // first, then block by block), as one more Work of no row: a Cairn lifts what stands to its right, a wall mends, a spike
  // grows and rings. Each fire of it is one more such Work, so a Swing Through before it gives two (work.ts fires them).
  again: op<"again">(
    { up: is.opt(is.whole) },
    (o, x) => {
      x.w.again.push(stepsAt(o.up ?? 0, x.s.tier));
    },
    (o, s) => {
      const up = s.n(o.up ?? 0);
      return `after this Work, everything standing fires once more${up === 0 ? "" : `, ${up === 1 ? "a tier" : `${up} tiers`} higher`}`;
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
      return `the first card past the empty blocks to its right fires once more for each of them${up === 0 ? "" : `, and gains ${tiersWord(up)}`}`;
    },
  ),

  // Read the Grain (2026-12-22): a row that builds to its last card. What stands to the right is a card of the row too. With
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
      return `the second card to the right gains a tier, the third 2, the fourth 3, and so on${more === 0 ? "" : `. The last gains ${tiersWord(more)} more`}`;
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
    (o, s) => `draw ${cards(s.n(o.n))} more next turn`,
  ),

  // Counting Stones (2026-12-22): the cards laid to its right, left to right, each once however often the stone or the
  // card fires; its number is the cards counted since the last that fired more, so it carries from Work to Work.
  countLaid: op<"countLaid">(
    { every: is.count, times: is.whole },
    (o, x) => {
      const self = x.self;
      const done = COUNTED.get(x.w) ?? new Set<number>();
      if (self === null || done.has(self.uid)) return;
      COUNTED.set(x.w, done.add(self.uid));
      const times = stepsAt(o.times, x.s.tier);
      for (const l of x.row.filter((r) => r.at > x.end).sort((a, b) => a.at - b.at)) {
        self.n += 1;
        if (self.n < o.every) continue;
        self.n = 0;
        x.w.extra[l.at]! += times - 1;
        x.port.emit("counted", times, about(x));
      }
    },
    (o, s) => `it counts the cards you lay to its right: every ${nth(o.every)} fires ${timesWord(s.n(o.times))}`,
    // A place's hit for each time more, at a hand of about three cards laid to its right a Work.
    (o, _n, thing, r) => (FOE_HP * r.b.m * (stepsAt(o.times, thing.tier) - 1) * Math.min(3, Math.max(0, r.c.len - thing.at - 1))) / o.every,
  ),

  // S34 Set Aside (2026-12-22: "a tier higher for the rest of the fight"): each fire of it takes the same first cards, so a
  // second fire is a second tier for them.
  keep: op<"keep">(
    { n: is.whole },
    (o, x) => {
      x.later(() => keepFirst(x, stepsAt(o.n, x.s.tier)));
    },
    (o, s) => `after this Work, the first ${s.n(o.n) === 1 ? "card left in your hand stays" : `${s.n(o.n)} cards left in your hand stay`} there for next turn, a tier higher for the rest of the fight`,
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
      return `after this Work, attacks left in your hand fire, the widest first, one for each light lit${up === 0 ? "" : `, each ${tiersWord(up)} higher`}`;
    },
    () => 0,
    () => [SCALES.light],
  ),

  // S34 Wheelbarrow: the next card comes back for next turn where it would go to the discard pile: a move or an edge
  // laid this Work. A thing that stands keeps its block and a used-up card is gone, so neither comes back (a used-up card
  // coming back every turn would make Keld's Commission and Crust of Bread a loop a stalled fight farms).
  returnNext: op<"returnNext">(
    { at: is.word("next") },
    (op, x) => {
      for (const b of x.reach(op.at, x.end)) {
        const s = x.slots[b] ?? null;
        if (s === null || !s.laid || s.data.kind === "stands" || s.data.kind === "spike" || s.data.usedUp === true) continue;
        x.later(() => x.port.returnNext(s.uid));
      }
    },
    (op) => `after this Work, ${REACHED[op.at]} comes back to your hand next turn instead of going to your discard pile`,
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
      if (k === 1) return `hit ${WHO[o.who]} for ${s.n(o.size)}`;
      return `hit ${WHO[o.who]} for ${s.n(o.size)}, ${timesWord(k)}${o.who === "front" ? ", each time whichever foe is in front" : ""}`;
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
    () => "the farthest foe moves to the front",
  ),

  // S40 Sand the Blocks: every frozen block thaws, and no block freezes before the next Work. A thaw alone was a card that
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
    () => "frozen blocks thaw, and none freezes before your next Work",
  ),

  // Sand the Blocks (2026-12-22): the Work sands its block and the blocks left empty once it is done, since the card laid on
  // one next turn is what gains, and what a second fire adds comes on top. Its own block is sanded so that it pays beside a
  // full row of attacks too, and never does nothing; not every block a card fired from, or each deck would want it.
  sand: op<"sand">(
    { n: is.whole },
    (o, x) => {
      x.w.sand += stepsAt(o.n, x.s.tier);
      for (let b = x.b; b >= 0 && b <= x.end; b++) x.w.sandOn.add(b);
    },
    (o, s) => `this block and every block you leave empty this Work are sanded: next turn the card laid there gains ${tiersWord(s.n(o.n))}`,
  ),

  // Standing Stone (2026-12-22): its fire does nothing; `guardKept` reads it as Wren's next turn starts. The Guard kept is
  // Wren's own by then, which the leaf reads as it stands.
  halfGuard: op<"halfGuard">(
    {},
    () => undefined,
    () => "half your Guard stays to your next turn",
  ),

  // Dig In (2026-12-22): the Guard Wren holds as it fires, what the cards to its left gave this Work with it.
  doubleGuard: op<"doubleGuard">(
    {},
    (_op, x) => x.port.guard(x.port.wrenGuard()),
    () => "your Guard doubles",
  ),

  // S41 Get Behind the Wall: until Wren's next turn, every hit meets the walls first, one that reaches past walls too. And
  // the Guard they save her hits (2026-12-22), never stays: kept whole, Dig In would grow it by a product.
  reachToWalls: op<"reachToWalls">(
    {},
    (_op, x) => x.port.reachToWalls(x.s.uid),
    () => "until your next turn, every hit meets your walls before your Guard, even one that reaches past walls. The Guard you have left then hits the front foe",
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
    (o, s) => `for each foe it fells, put ${s.n(o.n)} ore of the seam's metal in your pack`,
  ),

  // S45 Keld's Commission.
  forgeFree: op<"forgeFree">(
    {},
    (_o, x) => void (x.c.freeRaise = true),
    () => "the first raise at the forge after this fight costs no ore",
  ),

  // S45 Pay Dirt: the ore is spent from the pack, softest metal first, and only then do its ops fire; with too little ore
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
    (o, s) => `if your pack holds ${o.n} ore, spend ${o.n === 1 ? "it" : "them"} to ${o.then.map((t) => thenWords(t, s)).join(" and ")}. Ore dug this fight reaches your pack once you win`,
  ),

  // S45 Crust of Bread (2026-12-22): Wren mends what the foes' last turn took and nothing older, so no turn is worth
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
    (o, s) => `mend what the foes' last turn took from you, at most ${s.n(o.size)}`,
  ),

  // S45 Clear the Rubble (2026-12-22: it hits for the cards left first, words.ts `addedTo`).
  exhaustJunk: op<"exhaustJunk">(
    {},
    (_op, x) => void x.port.exhaustJunk(),
    () => "every Rubble in your hand leaves the fight",
  ),
};

// ---- the real port ----------------------------------------------------------------------------------------------------

/** Where the row's verbs come from in the chassis's terms: the fight itself, not a card or a relic. */
const BY: EffectSource = { src: "scene" };

/** Wren draws `n` more as her next turn starts, after the turn's own draw (core's delayed effect, rule 13's end). */
function drawLater(es: EncSim, n: number): void {
  if (n > 0) es.enc.delayed.push({ effect: [{ op: "draw", n }], source: BY, turn: es.enc.turn + 1 });
}

/** A foe takes a card that was held for next turn: one that would stay in the hand stays no more, and of one called back to it (Keld's Heirloom, `returnNext`) the one more draw that would bring it goes too. */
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
export const rowPort = (es: EncSim): PortSlice<"drawNext" | "hand" | "returnNext" | "backNext" | "pull" | "mend" | "exhaustJunk" | "ore" | "spendOre" | "reachToWalls"> => ({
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
  mend: (n) => {
    const healed = healPlayer(es.run, n);
    if (healed <= 0) return;
    es.log.emit({ e: "hp", unit: { unit: "player" }, delta: healed, after: es.run.hp, cause: "heal" });
    emitMech(es, COURSE, "healed", healed);
  },
  exhaustJunk: () => {
    const junk = es.enc.piles.hand.map((h) => h.uid).filter((u) => isJunk(es, u));
    for (const u of junk) toExhausted(es, u);
    return junk.length;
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
