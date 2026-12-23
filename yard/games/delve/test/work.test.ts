// The Work's promises on a fake fight (docs/yard/delve/mechanic/synthesis.md 16.2; the T4 architect's unit "work"):
// 1, 3, 4, 5, 7, 12, 18 (the Work's part), 19, 22, 25, 28, 29 and 32; promise 33's example goes with its rewrite to the
// pool's Light the Room (bold B3, P-lamplight's). Each example is a function
// of the module it tests, so each deliberate break of 16.3 runs the same example on a planted copy of work.ts (a line or
// two changed) and is caught. T4 round 4 (2026-12-10) wrote the three roads' examples (T3 rounds 5 and 6, with LN92's
// five changes) and what stands beside the course. A3 r1 (P-roads, 2026-12-12) rewrote them to the pool's rules: Temper
// stands on its block and waits for nothing (bold B1, caps 3 and 4), Drive Home's hits are separate (B2), and every Fold
// counts (cap 5); a thing that stands and lifts in these examples is the Cairn, since the pool's Hone is a move.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { courseFaults } from "../mechanics/course/data.ts";
import { KINDS, kindId, type KindKey } from "../mechanics/course/kinds.ts";
import { digAt, magnitudeAt, reachesSeam, sizeAt } from "../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import * as real from "../mechanics/course/work.ts";
import type { Built, CourseState, CourseTuning, LaidCard, Place } from "../mechanics/types.ts";
import { PLACES } from "../mechanics/types.ts";
import type { Call } from "./helpers/fake-port.ts";
import {
  BLUESILVER, LAKE_IRON, ROOTS, STONE, WOOD, callsOf, courseOf, dataOf, eventsOf, fakeFight, hitsBy, mendsOf, lay, rulesOf,
} from "./helpers/fake-port.ts";
import { plantedCopy } from "./helpers/planted.ts";

/** The parts of work.ts an example reads: the real module, or a planted copy. */
type Course = Pick<typeof real, "work" | "faceOf" | "freeBlocks" | "lit">;

const WORK_TS = new URL("../mechanics/course/work.ts", import.meta.url);

/** A planted copy of work.ts: the real code with one defect in it (helpers/planted.ts). */
const planted = (...edits: readonly (readonly [find: string, replace: string])[]): Promise<Course> => plantedCopy<Course>(WORK_TS, ...edits);

/** M at a tier, at the draft tuning: wood 3, stone 5, bluesilver 8, lake-iron 12, roots-metal 24, then 10 a tier. */
const M = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);

/** A course with no seam, so no block is the face. */
const plain = (place: Place, over: Partial<CourseState> = {}): CourseState => courseOf(place, { seam: { metal: 0, ore: 0, start: 0 }, ...over });

/** The thing built from card `uid`. */
const builtOf = (c: CourseState, uid: number): Built | undefined => c.built.find((b) => b.uid === uid);

/** The tiers card `uid` fired at, in order. */
const firedTiers = (calls: readonly Call[], uid: number): number[] => callsOf(calls, "fired").filter((x) => x.card === uid).map((x) => x.tier);

/** The things the Work moved beside the course: each card and the block it left. */
const movedBeside = (calls: readonly Call[]) => callsOf(calls, "emit").filter((x) => x.ev === "beside").map((x) => x.about);

/** `k` separate hits of `n` (A3 r1 B2: Drive Home's hits). */
const hits = (k: number, n: number): number[] => new Array<number>(k).fill(n);

// ---- the examples ------------------------------------------------------------------------------------------------

/** Promise 1: the course fires from left to right, laid cards and built things alike. */
function promise1(m: Course): void {
  const r = rulesOf("salt");
  // The same two cards in the two orders give different numbers.
  const a = fakeFight([{}, {}]);
  m.work(plain("salt"), [lay(1, "chisel", 0), lay(2, "pick", 1)], a.port, r);
  expect(hitsBy(a.calls, 1)).toEqual([M(STONE)]);
  expect(hitsBy(a.calls, 2)).toEqual([M(BLUESILVER)]);
  const b = fakeFight([{}, {}]);
  m.work(plain("salt"), [lay(2, "pick", 0), lay(1, "chisel", 1)], b.port, r);
  expect(hitsBy(b.calls, 2)).toEqual([M(STONE)]);
  expect(hitsBy(b.calls, 1)).toEqual([M(STONE)]);
  // A thing built in an earlier Work fires in its block among the laid cards, in block order, and raises the next.
  const c = plain("salt");
  const f = fakeFight();
  m.work(c, [lay(9, "cairn", 1)], fakeFight().port, r);
  m.work(c, [lay(3, "brace", 0), lay(4, "pick", 2)], f.port, r);
  expect(callsOf(f.calls, "fired").map((x) => [x.at, x.card, x.tier])).toEqual([[0, 3, STONE], [1, 9, STONE], [2, 4, BLUESILVER]]);
}

/** Promise 3: "next" is the block after a card's last block; an empty next block does nothing, and the forecast says so. */
function promise3(m: Course): void {
  const r = rulesOf("salt");
  // Swing Through in the last block: no second fire, and nothing past it is forecast.
  const last = fakeFight();
  m.work(plain("salt"), [lay(1, "pick", 3), lay(2, "swing", 4)], last.port, r);
  expect(callsOf(last.calls, "fired").map((x) => [x.at, x.times])).toEqual([[3, 1], [4, 1]]);
  expect(hitsBy(last.calls, 1)).toHaveLength(1);
  // And the Work says it did nothing (T5 r3 looker-rules R8).
  expect(callsOf(last.calls, "emit").filter((x) => x.ev === "nothing")).toHaveLength(1);
  // Swing Through before an empty block: the block's forecast reads nothing, and the card after the gap fires once.
  const gap = fakeFight();
  m.work(plain("salt"), [lay(1, "swing", 1), lay(2, "pick", 3)], gap.port, r);
  expect(callsOf(gap.calls, "fired").map((x) => [x.at, x.times])).toEqual([[1, 1], [3, 1]]);
  expect(callsOf(gap.calls, "emit").filter((x) => x.ev === "nothing")).toHaveLength(1);
  // The next block of a card two wide is the one after its second block.
  const wide = fakeFight();
  m.work(plain("salt"), [lay(1, "swing", 0), lay(2, "mattock", 1), lay(3, "pick", 3)], wide.port, r);
  expect(callsOf(wide.calls, "fired").map((x) => [x.at, x.times])).toEqual([[0, 1], [1, 1], [1, 2], [3, 1]]);
  expect(callsOf(wide.calls, "emit").filter((x) => x.ev === "nothing")).toEqual([]);
  // A word for every block to its right with nothing there says so: Read the Grain on the last block, and Temper set on
  // the last block, where no edge lies to its right (T5 r4 looker-screen S27). Temper with an edge to its right does not.
  // The event's count is the cards to its right (T5 r6 F3): none on the last block, and two where Temper has only a
  // Swing Through and a Drive Home to its right, so its words name the edges it lacks.
  for (const key of ["grain", "temper"] as const) {
    const alone = fakeFight();
    m.work(plain("salt"), [lay(1, "pick", 0), lay(2, key, 4)], alone.port, r);
    expect(eventsOf(alone.calls, "alone"), `${KINDS[key].name} on the last block`).toEqual([0]);
  }
  const unedged = fakeFight();
  m.work(plain("salt"), [lay(1, "temper", 0), lay(2, "swing", 1), lay(3, "drive", 2)], unedged.port, r);
  expect(eventsOf(unedged.calls, "alone"), "Temper with only cards that are not edges to its right").toEqual([2]);
  const edged = fakeFight();
  m.work(plain("salt"), [lay(1, "temper", 0), lay(2, "pick", 4)], edged.port, r);
  expect(eventsOf(edged.calls, "alone"), "Temper with an edge to its right").toEqual([]);
}

/** Promise 4: "gains a tier" lasts this Work, stacks, and has no top. */
function promise4(m: Course): void {
  const r = rulesOf("salt");
  const t = COURSE_TUNING;
  // Read the Grain (two tiers for the third card to its right), then a Chisel fired twice: a roots-metal Pick fires four
  // tiers past the top.
  const c = plain("salt");
  const f = fakeFight();
  m.work(c, [lay(1, "grain", 0), lay(2, "swing", 1), lay(3, "chisel", 2), lay(4, "pick", 3, ROOTS)], f.port, r);
  expect(callsOf(f.calls, "fired").find((x) => x.card === 4)!.tier).toBe(ROOTS + 4);
  expect(hitsBy(f.calls, 4)).toEqual([M(ROOTS + 4)]);
  expect(M(ROOTS + 4)).toBe(t.magnitude[ROOTS]! + 4 * t.magnitudePast);
  // At the next Work it fires at its own tier.
  const next = fakeFight();
  m.work(c, [lay(4, "pick", 3, ROOTS)], next.port, r);
  expect(hitsBy(next.calls, 4)).toEqual([M(ROOTS)]);
  // The tiers a honed card gains as it fires last the fight, past the top too (2026-12-22): two fires of a Hone, two a fire.
  const honed = plain("salt");
  const hone = fakeFight();
  m.work(honed, [lay(1, "swing", 0), lay(5, "hone", 1), lay(4, "pick", 2, ROOTS)], hone.port, r);
  m.work(honed, [lay(4, "pick", 2, ROOTS)], hone.port, r);
  expect(hitsBy(hone.calls, 4)).toEqual([M(ROOTS), M(ROOTS + 2)]);
}

/**
 * Promise 5: a built thing keeps its block for the fight and fires at every Work; a thing set beside the course (a
 * Lampstone) keeps its block only for the Work it is laid, then stands beside the course, in every place, where a light
 * still lights (T3 round 3, LN53; LN87). The course says each one went. A3 r1 (bold B1): Temper keeps its block.
 */
