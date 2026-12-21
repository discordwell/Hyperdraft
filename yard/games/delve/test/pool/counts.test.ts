// Part P-counts's tests (A3 r1): every count the pool reads (S10, S12, S14, the counts `countOf` names) and the ops that
// read one (S11 tierPer, S13 guardPer and guardRise), each played on a fake fight (test/pool/kit.ts). The contract seat
// wrote them failing (2026-12-12); P-counts makes each pass in mechanics/course/ops/counts.ts. P-counts added the rest
// (2026-12-12): where a footing counts, what a light and a kind are, a second doubler, the leaf, the words and the lines.

import { describe, expect, it } from "vitest";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { COUNT_OPS, SCALE_OF, countAtLeaf, countNouns, countWords, fedCount, fieldWords } from "../../mechanics/course/ops/counts.ts";
import { isStub } from "../../mechanics/course/ops/family.ts";
import { SCALES } from "../../mechanics/course/scales.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { FOE_HP } from "../../mechanics/course/value.ts";
import type { Reading } from "../../mechanics/course/value.ts";
import { courseText } from "../../mechanics/course/words.ts";
import type { CourseCardData, CourseState } from "../../mechanics/types.ts";
import { COUNTS } from "../../mechanics/types.ts";
import { callsOf, courseOf, hitsBy } from "../helpers/fake-port.ts";
import type { Inline } from "./kit.ts";
import { M, STONE, built, inline, laid, move, rulesWith, size, stands, workOnce } from "./kit.ts";

const edge: Inline = inline("edge", { kind: "edge", ops: [{ op: "hit", who: "front", size: size(1) }] });
const cairn: Inline = inline("cairn", { kind: "stands", feeds: "cairn", ops: [] });
const lamp: Inline = inline("lamp", { kind: "stands", beside: true, ops: [{ op: "light" }] });
const drive: Inline = { card: kindId("drive"), data: KINDS.drive.course };

/** The tier the card `uid` fired at, first fire. */
const tierOf = (calls: ReturnType<typeof workOnce>["f"]["calls"], uid: number): number | undefined => callsOf(calls, "fired").find((c) => c.card === uid && c.times === 1)?.tier;

/** The hits on the front foe (uid 100), in order. */
const hitsOnFront = (calls: ReturnType<typeof workOnce>["f"]["calls"]): number[] => callsOf(calls, "hit").filter((h) => h.foe === 100).map((h) => h.amount);

describe("P-counts: the ops that read a count (synthesis 12.2 S11, S13)", () => {
  it("S11 tierPer: Capstone lifts every card to its right a tier for each Cairn standing", () => {
    const cap = stands("cap", { op: "tierPer", at: "right", count: "cairn", per: 1 });
    const { f } = workOnce([laid(3, cap, 2), laid(4, edge, 3)], { cards: [cairn], course: { built: [built(1, cairn, 0), built(2, cairn, 1)] } });
    expect(tierOf(f.calls, 4)).toBe(STONE + 2);
  });

  it("S11 tierPer by rise from the second: three lights beside the course lift the cards to the right rise(3 - 1) = 3 tiers (Light the Room, B3)", () => {
    const lift = move("lift", { op: "tierPer", at: "right", count: "light", per: "rise", from: 2 });
    const { f } = workOnce([laid(4, lift, 0), laid(5, edge, 1)], { cards: [lamp], course: { built: [built(1, lamp, -1), built(2, lamp, -1), built(3, lamp, -1)] } });
    expect(tierOf(f.calls, 5)).toBe(STONE + 3);
  });

  it("S13 guardPer: Brace the Door gives Guard M for each foe standing", () => {
    const { f } = workOnce([laid(1, move("door", { op: "guardPer", count: "foes", size: size(1) }), 0)], { foes: [{}, {}, {}] });
    expect(f.guard).toBe(3 * M());
  });

  it("S13 guardRise: Stand Behind the Stones gives Guard M times (1 + rise(c)) with two Cairns standing", () => {
    const { f } = workOnce([laid(3, move("behind", { op: "guardRise", count: "cairn", size: size(1), base: 1 }), 2)], { cards: [cairn], course: { built: [built(1, cairn, 0), built(2, cairn, 1)] } });
    expect(f.guard).toBe(M() * (1 + 3));
  });
});

