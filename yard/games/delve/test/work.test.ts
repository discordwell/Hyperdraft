// The Work's promises on a fake fight (docs/yard/delve/mechanic/synthesis.md 16.2; the T4 architect's unit "work"):
// 1, 3, 4, 5, 7, 12, 18 (the Work's part), 19, 22 and 25. Each example is a function of the module it tests, so each
// deliberate break of 16.3 runs the same example on a planted copy of work.ts (a line or two changed) and is caught.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { digAt, magnitudeAt, reachesSeam } from "../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import * as real from "../mechanics/course/work.ts";
import type { Built, CourseState, LaidCard, Place } from "../mechanics/types.ts";
import {
  BLUESILVER, LAKE_IRON, ROOTS, STONE, WOOD, callsOf, courseOf, eventsOf, fakeFight, hitsBy, lay, rulesOf,
} from "./helpers/fake-port.ts";

/** The parts of work.ts an example reads: the real module, or a planted copy. */
type Course = Pick<typeof real, "work" | "faceOf" | "freeBlocks" | "lit">;

const WORK_TS = new URL("../mechanics/course/work.ts", import.meta.url);

/**
 * A planted copy of work.ts: the file with each `[find, replace]` applied in turn (each `find` must be in it exactly
 * once), loaded from a scratch folder with its imports pointed back at the real ones. The break is the real code with
 * one defect in it; a defect that is a counter needs its declaration, its count and its read, so it takes three edits.
 */