function promise5(m: Course): void {
  const r = rulesOf("salt");
  const c = plain("salt");
  const one = fakeFight();
  m.work(c, [lay(1, "cairn", 1), lay(2, "pick", 2)], one.port, r);
  expect(callsOf(one.calls, "built").map((x) => x.card)).toEqual([1]);
  expect(hitsBy(one.calls, 2)).toEqual([M(BLUESILVER)]);
  expect(m.freeBlocks(c, 2, r)).toEqual([true, false, true, true, true]);
  expect(movedBeside(one.calls), "a Cairn stays on its block").toEqual([]);
  const two = fakeFight();
  m.work(c, [lay(3, "pick", 2)], two.port, r);
  expect(callsOf(two.calls, "built")).toEqual([]);
  expect(callsOf(two.calls, "fired").map((x) => [x.at, x.card])).toEqual([[1, 1], [2, 3]]);
  expect(hitsBy(two.calls, 3)).toEqual([M(BLUESILVER)]);
  // A Lampstone, set in the caves and in the Old Country: its block is free on the next turn, and the course says it went
  // beside it. A light there still lights every foe, so Dazzle (which hits only lit foes) reaches them all. A Temper set
  // there keeps its block for the fight (A3 r1, bold B1) and says it went nowhere.
  for (const place of ["salt", "hall"] as const) {
    const label = `${KINDS.lamp.name} in ${place}`;
    const rp = rulesOf(place);
    const set = plain(place);
    const first = fakeFight([{}, {}]);
    m.work(set, [lay(1, "lamp", 0)], first.port, rp);
    expect(m.freeBlocks(set, 2, rp), label).toEqual(new Array(set.len).fill(true));
    expect(builtOf(set, 1), label).toMatchObject({ at: -1, width: 0 });
    expect(movedBeside(first.calls), label).toEqual([{ card: 1, block: 0 }]);
    expect(m.lit(set, rp.data), label).toBe(true);
    const next = fakeFight([{}, {}]);
    m.work(set, [lay(2, "dazzle", 0)], next.port, rp);
    expect(callsOf(next.calls, "hit").filter((x) => x.card === 2).map((x) => x.foe), label).toEqual([100, 101]);
    const temper = plain(place);
    const kept = fakeFight([{}, {}]);
    m.work(temper, [lay(3, "temper", 0)], kept.port, rp);
    expect([m.freeBlocks(temper, 2, rp)[0], builtOf(temper, 3)?.at, movedBeside(kept.calls)], `Temper in ${place} keeps its block`).toEqual([false, 0, []]);
  }
}

/** Promise 7: the face is the last block; a digging card there digs if its tier reaches the seam and otherwise does as written. */
function promise7(m: Course): void {
  const r = rulesOf("fell");
  const t = COURSE_TUNING;
  // The meadow's seam is bluesilver: a stone Pick on its face digs, a wood one hits.
  const c = courseOf("fell");
  expect(m.faceOf(c)).toBe(3);
  const stone = fakeFight();
  m.work(c, [lay(1, "pick", 3, STONE)], stone.port, r);
  expect(eventsOf(stone.calls, "dug")).toEqual([digAt(t, STONE)]);
  expect(hitsBy(stone.calls, 1)).toEqual([]);
  expect([c.dug, c.seam.ore]).toEqual([digAt(t, STONE), c.seam.start - digAt(t, STONE)]);
  const wood = fakeFight();
  m.work(c, [lay(2, "pick", 3, WOOD)], wood.port, r);
  expect(eventsOf(wood.calls, "dug")).toEqual([]);
  expect(hitsBy(wood.calls, 2)).toEqual([M(WOOD)]);
  // A dig takes what the seam holds and no more (a bluesilver Mattock digs 2 x 3 into a seam of 4); a dug-out seam
  // has no face, and a Pick there hits.
  const out = courseOf("fell");
  const whole = fakeFight();
  m.work(out, [lay(3, "mattock", 2, BLUESILVER)], whole.port, r);
  expect(2 * digAt(t, BLUESILVER)).toBeGreaterThan(out.seam.start);
  expect(eventsOf(whole.calls, "dug")).toEqual([out.seam.start]);
  expect([out.dug, out.seam.ore, m.faceOf(out)]).toEqual([out.seam.start, 0, null]);
  const after = fakeFight();
  m.work(out, [lay(1, "pick", 3)], after.port, r);
  expect(hitsBy(after.calls, 1)).toEqual([M(STONE)]);
  // A prop's block joins at the end of its Work, so a Pick on the old last block still digs, and the face moves.
  const p = courseOf("fell");
  const prop = fakeFight();
  m.work(p, [lay(4, "prop", 0), lay(5, "pick", 3)], prop.port, r);
  expect(eventsOf(prop.calls, "dug")).toEqual([digAt(t, STONE)]);
  expect(eventsOf(prop.calls, "widened")).toEqual([1]);
  expect(callsOf(prop.calls, "usedUp").map((x) => x.card)).toEqual([4]);
  expect([p.len, m.faceOf(p)]).toEqual([5, 4]);
  const moved = fakeFight();
  m.work(p, [lay(6, "pick", 3), lay(7, "pick", 4)], moved.port, r);
  expect(hitsBy(moved.calls, 6)).toEqual([M(STONE)]);
  expect(eventsOf(moved.calls, "dug")).toEqual([digAt(t, STONE)]);
}

/**
 * Promise 12 (round 5): a spike stands on its block, rings, and has no top. Struck Lode fires at every Work with no
 * further act and adds one to its number; Raise the Fold and Temper read a count and never grow with the Works that
 * pass. A3 r1: the pool's Light the Room reads a count too (bold B3, P-lamplight's), so the growing spike here is
 * Struck Lode alone.
 */
function promise12(m: Course): void {
  const r = rulesOf("salt");
  // The growing spike on its block reads forty after forty Works, and rings at each. Swing Through before it as it is
  // set: it fires twice, adds two and rings at each fire.
  for (const spike of ["lode"] as const) {
    const c = plain("salt");
    const f = fakeFight([{}, {}]);
    m.work(c, [lay(1, spike, 0)], f.port, r);
    for (let w = 2; w <= 40; w++) m.work(c, [], f.port, r);
    expect(builtOf(c, 1)?.n, `${spike} after forty Works`).toBe(40);
    expect(eventsOf(f.calls, "rang"), spike).toEqual(new Array(40).fill(1));
    expect(callsOf(f.calls, "built"), spike).toHaveLength(1);
    const s = plain("salt");
    const g = fakeFight([{}, {}]);
    m.work(s, [lay(2, "swing", 0), lay(1, spike, 1)], g.port, r);
    expect(builtOf(s, 1)?.n, spike).toBe(2);
    expect(eventsOf(g.calls, "rang"), spike).toEqual([1, 1]);
  }
  // The Fold with two walls standing: what the wall to a card's left hits for at Work 40 is what it hit for at Work 2, each
  // wall mends its own M and no more, and the Fold rings at every Work.
  const fold = plain("salt");
  const rings: number[] = [];
  const gave: { readonly hit: number[]; readonly mended: number[] }[] = [];
  for (let w = 1; w <= 40; w++) {
    const g = fakeFight();
    m.work(fold, w === 1 ? [lay(1, "fold", 0), lay(2, "wall", 1), lay(3, "wall", 2)] : [lay(100 + w, "brace", 3)], g.port, r);
    rings.push(eventsOf(g.calls, "rang").length);
    gave.push({ hit: hitsBy(g.calls, 3), mended: eventsOf(g.calls, "mended") });
  }
  expect(gave[1], "what the Fold gives at Work 2").toEqual({ hit: [3 * M(STONE)], mended: [M(STONE), M(STONE), M(STONE)] });
  expect(gave[39], "what the Fold gives at Work 40").toEqual(gave[1]);
  expect(builtOf(fold, 1)?.n, "the Fold's number").toBe(0);
  expect(rings, "the Fold rings at every Work").toEqual(new Array(40).fill(1));
  // Temper on its block (A3 r1, bold B1) for forty Works of stone edges to its right lifts nothing and does not ring, the
  // Work it is set among them, and set with no edge to its right it is quiet too (2026-12-23).
  const temper = plain("salt");
  const set = fakeFight();
  m.work(temper, [lay(1, "temper", 0), lay(2, "pick", 1)], set.port, r);
  expect(eventsOf(set.calls, "rang"), "Temper set beside a stone edge does not ring").toEqual([]);
  const alone = fakeFight();
  m.work(plain("salt"), [lay(1, "temper", 0)], alone.port, r);
  expect(eventsOf(alone.calls, "rang"), "Temper set alone does not ring").toEqual([]);
  const after = fakeFight();
  for (let w = 2; w <= 40; w++) m.work(temper, [lay(10 + w, "pick", 1), lay(100 + w, "mattock", 2)], after.port, r);
  expect([...new Set(callsOf(after.calls, "fired").filter((x) => x.card !== 1).map((x) => x.tier))], "Temper beside stone edges lifts nothing").toEqual([STONE]);
  expect(eventsOf(after.calls, "rang"), "Temper beside stone edges does not ring").toEqual([]);
  expect(callsOf(after.calls, "fired").filter((x) => x.card === 1 && x.at === 0), "Temper fires on its block at each Work").toHaveLength(39);
}

/**
 * Promise 18 (the Work's part): a spike that is a wall (Raise the Fold), at no health, lies flat, keeps its block, and
 * stands again when it next fires; Topple to its right throws down a drystone wall and frees its block. A drystone wall
 * at no health leaves at the foes' hit, in the course module (course.test.ts); the example set one flat by hand, a state
 * the rule no longer makes (T5 r2 looker-rules F6).
 */
function promise18(m: Course): void {
  const r = rulesOf("fell");
  const c = plain("fell");
  m.work(c, [lay(1, "fold", 0)], fakeFight().port, r);
  const fold = builtOf(c, 1)!;
  expect(fold.health).toBe(2 * M(STONE));
  // A hit takes its health and it lies flat (the course module's step after Guard does this; here it is set so).
  fold.health = 0;
  fold.flat = true;
  expect(m.freeBlocks(c, 2, r)).toEqual([false, true, true, true]);
  const stands = fakeFight();
  m.work(c, [], stands.port, r);
  // It mends M (no Fold stood as it fired, and no wall stands for its step) and stands again with that.
  expect(builtOf(c, 1)).toMatchObject({ at: 0, flat: false, health: M(STONE) });
  expect(eventsOf(stands.calls, "stood")).toEqual([M(STONE)]);
  // Topple to the right of a drystone wall: the wall stands as it fires, then is thrown down for its health and its
  // block is free; the Fold, a spike, stands.
  const topple = fakeFight();
  m.work(c, [lay(2, "wall", 1), lay(3, "topple", 2)], topple.port, r);
  expect(callsOf(topple.calls, "toppled").map((x) => x.card)).toEqual([2]);
  expect(builtOf(c, 2)).toBeUndefined();
  expect(builtOf(c, 1)).toMatchObject({ at: 0 });
  expect(m.freeBlocks(c, 3, r)).toEqual([false, true, true, true]);
}