describe("P-counts: the counts (S10, S12, S14, and the pool's counts in countOf)", () => {
  it("S10 feedsAs: a Heaped Cairn counts as two Cairns for Drive Home: 1 + rise(2) sizes", () => {
    const heaped = inline("heaped", { kind: "stands", feeds: "cairn", feedsAs: 2, ops: [] });
    const { f } = workOnce([laid(2, drive, 1)], { foes: [{ hp: 999 }], cards: [heaped], course: { built: [built(1, heaped, 0)] } });
    expect(hitsOnFront(f.calls).reduce((a, b) => a + b, 0)).toBe(4 * M());
  });

  it("S12 countDouble: with Mirror Stone standing, two lights beside the course count four", () => {
    const mirror = stands("mirror", { op: "countDouble", count: "light" });
    const lift = move("lift", { op: "tierPer", at: "right", count: "light", per: 1 });
    const { f } = workOnce([laid(4, lift, 1), laid(5, edge, 2)], { cards: [lamp, mirror], course: { built: [built(1, lamp, -1), built(2, lamp, -1), built(3, mirror, 0)] } });
    expect(tierOf(f.calls, 5)).toBe(STONE + 4);
  });

  it("S14 footing: Set the Foot laid before Drive Home counts as a Cairn for that Work: 1 + rise(1) sizes", () => {
    const foot = inline("foot", { kind: "move", footing: "cairn", ops: [] });
    const { f } = workOnce([laid(1, foot, 0), laid(2, drive, 1)], { foes: [{ hp: 999 }] });
    expect(hitsOnFront(f.calls).reduce((a, b) => a + b, 0)).toBe(2 * M());
  });

  it("oreBeyond (LN167 R5): Burst the Vein counts the ore dug beyond the seam's own, not the seam's", () => {
    const burst = move("burst", { op: "hitPer", who: "front", count: "oreBeyond", per: 1 });
    const { f } = workOnce([laid(1, burst, 0)], { foes: [{ hp: 999 }], course: { dug: 4, beyond: 3 } });
    expect(hitsOnFront(f.calls)).toEqual([3]);
  });

  it("marks, foes, statuses and cracksFront each count what the port says", () => {
    const per = (count: "marks" | "foes" | "statuses" | "cracksFront") => move(`per-${count}`, { op: "hitPer", who: "front", count, per: 1 });
    const { f } = workOnce([laid(1, per("marks"), 0), laid(2, per("foes"), 1), laid(3, per("statuses"), 2), laid(4, per("cracksFront"), 3)], {
      foes: [{ hp: 999 }, {}],
      fight: (x) => ((x.marks = 2), x.stacks.set("100:cracks", 5), x.stacks.set("100:blinded", 1)),
    });
    expect(hitsOnFront(f.calls)).toEqual([2, 2, 2, 5]);
  });

  it("promise 36: light counts every light set this fight, on the course and beside it (S10)", () => {
    const lights = move("lights", { op: "hitPer", who: "front", count: "light", per: 1 });
    const { f } = workOnce([laid(3, lights, 1)], { foes: [{ hp: 999 }], cards: [lamp], course: { built: [built(1, lamp, -1), built(2, lamp, 0)] } });
    expect(hitsOnFront(f.calls)).toEqual([2]);
  });
});

