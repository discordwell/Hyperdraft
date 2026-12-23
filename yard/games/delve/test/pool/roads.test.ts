// Part P-roads's tests (A3 r1): the Work's own rules the pool changes on the ops the course fired before it (B1, B2, caps
// 1, 3, 4, 5, S16's walls as they are built and mend, S38), on a fake fight (test/pool/kit.ts). The contract seat wrote
// the first six failing (2026-12-12); P-roads makes each pass in work.ts, standing.ts, tuning.ts and value.ts, with the
// leaf and the words of each, and holds the rest of each rule below: both arms of every switch, the rings, the snaps a
// separate hit draws, an overflow that carries on, a wall that guards as it stands again, and the words. The face lines
// of these rules are held by client/test/words.test.tsx.

import { describe, expect, it } from "vitest";
// A3 r2: the Work here runs on the unit fixture's tuning (Temper counts the edges raised past stone, its step 1).
import { COURSE_TUNING } from "../helpers/fake-port.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { coursePort } from "../../mechanics/course/port.ts";
import type { FellRead } from "../../mechanics/course/work.ts";
import { courseText } from "../../mechanics/course/words.ts";
import { callsOf, eventsOf } from "../helpers/fake-port.ts";
import { fightOf, read } from "../helpers/course-fixture.ts";
import { M, STONE, built, inline, laid, size, workOnce } from "./kit.ts";

const cairn = inline("cairn", { kind: "stands", feeds: "cairn", ops: [] });
const temper = inline("temper", { kind: "spike", ops: [{ op: "edgeTier", count: "edges" }], spike: { grows: 0, ring: "ring" } });
const edge = inline("edge", { kind: "edge", ops: [{ op: "hit", who: "front", size: size(1) }] });
const wall = inline("wall", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(2), mend: size(1) } });
const fold = inline("fold", { kind: "spike", ops: [{ op: "foldMend", who: "front", count: "wall", from: 2 }], wall: { health: size(2), mend: size(1) }, spike: { grows: 0, ring: "ring" } });
const crowbar = inline("crowbar", { kind: "edge", ops: [{ op: "hit", who: "front", size: size(3), overflow: 2 }] });
const drive = { card: kindId("drive"), data: KINDS.drive.course };

/** The words a player reads in a text, as content.card-words counts them. */
const words = (s: string): number => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

describe("P-roads: the roads' rules the pool decides", () => {
  it("B2: Drive Home makes 1 + rise(c) separate hits of M, each on the front foe as it stands; promise 25", () => {
    const { f } = workOnce([laid(3, drive, 2)], { foes: [{ hp: 999 }], cards: [cairn], course: { built: [built(1, cairn, 0), built(2, cairn, 1)] } });
    expect(callsOf(f.calls, "hit").map((h) => h.amount)).toEqual([M(), M(), M(), M()]);
  });

  it("B2: a Drive Home hit that fells the front foe moves the rest of its hits on to the next", () => {
    const { f } = workOnce([laid(3, drive, 2)], { foes: [{ hp: M() }, { hp: 999 }], cards: [cairn], course: { built: [built(1, cairn, 0), built(2, cairn, 1)] } });
    expect(callsOf(f.calls, "hit").map((h) => h.foe)).toEqual([100, 101, 101, 101]);
  });

  it("caps 3 and 4 (LN167 R1): Temper waits for nothing by default, and two Tempers' lifts add", () => {
    expect([COURSE_TUNING.temperSet, COURSE_TUNING.temperCopies]).toEqual(["whole", "add"]);
    const { f } = workOnce([laid(1, temper, 0), laid(2, temper, 1), laid(3, edge, 2, 2)], { foes: [{ hp: 999 }] });
    // Each Temper lifts the one edge it counts to its right temperPer x rise(1); the two add.
    expect(callsOf(f.calls, "fired").find((c) => c.card === 3)?.tier).toBe(2 + 2 * COURSE_TUNING.temperPer);
  });

  it("promise 41: cap 5: every Fold standing counts (foldCopies), and cap 1: the course has no top", () => {
    expect([COURSE_TUNING.foldCopies, COURSE_TUNING.cap]).toEqual(["add", 0]);
    const prop = { card: kindId("prop"), data: KINDS.prop.course };
    const { c, f } = workOnce([laid(1, prop, 0)], { course: { len: 8 } });
    expect([c.len, eventsOf(f.calls, "widened")]).toEqual([9, [1]]);
  });

  it("S16 healthPer and guards: Tailings Heap stands with M an ore dug; Rampart's mends give Guard", () => {
    const heap = inline("heap", { kind: "stands", ops: [], wall: { health: size(0), mend: size(0), healthPer: { count: "oreDug", per: size(1) } } });
    const piled = workOnce([laid(1, heap, 0)], { course: { dug: 3 } });
    expect(piled.c.built.find((b) => b.uid === 1)?.health).toBe(3 * M());
    const rampart = inline("rampart", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(3), mend: size(1), guards: true } });
    const { f } = workOnce([], { cards: [rampart], course: { built: [built(1, rampart, 0, { health: 15 })] } });
    expect(f.guard).toBe(M());
  });

  it("S38 overflow: what Crowbar's hit deals past its foe's health hits the next foe twice as hard", () => {
    const { f } = workOnce([laid(1, crowbar, 0, STONE, 2)], { foes: [{ hp: M() }, { hp: 999 }] });
    expect(callsOf(f.calls, "hit").map((h) => [h.foe, h.amount])).toEqual([[100, 3 * M()], [101, 2 * 2 * M()]]);
  });
});