/** Promise 19: a thing built on the last block covers the face: no card digs while it stands there. */
function promise19(m: Course): void {
  const r = rulesOf("fell");
  const t = COURSE_TUNING;
  const c = courseOf("fell");
  m.work(c, [lay(1, "wall", 3)], fakeFight().port, r);
  expect(m.faceOf(c)).toBeNull();
  expect(m.freeBlocks(c, 2, r)[3]).toBe(false);
  // A Pick beside the wall hits: the face is the last block, not the last free one.
  const beside = fakeFight();
  m.work(c, [lay(2, "pick", 2)], beside.port, r);
  expect(eventsOf(beside.calls, "dug")).toEqual([]);
  expect(hitsBy(beside.calls, 2)).toEqual([M(STONE)]);
  expect(c.seam.ore).toBe(c.seam.start);
  // A prop moves the face past the wall, and a Pick on the new last block digs.
  m.work(c, [lay(3, "prop", 0)], fakeFight().port, r);
  expect(m.faceOf(c)).toBe(4);
  const past = fakeFight();
  m.work(c, [lay(4, "pick", 4)], past.port, r);
  expect(eventsOf(past.calls, "dug")).toEqual([digAt(t, STONE)]);
}

/** Promise 22: Struck Lode's ore is ore dug and not the seam's, and its ring is that ore falling. */
function promise22(m: Course): void {
  const r = rulesOf("salt");
  const t = COURSE_TUNING;
  const c = courseOf("salt");
  const one = fakeFight([{}, {}]);
  m.work(c, [lay(1, "lode", 1)], one.port, r);
  expect(eventsOf(one.calls, "rang")).toEqual([1]);
  expect(hitsBy(one.calls, 1)).toEqual([3, 3]);
  expect([c.loose, c.dug, c.seam.ore]).toEqual([1, 0, c.seam.start]);
  // A Muffle to its left does not quiet it (2026-12-22): ore shaken loose is no dig.
  const muffled = fakeFight([{}, {}]);
  m.work(c, [lay(2, "muffle", 0)], muffled.port, r);
  expect([eventsOf(muffled.calls, "rang"), eventsOf(muffled.calls, "quiet")]).toEqual([[1], []]);
  // Burst the Vein counts its ore (A3 r1, LN167 R5: loose ore is ore beyond the seam's own, which it reads at its own
  // size a count, P-lode's; 2026-12-22: each for its size more than the one before), the one it shakes loose itself among
  // them; the seam's own dug ore does not move.
  const burst = fakeFight([{}, {}]);
  m.work(c, [lay(3, "burst", 2)], burst.port, r);
  // Of the two of this Work, the lode's and its own, one goes up in its blast (2026-12-22).
  expect([c.loose, c.beyond, c.burnt]).toEqual([4, 4, 1]);
  const per = KINDS.burst.course.ops.find((op) => op.op === "hitPer")!.per;
  const each = 10 * (typeof per === "number" ? per : sizeAt(t, per, STONE));
  expect(hitsBy(burst.calls, 3)).toEqual([each, each]);
  expect(c.dug).toBe(0);
  // While it stands each ore dug from the seam also hits every foe for 3.
  expect(reachesSeam(t, BLUESILVER, c.seam.metal)).toBe(true);
  const dig = fakeFight([{}, {}]);
  m.work(c, [lay(4, "pick", 4, BLUESILVER)], dig.port, r);
  expect(eventsOf(dig.calls, "dug")).toEqual([digAt(t, BLUESILVER)]);
  // Lode 4 a Work now: 3 x 4 to each foe as it fires, then 3 for each ore the Pick digs.
  expect(hitsBy(dig.calls, 1)).toEqual([3 * 4, 3 * 4, 3 * digAt(t, BLUESILVER), 3 * digAt(t, BLUESILVER)]);
  expect(c.dug).toBe(digAt(t, BLUESILVER));
}

/** 2.10 (noise.heard): a Muffle to its left quiets a seam dig: the ore is dug, and the dig says `quiet`, not `dug`. */
function muffledDig(m: Course): void {
  const c = courseOf("fell");
  const f = fakeFight();
  m.work(c, [lay(1, "muffle", 0), lay(2, "pick", 3)], f.port, rulesOf("fell"));
  expect([eventsOf(f.calls, "dug"), eventsOf(f.calls, "quiet"), c.dug]).toEqual([[], [digAt(COURSE_TUNING, STONE)], digAt(COURSE_TUNING, STONE)]);
}

/** 2.4 and section 3: Topple throws down the drystone walls to its left; a wall to its right and Raise the Fold stand. */
function toppleLeft(m: Course): void {
  const r = rulesOf("fell");
  const c = plain("fell");
  m.work(c, [lay(1, "wall", 0), lay(2, "fold", 1), lay(3, "wall", 3)], fakeFight().port, r);
  const f = fakeFight();
  m.work(c, [lay(4, "topple", 2)], f.port, r);
  expect(callsOf(f.calls, "toppled").map((x) => x.card)).toEqual([1]);
  expect(c.built.map((b) => b.uid)).toEqual([2, 3]);
}

/**
 * 2.4: no card on the course changes a card to its left. Temper on its block reads and lifts the edges to its right
 * only: in the Work it is set, a counted edge to its left is neither counted nor lifted (under `temperSet` "whole", as
 * decided since A3 r1, so the right's count shows); and a Temper kept on its block after that (bold B1, the pool's
 * Temper; here its card's `beside` held off, so the example holds whatever the pack's data) never lifts an edge laid to
 * its left, in a later Work either.
 */
function leftUntouched(m: Course): void {
  const r = rulesOf("salt", { temperSet: "whole" });
  const f = fakeFight();
  m.work(plain("salt"), [lay(1, "pick", 0, BLUESILVER), lay(2, "temper", 1), lay(3, "pick", 2, BLUESILVER), lay(4, "pick", 3, BLUESILVER)], f.port, r);
  expect(firedTiers(f.calls, 1), "the counted edge to Temper's left").toEqual([BLUESILVER]);
  // Two counted edges to its right: three tiers, not three edges' six (`temperPer` 1, the A3 r1 fixer's step).
  expect([firedTiers(f.calls, 3), firedTiers(f.calls, 4)], "the counted edges to Temper's right").toEqual([[BLUESILVER + 3], [BLUESILVER + 3]]);
  // Kept on its block: set on block 3 with two counted edges to its right (three tiers, as decided), then at the next Work
  // a counted edge laid to its left fires at its own tier, and the two to its right three tiers up.
  const temper = kindId("temper");
  const kept = { ...rulesOf("salt"), data: (card: string) => (card === temper ? { ...dataOf(card), beside: false } : dataOf(card)) };
  const c = plain("salt");
  m.work(c, [lay(1, "temper", 2), lay(2, "pick", 3, BLUESILVER), lay(3, "pick", 4, BLUESILVER)], fakeFight().port, kept);
  expect(builtOf(c, 1), "a Temper kept on its block").toMatchObject({ at: 2 });
  const g = fakeFight();
  m.work(c, [lay(5, "pick", 0, BLUESILVER), lay(6, "pick", 3, BLUESILVER), lay(7, "pick", 4, BLUESILVER)], g.port, kept);
  expect(firedTiers(g.calls, 5), "the counted edge to the left of a Temper kept on its block").toEqual([BLUESILVER]);
  expect([firedTiers(g.calls, 6), firedTiers(g.calls, 7)], "the counted edges to the right of a Temper kept on its block").toEqual([[BLUESILVER + 3], [BLUESILVER + 3]]);
}

/**
 * Promise 25 (round 5; LN44, LN71; synthesis 2.4, 16.2): Drive Home hits its size once, and once more for each step of
 * the Cairns standing on the course as it fires: with c Cairns, 1 + c(c+1)/2 hits. Nothing else adds to it, and Temper
 * does not raise it. A3 r1 (bold B2): each is a separate hit of its size. Every case of 16.2's row, at stone (M 5; a tier
 * up, bluesilver, M 8) unless it says otherwise. Drive Home is card 1 in every row.
 */
function promise25(m: Course): void {
  /** Drive Home's hits when `row` is worked on `c`, against one foe that stands through anything. */
  const drive = (c: CourseState, row: readonly LaidCard[], place: Place = "fell"): number[] => {
    const f = fakeFight();
    m.work(c, row, f.port, rulesOf(place));
    return hitsBy(f.calls, 1);
  };
  /** A course with `things` built on it in an earlier Work, each `[uid, kind, block]`. */
  const standing = (things: readonly (readonly [number, KindKey, number])[], place: Place = "fell"): CourseState => {
    const c = plain(place);
    m.work(c, things.map(([uid, key, at]) => lay(uid, key, at)), fakeFight().port, rulesOf(place));
    return c;
  };

  // No Cairn: one hit of M. Behind two Picks, nothing standing: M; a card laid before it adds nothing.
  expect(drive(plain("fell"), [lay(1, "drive", 0)]), "no Cairn").toEqual(hits(1, M(STONE)));
  expect(drive(plain("fell"), [lay(2, "pick", 0), lay(3, "pick", 1), lay(1, "drive", 2)]), "behind two Picks").toEqual(hits(1, M(STONE)));

  // With the starter's Cairn standing: two hits a tier up, 8 each at bluesilver, from any free block to the Cairn's right.
  expect(M(BLUESILVER)).toBe(8);
  for (const at of [1, 2, 3]) expect(drive(standing([[10, "cairn", 0]]), [lay(1, "drive", at)]), `the starter's Cairn, Drive Home on ${at + 1}`).toEqual(hits(2, M(BLUESILVER)));
  // With a wall, a light and a spike standing beside that Cairn: still two (the caves' five blocks; the Lampstone stands
  // beside the course after its Work).
  const others = standing([[10, "cairn", 0], [11, "wall", 1], [12, "lamp", 2], [13, "fold", 3]], "salt");
  expect(drive(others, [lay(1, "drive", 4)], "salt"), "a wall, a light and a spike beside the Cairn").toEqual(hits(2, M(BLUESILVER)));

  // Two Cairns: four hits. Three: seven. Four: eleven. Each stands to its right, so none raises its tier.
  const cairns = (n: number, place: Place): CourseState => standing(Array.from({ length: n }, (_, i) => [20 + i, "cairn", 1 + i] as const), place);
  expect(drive(cairns(2, "fell"), [lay(1, "drive", 0)]), "two Cairns").toEqual(hits(4, M(STONE)));
  expect(drive(cairns(3, "fell"), [lay(1, "drive", 0)]), "three Cairns").toEqual(hits(7, M(STONE)));
  expect(drive(cairns(4, "salt"), [lay(1, "drive", 0)], "salt"), "four Cairns").toEqual(hits(11, M(STONE)));
  // Two Cairns to its left raise it two tiers as well: four hits at lake-iron.
  expect(drive(standing([[10, "cairn", 0], [11, "cairn", 1]]), [lay(1, "drive", 2)]), "two Cairns to its left").toEqual(hits(4, M(LAKE_IRON)));
  // After Swing Through: it fires twice, two hits each time.
  expect(drive(standing([[10, "cairn", 0]]), [lay(13, "swing", 1), lay(1, "drive", 2)]), "after Swing Through").toEqual(hits(4, M(BLUESILVER)));

  // A Cairn built to its left in the same Work counts; one built to its right in the same Work does not yet, and counts
  // at the next Work.
  expect(drive(plain("fell"), [lay(10, "cairn", 0), lay(1, "drive", 1)]), "a Cairn built to its left this Work").toEqual(hits(2, M(BLUESILVER)));
  const right = plain("fell");
  expect(drive(right, [lay(1, "drive", 0), lay(10, "cairn", 1)]), "a Cairn laid to its right this Work").toEqual(hits(1, M(STONE)));
  expect(drive(right, [lay(1, "drive", 0)]), "that Cairn at the next Work").toEqual(hits(2, M(STONE)));

  // A Cairn laid over on a full course no longer counts: the meadow full with two Cairns and two walls, Drive Home laid
  // over the last wall counts both (four hits, two tiers up), and laid over the second Cairn only the first (two, a tier up).
  const full = (): CourseState => standing([[10, "cairn", 0], [11, "cairn", 1], [14, "wall", 2], [15, "wall", 3]]);
  expect(drive(full(), [lay(1, "drive", 3)]), "on a full course over a wall").toEqual(hits(4, M(LAKE_IRON)));
  expect(drive(full(), [lay(1, "drive", 1)]), "laid over a Cairn on a full course").toEqual(hits(2, M(BLUESILVER)));

  // A counted edge and a Temper raise it no tier: Drive Home is a move, not an edge. Temper on its block (A3 r1, bold B1)
  // is no road's kind for Drive Home.
  const temper = standing([[10, "cairn", 0], [16, "temper", 1]]);
  expect(builtOf(temper, 16)).toMatchObject({ at: 1 });
  const f = fakeFight();
  m.work(temper, [lay(2, "pick", 2, BLUESILVER), lay(1, "drive", 3)], f.port, rulesOf("fell"));
  expect(firedTiers(f.calls, 1), "Drive Home's tier beside Temper").toEqual([BLUESILVER]);
  expect(hitsBy(f.calls, 1), "Drive Home beside Temper").toEqual(hits(2, M(BLUESILVER)));
  // The counted Pick beside it is an edge to Temper's right, and Temper lifts it a tier over the Cairn's.
  expect(firedTiers(f.calls, 2)).toEqual([BLUESILVER + 1 + 1]);
}