async function planted(...edits: readonly (readonly [find: string, replace: string])[]): Promise<Course> {
  let src = readFileSync(WORK_TS, "utf8");
  for (const [find, replace] of edits) {
    expect(src.split(find).length - 1, `the planted line is in work.ts once: ${find}`).toBe(1);
    src = src.replace(find, () => replace);
  }
  const text = src.replace(/from "(\.{1,2}\/[^"]+)"/g, (_, rel: string) => `from ${JSON.stringify(fileURLToPath(new URL(rel, WORK_TS)))}`);
  const dir = mkdtempSync(join(tmpdir(), "delve-plant-"));
  try {
    const file = join(dir, "work.ts");
    writeFileSync(file, text);
    return (await import(file)) as Course;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** A course with no seam, so no block is the face. */
const plain = (place: Place, over: Partial<CourseState> = {}): CourseState => courseOf(place, { seam: { metal: 0, ore: 0, start: 0 }, ...over });

/** The thing built from card `uid`. */
const builtOf = (c: CourseState, uid: number): Built | undefined => c.built.find((b) => b.uid === uid);

// ---- the examples ------------------------------------------------------------------------------------------------

/** Promise 1: the course fires from left to right, laid cards and built things alike. */
function promise1(m: Course): void {
  const r = rulesOf("salt");
  // The same two cards in the two orders give different numbers.
  const a = fakeFight([{}, {}]);
  m.work(plain("salt"), [lay(1, "chisel", 0), lay(2, "pick", 1)], a.port, r);
  expect(hitsBy(a.calls, 1)).toEqual([magnitudeAt(COURSE_TUNING, STONE)]);
  expect(hitsBy(a.calls, 2)).toEqual([magnitudeAt(COURSE_TUNING, BLUESILVER)]);
  const b = fakeFight([{}, {}]);
  m.work(plain("salt"), [lay(2, "pick", 0), lay(1, "chisel", 1)], b.port, r);
  expect(hitsBy(b.calls, 2)).toEqual([magnitudeAt(COURSE_TUNING, STONE)]);
  expect(hitsBy(b.calls, 1)).toEqual([magnitudeAt(COURSE_TUNING, STONE)]);
  // A thing built in an earlier Work fires in its block among the laid cards, in block order, and raises the next.
  const c = plain("salt");
  const f = fakeFight();
  m.work(c, [lay(9, "hone", 1)], fakeFight().port, r);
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
}

/** Promise 4: "gains a tier" lasts this Work, stacks, and has no top. */
function promise4(m: Course): void {
  const r = rulesOf("salt");
  const t = COURSE_TUNING;
  // Read the Grain, then a Chisel fired twice: a roots-metal Pick fires three tiers past the top.
  const c = plain("salt");
  const f = fakeFight();
  m.work(c, [lay(1, "grain", 0), lay(2, "swing", 1), lay(3, "chisel", 2), lay(4, "pick", 3, ROOTS)], f.port, r);
  expect(callsOf(f.calls, "fired").find((x) => x.card === 4)!.tier).toBe(ROOTS + 3);
  expect(hitsBy(f.calls, 4)).toEqual([magnitudeAt(t, ROOTS + 3)]);
  expect(magnitudeAt(t, ROOTS + 3)).toBe(t.magnitude[ROOTS]! + 3 * t.magnitudePast);
  // At the next Work it fires at its own tier.
  const next = fakeFight();
  m.work(c, [lay(4, "pick", 3, ROOTS)], next.port, r);
  expect(hitsBy(next.calls, 4)).toEqual([magnitudeAt(t, ROOTS)]);
  // A Hone fired twice stacks the same way: Read the Grain and two fires of the Hone.
  const hone = fakeFight();
  m.work(plain("salt"), [lay(1, "grain", 0), lay(2, "swing", 1), lay(5, "hone", 2), lay(4, "pick", 3, ROOTS)], hone.port, r);
  expect(hitsBy(hone.calls, 4)).toEqual([magnitudeAt(t, ROOTS + 3)]);
}

/**
 * Promise 5: a built thing keeps its block for the fight and fires at every Work; a Lampstone keeps its block only for
 * the Work it is laid, then stands beside the course and still lights, in every place (T3 round 3, LN53: it was the
 * meadow's rule alone).
 */
function promise5(m: Course): void {
  const r = rulesOf("salt");
  const c = plain("salt");
  const one = fakeFight();
  m.work(c, [lay(1, "hone", 1), lay(2, "pick", 2)], one.port, r);
  expect(callsOf(one.calls, "built").map((x) => x.card)).toEqual([1]);
  expect(hitsBy(one.calls, 2)).toEqual([magnitudeAt(COURSE_TUNING, BLUESILVER)]);
  expect(m.freeBlocks(c, 2, r)).toEqual([true, false, true, true, true]);
  const two = fakeFight();
  m.work(c, [lay(3, "pick", 2)], two.port, r);
  expect(callsOf(two.calls, "built")).toEqual([]);
  expect(callsOf(two.calls, "fired").map((x) => [x.at, x.card])).toEqual([[1, 1], [2, 3]]);
  expect(hitsBy(two.calls, 3)).toEqual([magnitudeAt(COURSE_TUNING, BLUESILVER)]);
  // A Lampstone laid in the caves and one laid in the Old Country: each block is free on the next turn, and every foe
  // is still lit, so Dazzle (which hits only lit foes) reaches them all.
  for (const place of ["salt", "hall"] as const) {
    const rp = rulesOf(place);
    const lamp = plain(place);
    m.work(lamp, [lay(1, "lamp", 0)], fakeFight([{}, {}]).port, rp);
    expect(m.freeBlocks(lamp, 2, rp), place).toEqual(new Array(lamp.len).fill(true));
    expect(builtOf(lamp, 1), place).toMatchObject({ at: -1, width: 0 });
    expect(m.lit(lamp, rp.data), place).toBe(true);
    const next = fakeFight([{}, {}]);
    m.work(lamp, [lay(2, "dazzle", 0)], next.port, rp);
    expect(callsOf(next.calls, "hit").map((x) => x.foe), place).toEqual([100, 101]);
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
  expect(hitsBy(wood.calls, 2)).toEqual([magnitudeAt(t, WOOD)]);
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
  expect(hitsBy(after.calls, 1)).toEqual([magnitudeAt(t, STONE)]);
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
  expect(hitsBy(moved.calls, 6)).toEqual([magnitudeAt(t, STONE)]);
  expect(eventsOf(moved.calls, "dug")).toEqual([digAt(t, STONE)]);
}

/** Promise 12: a spike stands, fires at every Work with no further act, adds one to a number with no top, and rings. */
function promise12(m: Course): void {
  const r = rulesOf("salt");
  for (const spike of ["temper", "fold", "lightroom", "lode"] as const satisfies readonly KindKey[]) {
    const c = plain("salt");
    const f = fakeFight([{}, {}]);
    m.work(c, [lay(1, spike, 0)], f.port, r);
    for (let w = 2; w <= 40; w++) m.work(c, [], f.port, r);
    expect(builtOf(c, 1)?.n, spike).toBe(40);
    expect(eventsOf(f.calls, "rang"), spike).toEqual(new Array(40).fill(1));
    expect(callsOf(f.calls, "built"), spike).toHaveLength(1);
    // Swing Through before it: it fires twice, grows twice and rings at each fire.
    const s = plain("salt");
    const g = fakeFight([{}, {}]);
    m.work(s, [lay(2, "swing", 0), lay(1, spike, 1)], g.port, r);
    expect(builtOf(s, 1)?.n, spike).toBe(2);
    expect(eventsOf(g.calls, "rang"), spike).toEqual([1, 1]);
  }
}

/**
 * Promise 18 (the Work's part): a spike that is a wall (Raise the Fold), at no health, lies flat, keeps its block, and
 * stands again when it next fires; Topple to its right throws down a drystone wall and frees its block. A drystone wall
 * at no health leaves at the foes' hit, in the course module (course.test.ts); the example set one flat by hand, a state
 * the rule no longer makes (T5 r2 looker-rules F6).
 */
function promise18(m: Course): void {
  const r = rulesOf("fell");
  const t = COURSE_TUNING;
  const c = plain("fell");
  m.work(c, [lay(1, "fold", 0)], fakeFight().port, r);
  const fold = builtOf(c, 1)!;
  expect(fold.health).toBe(2 * magnitudeAt(t, STONE));
  // A hit takes its health and it lies flat (the course module's step after Guard does this; here it is set so).
  fold.health = 0;
  fold.flat = true;
  expect(m.freeBlocks(c, 2, r)).toEqual([false, true, true, true]);
  const stands = fakeFight();
  m.work(c, [], stands.port, r);
  // It mends M and 4 a point of its number (now 2), and stands again with that.
  const mend = magnitudeAt(t, STONE) + 4 * 2;
  expect(builtOf(c, 1)).toMatchObject({ at: 0, flat: false, health: mend });
  expect(eventsOf(stands.calls, "stood")).toEqual([mend]);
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
  expect(hitsBy(beside.calls, 2)).toEqual([magnitudeAt(t, STONE)]);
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
  // A Muffle to its left quiets its ore: no ring.
  const muffled = fakeFight([{}, {}]);
  m.work(c, [lay(2, "muffle", 0)], muffled.port, r);
  expect(eventsOf(muffled.calls, "rang")).toEqual([]);
  expect(eventsOf(muffled.calls, "quiet")).toEqual([1]);
  // Burst the Vein counts its ore; the seam's own dug ore does not move.
  const burst = fakeFight([{}, {}]);
  m.work(c, [lay(3, "burst", 2)], burst.port, r);
  expect(c.loose).toBe(3);
  expect(hitsBy(burst.calls, 3)).toEqual([3, 3]);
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

/** 2.4: no card changes a card to its left: a Temper standing right of an edge never raises it, in a later Work either. */
function leftUntouched(m: Course): void {
  const r = rulesOf("fell");
  const c = plain("fell");
  m.work(c, [lay(1, "temper", 1)], fakeFight().port, r);
  const f = fakeFight();
  m.work(c, [lay(2, "pick", 0)], f.port, r);
  expect(hitsBy(f.calls, 2)).toEqual([magnitudeAt(COURSE_TUNING, STONE)]);
}

/**
 * Promise 25 (T3 round 4; LN44, LN62; synthesis 2.4, 16.2): Drive Home hits its size once for the first thing standing
 * on the course as it fires, twice more for the second, three times more for the third (1, 3, 6, 10 sizes), and never
 * less than once. Nothing else adds to it, and Temper does not raise it. Every case of 16.2's row, on the meadow at
 * stone (M 5; a tier up, bluesilver, M 8) unless it says otherwise. Drive Home is card 1 in every row.
 */
function promise25(m: Course): void {
  const M = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);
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
  const cairnAndWall = (wall: number): CourseState => standing([[10, "cairn", 0], [11, "wall", wall]]);

  // Alone: M. Third behind two Picks, nothing standing: M; a card laid before it adds nothing.
  expect(drive(plain("fell"), [lay(1, "drive", 0)]), "alone").toEqual([M(STONE)]);
  expect(drive(plain("fell"), [lay(2, "pick", 0), lay(3, "pick", 1), lay(1, "drive", 2)]), "behind two Picks").toEqual([M(STONE)]);
  // One thing standing, to its right or its left: M.
  expect(drive(standing([[11, "wall", 3]]), [lay(1, "drive", 0)]), "one thing to its right").toEqual([M(STONE)]);
  expect(drive(standing([[11, "wall", 0]]), [lay(1, "drive", 1)]), "one thing to its left").toEqual([M(STONE)]);

  // A Cairn and a wall standing: 3M a tier up, 24 at bluesilver, from any free block right of the Cairn, the wall to its
  // right or its left.
  expect(3 * M(BLUESILVER)).toBe(24);
  for (const [wall, at] of [[1, 2], [1, 3], [3, 1], [3, 2]] as const)
    expect(drive(cairnAndWall(wall), [lay(1, "drive", at)]), `wall on ${wall + 1}, Drive Home on ${at + 1}`).toEqual([3 * M(BLUESILVER)]);
  // With a Lampstone laid to its left in the same Work as well: 6M, 48.
  expect(6 * M(BLUESILVER)).toBe(48);
  expect(drive(cairnAndWall(1), [lay(12, "lamp", 2), lay(1, "drive", 3)]), "a Lampstone laid to its left").toEqual([6 * M(BLUESILVER)]);
  // Four things standing: 10M (the caves' five blocks); five: 15M (the Old Country's six).
  const walls = (n: number, place: Place): CourseState => standing(Array.from({ length: n }, (_, i) => [20 + i, "wall", i] as const), place);
  expect(drive(walls(4, "salt"), [lay(1, "drive", 4)], "salt"), "four things").toEqual([10 * M(STONE)]);
  expect(drive(walls(5, "hall"), [lay(1, "drive", 5)], "hall"), "five things").toEqual([15 * M(STONE)]);
  // After Swing Through: twice, the same each.
  expect(drive(cairnAndWall(1), [lay(13, "swing", 2), lay(1, "drive", 3)]), "after Swing Through").toEqual([3 * M(BLUESILVER), 3 * M(BLUESILVER)]);

  // A Cairn built to its left in the same Work counts; a wall built to its right in the same Work does not yet, and
  // counts at the next Work.
  expect(drive(standing([[11, "wall", 3]]), [lay(10, "cairn", 0), lay(1, "drive", 1)]), "a Cairn built to its left this Work").toEqual([3 * M(BLUESILVER)]);
  const right = standing([[10, "cairn", 0]]);
  expect(drive(right, [lay(1, "drive", 1), lay(11, "wall", 2)]), "a wall laid to its right this Work").toEqual([M(BLUESILVER)]);
  expect(drive(right, [lay(1, "drive", 1)]), "that wall at the next Work").toEqual([3 * M(BLUESILVER)]);

  // A Lampstone beside the course does not count (it stood on its block only for the Work it was laid in).
  const beside = standing([[10, "cairn", 0], [11, "wall", 1], [12, "lamp", 2]]);
  expect(builtOf(beside, 12)).toMatchObject({ at: -1 });
  expect(drive(beside, [lay(1, "drive", 2)]), "a Lampstone beside the course").toEqual([3 * M(BLUESILVER)]);
  // Neither does a Fold lying flat. It lies to Drive Home's right: a flat Fold to its left stands again as it fires,
  // before Drive Home does (promise 18), and then it stands and counts.
  const fold = standing([[10, "cairn", 0], [11, "wall", 1], [14, "fold", 3]]);
  expect(drive(fold, [lay(1, "drive", 2)]), "a Fold standing to its right").toEqual([6 * M(BLUESILVER)]);
  Object.assign(builtOf(fold, 14)!, { health: 0, flat: true });
  expect(drive(fold, [lay(1, "drive", 2)]), "a Fold lying flat to its right").toEqual([3 * M(BLUESILVER)]);

  // A wall knocked down in the foes' turn takes the last thing's share off the next fire: 6M falls to 3M. A drystone
  // wall at no health leaves `c.built` and goes to the discard pile there (the course module's `strikeWalls` under
  // `wallFlat` "leaves", course.test promise 18); here it is taken off as that step takes it.
  const knocked = standing([[10, "cairn", 0], [11, "wall", 1], [15, "wall", 2]]);
  expect(drive(knocked, [lay(1, "drive", 3)]), "three things").toEqual([6 * M(BLUESILVER)]);
  knocked.built.splice(knocked.built.indexOf(builtOf(knocked, 15)!), 1);
  expect(drive(knocked, [lay(1, "drive", 3)]), "a wall knocked down").toEqual([3 * M(BLUESILVER)]);

  // Temper standing to its left counts as a thing and raises it no tier: Drive Home is a move, not an edge.
  const temper = standing([[16, "temper", 0], [11, "wall", 1]]);
  const f = fakeFight();
  m.work(temper, [lay(1, "drive", 2), lay(2, "pick", 3)], f.port, rulesOf("fell"));
  expect(callsOf(f.calls, "fired").find((x) => x.card === 1)!.tier, "Drive Home's tier beside Temper").toBe(STONE);
  expect(hitsBy(f.calls, 1), "Temper to its left").toEqual([3 * M(STONE)]);
  // The Pick beside it is an edge, and Temper (now 2) raises it two tiers: Temper does reach this far.
  expect(hitsBy(f.calls, 2)).toEqual([M(LAKE_IRON)]);
}

// ---- the tests ---------------------------------------------------------------------------------------------------

describe("the ladder (2.7)", () => {
  it("M and D by tier, and past roots-metal with no top", () => {
    const t = COURSE_TUNING;
    expect([0, 1, 2, 3, 4, 5, 7].map((x) => magnitudeAt(t, x))).toEqual([3, 5, 8, 12, 24, 34, 54]);
    expect([0, 1, 2, 3, 4, 5, 6].map((x) => digAt(t, x))).toEqual([1, 2, 3, 4, 7, 9, 11]);
    expect(() => magnitudeAt(t, -1)).toThrow(RangeError);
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
  it("promise 3: next is the block after a card's last block; an empty one does nothing, and the forecast says so", () => promise3(real));
  it("promise 4: a tier gained lasts this Work, stacks, and has no top", () => promise4(real));
  it("promise 5: a built thing keeps its block for the fight and fires at every Work; a Lampstone frees its block after its Work in the caves and the Old Country, and still lights", () => promise5(real));
  it("promise 7: a stone Pick on the meadow's face digs, a wood one hits, and a prop moves the face", () => promise7(real));
  it("promise 12: each spike for forty Works reads forty, Swing Through before it adds two, and it rings at every Work", () => promise12(real));
  it("promise 18: a spike that is a wall lies flat, keeps its block and stands again at its next fire; Topple to its right throws down a drystone wall and frees its block", () => promise18(real));
  it("promise 19: no card digs while a wall stands on the last block; a prop moves the face past it", () => promise19(real));
  it("promise 22: Struck Lode's ore is ore dug, not the seam's; its ring is that ore; a Muffle quiets it", () => promise22(real));
  it("promise 25: Drive Home hits its size 1, 3, 6, 10 times for the things standing on the course as it fires, never under once; nothing else adds, and Temper does not raise it", () => promise25(real));
});

describe("the Work's rules beside the promises", () => {
  it("a wall fired twice in the Work it is built stands, then mends (section 3)", () => {
    const c = plain("fell");
    const f = fakeFight();
    real.work(c, [lay(1, "swing", 0), lay(2, "wall", 1)], f.port, rulesOf("fell"));
    expect(builtOf(c, 2)!.health).toBe(3 * magnitudeAt(COURSE_TUNING, STONE));
    expect(eventsOf(f.calls, "mended")).toEqual([magnitudeAt(COURSE_TUNING, STONE)]);
  });

  it("Temper raises the edges to its right by its number, from the Work it is built", () => {
    const c = plain("salt");
    const f = fakeFight();
    real.work(c, [lay(1, "pick", 0), lay(2, "temper", 1), lay(3, "pick", 2), lay(4, "brace", 3)], f.port, rulesOf("salt"));
    expect(hitsBy(f.calls, 1)).toEqual([magnitudeAt(COURSE_TUNING, STONE)]);
    expect(hitsBy(f.calls, 3)).toEqual([magnitudeAt(COURSE_TUNING, BLUESILVER)]);
    expect(callsOf(f.calls, "guard").map((x) => x.amount)).toEqual([magnitudeAt(COURSE_TUNING, STONE) + 1]);
    const g = fakeFight();
    real.work(c, [lay(3, "pick", 2)], g.port, rulesOf("salt"));
    expect(hitsBy(g.calls, 3)).toEqual([magnitudeAt(COURSE_TUNING, STONE + 2)]);
  });

  it("Raise the Fold mends every wall its number times four more, and each wall hits the front foe for what it mends", () => {
    const c = plain("fell");
    const r = rulesOf("fell");
    real.work(c, [lay(1, "wall", 0), lay(2, "fold", 1)], fakeFight().port, r);
    expect([builtOf(c, 1)!.health, builtOf(c, 2)!.health, builtOf(c, 2)!.n]).toEqual([10, 10, 1]);
    const f = fakeFight([{}, {}]);
    real.work(c, [], f.port, r);
    // The wall fires first, at Fold 1: 5 + 4. Then the Fold grows to 2 and mends 5 + 8.
    expect(eventsOf(f.calls, "mended")).toEqual([9, 13]);
    expect(callsOf(f.calls, "hit").map((x) => [x.card, x.foe, x.amount])).toEqual([[1, 100, 9], [2, 100, 13]]);
  });

  it("Light the Room lights every foe and pulses its number times five; a False Dawn turns night things to stone", () => {
    const c = plain("fell");
    const r = rulesOf("fell");
    expect(real.lit(c, r.data)).toBe(false);
    const f = fakeFight([{ night: true }, { night: false }]);
    real.work(c, [lay(1, "lightroom", 0), lay(2, "pail", 1), lay(3, "dazzle", 2)], f.port, r);
    expect(real.lit(c, r.data)).toBe(true);
    expect(hitsBy(f.calls, 1)).toEqual([5, 5]);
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
  it("2.4: a Temper right of an edge never raises it, in a later Work either", () => leftUntouched(real));

  it("section 3: Chisel hits the farthest foe, a Pick the front one", () => {
    const f = fakeFight([{}, {}, {}]);
    real.work(plain("fell"), [lay(1, "chisel", 0), lay(2, "pick", 1)], f.port, rulesOf("fell"));
    expect(callsOf(f.calls, "hit").map((x) => [x.card, x.foe])).toEqual([[1, 102], [2, 100]]);
  });

  it("section 3 and 2.7: Brace's Guard is M + 1 at the tier it fires", () => {
    for (const tier of [WOOD, STONE, BLUESILVER, ROOTS]) {
      const f = fakeFight();
      real.work(plain("fell"), [lay(1, "brace", 0, tier)], f.port, rulesOf("fell"));
      expect(f.guard, `tier ${tier}`).toBe(magnitudeAt(COURSE_TUNING, tier) + 1);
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
    const sledge = (tier: number): number => 2 * magnitudeAt(COURSE_TUNING, tier) + 2;
    expect(hitsBy(f.calls, 1)).toEqual([sledge(BLUESILVER), sledge(STONE)]);
  });

  it("the Work stops when the fight ends: nothing to the right of the killing blow fires", () => {
    const c = courseOf("fell");
    const f = fakeFight([{ hp: 5 }]);
    real.work(c, [lay(1, "pick", 0), lay(2, "pick", 3)], f.port, rulesOf("fell"));
    expect(callsOf(f.calls, "fired").map((x) => x.card)).toEqual([1]);
    expect(c.dug).toBe(0);
  });

  it("rime freezes the rightmost free blocks through its turn", () => {
    const c = plain("salt", { rime: { n: 2, until: 3 } });
    const r = rulesOf("salt");
    real.work(c, [lay(1, "hone", 4)], fakeFight().port, r);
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
    expect(hitsBy(f.calls, 2)).toEqual([magnitudeAt(COURSE_TUNING, STONE)]);
  });

  it("lampFree on the meadow: a Lampstone built this Work stands beside the course from the next turn, and still lights", () => {
    const r = rulesOf("fell", { lampFree: true });
    const c = plain("fell");
    real.work(c, [lay(1, "lamp", 0)], fakeFight().port, r);
    expect(builtOf(c, 1)).toMatchObject({ at: -1, width: 0 });
    expect(real.freeBlocks(c, 2, r)).toEqual([true, true, true, true]);
    expect(real.lit(c, r.data)).toBe(true);
  });

  it("lampFree false, fork fell-light's arm lamp-keeps-its-block: a Lampstone keeps its block in every place, the meadow's too", () => {
    for (const place of ["fell", "salt", "hall"] as const) {
      const c = plain(place);
      const r = rulesOf(place, { lampFree: false });
      real.work(c, [lay(1, "lamp", 0)], fakeFight().port, r);
      expect(builtOf(c, 1), place).toMatchObject({ at: 0, width: 1 });
      expect(real.freeBlocks(c, 2, r)[0], place).toBe(false);
      expect(real.lit(c, r.data), place).toBe(true);
    }
  });

  it("spikeWidth 2: a spike keeps two blocks, and next is the block after them", () => {
    const t = { ...COURSE_TUNING, spikeWidth: 2 };
    const r = rulesOf("salt", t);
    const c = plain("salt");
    const f = fakeFight();
    real.work(c, [lay(1, "temper", 0, STONE, t), lay(2, "pick", 2)], f.port, r);
    expect(real.freeBlocks(c, 2, r)).toEqual([false, false, true, true, true]);
    expect(hitsBy(f.calls, 2)).toEqual([magnitudeAt(COURSE_TUNING, BLUESILVER)]);
  });

  it("a prop past the cap adds only what the cap leaves", () => {
    const c = plain("hall", { len: 7 });
    const f = fakeFight();
    real.work(c, [lay(1, "swing", 0), lay(2, "prop", 1)], f.port, rulesOf("hall"));
    expect([c.len, eventsOf(f.calls, "widened")]).toEqual([COURSE_TUNING.cap, [1]]);
  });
});

describe("the deliberate breaks (16.3), each a planted copy of work.ts", () => {
  it("break: a card whose next reaches left, caught by promise 1's order example", async () => {
    const m = await planted(["return end + 1 < len ? [end + 1] : [];", "return end - 1 >= 0 ? [end - 1] : [];"]);
    expect(() => promise1(m)).toThrow(/expected/);
  });

  it("break: a flat wall that leaves the course, caught by promise 18", async () => {
    const m = await planted(["    const mend = sizeAt(t, wall.mend, tier) + fold;\n", "    if (w.flat) return void (c.built.splice(c.built.indexOf(w), 1), port.toppled(w.uid));\n    const mend = sizeAt(t, wall.mend, tier) + fold;\n"]);
    expect(() => promise18(m)).toThrow(/expected/);
  });

  it("break: a dig through a wall on the face, caught by promise 19", async () => {
    const m = await planted(["  const last = c.len - 1;\n", "  let last = c.len - 1;\n  while (last > 0 && c.built.some((b) => holds(b, last))) last--;\n"]);
    expect(() => promise19(m)).toThrow(/expected/);
  });

  it("break: Temper stopping at three, caught by promise 12", async () => {
    const m = await planted(["self.n += s.data.spike.grows;", "self.n = Math.min(3, self.n + s.data.spike.grows);"]);
    expect(() => promise12(m)).toThrow(/expected/);
  });

  it("break: a card that changes the card to its left, Temper raising every edge on the course, caught by the left-untouched example", async () => {
    const m = await planted(["&& reach(op.at, s.at + s.width - 1, len).includes(b)) n += op.per * s.n;", ") n += op.per * s.n;"]);
    expect(() => leftUntouched(m)).toThrow(/expected/);
  });

  it("break: a Lampstone that keeps its block below the meadow (the rule before T3 round 3), caught by promise 5", async () => {
    const m = await planted(["  if (t.lampFree) {", "  if (r.place === \"fell\" && t.lampFree) {"]);
    expect(() => promise5(m)).toThrow(/salt: expected/);
  });

  // Promise 25's breaks (16.3; T3 rounds 3 and 4). Each names the case of the example that catches it.
  const DRIVE = "const times = risingTimes(standingCount(c));";

  it("break: Drive Home counting the fires before it (the rule before T3 round 3), caught by promise 25 behind two Picks", async () => {
    const m = await planted(
      ["  const builtNow: Built[] = [];\n", "  const builtNow: Built[] = [];\n  let fires = 0;\n"],
      ["      fire(s, b, tier);\n", "      fire(s, b, tier);\n      fires++;\n"],
      [DRIVE, "const times = 1 + fires;"],
    );
    expect(() => promise25(m)).toThrow(/behind two Picks: expected/);
  });

  it("break: Drive Home counting a Lampstone beside the course, caught by promise 25", async () => {
    const m = await planted([DRIVE, "const times = risingTimes(c.built.filter((x) => !x.flat).length);"]);
    expect(() => promise25(m)).toThrow(/a Lampstone beside the course: expected/);
  });

  it("break: Drive Home counting a Fold lying flat, caught by promise 25", async () => {
    const m = await planted([DRIVE, "const times = risingTimes(c.built.filter((x) => x.at >= 0).length);"]);
    expect(() => promise25(m)).toThrow(/a Fold lying flat to its right: expected/);
  });

  it("break: Drive Home paying the same for every thing (round 3's twice its size a thing), caught by promise 25 with one thing standing", async () => {
    const m = await planted([DRIVE, "const times = 1 + 2 * standingCount(c);"]);
    expect(() => promise25(m)).toThrow(/one thing to its right: expected/);
  });

  it("break: Drive Home raised by Temper (an edge, as before T3 round 4), caught by promise 25", async () => {
    const m = await planted(['(s.data.kind === "edge" ? edgeTiers(b) : 0)', '(s.data.kind === "edge" || s.data.ops.some((op) => op.op === "hitStanding") ? edgeTiers(b) : 0)']);
    expect(() => promise25(m)).toThrow(/Drive Home's tier beside Temper: expected/);
  });

  it("each planted copy is the real module with its one line put back: every example passes on an unchanged copy", async () => {
    const m = await planted(["return end + 1 < len ? [end + 1] : [];", "return end + 1 < len ? [end + 1] : [];"]);
    for (const example of [promise1, promise3, promise4, promise5, promise7, promise12, promise18, promise19, promise22, promise25, muffledDig, toppleLeft, leftUntouched]) example(m);
  });
});