describe("P-counts: where each count is read (S10, S12, S14, L28)", () => {
  const capstone = stands("capstone", { op: "tierPer", at: "right", count: "cairn", per: 1 });
  const foot = inline("foot", { kind: "move", footing: "cairn", ops: [] });

  it("S14: a footing counts for a card to its right that reads Cairns, and not for one to its left", () => {
    const after = workOnce([laid(1, foot, 0), laid(2, capstone, 1), laid(3, edge, 2)], { foes: [{ hp: 999 }] });
    const before = workOnce([laid(2, capstone, 0), laid(1, foot, 1), laid(3, edge, 2)], { foes: [{ hp: 999 }] });
    expect([tierOf(after.f.calls, 3), tierOf(before.f.calls, 3)]).toEqual([STONE + 1, STONE]);
  });

  it("S14: a footing is the Work's: the next Work it counts for nothing", () => {
    const { c } = workOnce([laid(1, foot, 0)], { foes: [{ hp: 999 }] });
    expect(fedCount(c, rulesWith("fell", [foot]).data, "cairn")).toBe(0);
  });

  it("S10: a Cairn that lights (Waymark) counts as a Cairn and as a light; a plain Cairn is no light", () => {
    const waymark = inline("waymark", { kind: "stands", feeds: "cairn", ops: [{ op: "light" }] });
    const data = rulesWith("fell", [waymark, cairn]).data;
    const c = courseOf("fell", { built: [built(1, waymark, 0), built(2, cairn, 1)] });
    expect([fedCount(c, data, "cairn"), fedCount(c, data, "light")]).toEqual([2, 1]);
  });

  it("S10: a light lying flat or gone counts nothing; a Cairn beside the course is not on it", () => {
    const data = rulesWith("fell", [lamp, cairn]).data;
    const c = courseOf("fell", { built: [built(1, cairn, -1), built(2, lamp, 0, { flat: true })] });
    expect([fedCount(c, data, "cairn"), fedCount(c, data, "light")]).toEqual([0, 0]);
  });

  it("S12 (the referee's finding 9): a second Mirror Stone doubles the lights again, so two lights count eight", () => {
    const mirror = stands("mirror", { op: "countDouble", count: "light" });
    const data = rulesWith("fell", [lamp, mirror]).data;
    const one = courseOf("fell", { built: [built(1, lamp, -1), built(2, lamp, -1), built(3, mirror, 0)] });
    const two = courseOf("fell", { built: [built(1, lamp, -1), built(2, lamp, -1), built(3, mirror, 0), built(4, mirror, 1)] });
    expect([fedCount(one, data, "light"), fedCount(two, data, "light"), fedCount(two, data, "cairn")]).toEqual([4, 8, 0]);
  });

  it("S12: a doubler doubles a footing as it doubles what stands", () => {
    const doubler = stands("double-cairns", { op: "countDouble", count: "cairn" });
    const { f } = workOnce([laid(1, foot, 0), laid(2, capstone, 2), laid(3, edge, 3)], { foes: [{ hp: 999 }], cards: [doubler], course: { built: [built(9, doubler, 1)] } });
    expect(tierOf(f.calls, 3)).toBe(STONE + 2);
  });

  it("L28 kinds: a Cairn, a wall that gives Cracks and a light standing, an edge laid: Tinker's Kit counts five kinds and no copy twice", () => {
    const hurdle = inline("hurdle", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(2), mend: size(0), bites: { status: "cracks", stacks: size(1) } } });
    const kit = move("kit", { op: "tierPer", at: "right", count: "kinds", per: 1 });
    const course = { built: [built(1, cairn, 0), built(2, hurdle, 1, { health: 10 }), built(4, lamp, -1), built(5, cairn, -1)] };
    const { f } = workOnce([laid(6, kit, 2), laid(7, edge, 3), laid(8, edge, 4)], { foes: [{ hp: 999 }], cards: [cairn, hurdle, lamp], course: { ...course, len: 5 } });
    // A Cairn, a wall, Cracks (the hurdle's bite), a light, an edge: five; the second edge and the Cairn beside the course add none.
    expect(tierOf(f.calls, 7)).toBe(STONE + 5);
  });

  it("oreDug reads the dig family's books: the seam's own ore dug and every ore beyond it, the loose among them (dig.ts `oreDugOf`)", () => {
    const per = move("per-ore", { op: "hitPer", who: "front", count: "oreDug", per: 1 });
    // The meadow's seam holds 4: 6 dug is 4 of its own and 2 past it (Dowsing's), which with 1 loose make the 3 beyond.
    const { f } = workOnce([laid(1, per, 0)], { foes: [{ hp: 999 }], course: { dug: 6, loose: 1, beyond: 3 } });
    expect(hitsBy(f.calls, 1)).toEqual([7]);
  });

  // A4 r2 (LN456): the count Temper reads is the edges, as `temperBar` reads them (the unit fixture's bar "raised": the
  // bluesilver ones), with no mark on any.
  it("edges: the edges laid this Work that Temper counts, wherever they lie in the row", () => {
    const per = move("per-edges", { op: "hitPer", who: "front", count: "edges", per: 1 });
    const { f } = workOnce([laid(1, per, 0), laid(2, edge, 1, 2), laid(3, edge, 2), laid(4, edge, 3, 2)], { foes: [{ hp: 999 }] });
    expect(hitsBy(f.calls, 1)).toEqual([2]);
  });

  it("guardPer and guardRise with a count of none: no Guard is given, and Guard M from guardRise's base", () => {
    const door = move("door", { op: "guardPer", count: "cairn", size: size(1) });
    const behind = move("behind", { op: "guardRise", count: "cairn", size: size(1), base: 1 });
    const none = workOnce([laid(1, door, 0)]);
    const base = workOnce([laid(1, behind, 0)]);
    expect([callsOf(none.f.calls, "guard").length, base.f.guard]).toEqual([0, M()]);
  });

  it("every count reads without throwing on a fight with no foe left in front", () => {
    const counter = stands("counter", ...COUNTS.map((count) => ({ op: "tierPer" as const, at: "right" as const, count, per: 1 })));
    const { f } = workOnce([laid(1, counter, 0)], { foes: [{ hp: 999 }] });
    expect(callsOf(f.calls, "built").length).toBe(1);
  });
});