/**
 * Promise 28 (2026-12-23; synthesis 2.4, 6.1 had every wall strike for its own mend): while Raise the Fold stands, each
 * card laid to the left of a wall, the Fold among them, mends it w(w+1)/2 times the Fold's M, w the other walls standing,
 * once M at least, and each card laid to the right of a wall has it strike the front foe for as much; no wall strikes for
 * what it mends. A3 r1 cap 5: every Fold counts, what each gives adding, and rings. In the caves, every card bluesilver:
 * M 8, so a wall mends 8.
 */
function promise28(m: Course): void {
  const r = rulesOf("salt");
  const B = BLUESILVER;
  const m8 = M(B);
  expect(m8).toBe(8);
  /** Works `row` on `c` against one foe that stands through anything. */
  const workOn = (c: CourseState, row: readonly LaidCard[]): Call[] => {
    const f = fakeFight();
    m.work(c, row, f.port, r);
    return f.calls;
  };
  /** Blocks 1 to 7 with `fold`, `wall` or nothing standing on each, card 1 on block 1 and so on, all at bluesilver. */
  const standing = (...kinds: readonly ("fold" | "wall" | null)[]): CourseState => {
    const c = plain("hall", { len: 7 });
    workOn(c, kinds.flatMap((k, at) => (k === null ? [] : [lay(at + 1, k, at, B)])));
    return c;
  };
  /** In a Work each wall that stood before it mends its own 8 once; past that, cards mended wall `u` by each of `mends`, and had it strike for each of `hits`. */
  const gave = (calls: readonly Call[], u: number, { mends = [], hits = [] }: { readonly mends?: readonly number[]; readonly hits?: readonly number[] }, label: string): void => {
    const own = mendsOf(calls, u);
    own.splice(own.indexOf(m8), 1);
    expect(own, `${label}: #${u} is mended`).toEqual(mends);
    expect(hitsBy(calls, u), `${label}: #${u} strikes`).toEqual(hits);
  };

  // Nothing laid: every wall mends its own 8 and strikes for none of it.
  const idle = workOn(standing("fold", "wall", "wall", "wall"), []);
  for (const u of [1, 2, 3, 4]) gave(idle, u, {}, "nothing laid");
  // A card laid between the Fold and a wall has the Fold, to its left, strike and mends the wall to its right, for the same:
  // 8 with one other wall standing, then 24, 48 and 80. A wall with no card next to it does neither.
  for (const [others, times] of [[1, 1], [2, 3], [3, 6], [4, 10]] as const) {
    const calls = workOn(standing("fold", null, ...new Array<"wall">(others).fill("wall")), [lay(9, "brace", 1)]);
    gave(calls, 1, { hits: [times * m8] }, `${others} other walls`);
    gave(calls, 3, { mends: [times * m8] }, `${others} other walls`);
    for (let u = 4; u < 3 + others; u++) gave(calls, u, {}, `${others} other walls, no card next to it`);
  }
  // A card fired twice gives twice, a wide one gives to the wall at each end once, and a thing standing gives nothing.
  const twice = workOn(standing("fold", null, null, "wall"), [lay(8, "swing", 1), lay(9, "brace", 2)]);
  gave(twice, 1, { hits: [m8] }, "a Swing Through next to the Fold");
  gave(twice, 4, { mends: [m8, m8] }, "a card fired twice");
  const wide = workOn(standing("fold", null, null, "wall"), [lay(9, "mattock", 1)]);
  gave(wide, 1, { hits: [m8] }, "a wide card");
  gave(wide, 4, { mends: [m8] }, "a wide card");
  const cairn = standing("fold", null, "wall");
  workOn(cairn, [lay(8, "cairn", 1)]);
  for (const u of [1, 3]) gave(workOn(cairn, []), u, {}, "a Cairn standing between them");

  // A wall laid to the right of the Fold has it strike as any card does, and does neither itself until a card next to it
  // fires. The Fold laid has the wall to its left strike, and a card fired before the Fold stands gives nothing.
  const laid = workOn(plain("salt"), [lay(1, "brace", 0), lay(2, "wall", 1, B), lay(3, "fold", 2, B), lay(4, "wall", 3, B), lay(5, "brace", 4)]);
  expect(hitsBy(laid, 2), "a card fired before the Fold stands, then the Fold").toEqual([m8]);
  expect(hitsBy(laid, 3), "a wall laid next to the Fold").toEqual([3 * m8]);
  expect(hitsBy(laid, 4), "a card laid next to a wall just built").toEqual([3 * m8]);

  // Two Folds (A3 r1 cap 5): what each gives adds up, each at its own metal, and both ring: a ring is the bill for what it
  // gives (T5 r10, LN111, made a silent second Fold's under "largest").
  const two = plain("salt");
  workOn(two, [lay(1, "fold", 0, B), lay(2, "fold", 1, STONE), lay(3, "wall", 2, B), lay(4, "wall", 3, B)]);
  const folds = workOn(two, [lay(9, "brace", 4)]);
  gave(folds, 4, { hits: [3 * m8 + 3 * M(STONE)] }, "two Folds: what each gives adds");
  // On the other side too: a card to the left of a wall mends it by both.
  const before = plain("salt");
  workOn(before, [lay(1, "fold", 0, B), lay(2, "fold", 1, STONE), lay(3, "wall", 3, B), lay(4, "wall", 4, B)]);
  gave(workOn(before, [lay(9, "brace", 2)]), 3, { mends: [3 * m8 + 3 * M(STONE)] }, "two Folds: what each gives adds, mending");
  expect(callsOf(folds, "emit").filter((x) => x.ev === "rang").map((x) => x.about?.card), "two Folds: both ring").toEqual([1, 2]);

  // While the Fold lies flat a card gives nothing. It stands again as it fires, ringing, and a card after that gives again.
  const flat = standing(null, "wall", "fold", null, "wall");
  Object.assign(builtOf(flat, 3)!, { health: 0, flat: true });
  const again = workOn(flat, [lay(8, "brace", 0), lay(9, "brace", 3)]);
  gave(again, 2, {}, "a card fired while the Fold lies flat");
  expect(eventsOf(again, "stood"), "the Fold stands again").toEqual([m8]);
  expect(eventsOf(again, "rang"), "the flat Fold rings as it stands again").toEqual([1]);
  gave(again, 5, { mends: [3 * m8] }, "a card fired once the Fold stands again");
}

/**
 * Promise 29 (LN92 (4); LN74; synthesis 2.4, 6.1; A3 r1 bold B1 and LN167 R1): Temper stands on its block for the fight
 * and lifts the edges to its right: each fires k(k+1)/2 tiers higher, k the counted edges laid to its right in that Work
 * (the A3 r1 fixer's `temperPer` 1, LN167 R1; T5 r8's two-a-step had k(k+1), round 6 3k(k+1)/2) (an edge above the
 * starter's tier); in the
 * Work it is set by the tuning's `temperSet` ("whole", as decided since A3 r1: no wait; "fewer": one step fewer;
 * "waits": nothing); two Tempers' lifts add (`temperCopies` "add", cap 4); it rings in each Work it lifts an
 * edge, and in no other. In the caves; Picks and the Mattock at bluesilver are counted.
 */
