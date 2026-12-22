// Family `row` (A3 r1; part P-neutral, 2026-12-12): the neutral cards' ops on the row and the run (synthesis 12.2 S32 to
// S34, S37, S39's pull, S40, S41, S45) and the port's verbs over the hand, the pack's ore, the forge and Wren's health.
// The plain hit, Guard, `tier`, `twice`, `widen` and `stone` stay in work.ts (P-roads); Crowbar's `overflow` on a hit is
// P-roads's too (work.ts `strike`).
//
// What this family keeps beyond the contract's fields, and who reads it:
//   - The after-Work step. Long Shift's second fire, the card Wheelbarrow sends back and the cards Set Aside keeps all
//     happen once the Work is done. The Work calls `againAfterWork` when `WorkScratch.again` is set, so each of those ops
//     sets it and notes what it wants in `AFTER`, keyed by the Work's scratch; Long Shift's fire is one of them.
//   - `RowMarks` on the course's fight state (types.ts `CourseState` has no field for them yet): Sand the Blocks'
//     `salted`, Get Behind the Wall's `reach` and Dig In's `guard`, each until the next turn starts. The course reads
//     them where the foes act (index.ts `rime`, `beforeBlock`) and clears them as Wren's turn starts (`rowTurnStart`).
//   - `free` on the course's run state (forge.ts `ForgeRun`, part P-rules's): Keld's Commission's free raises, written
//     here by the port's `forgeFree` through forge.ts `withFree`; the forge spends them and the run's close carries them.
//
// The op registry (ops/index.ts) loads this family; it reads the Work, the leaf, the measure's words and the forge only
// when a card fires, is said or is priced, so it never reads one of them while the registry is still loading.

import type { CardUid, EncSim, EffectSource } from "../../../../../packages/core/src/index.ts";
import { emitMech, healPlayer, moveEnemy, toDrawTop, toExhausted, zoneOf } from "../../../../../packages/core/src/index.ts";
import type { CourseOp, CourseRun, CourseState, OpOf, OreByMetal, Size, Who } from "../../types.ts";
import { COURSE } from "../../types.ts";
import { SCALES } from "../scales.ts";
import { sizeAt, stepsAt } from "../tiers.ts";
import { FOE_HP } from "../value.ts";
import type { Reading } from "../value.ts";
import { work } from "../work.ts";
import type { Say } from "../words.ts";
import { countWords } from "./counts.ts";
import { is } from "./family.ts";
import type { Family, FireCtx, OpHandler, PortSlice, WorkCtx, WorkScratch } from "./family.ts";

type RowOp = "again" | "acrossGap" | "drawNext" | "drawPer" | "keep" | "returnNext" | "hits" | "pull" | "thaw" | "guardStays" | "reachToWalls" | "oreOnFall" | "forgeFree" | "spendOre" | "mend" | "exhaustJunk";

// ---- what this family keeps -----------------------------------------------------------------------------------------

/**
 * The marks the row's ops leave on the course's fight state, each until Wren's next turn starts (`rowTurnStart`):
 * `salted`, no block freezes (Sand the Blocks); `reach`, foes' hits that reach past walls meet them (Get Behind the
 * Wall); `guard`, Wren's Guard does not fall as her turn starts (Dig In; ask A3-guard-stays). Plain JSON in the save.
 */
export type RowMarks = { readonly salted?: true; readonly reach?: true; readonly guard?: true };

type Marked = CourseState & { row?: RowMarks };

/** The course's fight state's row marks: none when none was set. */
export const rowMarks = (c: CourseState): RowMarks => (c as Marked).row ?? {};

const mark = (c: CourseState, m: RowMarks): void => {
  (c as Marked).row = { ...rowMarks(c), ...m };
};

/** Wren's turn starts: the row's marks are spent (index.ts `hooks.turnStart` calls it). */
export function rowTurnStart(c: CourseState): void {
  delete (c as Marked).row;
}

/** No block freezes now (Sand the Blocks): index.ts `rime` freezes nothing while it holds. */
export const saltedNow = (c: CourseState): boolean => rowMarks(c).salted === true;