describe("P-roads: both arms of each switch, and what each rule does beside its first example", () => {
  it("cap 4's other arm: under temperCopies largest two Tempers lift the edge once, and only the first rings after it is set", () => {
    const row = [laid(1, temper, 0), laid(2, temper, 1), laid(3, edge, 2, 2)];
    const { f } = workOnce(row, { foes: [{ hp: 999 }], t: { temperCopies: "largest" } });
    expect(callsOf(f.calls, "fired").find((c) => c.card === 3)?.tier).toBe(2 + COURSE_TUNING.temperPer);
    // At the next Work both stand: under "add" both lift and both ring; under "largest" the second lifts no higher and is silent.
    const standing = { built: [built(1, temper, 0, { n: 0 }), built(2, temper, 1, { n: 0 })] };
    const next = [laid(3, edge, 2, 2)];
    const add = workOnce(next, { foes: [{ hp: 999 }], cards: [temper], course: standing });
    const largest = workOnce(next, { foes: [{ hp: 999 }], cards: [temper], course: standing, t: { temperCopies: "largest" } });
    expect([eventsOf(add.f.calls, "rang").length, callsOf(add.f.calls, "fired").find((c) => c.card === 3)?.tier]).toEqual([2, 2 + 2 * COURSE_TUNING.temperPer]);
    expect([eventsOf(largest.f.calls, "rang").length, callsOf(largest.f.calls, "fired").find((c) => c.card === 3)?.tier]).toEqual([1, 2 + COURSE_TUNING.temperPer]);
  });

  it("cap 3's other arms: Temper set under fewer lifts one step less, under waits nothing; whole lifts its count", () => {
    const row = [laid(1, temper, 0), laid(2, edge, 1, 2), laid(3, edge, 2, 2)];
    const tierOf = (temperSet: "whole" | "fewer" | "waits") => callsOf(workOnce(row, { foes: [{ hp: 999 }], t: { temperSet } }).f.calls, "fired").find((c) => c.card === 2)?.tier;
    const per = COURSE_TUNING.temperPer;
    expect([tierOf("whole"), tierOf("fewer"), tierOf("waits")]).toEqual([2 + 3 * per, 2 + 1 * per, 2]);
  });

  it("B1: a Temper on its block lifts only the edges to its right, and stays on its block after the Work; promise 5; promise 29", () => {
    const { f, c } = workOnce([laid(1, edge, 0, 2), laid(2, temper, 1), laid(3, edge, 2, 2)], { foes: [{ hp: 999 }] });
    const fired = callsOf(f.calls, "fired");
    expect([fired.find((x) => x.card === 1)?.tier, fired.find((x) => x.card === 3)?.tier]).toEqual([2, 2 + COURSE_TUNING.temperPer]);
    expect(c.built.find((b) => b.uid === 2)?.at).toBe(1);
  });

  it("cap 5: what two Folds give a wall adds up and both ring; under foldCopies largest one counts and the other is silent; promise 28", () => {
    // Two Folds on blocks 1 and 2 and three drystone walls standing: each Fold gives rise(3) = 6 times its M to the
    // wall a card is laid next to.
    const standing = { built: [built(1, fold, 0, { health: 10 }), built(2, fold, 1, { health: 10 }), built(3, wall, 2, { health: 10 }), built(4, wall, 3, { health: 10 }), built(5, wall, 4, { health: 10 })], len: 6 };
    const add = workOnce([laid(9, edge, 5)], { cards: [fold, wall], course: standing, foes: [{ hp: 9999 }] });
    const largest = workOnce([laid(9, edge, 5)], { cards: [fold, wall], course: standing, foes: [{ hp: 9999 }], t: { foldCopies: "largest" } });
    const hits = (r: typeof add) => callsOf(r.f.calls, "hit").filter((h) => h.card === 5).map((h) => h.amount);
    expect(hits(add)).toEqual([2 * 6 * M()]);
    expect(hits(largest)).toEqual([6 * M()]);
    expect([eventsOf(add.f.calls, "rang").length, eventsOf(largest.f.calls, "rang").length]).toEqual([2, 1]);
  });

  it("cap 1's other arm: a cap above 0 still clips what a prop adds", () => {
    const prop = { card: kindId("prop"), data: KINDS.prop.course };
    const { c, f } = workOnce([laid(1, prop, 0)], { course: { len: 8 }, t: { cap: 8 } });
    expect([c.len, eventsOf(f.calls, "widened")]).toEqual([8, []]);
  });

  it("B2: each of Drive Home's hits draws its own snap from a foe that snaps while no wall stands, and a wall turns them all", () => {
    const open = workOnce([laid(3, drive, 2)], { foes: [{ hp: 999, snaps: 2 }], cards: [cairn], course: { built: [built(1, cairn, 0), built(2, cairn, 1)] } });
    expect(callsOf(open.f.calls, "snap").map((s) => s.amount)).toEqual([2, 2, 2, 2]);
    const walled = workOnce([laid(4, drive, 3)], { foes: [{ hp: 999, snaps: 2 }], cards: [cairn, wall], course: { built: [built(1, cairn, 0), built(2, cairn, 1), built(3, wall, 2, { health: 10 })] } });
    expect(callsOf(walled.f.calls, "snap")).toEqual([]);
  });

  it("B2: Drive Home's hits stop when the fight ends, and a hit that fells the last foe is the last made", () => {
    const { f } = workOnce([laid(3, drive, 2)], { foes: [{ hp: M() }, { hp: M() }], cards: [cairn], course: { built: [built(1, cairn, 0), built(2, cairn, 1)] } });
    expect(callsOf(f.calls, "hit").map((h) => h.foe)).toEqual([100, 101]);
  });

  it("S38: an overflow carries on past a second foe it fells, and a hit that fells nothing carries nothing", () => {
    const chain = workOnce([laid(1, crowbar, 0, STONE, 2)], { foes: [{ hp: 5 }, { hp: 4 }, { hp: 999 }] });
    expect(callsOf(chain.f.calls, "hit").map((h) => [h.foe, h.amount])).toEqual([[100, 15], [101, 20], [102, 32]]);
    const none = workOnce([laid(1, crowbar, 0, STONE, 2)], { foes: [{ hp: 99 }, { hp: 999 }] });
    expect(callsOf(none.f.calls, "hit").map((h) => h.foe)).toEqual([100]);
    // A plain hit with no overflow never carries on.
    const plain = workOnce([laid(1, edge, 0, 4)], { foes: [{ hp: 1 }, { hp: 999 }] });
    expect(callsOf(plain.f.calls, "hit").map((h) => h.foe)).toEqual([100]);
  });

  it("S16 guards: a Rampart lying flat that stands again gives Guard for what it stands with; a plain wall gives none", () => {
    const rampart = inline("rampart", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(3), mend: size(1), guards: true } });
    const flat = workOnce([], { cards: [rampart], course: { built: [built(1, rampart, 0, { health: 0, flat: true })] } });
    expect([flat.f.guard, eventsOf(flat.f.calls, "stood")]).toEqual([M(), [M()]]);
    const plain = workOnce([], { cards: [wall], course: { built: [built(1, wall, 0, { health: 10 })] } });
    expect(plain.f.guard).toBe(0);
  });

  it("S16 fall flat: a Turf Wall lying flat keeps its block under wallFlat open, where a drystone wall's may be laid over; promise 18", () => {
    const turf = inline("turf", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(1), mend: size(1), fall: "flat" } });
    const t = { wallFlat: "open" as const };
    const over = workOnce([laid(9, edge, 0)], { cards: [wall], t, course: { built: [built(1, wall, 0, { health: 0, flat: true })] } });
    expect(over.c.built.some((b) => b.uid === 1)).toBe(false);
    expect(() => workOnce([laid(9, edge, 0)], { cards: [turf], t, course: { built: [built(1, turf, 0, { health: 0, flat: true })] } })).toThrow(/not free/);
  });

  it("S38: the real port reads what fells a foe, so Crowbar's overflow reaches the game (port.ts is P-rules's: the integrator joins it)", () => {
    // work.ts `FellRead`: the contract's WorkPort names no read of a foe's health, which an overflow needs. Until the
    // real port gives `toFell` (a foe's health and its Guard), Crowbar's overflow carries nothing in play.
    const es = read(fightOf("pack", ["pick", "pick", "brace", "brace", "wall"]));
    const port = coursePort(es) as ReturnType<typeof coursePort> & FellRead;
    const front = es.enc.enemies[0]!;
    expect(port.toFell?.(front.uid as unknown as number)).toBe(front.hp + front.block);
  });
});