function promise29(m: Course, set: CourseTuning["temperSet"]): void {
  const r = rulesOf("salt", { temperSet: set });
  const B = BLUESILVER;
  const lift = { fewer: 1, waits: 0, whole: 3 }[set];
  const workOn = (c: CourseState, row: readonly LaidCard[]): Call[] => {
    const f = fakeFight();
    m.work(c, row, f.port, r);
    return f.calls;
  };

  // Temper on block 1 with two counted edges to its right: they fire `lift` tiers up, and Temper rings if it lifts them.
  const c = plain("salt");
  const first = workOn(c, [lay(1, "temper", 0), lay(2, "pick", 1, B), lay(3, "pick", 2, B)]);
  expect([firedTiers(first, 2), firedTiers(first, 3)], `${set}: the Work it is set`).toEqual([[B + lift], [B + lift]]);
  expect(hitsBy(first, 2), `${set}: the Work it is set`).toEqual([M(B + lift)]);
  expect(eventsOf(first, "rang"), `${set}: it rings as it is set if it lifts then`).toEqual(lift > 0 ? [1] : []);
  // Its block is held at the next Work: it stands on it for the fight.
  expect(m.freeBlocks(c, 2, r), `${set}: its block at the next Work`).toEqual([false, true, true, true, true]);
  // The next Work, two counted edges laid to its right: three tiers each, and a ring. A Mattock hits 2M + 2 at bluesilver
  // and three. Temper fires on its block, first.
  const next = workOn(c, [lay(4, "mattock", 1, B), lay(5, "pick", 3, B)]);
  expect(callsOf(next, "fired")[0], `${set}: Temper fires on its block first`).toMatchObject({ at: 0, card: 1 });
  expect([hitsBy(next, 4), hitsBy(next, 5)], `${set}: two counted edges at the next Work`).toEqual([[2 * M(B + 3) + 2], [M(B + 3)]]);
  expect(eventsOf(next, "rang"), `${set}: it rings when it lifts`).toEqual([1]);
  // Three counted edges: six.
  const three = workOn(c, [lay(6, "pick", 1, B), lay(7, "pick", 2, B), lay(8, "pick", 3, B)]);
  expect([6, 7, 8].map((u) => firedTiers(three, u)), `${set}: three counted edges`).toEqual([[B + 6], [B + 6], [B + 6]]);
  // A stone Pick and a stone Chisel beside two counted edges are lifted three and count for nothing.
  const stone = workOn(c, [lay(9, "pick", 1, STONE), lay(10, "pick", 2, B), lay(11, "pick", 3, B), lay(12, "chisel", 4, STONE)]);
  expect([9, 10, 11, 12].map((u) => firedTiers(stone, u)), `${set}: a stone Pick and a stone Chisel count for nothing`).toEqual([[STONE + 3], [B + 3], [B + 3], [STONE + 3]]);
  // A row of stone edges: nothing lifted, and no ring (the Chisel raises the Mattock a tier, as it always does).
  const stones = workOn(c, [lay(13, "pick", 1, STONE), lay(14, "chisel", 2, STONE), lay(15, "mattock", 3, STONE)]);
  expect([13, 14, 15].map((u) => firedTiers(stones, u)), `${set}: a row of stone edges`).toEqual([[STONE], [STONE], [B]]);
  expect(eventsOf(stones, "rang"), `${set}: a row of stone edges`).toEqual([]);
  // Drive Home is not lifted: it is a move.
  const drive = workOn(c, [lay(16, "pick", 1, B), lay(17, "pick", 2, B), lay(18, "drive", 3)]);
  expect(firedTiers(drive, 18), `${set}: Drive Home is not lifted`).toEqual([STONE]);
  // A second Temper's lift adds (cap 4): set on block 2 beside the first, the two counted edges to the right of both get
  // the first's three and the second's `lift`; at the next Work six, and both ring.
  const second = workOn(c, [lay(20, "temper", 1), lay(21, "pick", 2, B), lay(22, "pick", 3, B)]);
  expect([firedTiers(second, 21), firedTiers(second, 22)], `${set}: a second Temper as it is set`).toEqual([[B + 3 + lift], [B + 3 + lift]]);
  const both = workOn(c, [lay(23, "pick", 2, B), lay(24, "pick", 3, B)]);
  expect([firedTiers(both, 23), firedTiers(both, 24)], `${set}: a second Temper adds its lift`).toEqual([[B + 6], [B + 6]]);
  expect(eventsOf(both, "rang"), `${set}: both Tempers ring`).toEqual([1, 1]);

  // A counted edge laid to Temper's left in the Work it is set is not counted and not lifted.
  const left = workOn(plain("salt"), [lay(30, "pick", 0, B), lay(31, "temper", 1), lay(32, "pick", 2, B), lay(33, "pick", 3, B)]);
  expect([30, 32, 33].map((u) => firedTiers(left, u)), `${set}: a counted edge laid to its left`).toEqual([[B], [B + lift], [B + lift]]);
}

/**
 * Promise 32 (L26): doing a thing twice is better than doing it once: every road's count rises, so the second of a kind
 * adds more than the first, and the third more again. Drive Home with one, two and three Cairns: 2, 4, 7 hits of M (A3
 * r1 B2: separate hits). The Fold's step with one, two and three walls: 0, 1, 3 (round 6). Temper with one, two and
 * three counted edges to its right: 1, 3, 6 (the A3 r1 fixer's `temperPer` 1). Two Swing Throughs before a card: three
 * fires.
 */
function promise32(m: Course): void {
  for (const [n, sizes] of [[1, 2], [2, 4], [3, 7]] as const) {
    const c = plain("fell");
    m.work(c, Array.from({ length: n }, (_, i) => lay(10 + i, "cairn", 1 + i)), fakeFight().port, rulesOf("fell"));
    const f = fakeFight();
    m.work(c, [lay(1, "drive", 0)], f.port, rulesOf("fell"));
    expect(hitsBy(f.calls, 1), `Drive Home with ${n} Cairns`).toEqual(hits(sizes, M(STONE)));
  }
  for (const [n, times] of [[1, 1], [2, 3], [3, 6]] as const) {
    const c = plain("salt");
    m.work(c, [lay(1, "fold", 0), ...Array.from({ length: n }, (_, i) => lay(10 + i, "wall", 2 + i))], fakeFight().port, rulesOf("salt"));
    const f = fakeFight();
    m.work(c, [lay(20, "brace", 1)], f.port, rulesOf("salt"));
    expect(hitsBy(f.calls, 1), `the Fold with ${n} walls`).toEqual([times * M(STONE)]);
  }
  for (const [n, tiers] of [[1, 1], [2, 3], [3, 6]] as const) {
    const c = plain("salt");
    m.work(c, [lay(1, "temper", 0)], fakeFight().port, rulesOf("salt"));
    const f = fakeFight();
    m.work(c, Array.from({ length: n }, (_, i) => lay(10 + i, "pick", 1 + i, BLUESILVER)), f.port, rulesOf("salt"));
    expect(firedTiers(f.calls, 10), `Temper with ${n} counted edges`).toEqual([BLUESILVER + tiers]);
  }
  const swings = fakeFight();
  m.work(plain("salt"), [lay(1, "swing", 0), lay(2, "swing", 1), lay(3, "pick", 2)], swings.port, rulesOf("salt"));
  expect(callsOf(swings.calls, "fired").filter((x) => x.card === 3).map((x) => x.times), "two Swing Throughs").toEqual([1, 2, 3]);
}

// ---- the tests ---------------------------------------------------------------------------------------------------

describe("the ladder (2.7)", () => {
  it("M and D by tier, and past roots-metal with no top", () => {
    const t = COURSE_TUNING;
    expect([0, 1, 2, 3, 4, 5, 7].map((x) => magnitudeAt(t, x))).toEqual([3, 5, 8, 12, 24, 36, 60]);
    expect([0, 1, 2, 3, 4, 5, 6].map((x) => digAt(t, x))).toEqual([1, 2, 3, 4, 7, 10, 13]);
    expect(() => magnitudeAt(t, -1)).toThrow(RangeError);
  });

  // Regression (A1 r1 verifier finding 7; promise 4, stack.second-use): past roots-metal a tier added 10 M and 2 D, less
  // than the 12 and 3 of the jump into it, so a lake-iron card's second gained tier was worth less than its first.
  it("promise 4: a second gained tier adds at least what the first did, from every tier, on both ladders", () => {
    const t = COURSE_TUNING;
    for (const at of [magnitudeAt, digAt])
      for (let tier = 0; tier <= 6; tier++) {
        const first = at(t, tier + 1) - at(t, tier);
        const second = at(t, tier + 2) - at(t, tier + 1);
        expect([at.name, tier, second >= first]).toEqual([at.name, tier, true]);
      }
    const tuned = (k: "magnitudePast" | "digPast", n: number) => ({ ...game, content: { ...game.content, tuning: { ...game.content.tuning, mech: { ...(game.content.tuning as unknown as { mech: object }).mech, course: { ...COURSE_TUNING, [k]: n } } } } });
    const faults = (k: "magnitudePast" | "digPast", n: number) => courseFaults(tuned(k, n) as never).filter((f) => f.path.endsWith(k));
    expect([faults("magnitudePast", 10).length, faults("digPast", 2).length, faults("magnitudePast", 12).length]).toEqual([1, 1, 0]);
  });

  it("the last forged step is a jump, steeper in ratio than every step before it (LN20 (7))", () => {
    const m = COURSE_TUNING.magnitude;
    const ratios = m.slice(1).map((x, i) => x / m[i]!);
    expect(ratios.at(-1)!).toBeGreaterThan(Math.max(...ratios.slice(0, -1)));
  });

  it("a card digs a seam when its tier is no more than one below the seam's metal (2.9)", () => {
    const t = COURSE_TUNING;
    expect([WOOD, STONE, BLUESILVER].map((x) => reachesSeam(t, x, BLUESILVER))).toEqual([false, true, true]);
    expect(reachesSeam(t, STONE, ROOTS)).toBe(false);
  });
});

describe("the Work's promises", () => {
  it("promise 1: the course fires from left to right, laid cards and built things alike", () => promise1(real));
  it("promise 3: next is the block after a card's last block; an empty one does nothing, and the Work says so, as it does for a word to the right with nothing there", () => promise3(real));
  it("promise 4: a tier gained lasts this Work, stacks, and has no top", () => promise4(real));
  it("promise 5: a built thing keeps its block for the fight and fires at every Work; a Lampstone frees its block after its Work in the caves and the Old Country, and a light still lights; Temper keeps its block (A3 r1, bold B1)", () => promise5(real));
  it("promise 7: a stone Pick on the meadow's face digs, a wood one hits, and a prop moves the face", () => promise7(real));
  it("promise 12: the growing spikes read forty after forty Works; what the Fold gives at Work 40 is what it gave at Work 2; Temper beside stone edges lifts nothing and does not ring", () => promise12(real));
  it("promise 18: a spike that is a wall lies flat, keeps its block and stands again at its next fire; Topple to its right throws down a drystone wall and frees its block", () => promise18(real));
  it("promise 19: no card digs while a wall stands on the last block; a prop moves the face past it", () => promise19(real));
  it("promise 22: Struck Lode's ore is ore dug, not the seam's; its ring is that ore; a Muffle does not quiet it", () => promise22(real));
  it("promise 25: Drive Home makes 1 + c(c+1)/2 separate hits for the c Cairns standing as it fires (A3 r1, bold B2); nothing else adds, and Temper does not raise it", () => promise25(real));
  it("promise 28: while the Fold stands each card laid to the left of a wall mends it 1, 1, 3, 6, 10 times the Fold's M for 0 to 4 other walls, and each laid to the right of one has it strike for as much; two Folds add (A3 r1 cap 5)", () => promise28(real));
  it("promise 29: Temper stands on its block and lifts the edges to its right by 1, 3, 6, from the Work it is set (temperSet whole, as decided: A3 r1, bold B1); two Tempers' lifts add", () => promise29(real, "whole"));
  it("promise 29: under temperSet fewer (the rule before A3 r1) Temper lifts one step less in the Work it is set", () => promise29(real, "fewer"));
  it("promise 29: under temperSet waits (round 6's arm of fork temper-step) Temper lifts nothing in the Work it is set", () => promise29(real, "waits"));
  it("promise 32: every road's count rises: Drive Home 2, 4, 7 hits; the Fold gives 1, 3, 6 times its size; Temper 1, 3, 6; two Swing Throughs make three fires", () => promise32(real));
  it.todo("promise 32: two removals at Tansy's are better than one (section 7.1): waits on A1's door, the run layer's deck manipulation");
});