/** A foe's hit that reaches past walls meets them now (Get Behind the Wall): index.ts `beforeBlock` reads it. */
export const reachMeetsWalls = (c: CourseState): boolean => rowMarks(c).reach === true;

/** Wren's Guard stays as her next turn starts (Dig In): the chassis reads it once ask A3-guard-stays lands. */
export const guardKept = (c: CourseState): boolean => rowMarks(c).guard === true;

/** What one Work's row ops want done once it is over (`againAfterWork`): `again` holds the tiers higher of each fire more. */
type After = { readonly again: number[]; readonly back: number[]; keep: number };

/** By the Work's scratch: what its row ops want done once it is over. Gone with the Work. */
const AFTER = new WeakMap<WorkScratch, After>();

/** What this Work's row ops want once it is over; asking for it sets the scratch's `again`, so the Work calls the step. */
function after(x: WorkCtx): After {
  let a = AFTER.get(x.w);
  if (a === undefined) {
    a = { again: [], back: [], keep: 0 };
    AFTER.set(x.w, a);
  }
  x.w.again = true;
  return a;
}

/** The card goes back to the hand for next turn once this Work is over, once however often it is asked (Wheelbarrow; a card that `comesBack`). */
export function comeBack(x: WorkCtx, uid: number): void {
  const { back } = after(x);
  if (!back.includes(uid)) back.push(uid);
}

/** By the Work's scratch, the foes each card's `hits` felled in it, by the card's uid, not yet paid for by `oreOnFall`. */
const FELLED = new WeakMap<WorkScratch, Map<number, number>>();

/**
 * By the course's fight state, the cards laid in the Work now ending, for the real port's `keep`, which reads the hand
 * and must leave the cards laid there (a laid move stays in the hand until the turn's end). Set just before the after-Work
 * step calls `keep`; the Work's `c` is the encounter's own course state (index.ts `turnEnd`).
 */
const LAID = new WeakMap<object, ReadonlySet<number>>();

// ---- words ----------------------------------------------------------------------------------------------------------

/** The foes a card names, as the object of a sentence, as words.ts says them. */
const WHO: Readonly<Record<Who, string>> = { front: "the front foe", farthest: "the farthest foe", every: "every foe", lit: "every lit foe", night: "every night thing", arrived: "every foe that came in this fight" };
const timesWord = (k: number): string => (k === 1 ? "once" : k === 2 ? "twice" : `${k} times`);
const cards = (n: number): string => (n === 1 ? "a card" : `${n} cards`);

/** How many hits a `hits` op makes at a tier. */
const timesAt = (op: OpOf<"hits">, s: { readonly n: (s: Size) => number }): number => (typeof op.times === "number" ? op.times : s.n(op.times));