describe("P-roads: the words and the lines of the roads' rules", () => {
  const t = COURSE_TUNING;

  it("Drive Home says one hit's size and how many hits each count of Cairns makes, at each tier", () => {
    expect(courseText(KINDS.drive.course, STONE, t)).toBe("Hit the front foe for 5 once, or more with Cairns standing: twice with one, 4 times with two, 7 times with three, 11 times with four, and more after.");
    expect(courseText(KINDS.drive.course, 3, t)).toContain("for 12 once");
  });

  // A4 r2 (LN449, LN456): the edges it counts by the bar's own words, never "worked".
  it("Temper on its block says the edges to its right and its tiers for each edge it counts there, under every arm", () => {
    const own = { kind: "spike" as const, ops: [{ op: "edgeTier" as const, count: "edges" as const }], spike: { grows: 0, ring: "ring" as const } };
    expect(courseText(own, STONE, t)).toBe("Stays on its block. Each edge to its right gains a tier with one edge of bluesilver or better there, 3 with two, 6 with three, and more after. Noise 1 when laid and each Work it lifts.");
    expect(courseText(own, STONE, { ...t, temperBar: "every" })).toContain("gains a tier with one edge there, 3 with two, 6 with three");
    expect(courseText(own, STONE, { ...t, temperPer: 2 })).toContain("gains 2 tiers with one edge of bluesilver or better there, 6 with two, 12 with three");
    expect(courseText(own, STONE, { ...t, temperSet: "waits" })).toContain("It lifts nothing in the Work you lay it.");
    expect(courseText(own, STONE, { ...t, temperSet: "fewer" })).toContain("In the Work you lay it, it lifts one step less.");
  });

  it("LN159: Drive Home, Temper and Raise the Fold each say themselves in the 40 words a card holds, at every tier", () => {
    for (const k of ["drive", "temper", "fold"] as const) for (let tier = 0; tier <= 5; tier++) expect(words(courseText(KINDS[k].course, tier, t)) + 2, `${k} at ${tier}`).toBeLessThanOrEqual(40);
  });

  it("S16 and S38: a wall's own fields and an overflow are said on the card", () => {
    const heap = { kind: "stands" as const, ops: [], wall: { health: size(0), mend: size(0), healthPer: { count: "oreDug" as const, per: size(1) } } };
    expect(courseText(heap, STONE, t)).toBe("After this Work, wall 5 for each ore dug this fight. At 0 health it breaks.");
    const hurdle = { kind: "stands" as const, feeds: "wall" as const, ops: [], wall: { health: size(1, 2), mend: size(1), bites: { status: "blinded" as const, stacks: size(0, 1) } } };
    expect(courseText(hurdle, STONE, t)).toBe("Wall 7, +5 each fire. A foe that hits it gains 1 Blinded. At 0 health it breaks.");
    const rampart = { kind: "stands" as const, feeds: "wall" as const, ops: [], wall: { health: size(3), mend: size(1), guards: true as const, fall: "flat" as const } };
    expect(courseText(rampart, STONE, t)).toBe("Wall 15, +5 each fire. You gain Guard equal to each gain. At 0 health it lies flat.");
    expect(courseText(crowbar.data, STONE, t)).toBe("Edge. Hit the front foe for 15. What it deals past that foe's health and Guard hits the next foe twice as hard, and so on.");
  });

});