describe("the Work's rules beside the promises", () => {
  it("a wall fired twice in the Work it is built stands, then mends (section 3)", () => {
    const c = plain("fell");
    const f = fakeFight();
    real.work(c, [lay(1, "swing", 0), lay(2, "wall", 1)], f.port, rulesOf("fell"));
    expect(builtOf(c, 2)!.health).toBe(3 * M(STONE));
    expect(eventsOf(f.calls, "mended")).toEqual([M(STONE)]);
  });

  it("a light lights every foe; a False Dawn turns night things to stone", () => {
    // A3 r1: the light is the Lampstone (the pool's Light the Room is P-lamplight's, bold B3).
    const c = plain("fell");
    const r = rulesOf("fell");
    expect(real.lit(c, r.data)).toBe(false);
    const f = fakeFight([{ night: true }, { night: false }]);
    real.work(c, [lay(1, "lamp", 0), lay(2, "pail", 1), lay(3, "dazzle", 2)], f.port, r);
    expect(real.lit(c, r.data)).toBe(true);
    expect(hitsBy(f.calls, 1)).toEqual([]);
    expect(callsOf(f.calls, "stone").map((x) => x.foe)).toEqual([100]);
    expect(eventsOf(f.calls, "stoned")).toEqual([1]);
    expect(hitsBy(f.calls, 2)).toEqual([10]);
    expect(callsOf(f.calls, "usedUp").map((x) => x.card)).toEqual([2]);
    expect(hitsBy(f.calls, 3)).toEqual([6, 6]);
  });

  it("a False Dawn says a foe turned to stone only when the fight turned it: where nothing can lose its move, it hits and says nothing", () => {
    const f = fakeFight([{ night: true }], false);
    real.work(plain("fell"), [lay(1, "pail", 0)], f.port, rulesOf("fell"));
    expect([callsOf(f.calls, "stone").map((x) => x.foe), eventsOf(f.calls, "stoned"), hitsBy(f.calls, 1)]).toEqual([[100], [], [10]]);
  });

  it("2.10: a Muffle to its left quiets a seam dig", () => muffledDig(real));
  it("2.4 and section 3: Topple throws down the drystone walls to its left, not a wall to its right nor Raise the Fold", () => toppleLeft(real));
  it("2.4: Temper set on its block neither counts nor lifts a counted edge to its left", () => leftUntouched(real));

  it("things beside the course fire first, in the order they were set; a Lampstone's fire does nothing", () => {
    // A3 r1 (bold B1): Temper keeps its block, so the things beside the course are two Lampstones.
    const r = rulesOf("salt");
    const c = plain("salt");
    real.work(c, [lay(1, "lamp", 2)], fakeFight([{}, {}]).port, r);
    real.work(c, [lay(2, "lamp", 1)], fakeFight([{}, {}]).port, r);
    expect(c.built.map((b) => [b.uid, b.at])).toEqual([[1, -1], [2, -1]]);
    const f = fakeFight([{}, {}]);
    real.work(c, [lay(4, "pick", 0, BLUESILVER)], f.port, r);
    expect(callsOf(f.calls, "fired").map((x) => [x.at, x.card])).toEqual([[-1, 1], [-1, 2], [0, 4]]);
    expect([hitsBy(f.calls, 1), hitsBy(f.calls, 2)]).toEqual([[], []]);
    expect(eventsOf(f.calls, "rang")).toEqual([]);
    expect(firedTiers(f.calls, 4)).toEqual([BLUESILVER]);
  });

  it("section 3: Chisel hits the farthest foe, a Pick the front one", () => {
    const f = fakeFight([{}, {}, {}]);
    real.work(plain("fell"), [lay(1, "chisel", 0), lay(2, "pick", 1)], f.port, rulesOf("fell"));
    expect(callsOf(f.calls, "hit").map((x) => [x.card, x.foe])).toEqual([[1, 102], [2, 100]]);
  });

  it("section 3 and 2.7: Brace's Guard is M + 1 at the tier it fires", () => {
    for (const tier of [WOOD, STONE, BLUESILVER, ROOTS]) {
      const f = fakeFight();
      real.work(plain("fell"), [lay(1, "brace", 0, tier)], f.port, rulesOf("fell"));
      expect(f.guard, `tier ${tier}`).toBe(M(tier) + 1);
    }
  });

  it("on the meadow unlit, Dazzle hits only the front foe, in the light of Wren's lamp; litAlways lights them all", () => {
    const f = fakeFight([{}, {}]);
    real.work(plain("fell"), [lay(1, "dazzle", 0)], f.port, rulesOf("fell"));
    expect(callsOf(f.calls, "hit").map((x) => x.foe)).toEqual([100]);
    const g = fakeFight([{}, {}]);
    real.work(plain("salt"), [lay(1, "dazzle", 0)], g.port, rulesOf("salt"));
    expect(callsOf(g.calls, "hit")).toEqual([]);
    const h = fakeFight([{}, {}]);
    real.work(plain("salt", { litAlways: true }), [lay(1, "dazzle", 0)], h.port, rulesOf("salt"));
    expect(callsOf(h.calls, "hit").map((x) => x.foe)).toEqual([100, 101]);
  });

  it("litTier: a hit on a lit foe fires that many tiers higher (fork fell-light)", () => {
    const f = fakeFight([{}, {}]);
    real.work(plain("fell"), [lay(1, "sledge", 0)], f.port, rulesOf("fell", { litTier: 1 }));
    const sledge = (tier: number): number => 3 * M(tier);
    expect(hitsBy(f.calls, 1)).toEqual([sledge(BLUESILVER), sledge(STONE)]);
  });

  it("the Work stops when the fight ends: nothing to the right of the killing blow fires", () => {
    const c = courseOf("fell");
    const f = fakeFight([{ hp: 5 }]);
    real.work(c, [lay(1, "pick", 0), lay(2, "pick", 3)], f.port, rulesOf("fell"));
    expect(callsOf(f.calls, "fired").map((x) => x.card)).toEqual([1]);
    expect(c.dug).toBe(0);
  });

  it("a spike on block 1 that ends the fight as it fires: no laid card to its right fires, and the Work says so", () => {
    // A3 r1: the spike is Struck Lode, 3 then 6 to every foe (the pool's Light the Room grows by nothing, bold B3).
    const r = rulesOf("salt");
    const c = plain("salt");
    real.work(c, [lay(1, "lode", 0)], fakeFight([{}]).port, r);
    const f = fakeFight([{ hp: 6 }]);
    real.work(c, [lay(2, "pick", 1)], f.port, r);
    expect(callsOf(f.calls, "fired").map((x) => x.card)).toEqual([1]);
    expect(eventsOf(f.calls, "unfired")).toEqual([1]);
  });

  it("rime freezes the rightmost free blocks through its turn", () => {
    const c = plain("salt", { rime: { n: 2, until: 3 } });
    const r = rulesOf("salt");
    real.work(c, [lay(1, "cairn", 4)], fakeFight().port, r);
    expect(real.freeBlocks(c, 3, r)).toEqual([true, true, false, false, false]);
    expect(real.freeBlocks(c, 4, r)).toEqual([true, true, true, true, false]);
  });

  it("wallFlat open: a flat wall's block is free, and a card laid over it sends the wall to the discard pile", () => {
    const r = rulesOf("fell", { wallFlat: "open" });
    const c = plain("fell");
    real.work(c, [lay(1, "wall", 0)], fakeFight().port, r);
    Object.assign(builtOf(c, 1)!, { health: 0, flat: true });
    expect(real.freeBlocks(c, 2, r)[0]).toBe(true);
    const f = fakeFight();
    real.work(c, [lay(2, "pick", 0)], f.port, r);
    expect(callsOf(f.calls, "toppled").map((x) => x.card)).toEqual([1]);
    expect(builtOf(c, 1)).toBeUndefined();
    expect(hitsBy(f.calls, 2)).toEqual([M(STONE)]);
  });

  it("lampFree on the meadow: a Lampstone built this Work stands beside the course from the next turn, and still lights", () => {
    const r = rulesOf("fell", { lampFree: true });
    const c = plain("fell");
    real.work(c, [lay(1, "lamp", 0)], fakeFight().port, r);
    expect(builtOf(c, 1)).toMatchObject({ at: -1, width: 0 });
    expect(real.freeBlocks(c, 2, r)).toEqual([true, true, true, true]);
    expect(real.lit(c, r.data)).toBe(true);
  });

  it("lampFree false, fork fell-light's arm lamp-keeps-its-block: a Lampstone keeps its block in every place, the meadow's too, and a spike set beside the course by its card still leaves its own", () => {
    // A3 r1 (bold B1): the pool's Temper keeps its block, so the spike that leaves is a Temper whose card says beside.
    const temper = kindId("temper");
    for (const place of PLACES) {
      const c = plain(place);
      const base = rulesOf(place, { lampFree: false });
      const r = { ...base, data: (card: string) => (card === temper ? { ...dataOf(card), beside: true } : dataOf(card)) };
      const f = fakeFight();
      real.work(c, [lay(1, "lamp", 0), lay(2, "temper", 1)], f.port, r);
      expect(builtOf(c, 1), place).toMatchObject({ at: 0, width: 1 });
      expect(real.freeBlocks(c, 2, r).slice(0, 2), place).toEqual([false, true]);
      expect(real.lit(c, r.data), place).toBe(true);
      expect(movedBeside(f.calls), place).toEqual([{ card: 2, block: 1 }]);
    }
  });

  it("spikeWidth 2: a spike keeps two blocks, and its right is the blocks after them", () => {
    // The bluesilver Pick below is counted by its metal (the bar "raised", A4 r2's name for the old metal bar).
    const t = { ...COURSE_TUNING, spikeWidth: 2, temperBar: "raised" as const, temperPer: 1 };
    // The Fold keeps blocks 1 and 2; a wall laid on block 3 is next to it and gives it health to strike for.
    const r = rulesOf("salt", t);
    const c = plain("salt");
    const f = fakeFight();
    real.work(c, [lay(1, "fold", 0, STONE, t), lay(2, "wall", 2)], f.port, r);
    expect(real.freeBlocks(c, 2, r)).toEqual([false, false, false, true, true]);
    expect(hitsBy(f.calls, 1)).toEqual([M(STONE)]);
    // Temper set on blocks 1 and 2 lifts the counted edge on block 3 (its whole count, under `temperSet` "whole"), and
    // keeps both blocks after its Work (A3 r1, bold B1).
    const w = rulesOf("salt", { ...t, temperSet: "whole" });
    const d = plain("salt");
    const g = fakeFight();
    real.work(d, [lay(3, "temper", 0, STONE, t), lay(4, "pick", 2, BLUESILVER)], g.port, w);
    expect(firedTiers(g.calls, 4)).toEqual([BLUESILVER + 1]);
    expect(real.freeBlocks(d, 2, w)).toEqual([false, false, true, true, true]);
  });

  it("a prop past a cap adds only what the cap leaves; with no top (cap 0, A3 r1 cap 1) it adds every block", () => {
    const c = plain("hall", { len: 7 });
    const f = fakeFight();
    real.work(c, [lay(1, "swing", 0), lay(2, "prop", 1)], f.port, rulesOf("hall", { cap: 8 }));
    expect([c.len, eventsOf(f.calls, "widened")]).toEqual([8, [1]]);
    const d = plain("hall", { len: 7 });
    const g = fakeFight();
    real.work(d, [lay(1, "swing", 0), lay(2, "prop", 1)], g.port, rulesOf("hall", { cap: 0 }));
    expect([d.len, eventsOf(g.calls, "widened")]).toEqual([9, [2]]);
  });
});