/** The foes a word names on the leaf's board: one for the front or the farthest, the night things, else every foe. */
const targets = (who: Who, r: Reading): number => (who === "front" || who === "farthest" ? Math.min(1, r.b.foes) : who === "night" ? r.b.night : r.b.foes);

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
  // grows and rings. Each fire of it is one more such Work, so a Swing Through before it gives two.
  again: op<"again">(
    { up: is.opt(is.whole) },
    (o, x) => {
      after(x).again.push(stepsAt(o.up ?? 0, x.s.tier));
    },
    (o, s) => {
      const up = s.n(o.up ?? 0);
      return `after this Work, everything standing fires once more${up === 0 ? "" : `, ${up === 1 ? "a tier" : `${up} tiers`} higher`}`;
    },
  ),

  // S33 Leave a Gap: the first card past one or more empty blocks to its right fires twice, a tier higher for each empty
  // block before it. A frozen block holds no card, so it is a gap too. With the next block taken, or nothing past a gap,
  // it does nothing and the Work says so.
  acrossGap: op<"acrossGap">(
    {},
    (_op, x) => {
      const taken = new Array<boolean>(x.c.len).fill(false);
      x.slots.forEach((s, at) => {
        if (s !== null && s !== undefined) for (let b = at; b < at + s.width && b < x.c.len; b++) taken[b] = true;
      });
      let empty = 0;
      for (let b = x.end + 1; b < x.c.len; b++) {
        if (!taken[b]) {
          empty += 1;
          continue;
        }
        if (empty === 0) break;
        x.w.extra[b]! += 1;
        x.w.gain[b]! += empty;
        return;
      }
      if (x.b >= 0) x.port.emit("alone", 0, about(x));
    },
    // A3 r2 (the true-text C4): it works only from an empty block just right of it, and the words say so.
    () => "if the block to its right is empty, the first card past the empty blocks fires twice, a tier higher for each of them",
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

  // S34 Counting Stones: by the count as it fires, so a Cairn built to its left this Work counts.
  drawPer: op<"drawPer">(
    { count: is.counted, per: is.whole },
    (o, x) => {
      const n = stepsAt(o.per, x.s.tier) * x.count(o.count, { built: x.self, end: x.end });
      if (n <= 0) return;
      x.port.drawNext(n);
      x.port.emit("drew", n, about(x));
    },
    (o, s) => `draw ${cards(s.n(o.per))} more next turn for each ${countWords(o.count)}`,
    () => 0,
    (o) => (o.count === "own" ? [] : [SCALES[o.count]]),
  ),

  // S34 Set Aside: once the Work is over, the first cards left in the hand that were not laid stay for next turn.
  keep: op<"keep">(
    { n: is.whole },
    (o, x) => {
      after(x).keep += stepsAt(o.n, x.s.tier);
    },
    (o, s) => `after this Work, the first ${s.n(o.n) === 1 ? "card left in your hand stays" : `${s.n(o.n)} cards left in your hand stay`} there for next turn`,
  ),

  // S34 Wheelbarrow: the next card comes back for next turn where it would go to the discard pile: a move or an edge
  // laid this Work. A thing that stands keeps its block and a used-up card is gone, so neither comes back (a used-up card
  // coming back every turn would make Keld's Commission and Crust of Bread a loop a stalled fight farms).
  returnNext: op<"returnNext">(
    { at: is.word("next") },
    (_op, x) => {
      const [b] = x.reach("next", x.end);
      const s = b === undefined ? null : (x.slots[b] ?? null);
      if (s === null || !s.laid || s.data.kind === "stands" || s.data.kind === "spike" || s.data.usedUp === true) return;
      comeBack(x, s.uid);
    },
    () => "after this Work, the next card comes back to your hand next turn instead of going to your discard pile",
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
      if (far !== undefined && x.port.foes().length > 1) x.port.pull(far);
    },
    () => "the farthest foe moves to the front",
  ),

  // S40 Sand the Blocks: every frozen block thaws, and no block freezes before the next Work. A thaw alone was a card that
  // did nothing: rime frozen for this turn is spent once this Work fires, and the Work is where a card fires, so the frost
  // it cleared would have cleared itself before it mattered again. The salt is what it buys: the foes' rime in the turn
  // after it freezes nothing (index.ts `rime` reads `saltedNow`).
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
    () => "every frozen block thaws, and no block freezes before your next Work",
  ),

  // S41 Dig In: Wren's Guard stays to her next turn, through the course's `keepsBlock` (ask A3-guard-stays, answered).
  guardStays: op<"guardStays">(
    {},
    (_op, x) => x.port.guardStays(),
    () => "your Guard stays to your next turn",
  ),

  // S41 Get Behind the Wall: until Wren's next turn, a hit that reaches past walls meets them as any hit does.
  reachToWalls: op<"reachToWalls">(
    {},
    (_op, x) => x.port.reachToWalls(),
    () => "until your next turn, hits that reach past walls meet your walls",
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
      x.c.extra = (x.c.extra ?? 0) + stepsAt(o.n, x.s.tier) * fell;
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
  // nothing is spent and nothing fires.
  spendOre: op<"spendOre">(
    { n: is.count, then: is.ops },
    (o, x) => {
      if (!x.port.spendOre(o.n)) return;
      x.port.emit("spent", o.n, about(x));
      for (const then of o.then) {
        if (x.port.over()) return;
        fireThen(then, x);
      }
    },
    (o, s) => `if your pack holds ${o.n} ore, spend ${o.n === 1 ? "it" : "them"} to ${o.then.map((t) => thenWords(t, s)).join(" and ")}`,
  ),

  // S45 Crust of Bread: Wren mends, never above her health (core `healPlayer`).
  mend: op<"mend">(
    { size: is.size },
    (o, x) => x.port.mend(sizeAt(x.r.t, o.size, x.tier)),
    (o, s) => `mend ${s.n(o.size)} health`,
    (o, _n, thing, r) => sizeAt(r.t, o.size, thing.tier),
  ),

  // S45 Clear the Rubble: every junk card in the hand leaves the fight, and Wren draws as many more next turn.
  exhaustJunk: op<"exhaustJunk">(
    {},
    (_op, x) => {
      const n = x.port.exhaustJunk();
      if (n <= 0) return;
      x.port.drawNext(n);
      x.port.emit("drew", n, about(x));
    },
    () => "every Rubble in your hand leaves the fight, and you draw that many more cards next turn",
  ),
};