describe("P-counts: the leaf (value.ts `opYield` through each op's worth)", () => {
  const board = { foes: 3, night: 0, threat: 12, m: 5, step: 3, ore: 1 };
  const reading = (c: CourseState, cards: readonly Inline[]): Reading => ({ c, t: COURSE_TUNING, b: board, data: rulesWith("fell", cards).data, fold: null });

  it("tierPer standing (Capstone) is worth its tiers on each card it reaches, priced as `tier` is", () => {
    const capstone = stands("capstone", { op: "tierPer", at: "right", count: "cairn", per: 1 });
    const c = courseOf("fell", { len: 5, built: [built(1, cairn, 0), built(2, cairn, 1), built(3, capstone, 2)] });
    const thing = c.built[2]!;
    expect(COUNT_OPS.tierPer.worth(capstone.data.ops[0] as Parameters<typeof COUNT_OPS.tierPer.worth>[0], 0, thing, reading(c, [cairn, capstone]))).toBe(FOE_HP * 2 * board.step * 2);
  });

  it("the leaf reads lights beside the course, doubled by a Mirror Stone standing, and the foes from the board", () => {
    const mirror = stands("mirror", { op: "countDouble", count: "light" });
    const c = courseOf("fell", { built: [built(1, lamp, -1), built(2, mirror, 0)] });
    const data = rulesWith("fell", [lamp, mirror]).data;
    expect([countAtLeaf(c, data, "light", 0), countAtLeaf(c, data, "foes", 0, board), countAtLeaf(c, data, "foes", 0)]).toEqual([2, 3, 0]);
  });

  it("Guard at the leaf is at most the foes' hits a turn; Mirror Stone's own worth is none (its partners carry it)", () => {
    const door = stands("door", { op: "guardPer", count: "foes", size: size(1) });
    const c = courseOf("fell", { built: [built(1, door, 0)] });
    const r = reading(c, [door]);
    expect([COUNT_OPS.guardPer.worth({ op: "guardPer", count: "foes", size: size(1) }, 0, c.built[0]!, r), COUNT_OPS.countDouble.worth({ op: "countDouble", count: "light" }, 0, c.built[0]!, r)]).toEqual([board.threat, 0]);
  });
});