describe("the roads' switches each change the Work (forks mason-blow and temper-step, bible/forks.json)", () => {
  /** The Fold and three stone walls standing in the caves, built in one Work; then `row` worked under `t`. */
  const mason = (t: Partial<CourseTuning>, row: readonly LaidCard[]): Call[] => {
    const r = rulesOf("salt", t);
    const c = plain("salt");
    real.work(c, [lay(1, "fold", 0), lay(2, "wall", 1), lay(3, "wall", 2), lay(4, "wall", 3)], fakeFight().port, r);
    const f = fakeFight();
    real.work(c, row, f.port, r);
    return f.calls;
  };

  it("foldShape square (fold-squares): with three other walls a card gives nine times the Fold's size, not six", () => {
    expect(hitsBy(mason({ foldShape: "square" }, [lay(5, "brace", 4)]), 4)).toEqual([9 * M(STONE)]);
    expect(hitsBy(mason({}, [lay(5, "brace", 4)]), 4)).toEqual([6 * M(STONE)]);
  });

  it("toppleFold 1 (topple-fold): while a Fold stands, Topple hits once more for each wall it throws down", () => {
    // Each wall stands at its 10 and the 5 it mended: three walls are 45 of health.
    const thrown = (toppleFold: number) => {
      const calls = mason({ toppleFold }, []);
      expect(eventsOf(calls, "mended").slice(1)).toEqual([5, 5, 5]);
      const r = rulesOf("salt", { toppleFold });
      const c = plain("salt");
      real.work(c, [lay(1, "fold", 0), lay(2, "wall", 1), lay(3, "wall", 2), lay(4, "wall", 3)], fakeFight().port, r);
      const f = fakeFight();
      real.work(c, [lay(5, "topple", 4)], f.port, r);
      return hitsBy(f.calls, 5);
    };
    // Topple's own hit, 5 at stone, then one for each wall thrown (2026-12-22).
    expect([thrown(0), thrown(1)]).toEqual([[M(STONE), 45, 45, 45], [M(STONE), 180, 180, 180]]);
  });

  it("temperPer 3 (three-a-step, round 6's step) and 1 (LN167 R1's arm 2): Temper's steps are 3, 9, 18 and 1, 3, 6", () => {
    for (const [per, steps] of [[3, [3, 9, 18]], [1, [1, 3, 6]]] as const)
      for (const [i, tiers] of steps.entries()) {
        const n = i + 1;
        const r = rulesOf("salt", { temperPer: per });
        const c = plain("salt");
        real.work(c, [lay(1, "temper", 0)], fakeFight().port, r);
        const f = fakeFight();
        real.work(c, Array.from({ length: n }, (_, k) => lay(10 + k, "pick", 1 + k, BLUESILVER)), f.port, r);
        expect(firedTiers(f.calls, 10), `${n} counted edges at temperPer ${per}`).toEqual([BLUESILVER + tiers]);
      }
  });

  it("temperRings false (quiet): Temper rings as it is set and not when it lifts", () => {
    const r = rulesOf("salt", { temperRings: false });
    const c = plain("salt");
    const set = fakeFight();
    real.work(c, [lay(1, "temper", 0)], set.port, r);
    const lifts = fakeFight();
    real.work(c, [lay(2, "pick", 1, BLUESILVER)], lifts.port, r);
    expect([eventsOf(set.calls, "rang"), eventsOf(lifts.calls, "rang"), firedTiers(lifts.calls, 2)]).toEqual([[1], [], [BLUESILVER + 1]]);
  });

  it("temperBar place (bar-by-place): an edge counts at the place's own metal or better, not above the starter's tier", () => {
    // The caves' seam is lake-iron.
    const caves = (temperBar: CourseTuning["temperBar"]) => {
      const r = rulesOf("salt", { temperBar });
      const c = plain("salt", { seam: { metal: LAKE_IRON, ore: 0, start: 0 } });
      real.work(c, [lay(1, "temper", 0)], fakeFight().port, r);
      const f = fakeFight();
      real.work(c, [lay(2, "pick", 1, BLUESILVER), lay(3, "pick", 2, LAKE_IRON)], f.port, r);
      return [firedTiers(f.calls, 2)[0]! - BLUESILVER, firedTiers(f.calls, 3)[0]! - LAKE_IRON];
    };
    expect(caves("raised"), "above the starter's tier: both count").toEqual([3, 3]);
    // A4 r2 (LN456): under "every" the metal does not matter, and a stone Pick counts as well.
    expect(caves("every"), "every edge: both count").toEqual([3, 3]);
    expect(caves("place"), "at the caves' lake-iron: only the lake-iron Pick").toEqual([1, 1]);
  });
});