/**
 * Once the Work is over, when a row op asked for it (`WorkScratch.again`; work.ts calls it): Long Shift's second fire of
 * everything standing, once for each of its fires, then the cards Wheelbarrow sends back, then the cards Set Aside keeps.
 */
export function againAfterWork(x: WorkCtx): void {
  const a = AFTER.get(x.w);
  if (a === undefined) return;
  AFTER.delete(x.w);
  for (const up of a.again) {
    if (x.port.over()) return;
    x.port.emit("again", x.c.built.length);
    work(x.c, [], x.port, x.r, up);
  }
  if (x.port.over()) return;
  for (const card of a.back) x.port.returnNext(card);
  if (a.keep > 0) {
    LAID.set(x.c, new Set([...x.w.laidNow, ...a.back]));
    x.port.keep(a.keep);
  }
}

// ---- the real port ----------------------------------------------------------------------------------------------------

/** Where the row's verbs come from in the chassis's terms: the fight itself, not a card or a relic. */
const BY: EffectSource = { src: "scene" };

/** Wren draws `n` more as her next turn starts, after the turn's own draw (core's delayed effect, rule 13's end). */
function drawLater(es: EncSim, n: number): void {
  if (n > 0) es.enc.delayed.push({ effect: [{ op: "draw", n }], source: BY, turn: es.enc.turn + 1 });
}

/** A card of the hand goes on top of the draw pile with one more draw next turn: it is in next turn's hand beside the turn's own draw. */
function holdForNextTurn(es: EncSim, card: CardUid): boolean {
  if (zoneOf(es.enc, card) !== "hand") return false;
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
export const rowPort = (es: EncSim): PortSlice<"drawNext" | "keep" | "returnNext" | "pull" | "mend" | "exhaustJunk" | "ore" | "spendOre" | "guardStays" | "reachToWalls"> => ({
  drawNext: (n) => drawLater(es, n),
  // The first cards of the hand that were not laid this Work and are not junk, left to right.
  keep: (n) => {
    const c = courseState(es);
    const laid = c === null ? new Set<number>() : (LAID.get(c) ?? new Set<number>());
    const kept = es.enc.piles.hand
      .map((h) => h.uid)
      .filter((u) => !laid.has(u) && !isJunk(es, u))
      .slice(0, n);
    // Drawn first next turn in the hand's own order: the last put on top is drawn first.
    for (const u of [...kept].reverse()) holdForNextTurn(es, u);
    drawLater(es, kept.length);
  },
  returnNext: (card) => {
    if (holdForNextTurn(es, card as CardUid)) drawLater(es, 1);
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
  guardStays: () => {
    const c = courseState(es);
    if (c !== null) mark(c, { guard: true });
  },
  reachToWalls: () => {
    const c = courseState(es);
    if (c !== null) mark(c, { reach: true });
  },
});