describe("P-counts: the words, the measure's words and the lines", () => {
  const text = (d: CourseCardData): string => courseText(d, STONE, COURSE_TUNING);

  it("each op says its count in its numbers at the card's tier", () => {
    expect(text({ kind: "move", ops: [{ op: "tierPer", at: "right", count: "cairn", per: 1 }] })).toBe("Every card to the right gains a tier for each Cairn standing on the course.");
    // A4 r2 (2026-12-18, LN444): the one count of light is said "lights lit" on every card.
    expect(text({ kind: "move", ops: [{ op: "tierPer", at: "right", count: "light", per: "rise", from: 2 }] })).toBe(
      "Every card to the right gains a tier with two lights lit, 3 with three, 6 with four, and so on.",
    );
    expect(text({ kind: "move", ops: [{ op: "tierPer", at: "next", count: "cairn", per: 2, from: 3 }] })).toBe("The next card gains 2 tiers for each Cairn standing on the course after the first two.");
    expect(text({ kind: "move", ops: [{ op: "guardPer", count: "foes", size: size(1) }] })).toBe(`Guard ${M()} for each foe standing.`);
    expect(text({ kind: "move", ops: [{ op: "guardRise", count: "cairn", size: size(1), base: 1 }] })).toBe(
      `Guard ${M()}, more with each Cairn standing on the course: ${2 * M()} with one, ${4 * M()} with two, ${7 * M()} with three, and so on.`,
    );
    expect(text({ kind: "stands", ops: [{ op: "countDouble", count: "light" }] })).toContain("While it stands, every light counts twice. With two of these standing, four times, and so on.");
  });

  it("each count has its own words, and none holds another's, so the plan's scalesSaid can tell them apart", () => {
    const one = COUNTS.filter((c) => c !== "own").map((c) => [c, countWords(c)] as const);
    const clash = one.flatMap(([a, wa]) => one.filter(([b, wb]) => a !== b && wa.includes(wb)).map(([b]) => `${a} holds ${b}`));
    expect([one.every(([, w]) => w.length > 0), clash]).toEqual([true, []]);
    // The integrator (2026-12-12; LN159): "an edge", the keyword, in place of every edge by name (Tinker's Kit was 48 words).
    expect(countNouns("kinds", { edges: "Pick or Chisel", starter: STONE, t: COURSE_TUNING })[0]).toBe("kind laid or standing this Work (a Cairn, a wall, a light, an edge, a card that gives Cracks)");
  });

  it("what a card counts as is said (S10, S14): a feeder as a Cairn, Heaped Cairn as two, Set the Foot for the cards to its right; a wall by its own words", () => {
    expect(fieldWords({ kind: "stands", feeds: "cairn", ops: [{ op: "light" }] })).toEqual(["it counts as a Cairn"]);
    expect(fieldWords({ kind: "stands", feeds: "cairn", feedsAs: 2, ops: [] })).toEqual(["it counts as two Cairns"]);
    expect(fieldWords({ kind: "move", footing: "cairn", ops: [] })).toEqual(["in the Work you lay it in, it counts as a Cairn for the cards to its right"]);
    expect(fieldWords({ kind: "stands", feeds: "wall", ops: [], wall: { health: size(2), mend: size(1) } })).toEqual([]);
  });

  it("the measure's word for each count is scales.ts's, and each op names the count it reads (Mirror Stone none)", () => {
    for (const c of COUNTS) if (c !== "own") expect([c, SCALE_OF[c]]).toEqual([c, SCALES[c]]);
    expect(COUNT_OPS.tierPer.scales({ op: "tierPer", at: "right", count: "light", per: "rise", from: 2 })).toEqual([SCALES.light]);
    expect(COUNT_OPS.guardRise.scales({ op: "guardRise", count: "cairn", size: size(1), base: 1 })).toEqual([SCALES.cairn]);
    expect(COUNT_OPS.countDouble.scales({ op: "countDouble", count: "light" })).toEqual([]);
  });

  it("every op is built (its line on a card's face: client/test/pool-lines.test.tsx)", () => {
    expect(Object.values(COUNT_OPS).filter((h) => isStub(h))).toEqual([]);
  });
});