describe("the deliberate breaks (16.3), each a planted copy of work.ts", () => {
  it("break: a card whose next reaches left, caught by promise 1's order example", async () => {
    const m = await planted(["return first < len ? [first] : [];", "return end - 1 >= 0 ? [end - 1] : [];"]);
    expect(() => promise1(m)).toThrow(/expected/);
  });

  it("break: a flat wall that leaves the course, caught by promise 18", async () => {
    const m = await planted(["    const mend = sizeAt(t, wall.mend, tier);\n", "    if (w.flat) return void (c.built.splice(c.built.indexOf(w), 1), port.toppled(w.uid));\n    const mend = sizeAt(t, wall.mend, tier);\n"]);
    expect(() => promise18(m)).toThrow(/expected/);
  });

  it("break: a dig through a wall on the face, caught by promise 19", async () => {
    const m = await planted(["  const last = c.len - 1;\n", "  let last = c.len - 1;\n  while (last > 0 && c.built.some((b) => holds(b, last))) last--;\n"]);
    expect(() => promise19(m)).toThrow(/expected/);
  });

  it("break: a spike with a top (Struck Lode stops at three), caught by promise 12", async () => {
    const m = await planted(["self.n += s.data.spike.grows;", "self.n = Math.min(3, self.n + s.data.spike.grows);"]);
    expect(() => promise12(m)).toThrow(/lode after forty Works: expected/);
  });

  it("break: Temper on its block lifting every edge on the course, those to its left too, caught by the left-untouched example", async () => {
    const m = await planted(["if (!isTemper(r.data(s.card)) || !works(s) || (s.at >= 0 && s.at + s.width - 1 >= b) || ", "if (!isTemper(r.data(s.card)) || "]);
    expect(() => leftUntouched(m)).toThrow(/the counted edge to the left of a Temper kept on its block: expected/);
  });

  it("break: Temper counting a counted edge to its left in the Work it is set, caught by the left-untouched example", async () => {
    const m = await planted(["return temperTiers(t, countedEdges(x, end, temperAt(r.data(self.card))), set, self.stood ?? 0, self.tier);", "return temperTiers(t, countedEdges(x), set, 0, self.tier);"]);
    expect(() => leftUntouched(m)).toThrow(/the counted edges to Temper's right: expected/);
  });

  it("break: a Lampstone that keeps its block below the meadow (the rule before T3 round 3), caught by promise 5", async () => {
    const m = await planted(["!goesBeside(r.data(b.card), t)) continue;", "!goesBeside(r.data(b.card), t) || (r.place !== \"fell\" && r.data(b.card).kind === \"stands\")) continue;"]);
    expect(() => promise5(m)).toThrow(/Lampstone in salt: expected/);
  });

  // Promise 25's breaks (16.3; T3 rounds 3 to 5). Each names the case of the example that catches it.
  // The integrator (2026-12-12): Drive Home reads its count through the one reader.
  const DRIVE = "const times = driveHits(op, x.count(op.count, { built: self }));";
  /** Inline counts for a planted Drive Home: the Cairns standing, and every thing standing. */
  const CAIRNS = "c.built.filter((x) => x.at >= 0 && !x.flat && r.data(x.card).feeds === \"cairn\").length";
  const STANDING = "c.built.filter((x) => x.at >= 0 && !x.flat).length";

  it("break: Drive Home counting the fires before it (the rule before T3 round 3), caught by promise 25 behind two Picks", async () => {
    const m = await planted(
      ["  const builtNow: Built[] = [];\n", "  const builtNow: Built[] = [];\n  let fires = 0;\n"],
      ["      fire(s, b, tier, k);\n", "      fire(s, b, tier, k);\n      fires++;\n"],
      [DRIVE, "const times = 1 + fires;"],
    );
    expect(() => promise25(m)).toThrow(/behind two Picks: expected/);
  });

  it("break: Drive Home counting every thing standing (round 4's rule, with its base), caught by promise 25 with a wall, a light and a spike beside the Cairn", async () => {
    const m = await planted([DRIVE, `const times = ((n) => 1 + (n * (n + 1)) / 2)(${STANDING});`]);
    expect(() => promise25(m)).toThrow(/a wall, a light and a spike beside the Cairn: expected/);
  });

  it("break: Drive Home counting a wall as a Cairn, caught by promise 25 with a wall beside the Cairn", async () => {
    const m = await planted([DRIVE, "const times = ((n) => 1 + (n * (n + 1)) / 2)(c.built.filter((x) => x.at >= 0 && !x.flat && r.data(x.card).feeds !== undefined).length);"]);
    expect(() => promise25(m)).toThrow(/a wall, a light and a spike beside the Cairn: expected/);
  });

  // A3 r1 B2: Drive Home's hits are separate; one hit of their sum is the rule before the pool.
  it("break: Drive Home's hits made one hit of their sum (the rule before A3 r1's B2), caught by promise 25 with the starter's Cairn", async () => {
    const m = await planted(["for (let k = 0; k < times && !port.over(); k++) fx.hit(fx.foes(op.who), each);", "fx.hit(fx.foes(op.who), (f) => times * each(f));"]);
    expect(() => promise25(m)).toThrow(/the starter's Cairn, Drive Home on 2: expected/);
  });

  it("break: Drive Home with no base (M with one Cairn, nothing with none), caught by promise 25 with no Cairn", async () => {
    const m = await planted([DRIVE, `const times = ((n) => (n * (n + 1)) / 2)(${CAIRNS});`]);
    expect(() => promise25(m)).toThrow(/no Cairn: expected/);
  });

  it("break: Drive Home paying the same for every Cairn (round 3's twice its size a thing), caught by promise 25 with the starter's Cairn", async () => {
    const m = await planted([DRIVE, `const times = 1 + 2 * ${CAIRNS};`]);
    expect(() => promise25(m)).toThrow(/the starter's Cairn, Drive Home on 2: expected/);
  });

  it("break: Drive Home raised by Temper (an edge, as before T3 round 4), caught by promise 25 and promise 29", async () => {
    const m = await planted(["(x.edges[b]! > 0 ? edgeTiers(b) : 0)", '(s.data.kind !== "stands" ? edgeTiers(b) : 0)']);
    expect(() => promise25(m)).toThrow(/Drive Home's tier beside Temper: expected/);
    expect(() => promise29(m, "fewer")).toThrow(/fewer: Drive Home is not lifted: expected/);
  });

  // Promise 28's and promise 12's breaks for the Fold (16.3; T3 rounds 5 and 6).
  const FOLD_GIVES = "const gives = foldGives(op, c, r.data, t) * magnitudeAt(t, standingTier(f));";

  it("break: a Fold that pays from the first wall (round 5's count; round 6), caught by promise 28 with one other wall", async () => {
    const m = await planted([FOLD_GIVES, "const gives = foldGives({ ...op, from: 1 }, c, r.data, t) * magnitudeAt(t, standingTier(f));"]);
    expect(() => promise28(m)).toThrow(/1 other walls: #1 strikes: expected/);
  });

  it("break: a Fold that grows by the Works (the rule before round 5), caught by promise 12", async () => {
    const m = await planted(
      ["self.n += s.data.spike.grows;", "self.n += foldOf(s.data) !== undefined ? 1 : s.data.spike.grows;"],
      [FOLD_GIVES, "const gives = (foldGives(op, c, r.data, t) + f.n) * magnitudeAt(t, standingTier(f));"],
    );
    expect(() => promise12(m)).toThrow(/what the Fold gives at Work 2: expected/);
  });

  // 2026-12-23: a card gave the walls on both its sides health and both hit for it, so its place asked nothing.
  it("break: a card that has the wall to its right strike as well, caught by promise 28", async () => {
    const m = await planted(["if (w.at === end + 1) gainHealth(x, w, fold.gives);\n      else if (fold.who !== null) foldHits(", "if (w.at === end + 1) gainHealth(x, w, fold.gives);\n      if (fold.who !== null) foldHits("]);
    expect(() => promise28(m)).toThrow(/1 other walls: #3 strikes: expected/);
  });

  it("break: a card that mends the wall to its left, caught by promise 28", async () => {
    const m = await planted(["if (w.at === end + 1) gainHealth(x, w, fold.gives);", "gainHealth(x, w, fold.gives);\n      if (w.at === end + 1) continue;"]);
    expect(() => promise28(m)).toThrow(/1 other walls: #1 is mended: expected/);
  });

  // Regression (a fresh player, 2026-12-22): three walls hit for 30 a turn with nothing laid.
  it("break: walls lifted by what stands and not by the hand alone, caught by promise 28 with nothing laid", async () => {
    const m = await planted(["if (s.laid) liftWalls(b, b + s.width - 1);", "liftWalls(b, b + s.width - 1);"]);
    expect(() => promise28(m)).toThrow(/nothing laid: #1 strikes: expected/);
  });

  // A3 r1 cap 5: every Fold counts; the largest alone is the rule before the pool.
  it("break: Folds that do not add under foldCopies add (the largest alone), caught by promise 28 with two Folds", async () => {
    const m = await planted(['return best === null || t.foldCopies !== "add" ? best : { ...best, gives: all };', "return best;"]);
    expect(() => promise28(m)).toThrow(/two Folds: what each gives adds: #4 strikes: expected/);
  });

  it("break: a card that gives before the Fold stands (a laid Fold read from the row's start), caught by promise 28 with a flat Fold", async () => {
    const m = await planted(["      const fold = foldNow();\n", "      const fold = foldNow(c.built.find((f) => foldOf(r.data(f.card)) !== undefined));\n"]);
    expect(() => promise28(m)).toThrow(/a card fired while the Fold lies flat: #2 is mended: expected/);
  });

  // A3 r1 cap 5: every Fold counts, so every Fold rings; a Fold the Work counts that is silent pays no bill for it.
  it("break: a second Fold that counts and is silent (T5 r10's rule under largest, kept under add), caught by promise 28 with two Folds", async () => {
    const m = await planted(['rings = t.foldCopies === "add" || foldNow(self)?.uid === self.uid;', "rings = foldNow(self)?.uid === self.uid;"]);
    expect(() => promise28(m)).toThrow(/two Folds: both ring: expected/);
  });

  it("break: a Fold lying flat read as down when it rings, caught by promise 28", async () => {
    const m = await planted(['rings = t.foldCopies === "add" || foldNow(self)?.uid === self.uid;', 'rings = t.foldCopies === "add" ? onCourse(self) : foldNow()?.uid === self.uid;']);
    expect(() => promise28(m)).toThrow(/the flat Fold rings as it stands again: expected/);
  });

  it("break: a Fold lying flat that gives, caught by promise 28", async () => {
    const m = await planted(["if (op === undefined || !(onCourse(f) || f === firing)) continue;", "if (op === undefined || f.at < 0) continue;"]);
    expect(() => promise28(m)).toThrow(/a card fired while the Fold lies flat: #2 is mended: expected/);
  });

  // Promise 29's and promise 12's breaks for Temper (16.3; T3 rounds 5 and 6; LN92 (4)).
  // A4 r2 (LN456): the bar is read in one place, ops/edges.ts `countedEdges`.
  const COUNTS = "return temperTiers(t, countedEdges(x, end, temperAt(r.data(self.card))), set, self.stood ?? 0, self.tier);";

  it("break: a Temper that counts stone edges, caught by promise 29", async () => {
    const m = await planted([COUNTS, "return temperTiers(t, x.edges.filter((edges, at) => at > end && edges > 0).length, set, 0, self.tier);"]);
    expect(() => promise29(m, "fewer")).toThrow(/a stone Pick and a stone Chisel count for nothing: expected/);
  });

  it("break: a Temper that counts Chisels at any tier (draft-4's), caught by promise 29", async () => {
    const m = await planted([COUNTS, 'return temperTiers(t, countedEdges(x, end) + row.filter((l) => l.at > end && l.tier === r.starterTier && l.data.kind === "edge" && l.data.ops.some((op) => op.op === "tier")).length, set, 0, self.tier);']);
    expect(() => promise29(m, "fewer")).toThrow(/a stone Pick and a stone Chisel count for nothing: expected/);
  });

  // A3 r1 (bold B1): Temper keeps its block for the fight; leaving it after its Work is the rule before the pool.
  it("break: a Temper that leaves its block after the Work it is set, caught by promise 29", async () => {
    const m = await planted(["!goesBeside(r.data(b.card), t)) continue;", "!(goesBeside(r.data(b.card), t) || isTemper(r.data(b.card)))) continue;"]);
    expect(() => promise29(m, "whole")).toThrow(/whole: its block at the next Work: expected/);
  });

  it("break: a Temper that adds one at every Work (the rule before round 5), caught by promise 12", async () => {
    const m = await planted(["self.n = temperLift(self, end);", "self.n += 1 + temperLift(self, end);"]);
    expect(() => promise12(m)).toThrow(/Temper beside stone edges lifts nothing: expected/);
  });

  it("break: a Temper that rings in a Work it lifts nothing, caught by promise 12", async () => {
    const m = await planted(['rings = t.temperRings ? self.n > (t.temperCopies === "add" ? 0 : temperBest) : builtNow.includes(self);', "rings = true;"]);
    expect(() => promise12(m)).toThrow(/Temper set beside a stone edge does not ring: expected/);
  });

  it("break: a Temper that lifts by its whole count in the Work it is set while temperSet is fewer, caught by promise 29", async () => {
    const m = await planted(["const set = builtNow.includes(self);", "const set = false;"]);
    expect(() => promise29(m, "fewer")).toThrow(/fewer: the Work it is set: expected/);
  });

  it("break: a Temper that lifts nothing in the Work it is set while temperSet is fewer (the wait made a rule; LN74), caught by promise 29", async () => {
    const m = await planted(["return temperTiers(t, countedEdges(x, end, temperAt(r.data(self.card))), set, self.stood ?? 0, self.tier);", "return set ? 0 : temperTiers(t, countedEdges(x, end), set, 0, self.tier);"]);
    expect(() => promise29(m, "fewer")).toThrow(/fewer: the Work it is set: expected/);
  });

  // A3 r1 cap 4: every Temper counts; the largest alone is the rule before the pool.
  it("break: Tempers whose lifts do not add under temperCopies add (the largest alone), caught by promise 29", async () => {
    const m = await planted(['if (t.temperCopies === "add") n += s.n;', 'if (t.temperCopies === "add") n = Math.max(n, s.n);']);
    expect(() => promise29(m, "whole")).toThrow(/whole: a second Temper as it is set: expected/);
  });

  it("each planted copy is the real module with its one line put back: every example passes on an unchanged copy", async () => {
    const m = await planted(["return first < len ? [first] : [];", "return first < len ? [first] : [];"]);
    for (const example of [promise1, promise3, promise4, promise5, promise7, promise12, promise18, promise19, promise22, promise25, promise28, promise32, muffledDig, toppleLeft, leftUntouched]) example(m);
    for (const set of ["fewer", "waits", "whole"] as const) promise29(m, set);
  });
});
